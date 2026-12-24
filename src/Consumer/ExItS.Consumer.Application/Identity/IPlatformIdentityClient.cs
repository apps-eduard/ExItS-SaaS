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

public sealed record PlatformCallerCredentials(
    string? BearerToken,
    string? CookieHeader,
    string? SessionTokenHeader = null,
    string? PlatformSessionToken = null,
    string? OriginalHost = null)
{
    public bool HasSessionCredentials =>
        !string.IsNullOrWhiteSpace(CookieHeader)
        || !string.IsNullOrWhiteSpace(SessionTokenHeader)
        || !string.IsNullOrWhiteSpace(PlatformSessionToken);

    public bool HasAnyCredentials =>
        !string.IsNullOrWhiteSpace(BearerToken) || HasSessionCredentials;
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
