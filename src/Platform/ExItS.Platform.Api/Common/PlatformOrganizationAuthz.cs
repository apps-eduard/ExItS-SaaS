using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Authorization;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Subscriptions;

namespace ExItS.Platform.Api.Common;

/// <summary>
/// Organization lifecycle authorization: Platform manage/view permissions, or trusted
/// organization Owner for permitted self-service profile/branding.
/// </summary>
internal sealed class PlatformOrganizationAuthz(
    PlatformAuthz authz,
    IOrganizationMembershipRepository memberships,
    IPlatformAuthorizationService authorizationService)
{
    public PlatformAuthz Inner => authz;

    public async Task<IResult?> EnsureCanListOrganizationsAsync(CancellationToken cancellationToken = default)
    {
        if (await HasPlatformPermissionAsync(PlatformPermission.ViewPortfolio, organizationId: null, cancellationToken)
                .ConfigureAwait(false)
            || await HasPlatformPermissionAsync(PlatformPermission.ManageOrganizations, organizationId: null, cancellationToken)
                .ConfigureAwait(false))
        {
            return null;
        }

        return await authz.EnsureAsync(
            PlatformPermission.ViewPortfolio,
            PlatformAuditActions.PlatformAccessChecked,
            nameof(PlatformOrganization),
            "list",
            cancellationToken: cancellationToken).ConfigureAwait(false);
    }

    public async Task<IResult?> EnsureCanViewOrganizationAsync(
        Guid organizationId,
        CancellationToken cancellationToken = default)
    {
        // Read paths allow any active membership in the target org. Do not require the Platform
        // session's SelectedOrganizationId to already match — Mobile binds product context via
        // Bearer first, and Org Summary then loads details with PlatformSession. Requiring a
        // pre-selected org context made membership-only sessions see "Could not load organization".
        if (await HasPlatformOrganizationDirectoryAccessAsync(organizationId, cancellationToken)
                .ConfigureAwait(false)
            || await HasTrustedActiveMembershipAsync(
                    organizationId,
                    governingAdminOnly: false,
                    requireSelectedOrganization: false,
                    cancellationToken)
                .ConfigureAwait(false))
        {
            return null;
        }

        return await authz.EnsureAsync(
            PlatformPermission.ViewPortfolio,
            PlatformAuditActions.PlatformAccessChecked,
            nameof(PlatformOrganization),
            organizationId.ToString("D"),
            organizationId,
            cancellationToken: cancellationToken).ConfigureAwait(false);
    }

    /// <summary>
    /// Platform Admin portfolio authority (not organization membership). Callers with this access
    /// should receive the full organization branch directory — staff branch-access scopes do not apply.
    /// </summary>
    public Task<bool> HasPlatformOrganizationDirectoryAccessAsync(
        Guid organizationId,
        CancellationToken cancellationToken = default) =>
        HasPlatformPortfolioOrManageOrganizationsAsync(organizationId, cancellationToken);

    private async Task<bool> HasPlatformPortfolioOrManageOrganizationsAsync(
        Guid? organizationId,
        CancellationToken cancellationToken) =>
        await HasPlatformPermissionAsync(PlatformPermission.ViewPortfolio, organizationId, cancellationToken)
            .ConfigureAwait(false)
        || await HasPlatformPermissionAsync(PlatformPermission.ManageOrganizations, organizationId, cancellationToken)
            .ConfigureAwait(false);

    public async Task<(IResult? Denied, bool IsPlatformManager)> EnsureCanEditOrganizationProfileAsync(
        Guid organizationId,
        string actionCode,
        CancellationToken cancellationToken = default)
    {
        if (await HasPlatformManageOrganizationsAsync(organizationId, cancellationToken).ConfigureAwait(false))
        {
            return (null, true);
        }

        if (await HasTrustedActiveMembershipAsync(
                    organizationId,
                    governingAdminOnly: false,
                    requireSelectedOrganization: true,
                    cancellationToken)
                .ConfigureAwait(false)
            && await HasOrganizationPermissionAsync(
                    organizationId,
                    OrganizationPermission.ManageProfile,
                    cancellationToken)
                .ConfigureAwait(false))
        {
            return (null, false);
        }

        // Owner/Administrator retain profile manage via built-in catalog (ManageProfile in All).
        if (await HasTrustedActiveMembershipAsync(
                    organizationId,
                    governingAdminOnly: true,
                    requireSelectedOrganization: true,
                    cancellationToken)
                .ConfigureAwait(false))
        {
            return (null, false);
        }

        var denied = await authz.EnsureAsync(
            PlatformPermission.ManageOrganizations,
            actionCode,
            nameof(PlatformOrganization),
            organizationId.ToString("D"),
            organizationId,
            cancellationToken: cancellationToken).ConfigureAwait(false);
        return (denied, false);
    }

    public Task<IResult?> EnsureCanManageOrganizationLifecycleAsync(
        Guid organizationId,
        string actionCode,
        CancellationToken cancellationToken = default) =>
        authz.EnsureAsync(
            PlatformPermission.ManageOrganizations,
            actionCode,
            nameof(PlatformOrganization),
            organizationId.ToString("D"),
            organizationId,
            cancellationToken: cancellationToken);

    /// <summary>
    /// Platform <see cref="PlatformPermission.ManageSubscriptions"/> or trusted organization Owner
    /// (commercial self-service for the selected organization context).
    /// </summary>
    public async Task<IResult?> EnsureCanManageOrganizationCommercialAsync(
        Guid organizationId,
        string actionCode,
        CancellationToken cancellationToken = default)
    {
        var denied = await authz.EnsureAsync(
            PlatformPermission.ManageSubscriptions,
            actionCode,
            nameof(Subscription),
            organizationId.ToString("D"),
            organizationId,
            cancellationToken: cancellationToken).ConfigureAwait(false);
        if (denied is null)
        {
            return null;
        }

        if (await HasTrustedActiveMembershipAsync(
                    organizationId,
                    governingAdminOnly: true,
                    requireSelectedOrganization: true,
                    cancellationToken)
                .ConfigureAwait(false))
        {
            return null;
        }

        return denied;
    }

    private async Task<bool> HasTrustedActiveMembershipAsync(
        Guid organizationId,
        bool governingAdminOnly,
        bool requireSelectedOrganization,
        CancellationToken cancellationToken)
    {
        var actor = authz.CurrentActor;
        if (actor.PlatformUserId is null)
        {
            return false;
        }

        // Mutations stay scoped to the selected organization context. Reads may authorize from
        // membership alone so Mobile Org Summary can load after product bind.
        if (requireSelectedOrganization
            && (actor.OrganizationId is null || actor.OrganizationId.Value != organizationId))
        {
            return false;
        }

        var membership = await memberships
            .FindActiveByUserAndOrganizationAsync(
                actor.PlatformUserId,
                PlatformOrganizationId.From(organizationId),
                cancellationToken)
            .ConfigureAwait(false);
        if (membership is null)
        {
            return false;
        }

        return !governingAdminOnly || OrganizationMembershipGuard.CanManageOrganizationStaff(membership.Role);
    }

    public Task<bool> HasPlatformManageOrganizationsAsync(
        Guid? organizationId,
        CancellationToken cancellationToken = default) =>
        HasPlatformPermissionAsync(PlatformPermission.ManageOrganizations, organizationId, cancellationToken);

    private async Task<bool> HasOrganizationPermissionAsync(
        Guid organizationId,
        string permission,
        CancellationToken cancellationToken)
    {
        var actor = authz.CurrentActor;
        if (actor.PlatformUserId is null)
        {
            return false;
        }

        if (actor.OrganizationId is null || actor.OrganizationId.Value != organizationId)
        {
            return false;
        }

        var membership = await memberships
            .FindActiveByUserAndOrganizationAsync(
                actor.PlatformUserId,
                PlatformOrganizationId.From(organizationId),
                cancellationToken)
            .ConfigureAwait(false);
        if (membership is null)
        {
            return false;
        }

        return OrganizationRolePermissionCatalog
            .GetPermissions(membership.Role)
            .Contains(permission);
    }

    private async Task<bool> HasPlatformPermissionAsync(
        string permission,
        Guid? organizationId,
        CancellationToken cancellationToken)
    {
        var actor = authz.CurrentActor;
        PlatformOrganizationId? orgId = organizationId.HasValue
            ? PlatformOrganizationId.From(organizationId.Value)
            : null;

        if (actor.PlatformUserId is not null)
        {
            return actor.CanExercisePlatformPermissions && await authorizationService
                .HasPermissionAsync(actor.PlatformUserId, permission, orgId, cancellationToken)
                .ConfigureAwait(false);
        }

        if (actor.ActorType == Domain.Audit.AuditActorType.DevelopmentOperator)
        {
            var perms = await authorizationService
                .ResolvePermissionsForActorAsync(actor, orgId, cancellationToken)
                .ConfigureAwait(false);
            return perms.Contains(permission);
        }

        return false;
    }
}
