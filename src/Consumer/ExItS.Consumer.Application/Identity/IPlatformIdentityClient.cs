namespace ExItS.Consumer.Application.Identity;

public sealed class PlatformIdentityUnavailableException : InvalidOperationException
{
    public PlatformIdentityUnavailableException(string message, Exception? innerException = null)
        : base(message, innerException)
    {
    }
}

public sealed class ConsumerCallerRateLimitedException(int retryAfterSeconds = 60)
    : InvalidOperationException("Too many invalid authentication attempts. Retry later.")
{
    public int RetryAfterSeconds { get; } = Math.Clamp(retryAfterSeconds, 1, 900);
}

public enum RecipientEligibilityStatus
{
    Ineligible = 0,
    Eligible = 1,
    TransientlyThrottled = 2
}

public readonly record struct RecipientEligibilityCheckResult(
    RecipientEligibilityStatus Status,
    TimeSpan? RetryAfter = null)
{
    public bool IsEligible => Status == RecipientEligibilityStatus.Eligible;
}

public enum BrowserAntiforgeryValidationStatus
{
    Valid = 0,
    Invalid = 1,
    Unauthorized = 2,
    Unavailable = 3
}

public sealed record ConsumerIdentitySnapshot(
    Guid IdentityId,
    string AccountClass,
    Guid? HomeOrganizationId,
    bool IsDisabled);

public sealed record ConsumerOrganizationSnapshot(
    Guid OrganizationId,
    string OrganizationDisplayName = "Business");

public sealed record ConsumerResolvedPublicUser(
    string PublicUserId,
    Guid UserIdentityId,
    string DisplayName,
    string? MaskedEmail,
    bool IsActive,
    bool IsSelf);

public sealed record UpdatePlatformPersonalIdentityRequest(
    string? DisplayName,
    string? FirstName,
    string? LastName,
    string? Phone);

public sealed record PlatformPersonalIdentitySnapshot(
    Guid UserIdentityId,
    Guid AccountProfileId,
    string Username,
    string DisplayName,
    string Email,
    string? PublicUserId,
    string? QrPayload,
    string? Phone,
    string? FirstName,
    string? LastName);

public sealed record PlatformCallerCredentials(
    string? BearerToken,
    string? CookieHeader,
    string? SessionTokenHeader = null,
    string? PlatformSessionToken = null,
    string? OriginalHost = null,
    string? AntiforgeryTokenHeader = null,
    string? AntiforgeryHeaderName = null)
{
    public IReadOnlyList<string> CookieSessionTokens { get; init; } = [];
    public string? SessionCookiePair { get; init; }
    public string? RawAntiforgeryCookieHeader { get; init; }
    public bool HasMalformedCredentialHeader { get; init; }
    public string ResolvedApplication { get; init; } = "legacy";
    public bool HasIsolatedHostsConfigured { get; init; }
    public bool IsDisallowedApplicationHost { get; init; }

    public bool HasSessionCredentials =>
        !string.IsNullOrWhiteSpace(CookieHeader)
        || !string.IsNullOrWhiteSpace(SessionTokenHeader)
        || !string.IsNullOrWhiteSpace(PlatformSessionToken);

    public bool HasAnyCredentials =>
        !string.IsNullOrWhiteSpace(BearerToken) || HasSessionCredentials;

    public bool IsBrowserCookieOnly =>
        !string.IsNullOrWhiteSpace(CookieHeader)
        && string.IsNullOrWhiteSpace(BearerToken)
        && string.IsNullOrWhiteSpace(SessionTokenHeader)
        && string.IsNullOrWhiteSpace(PlatformSessionToken);
}

public sealed record PlatformCallerSession(
    Guid UserId,
    Guid? AccountProfileId,
    string AccountClass,
    Guid? HomeOrganizationId,
    string? DisplayName,
    string? Email,
    string? Username,
    bool Active,
    string? PublicUserId = null,
    string? QrPayload = null,
    string? Phone = null,
    string? FirstName = null,
    string? LastName = null,
    string SessionApplication = "legacy");

public interface IPlatformIdentityClient
{
    Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default);

    Task<BrowserAntiforgeryValidationStatus> ValidateBrowserAntiforgeryAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(BrowserAntiforgeryValidationStatus.Unavailable);

    Task<ConsumerIdentitySnapshot?> GetIdentitySnapshotAsync(
        Guid identityId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default);

    Task<ConsumerOrganizationSnapshot?> GetOrganizationSnapshotAsync(
        Guid organizationId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyDictionary<Guid, string>> ListCallerOrganizationNamesAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyDictionary<Guid, string>>(new Dictionary<Guid, string>());

    Task<ConsumerResolvedPublicUser?> ResolvePublicUserAsync(
        string publicUserIdOrQrPayload,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default) =>
        Task.FromResult<ConsumerResolvedPublicUser?>(null);

    async Task<ConsumerResult<ConsumerResolvedPublicUser>> ResolvePublicUserDetailedAsync(
        string publicUserIdOrQrPayload,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var resolved = await ResolvePublicUserAsync(publicUserIdOrQrPayload, credentials, cancellationToken)
            .ConfigureAwait(false);
        return resolved is null
            ? ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.NotFound,
                "No Personal ExItS account matches that ExItS ID or QR code.",
                404)
            : ConsumerResult<ConsumerResolvedPublicUser>.Success(resolved);
    }

    async Task<ConsumerResult<PlatformPersonalIdentitySnapshot>> UpdatePersonalIdentityAsync(
        UpdatePlatformPersonalIdentityRequest request,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var caller = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        if (caller is null || !caller.Active || caller.UserId == Guid.Empty)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
            ConsumerErrorCodes.IdentityUnavailable,
            "Platform identity update is unavailable.",
            503);
    }

    /// <summary>
    /// Authoritative recipient eligibility check. Defaults to fail-closed (<c>false</c>)
    /// so unimplemented or unavailable identity clients never notify suspended or non-Personal accounts.
    /// </summary>
    Task<bool> IsRecipientIdentityEligibleAsync(
        Guid identityId,
        string? knownPublicUserId,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(false);

    /// <summary>
    /// Authoritative recipient eligibility check distinguishing transient S2S throttling (HTTP 429)
    /// from permanent/definitive ineligibility so transient rate limits never prematurely dead-letter
    /// legitimate reminders or to-dos while remaining strictly fail-closed.
    /// </summary>
    async Task<RecipientEligibilityCheckResult> CheckRecipientEligibilityAsync(
        Guid identityId,
        string? knownPublicUserId = null,
        CancellationToken cancellationToken = default)
    {
        var eligible = await IsRecipientIdentityEligibleAsync(identityId, knownPublicUserId, cancellationToken)
            .ConfigureAwait(false);
        return new RecipientEligibilityCheckResult(
            eligible ? RecipientEligibilityStatus.Eligible : RecipientEligibilityStatus.Ineligible);
    }
}

public sealed class ConsumerCallerContext
{
    public required Guid UserId { get; init; }
    public required Guid AccountProfileId { get; init; }
    public required string AccountClass { get; init; }
    public required ConsumerIdentitySnapshot Snapshot { get; init; }
    public string? DisplayName { get; init; }
    public string? Email { get; init; }
    public string? Username { get; init; }
    public string? PublicUserId { get; init; }
    public string? QrPayload { get; init; }
    public string? Phone { get; init; }
    public string? FirstName { get; init; }
    public string? LastName { get; init; }
}
