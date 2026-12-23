using System.Collections.Concurrent;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Text;
using ExItS.PinoyBusinessPOS.Application.Auth;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;

namespace ExItS.PinoyBusinessPOS.Api.Common;

public readonly record struct PosPlatformFetchOutcome<T>(T Value, bool Cacheable);

/// <summary>
/// Bounds concurrent POS -> Platform HTTP fan-out, coalesces identical in-flight reads without letting
/// a single aborted client cancel sibling callers, and provides a short-TTL cache strictly isolated by
/// verified tenant/session scope so authorization, revocation, and configuration freshness remain intact.
/// </summary>
public sealed class PosPlatformOutboundCoordinator
{
    public const string SectionName = "PosPlatformClient";
    public const int DefaultMaxConcurrentRequests = 16;
    public const int DefaultMetadataCacheTtlSeconds = 5;
    private const int MaxCacheEntries = 1024;
    private static readonly TimeSpan IndependentQueueTimeout = TimeSpan.FromSeconds(15);
    private static readonly TimeSpan IndependentExecutionTimeout = TimeSpan.FromSeconds(5);

    private static readonly ConditionalWeakTable<IConfiguration, PosPlatformOutboundCoordinator> FallbackByConfiguration = new();
    private static readonly PosPlatformOutboundCoordinator DefaultFallback = new(null);

    private readonly SemaphoreSlim _outboundConcurrencyGate;
    private readonly TimeSpan _metadataCacheTtl;
    private readonly ConcurrentDictionary<string, object> _inflight = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, CachedEntry> _cache = new(StringComparer.Ordinal);

    public PosPlatformOutboundCoordinator(IConfiguration? configuration = null)
    {
        var maxConcurrent = DefaultMaxConcurrentRequests;
        var ttlSeconds = DefaultMetadataCacheTtlSeconds;

        if (configuration is not null)
        {
            if (int.TryParse(configuration[$"{SectionName}:MaxConcurrentRequests"], out var configuredMax))
            {
                maxConcurrent = Math.Clamp(configuredMax, 1, 64);
            }

            if (int.TryParse(configuration[$"{SectionName}:MetadataCacheTtlSeconds"], out var configuredTtl))
            {
                ttlSeconds = Math.Clamp(configuredTtl, 0, 60);
            }
        }

        MaxConcurrentRequests = maxConcurrent;
        _outboundConcurrencyGate = new SemaphoreSlim(maxConcurrent, maxConcurrent);
        _metadataCacheTtl = ttlSeconds > 0 ? TimeSpan.FromSeconds(ttlSeconds) : TimeSpan.Zero;
    }

    public int MaxConcurrentRequests { get; }

    internal static PosPlatformOutboundCoordinator Resolve(
        PosPlatformOutboundCoordinator? injected,
        IConfiguration? configuration)
    {
        if (injected is not null)
        {
            return injected;
        }

        return configuration is not null
            ? FallbackByConfiguration.GetValue(configuration, static cfg => new PosPlatformOutboundCoordinator(cfg))
            : DefaultFallback;
    }

    internal void ClearCacheForTests() => _cache.Clear();

    public async Task<T> ExecuteAsync<T>(
        string? scopeKey,
        bool allowShortTtlCache,
        Func<CancellationToken, Task<PosPlatformFetchOutcome<T>>> fetchAsync,
        CancellationToken callerCancellationToken)
    {
        ArgumentNullException.ThrowIfNull(fetchAsync);
        callerCancellationToken.ThrowIfCancellationRequested();

        if (string.IsNullOrWhiteSpace(scopeKey))
        {
            var unkeyed = await ExecuteBoundedAsync(fetchAsync, callerCancellationToken).ConfigureAwait(false);
            return unkeyed.Value;
        }

        if (allowShortTtlCache && _metadataCacheTtl > TimeSpan.Zero && TryGetCached<T>(scopeKey, out var cachedValue))
        {
            return cachedValue;
        }

        while (true)
        {
            if (_inflight.TryGetValue(scopeKey, out var existingObj) && existingObj is Task<T> existingTask)
            {
                return await existingTask.WaitAsync(callerCancellationToken).ConfigureAwait(false);
            }

            var tcs = new TaskCompletionSource<T>(TaskCreationOptions.RunContinuationsAsynchronously);
            if (_inflight.TryAdd(scopeKey, tcs.Task))
            {
                _ = RunLeaderAsync(scopeKey, allowShortTtlCache, fetchAsync, tcs);
                return await tcs.Task.WaitAsync(callerCancellationToken).ConfigureAwait(false);
            }
        }
    }

    private async Task RunLeaderAsync<T>(
        string scopeKey,
        bool allowShortTtlCache,
        Func<CancellationToken, Task<PosPlatformFetchOutcome<T>>> fetchAsync,
        TaskCompletionSource<T> tcs)
    {
        using var queueCts = new CancellationTokenSource(IndependentQueueTimeout);
        try
        {
            await _outboundConcurrencyGate.WaitAsync(queueCts.Token).ConfigureAwait(false);
            PosPlatformFetchOutcome<T> outcome;
            try
            {
                using var execCts = new CancellationTokenSource(IndependentExecutionTimeout);
                outcome = await fetchAsync(execCts.Token).ConfigureAwait(false);
            }
            finally
            {
                _outboundConcurrencyGate.Release();
            }

            if (allowShortTtlCache && outcome.Cacheable && _metadataCacheTtl > TimeSpan.Zero)
            {
                StoreCached(scopeKey, outcome.Value!, DateTimeOffset.UtcNow.Add(_metadataCacheTtl));
            }

            tcs.TrySetResult(outcome.Value);
        }
        catch (OperationCanceledException oce)
        {
            tcs.TrySetCanceled(oce.CancellationToken);
        }
        catch (Exception ex)
        {
            tcs.TrySetException(ex);
        }
        finally
        {
            _inflight.TryRemove(scopeKey, out _);
        }
    }

    private async Task<PosPlatformFetchOutcome<T>> ExecuteBoundedAsync<T>(
        Func<CancellationToken, Task<PosPlatformFetchOutcome<T>>> fetchAsync,
        CancellationToken cancellationToken)
    {
        await _outboundConcurrencyGate.WaitAsync(cancellationToken).ConfigureAwait(false);
        try
        {
            return await fetchAsync(cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            _outboundConcurrencyGate.Release();
        }
    }

    private bool TryGetCached<T>(string key, out T value)
    {
        value = default!;
        if (!_cache.TryGetValue(key, out var entry))
        {
            return false;
        }

        if (entry.ExpiresAtUtc <= DateTimeOffset.UtcNow || entry.Value is not T typed)
        {
            _cache.TryRemove(key, out _);
            return false;
        }

        value = typed;
        return true;
    }

    private void StoreCached(string key, object value, DateTimeOffset expiresAtUtc)
    {
        if (_cache.Count >= MaxCacheEntries)
        {
            var now = DateTimeOffset.UtcNow;
            foreach (var kvp in _cache)
            {
                if (kvp.Value.ExpiresAtUtc <= now)
                {
                    _cache.TryRemove(kvp.Key, out _);
                }
            }

            if (_cache.Count >= MaxCacheEntries)
            {
                _cache.Clear();
            }
        }

        _cache[key] = new CachedEntry(value, expiresAtUtc);
    }

    /// <summary>
    /// Builds a caller-isolated key for endpoints whose output depends on caller session/branch-access rights.
    /// Returns null whenever auth was denied, unavailable, or lacks any caller credential.
    /// </summary>
    internal static string? BuildCallerScopedKey(HttpContext? http, Guid organizationId, string operation)
    {
        if (http is null || organizationId == Guid.Empty || IsAuthBlocked(http))
        {
            return null;
        }

        var credentialFingerprint = ComputeCallerCredentialFingerprint(http);
        if (credentialFingerprint is null)
        {
            return null;
        }

        return $"caller:{operation}:{organizationId:D}:{credentialFingerprint}";
    }

    /// <summary>
    /// Builds an org-scoped key ONLY when the current request has already passed POS Platform bearer/access
    /// verification for <paramref name="organizationId"/>; otherwise falls back to strict per-caller scoping.
    /// </summary>
    internal static string? BuildOrgVerifiedOrCallerKey(HttpContext? http, Guid organizationId, string operation)
    {
        if (http is null || organizationId == Guid.Empty || IsAuthBlocked(http))
        {
            return null;
        }

        if (http.Items.TryGetValue(PosAuthItems.ProductAccessAllowed, out var allowedObj)
            && allowedObj is true
            && http.Items.TryGetValue(PosAuthItems.OrganizationId, out var orgObj)
            && orgObj is Guid verifiedOrg
            && verifiedOrg == organizationId)
        {
            return $"org-verified:{operation}:{organizationId:D}";
        }

        return BuildCallerScopedKey(http, organizationId, operation);
    }

    private static bool IsAuthBlocked(HttpContext http) =>
        http.Items.ContainsKey(PosAuthItems.Denied)
        || http.Items.ContainsKey(PosAuthItems.IntrospectionUnavailable);

    private static string? ComputeCallerCredentialFingerprint(HttpContext http)
    {
        var req = http.Request;
        var sessionToken = PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(req) ?? string.Empty;
        var authHeader = req.Headers.Authorization.ToString();
        var devUser = req.Headers["X-Dev-Platform-User-Id"].ToString();
        var devActor = req.Headers[PosOrganizationHeaders.ActorHeaderName].ToString();
        var verifiedUser = http.Items.TryGetValue(PosAuthItems.UserId, out var u) && u is Guid uid
            ? uid.ToString("D")
            : string.Empty;

        if (string.IsNullOrWhiteSpace(sessionToken)
            && string.IsNullOrWhiteSpace(authHeader)
            && string.IsNullOrWhiteSpace(devUser)
            && string.IsNullOrWhiteSpace(devActor)
            && string.IsNullOrWhiteSpace(verifiedUser))
        {
            return null;
        }

        var composite = $"{sessionToken}|{authHeader}|{devUser}|{devActor}|{verifiedUser}";
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(composite));
        return Convert.ToHexString(bytes.AsSpan(0, 16)).ToLowerInvariant();
    }

    private sealed record CachedEntry(object Value, DateTimeOffset ExpiresAtUtc);
}
