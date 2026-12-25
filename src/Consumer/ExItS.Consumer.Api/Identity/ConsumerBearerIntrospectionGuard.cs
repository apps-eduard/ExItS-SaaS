using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

/// <summary>
/// Protects Consumer-to-Platform Bearer introspection against unauthenticated caller token floods:
/// 1. Rejects syntactically invalid opaque tokens locally before S2S dispatch.
/// 2. Short-circuits repeated probes of known-invalid token SHA-256 hashes (raw tokens are never stored).
/// 3. Caps distinct invalid Bearer introspection misses per caller IP per minute so abusive clients
///    cannot exhaust legitimate users' shared S2S introspection allowance.
/// 4. Bounds concurrent outbound S2S introspection calls.
/// </summary>
public sealed class ConsumerBearerIntrospectionGuard : IDisposable
{
    private const int MaxNegativeCacheEntries = 4_096;
    private const int MaxTrackedIpEntries = 4_096;
    private static readonly TimeSpan NegativeCacheTtl = TimeSpan.FromSeconds(30);
    private static readonly TimeSpan IpWindow = TimeSpan.FromMinutes(1);

    private readonly ConcurrentDictionary<string, DateTimeOffset> _invalidTokenHashes = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, IpWindowCounter> _invalidMissesByIp = new(StringComparer.Ordinal);
    private readonly SemaphoreSlim _concurrencyGate;
    private readonly int _maxInvalidMissesPerIpPerMinute;

    public ConsumerBearerIntrospectionGuard(
        int maxInvalidMissesPerIpPerMinute = 150,
        int maxConcurrentIntrospections = 64)
    {
        _maxInvalidMissesPerIpPerMinute = Math.Max(10, maxInvalidMissesPerIpPerMinute);
        _concurrencyGate = new SemaphoreSlim(
            Math.Max(4, maxConcurrentIntrospections),
            Math.Max(4, maxConcurrentIntrospections));
    }

    public static bool IsSyntacticallyValidOpaqueToken(string? bearerToken)
    {
        if (string.IsNullOrWhiteSpace(bearerToken))
        {
            return false;
        }

        if (bearerToken.Length is < 16 or > 256)
        {
            return false;
        }

        foreach (var ch in bearerToken)
        {
            var valid = (ch is >= 'A' and <= 'Z')
                || (ch is >= 'a' and <= 'z')
                || (ch is >= '0' and <= '9')
                || ch is '-' or '_';
            if (!valid)
            {
                return false;
            }
        }

        return true;
    }

    public static string ComputeTokenHash(string bearerToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(bearerToken));
        return Convert.ToHexString(bytes);
    }

    public bool IsKnownInvalidTokenHash(string tokenHash, DateTimeOffset utcNow)
    {
        if (_invalidTokenHashes.TryGetValue(tokenHash, out var expiresAt))
        {
            if (expiresAt > utcNow)
            {
                return true;
            }

            _invalidTokenHashes.TryRemove(tokenHash, out _);
        }

        return false;
    }

    public void RecordInvalidTokenHash(string tokenHash, DateTimeOffset utcNow)
    {
        if (_invalidTokenHashes.Count >= MaxNegativeCacheEntries)
        {
            EvictExpiredHashes(utcNow);
        }

        if (_invalidTokenHashes.Count < MaxNegativeCacheEntries)
        {
            _invalidTokenHashes[tokenHash] = utcNow.Add(NegativeCacheTtl);
        }
    }

    public void ThrowIfCallerIpAbusive(string callerIp, DateTimeOffset utcNow)
    {
        if (_invalidMissesByIp.TryGetValue(callerIp, out var counter))
        {
            var (count, retryAfterSeconds) = counter.Peek(utcNow);
            if (count >= _maxInvalidMissesPerIpPerMinute)
            {
                throw new ConsumerCallerRateLimitedException(retryAfterSeconds);
            }
        }
    }

    public void RecordInvalidAttemptAndThrowIfExceeded(string callerIp, DateTimeOffset utcNow)
    {
        if (_invalidMissesByIp.Count >= MaxTrackedIpEntries)
        {
            EvictExpiredIpCounters(utcNow);
        }

        var counter = _invalidMissesByIp.GetOrAdd(callerIp, static _ => new IpWindowCounter());
        var (count, retryAfterSeconds) = counter.Increment(utcNow);
        if (count > _maxInvalidMissesPerIpPerMinute)
        {
            throw new ConsumerCallerRateLimitedException(retryAfterSeconds);
        }
    }

    public async ValueTask<IDisposable> AcquireOutboundSlotAsync(CancellationToken cancellationToken)
    {
        var acquired = await _concurrencyGate
            .WaitAsync(TimeSpan.FromSeconds(5), cancellationToken)
            .ConfigureAwait(false);
        if (!acquired)
        {
            throw new PlatformIdentityUnavailableException("Outbound Bearer introspection concurrency limit reached.");
        }

        return new ReleaseHandle(_concurrencyGate);
    }

    public void Dispose() => _concurrencyGate.Dispose();

    private void EvictExpiredHashes(DateTimeOffset utcNow)
    {
        foreach (var kvp in _invalidTokenHashes)
        {
            if (kvp.Value <= utcNow)
            {
                _invalidTokenHashes.TryRemove(kvp.Key, out _);
            }
        }
    }

    private void EvictExpiredIpCounters(DateTimeOffset utcNow)
    {
        foreach (var kvp in _invalidMissesByIp)
        {
            if (kvp.Value.IsExpired(utcNow))
            {
                _invalidMissesByIp.TryRemove(kvp.Key, out _);
            }
        }
    }

    private sealed class IpWindowCounter
    {
        private readonly Lock _sync = new();
        private DateTimeOffset _windowEndsAtUtc;
        private int _count;

        public (int Count, int RetryAfterSeconds) Peek(DateTimeOffset utcNow)
        {
            lock (_sync)
            {
                if (utcNow >= _windowEndsAtUtc)
                {
                    return (0, 1);
                }

                var rem = (int)Math.Ceiling((_windowEndsAtUtc - utcNow).TotalSeconds);
                return (_count, Math.Max(1, rem));
            }
        }

        public (int Count, int RetryAfterSeconds) Increment(DateTimeOffset utcNow)
        {
            lock (_sync)
            {
                if (utcNow >= _windowEndsAtUtc)
                {
                    _windowEndsAtUtc = utcNow.Add(IpWindow);
                    _count = 1;
                    return (1, (int)IpWindow.TotalSeconds);
                }

                _count++;
                var rem = (int)Math.Ceiling((_windowEndsAtUtc - utcNow).TotalSeconds);
                return (_count, Math.Max(1, rem));
            }
        }

        public bool IsExpired(DateTimeOffset utcNow)
        {
            lock (_sync)
            {
                return utcNow >= _windowEndsAtUtc;
            }
        }
    }

    private sealed class ReleaseHandle(SemaphoreSlim semaphore) : IDisposable
    {
        private int _disposed;

        public void Dispose()
        {
            if (Interlocked.Exchange(ref _disposed, 1) == 0)
            {
                semaphore.Release();
            }
        }
    }
}
