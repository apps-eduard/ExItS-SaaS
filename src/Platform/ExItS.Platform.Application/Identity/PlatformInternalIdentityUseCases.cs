using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;

namespace ExItS.Platform.Application.Identity;

public sealed record InternalIdentityEligibilityDto(
    Guid IdentityId,
    string Status,
    bool Active,
    bool IsDisabled,
    bool EligibleForConsumer,
    string AccountClass,
    Guid? AccountProfileId,
    Guid? HomeOrganizationId,
    string? PublicUserId,
    string? QrPayload,
    string DisplayName,
    string? Email,
    string? Username,
    string? FirstName,
    string? LastName,
    string? Phone);

public sealed record InternalAuthorizedOrganizationDto(
    Guid OrganizationId,
    string OrganizationDisplayName);

public sealed record InternalUpdatePersonalIdentityRequest(
    string? DisplayName,
    string? FirstName,
    string? LastName,
    string? Phone);

public sealed record InternalResolvePublicUserRequest(
    Guid ActorUserIdentityId,
    string PublicUserIdOrQrPayload,
    string? Purpose = "personal_contact");

public sealed class GetInternalIdentityEligibility
{
    private readonly IPlatformUserRepository _users;
    private readonly IAccountProfileRepository _profiles;
    private readonly IPlatformRoleAssignmentRepository _roles;
    private readonly GetOrAssignPublicIdentity? _publicIdentity;

    public GetInternalIdentityEligibility(
        IPlatformUserRepository users,
        IAccountProfileRepository profiles,
        IPlatformRoleAssignmentRepository roles,
        GetOrAssignPublicIdentity? publicIdentity = null)
    {
        _users = users;
        _profiles = profiles;
        _roles = roles;
        _publicIdentity = publicIdentity;
    }

    public async Task<ApplicationResult<InternalIdentityEligibilityDto>> ExecuteAsync(
        PlatformUserId userId,
        CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (user is null)
        {
            return ApplicationResult<InternalIdentityEligibilityDto>.Failure(
                ApplicationErrorCodes.UserNotFound,
                "Identity was not found.");
        }

        var profiles = await _profiles.ListByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
        var activeRoles = await _roles.ListActiveByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);

        var (accountClass, accountProfileId, eligibleForConsumer) = ClassifyUser(user, profiles, activeRoles.Count > 0);
        var active = user.Status == AccountStatus.Active;
        var publicUserId = user.PublicUserId;
        string? qrPayload = null;
        if (eligibleForConsumer && string.IsNullOrWhiteSpace(publicUserId) && _publicIdentity is not null)
        {
            var assigned = await _publicIdentity.ExecuteAsync(user.Id, cancellationToken).ConfigureAwait(false);
            if (assigned.IsSuccess && assigned.Value is not null)
            {
                publicUserId = assigned.Value.PublicUserId;
                qrPayload = assigned.Value.QrPayload;
            }
        }

        qrPayload ??= string.IsNullOrWhiteSpace(publicUserId)
            ? null
            : PublicUserIdRules.BuildQrPayload(publicUserId);

        return ApplicationResult<InternalIdentityEligibilityDto>.Success(new InternalIdentityEligibilityDto(
            IdentityId: user.Id.Value,
            Status: user.Status.ToString(),
            Active: active,
            IsDisabled: !active,
            EligibleForConsumer: eligibleForConsumer,
            AccountClass: accountClass,
            AccountProfileId: accountProfileId,
            HomeOrganizationId: user.HomeOrganizationId?.Value,
            PublicUserId: publicUserId,
            QrPayload: qrPayload,
            DisplayName: user.DisplayName,
            Email: user.IsOrganizationScopedStaff ? null : user.NormalizedEmail,
            Username: user.Username,
            FirstName: user.FirstName,
            LastName: user.LastName,
            Phone: user.Phone));
    }

    internal static (string AccountClass, Guid? AccountProfileId, bool EligibleForConsumer) ClassifyUser(
        PlatformUser user,
        IReadOnlyList<AccountProfile> profiles,
        bool hasActivePlatformRole)
    {
        if (user.HomeOrganizationId is not null || user.IsOrganizationScopedStaff)
        {
            var orgProfile = profiles.FirstOrDefault(p => p.IsActive && p.AccountClass == AccountClass.Organization);
            return ("Organization", orgProfile?.Id.Value, false);
        }

        if (hasActivePlatformRole || profiles.Any(p => p.IsActive && p.AccountClass == AccountClass.Platform))
        {
            var platProfile = profiles.FirstOrDefault(p => p.IsActive && p.AccountClass == AccountClass.Platform);
            return ("Platform", platProfile?.Id.Value, false);
        }

        if (profiles.FirstOrDefault(p => p.IsActive && p.AccountClass == AccountClass.Personal) is { } personalProfile)
        {
            var eligible = user.Status == AccountStatus.Active && user.HomeOrganizationId is null;
            return ("Personal", personalProfile.Id.Value, eligible);
        }

        return ("Unassigned", null, false);
    }
}

public sealed class GetAuthorizedConsumerOrganizations
{
    private readonly IPlatformUserRepository _users;
    private readonly IAccountProfileRepository _profiles;
    private readonly IPlatformRoleAssignmentRepository _roles;
    private readonly IPlatformOrganizationRepository _organizations;
    private readonly IOrganizationMembershipRepository _memberships;
    private readonly ILinkedCustomerAppUserRepository _linkedCustomers;
    private readonly ICustomerLinkRequestRepository _linkRequests;

    public GetAuthorizedConsumerOrganizations(
        IPlatformUserRepository users,
        IAccountProfileRepository profiles,
        IPlatformRoleAssignmentRepository roles,
        IPlatformOrganizationRepository organizations,
        IOrganizationMembershipRepository memberships,
        ILinkedCustomerAppUserRepository linkedCustomers,
        ICustomerLinkRequestRepository linkRequests)
    {
        _users = users;
        _profiles = profiles;
        _roles = roles;
        _organizations = organizations;
        _memberships = memberships;
        _linkedCustomers = linkedCustomers;
        _linkRequests = linkRequests;
    }

    public async Task<ApplicationResult<IReadOnlyList<InternalAuthorizedOrganizationDto>>> ListAsync(
        PlatformUserId userId,
        CancellationToken cancellationToken = default)
    {
        var userGate = await EnsureEligiblePersonalUserAsync(userId, cancellationToken).ConfigureAwait(false);
        if (!userGate.IsSuccess)
        {
            return ApplicationResult<IReadOnlyList<InternalAuthorizedOrganizationDto>>.Failure(
                userGate.ErrorCode!,
                userGate.ErrorMessage!);
        }

        var orgIds = await CollectAuthorizedOrganizationIdsAsync(userId, cancellationToken).ConfigureAwait(false);
        var items = new List<InternalAuthorizedOrganizationDto>(orgIds.Count);
        foreach (var orgId in orgIds)
        {
            var org = await _organizations.GetByIdAsync(PlatformOrganizationId.From(orgId), cancellationToken).ConfigureAwait(false);
            if (org is not null && !string.IsNullOrWhiteSpace(org.DisplayName))
            {
                items.Add(new InternalAuthorizedOrganizationDto(org.Id.Value, org.DisplayName));
            }
        }

        items.Sort((a, b) => string.Compare(a.OrganizationDisplayName, b.OrganizationDisplayName, StringComparison.OrdinalIgnoreCase));
        return ApplicationResult<IReadOnlyList<InternalAuthorizedOrganizationDto>>.Success(items);
    }

    public async Task<ApplicationResult<InternalAuthorizedOrganizationDto>> GetByIdAsync(
        PlatformUserId userId,
        PlatformOrganizationId organizationId,
        CancellationToken cancellationToken = default)
    {
        var userGate = await EnsureEligiblePersonalUserAsync(userId, cancellationToken).ConfigureAwait(false);
        if (!userGate.IsSuccess)
        {
            return ApplicationResult<InternalAuthorizedOrganizationDto>.Failure(
                userGate.ErrorCode!,
                userGate.ErrorMessage!);
        }

        var org = await _organizations.GetByIdAsync(organizationId, cancellationToken).ConfigureAwait(false);
        if (org is null || string.IsNullOrWhiteSpace(org.DisplayName))
        {
            return ApplicationResult<InternalAuthorizedOrganizationDto>.Failure(
                ApplicationErrorCodes.OrganizationNotFound,
                "Organization was not found.");
        }

        var authorizedOrgIds = await CollectAuthorizedOrganizationIdsAsync(userId, cancellationToken).ConfigureAwait(false);
        if (!authorizedOrgIds.Contains(organizationId.Value))
        {
            return ApplicationResult<InternalAuthorizedOrganizationDto>.Failure(
                ApplicationErrorCodes.OrganizationNotFound,
                "Organization was not found.");
        }

        return ApplicationResult<InternalAuthorizedOrganizationDto>.Success(
            new InternalAuthorizedOrganizationDto(org.Id.Value, org.DisplayName));
    }

    private async Task<ApplicationResult<PlatformUser>> EnsureEligiblePersonalUserAsync(
        PlatformUserId userId,
        CancellationToken cancellationToken)
    {
        var user = await _users.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (user is null)
        {
            return ApplicationResult<PlatformUser>.Failure(
                ApplicationErrorCodes.UserNotFound,
                "Personal user was not found.");
        }

        var profiles = await _profiles.ListByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
        var activeRoles = await _roles.ListActiveByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
        var (_, _, eligible) = GetInternalIdentityEligibility.ClassifyUser(user, profiles, activeRoles.Count > 0);
        if (!eligible)
        {
            return ApplicationResult<PlatformUser>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Caller is not an active Personal identity.");
        }

        return ApplicationResult<PlatformUser>.Success(user);
    }

    private async Task<HashSet<Guid>> CollectAuthorizedOrganizationIdsAsync(
        PlatformUserId userId,
        CancellationToken cancellationToken)
    {
        var authorized = new HashSet<Guid>();

        var (linked, _) = await _linkedCustomers.ListActiveByUserAsync(userId, 0, 500, cancellationToken).ConfigureAwait(false);
        foreach (var item in linked)
        {
            authorized.Add(item.OrganizationId.Value);
        }

        var pending = await _linkRequests.ListPendingForTargetUserAsync(userId, cancellationToken).ConfigureAwait(false);
        foreach (var item in pending)
        {
            authorized.Add(item.OrganizationId.Value);
        }

        var resolved = await _linkRequests.ListResolvedForTargetUserAsync(userId, 500, cancellationToken).ConfigureAwait(false);
        foreach (var item in resolved)
        {
            authorized.Add(item.OrganizationId.Value);
        }

        var (memberships, _) = await _memberships.ListByUserAsync(userId, status: null, skip: 0, take: 500, cancellationToken).ConfigureAwait(false);
        foreach (var membership in memberships)
        {
            if (membership.Status != MembershipStatus.Removed)
            {
                authorized.Add(membership.OrganizationId.Value);
            }
        }

        var workplaces = await _users.ListStaffLinkedToPersonalUserAsync(userId, cancellationToken).ConfigureAwait(false);
        foreach (var staff in workplaces)
        {
            if (staff.HomeOrganizationId is not null)
            {
                authorized.Add(staff.HomeOrganizationId.Value);
            }
        }

        return authorized;
    }
}

public sealed class ResolveInternalPersonalPublicUser
{
    private readonly IPlatformUserRepository _users;
    private readonly IAccountProfileRepository _profiles;
    private readonly IPlatformRoleAssignmentRepository _roles;
    private readonly ResolvePublicUserId _resolvePublicUserId;

    public ResolveInternalPersonalPublicUser(
        IPlatformUserRepository users,
        IAccountProfileRepository profiles,
        IPlatformRoleAssignmentRepository roles,
        ResolvePublicUserId resolvePublicUserId)
    {
        _users = users;
        _profiles = profiles;
        _roles = roles;
        _resolvePublicUserId = resolvePublicUserId;
    }

    public async Task<ApplicationResult<ResolvedPublicUserDto>> ExecuteAsync(
        InternalResolvePublicUserRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.ActorUserIdentityId == Guid.Empty)
        {
            return ApplicationResult<ResolvedPublicUserDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Actor Personal user identity is required.");
        }

        var actorId = PlatformUserId.From(request.ActorUserIdentityId);
        var actor = await _users.GetByIdAsync(actorId, cancellationToken).ConfigureAwait(false);
        if (actor is null)
        {
            return ApplicationResult<ResolvedPublicUserDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Actor Personal user was not found.");
        }

        var actorProfiles = await _profiles.ListByUserAsync(actor.Id, cancellationToken).ConfigureAwait(false);
        var actorRoles = await _roles.ListActiveByUserAsync(actor.Id, cancellationToken).ConfigureAwait(false);
        var (_, _, actorEligible) = GetInternalIdentityEligibility.ClassifyUser(actor, actorProfiles, actorRoles.Count > 0);
        if (!actorEligible)
        {
            return ApplicationResult<ResolvedPublicUserDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Actor is not an eligible Personal identity.");
        }

        var purpose = string.IsNullOrWhiteSpace(request.Purpose)
            ? "personal_contact"
            : request.Purpose.Trim();
        if (!purpose.StartsWith("personal", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(purpose, "utang-people", StringComparison.OrdinalIgnoreCase))
        {
            purpose = "personal_contact";
        }

        return await _resolvePublicUserId
            .ExecuteAsync(actorId, new ResolvePublicUserIdRequest(request.PublicUserIdOrQrPayload, purpose), cancellationToken)
            .ConfigureAwait(false);
    }
}

public sealed class UpdateInternalPersonalIdentity
{
    private readonly IPlatformUserRepository _users;
    private readonly IAccountProfileRepository _profiles;
    private readonly IPlatformRoleAssignmentRepository _roles;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IAuditWriter _audit;
    private readonly GetOrAssignPublicIdentity? _publicIdentity;

    public UpdateInternalPersonalIdentity(
        IPlatformUserRepository users,
        IAccountProfileRepository profiles,
        IPlatformRoleAssignmentRepository roles,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IAuditWriter audit,
        GetOrAssignPublicIdentity? publicIdentity = null)
    {
        _users = users;
        _profiles = profiles;
        _roles = roles;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _audit = audit;
        _publicIdentity = publicIdentity;
    }

    public async Task<ApplicationResult<InternalIdentityEligibilityDto>> ExecuteAsync(
        PlatformUserId userId,
        InternalUpdatePersonalIdentityRequest request,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await _users.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
            if (user is null)
            {
                return ApplicationResult<InternalIdentityEligibilityDto>.Failure(
                    ApplicationErrorCodes.UserNotFound,
                    "Personal user was not found.");
            }

            var profiles = await _profiles.ListByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
            var activeRoles = await _roles.ListActiveByUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
            var (accountClass, accountProfileId, eligible) = GetInternalIdentityEligibility.ClassifyUser(user, profiles, activeRoles.Count > 0);
            if (!eligible)
            {
                return ApplicationResult<InternalIdentityEligibilityDto>.Failure(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "Caller is not an eligible Personal identity.");
            }

            user.UpdatePersonalIdentity(
                request.FirstName ?? user.FirstName,
                request.LastName ?? user.LastName,
                request.DisplayName ?? user.DisplayName,
                request.Phone ?? user.Phone,
                _clock.UtcNow);
            await _users.UpdateAsync(user, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

            await _audit.WriteAsync(
                $"platform-user:{user.Id.Value:D}",
                AuditActorType.PlatformUser,
                PlatformAuditActions.PlatformUserProfileUpdated,
                nameof(PlatformUser),
                user.Id.Value.ToString("D"),
                AuditOutcome.Succeeded,
                summary: "Personal identity updated via internal S2S contract.",
                cancellationToken: cancellationToken).ConfigureAwait(false);

            var publicUserId = user.PublicUserId;
            string? qrPayload = null;
            if (string.IsNullOrWhiteSpace(publicUserId) && _publicIdentity is not null)
            {
                var assigned = await _publicIdentity.ExecuteAsync(user.Id, cancellationToken).ConfigureAwait(false);
                if (assigned.IsSuccess && assigned.Value is not null)
                {
                    publicUserId = assigned.Value.PublicUserId;
                    qrPayload = assigned.Value.QrPayload;
                }
            }

            qrPayload ??= string.IsNullOrWhiteSpace(publicUserId)
                ? null
                : PublicUserIdRules.BuildQrPayload(publicUserId);

            return ApplicationResult<InternalIdentityEligibilityDto>.Success(new InternalIdentityEligibilityDto(
                IdentityId: user.Id.Value,
                Status: user.Status.ToString(),
                Active: true,
                IsDisabled: false,
                EligibleForConsumer: true,
                AccountClass: accountClass,
                AccountProfileId: accountProfileId,
                HomeOrganizationId: null,
                PublicUserId: publicUserId,
                QrPayload: qrPayload,
                DisplayName: user.DisplayName,
                Email: user.NormalizedEmail,
                Username: user.Username,
                FirstName: user.FirstName,
                LastName: user.LastName,
                Phone: user.Phone));
        }
        catch (DomainException ex)
        {
            return ApplicationResult<InternalIdentityEligibilityDto>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}
