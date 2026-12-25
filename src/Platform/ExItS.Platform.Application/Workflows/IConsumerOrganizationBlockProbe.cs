namespace ExItS.Platform.Application.Workflows;

/// <summary>
/// Authoritative Consumer active-block lookup. Callers fail closed when the probe is unavailable.
/// </summary>
public interface IConsumerOrganizationBlockProbe
{
    Task<bool> IsOrganizationBlockedAsync(
        Guid personalUserIdentityId,
        Guid organizationId,
        CancellationToken cancellationToken = default);
}
