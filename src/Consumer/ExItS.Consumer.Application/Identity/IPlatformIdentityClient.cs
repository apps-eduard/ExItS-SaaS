namespace ExItS.Consumer.Application.Identity;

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
    string? LastName = null);

public interface IPlatformIdentityClient
{
    Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default);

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

        var nextDisplay = request.DisplayName is null
            ? caller.DisplayName ?? string.Empty
            : request.DisplayName.Trim();
        if (string.IsNullOrWhiteSpace(nextDisplay))
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.Validation,
                "Display name is required.",
                400);
        }

        static string? NormalizeOptionalField(string? incoming, string? current) =>
            incoming is null ? current : (string.IsNullOrWhiteSpace(incoming) ? null : incoming.Trim());

        return ConsumerResult<PlatformPersonalIdentitySnapshot>.Success(new PlatformPersonalIdentitySnapshot(
            caller.UserId,
            caller.AccountProfileId ?? Guid.Empty,
            caller.Username ?? string.Empty,
            nextDisplay,
            caller.Email ?? string.Empty,
            caller.PublicUserId,
            caller.QrPayload,
            NormalizeOptionalField(request.Phone, caller.Phone),
            NormalizeOptionalField(request.FirstName, caller.FirstName),
            NormalizeOptionalField(request.LastName, caller.LastName)));
    }

    Task<bool> IsRecipientIdentityEligibleAsync(
        Guid identityId,
        string? knownPublicUserId,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(identityId != Guid.Empty);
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
