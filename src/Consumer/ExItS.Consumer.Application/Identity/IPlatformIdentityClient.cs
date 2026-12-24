namespace ExItS.Consumer.Application.Identity;

public sealed record ConsumerIdentitySnapshot(
    Guid IdentityId,
    string AccountClass,
    Guid? HomeOrganizationId,
    bool IsDisabled);

public sealed record ConsumerOrganizationSnapshot(Guid OrganizationId);

public sealed record PlatformCallerCredentials(string? BearerToken, string? CookieHeader);

public sealed record PlatformCallerSession(
    Guid UserId,
    Guid? AccountProfileId,
    string AccountClass,
    Guid? HomeOrganizationId,
    string? DisplayName,
    string? Email,
    string? Username,
    bool Active);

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
}
