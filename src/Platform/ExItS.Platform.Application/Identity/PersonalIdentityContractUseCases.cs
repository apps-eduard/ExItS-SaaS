using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Application.Identity;

public sealed record PersonalIdentityFieldsDto(
    Guid UserIdentityId,
    Guid AccountProfileId,
    string AccountClass,
    Guid? HomeOrganizationId,
    string Username,
    string DisplayName,
    string Email,
    string? PublicUserId,
    string? QrPayload,
    string? Phone,
    string? FirstName,
    string? LastName,
    string Status);

public sealed record UpdatePersonalIdentityFieldsRequest(
    string? DisplayName,
    string? FirstName,
    string? LastName,
    string? Phone);

/// <summary>
/// Authoritative Platform identity read/update contract for Personal accounts.
/// Persists only Platform-owned identity fields (<see cref="PlatformUser.DisplayName"/>,
/// <see cref="PlatformUser.FirstName"/>, <see cref="PlatformUser.LastName"/>, <see cref="PlatformUser.Phone"/>)
/// without reading or mutating Consumer-owned <c>personal_*</c> profile or address tables.
/// </summary>
public sealed class ManagePersonalIdentityFields(
    IPlatformUserRepository users,
    IAccountProfileRepository profiles,
    GetOrAssignPublicIdentity publicIdentity,
    IAuditWriter auditWriter,
    IPlatformUnitOfWork unitOfWork,
    IClock clock,
    IPlatformRoleAssignmentRepository? roles = null)
{
    public async Task<ApplicationResult<PersonalIdentityFieldsDto>> GetAsync(
        PlatformUserId userIdentityId,
        CancellationToken cancellationToken = default)
    {
        var (user, profile, failure) = await LoadPersonalActorAsync(userIdentityId, cancellationToken)
            .ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        return await BuildDtoAsync(user!, profile!, cancellationToken).ConfigureAwait(false);
    }

    public async Task<ApplicationResult<PersonalIdentityFieldsDto>> UpdateAsync(
        PlatformUserId userIdentityId,
        UpdatePersonalIdentityFieldsRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var (user, profile, failure) = await LoadPersonalActorAsync(userIdentityId, cancellationToken)
            .ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            user!.UpdatePersonalIdentity(
                request.FirstName ?? user.FirstName,
                request.LastName ?? user.LastName,
                request.DisplayName ?? user.DisplayName,
                request.Phone ?? user.Phone,
                clock.UtcNow);
        }
        catch (DomainException ex)
        {
            return ApplicationResult<PersonalIdentityFieldsDto>.Failure(ex.ErrorCode, ex.Message);
        }

        await users.UpdateAsync(user!, cancellationToken).ConfigureAwait(false);
        await unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        await auditWriter.WriteAsync(
            $"platform-user:{userIdentityId.Value:D}",
            AuditActorType.PlatformUser,
            PlatformAuditActions.PlatformUserProfileUpdated,
            nameof(PlatformUser),
            userIdentityId.Value.ToString("D"),
            AuditOutcome.Succeeded,
            summary: "Personal identity fields updated via Consumer contract.",
            cancellationToken: cancellationToken).ConfigureAwait(false);

        return await BuildDtoAsync(user!, profile!, cancellationToken).ConfigureAwait(false);
    }

    private async Task<(PlatformUser? User, AccountProfile? Profile, ApplicationResult<PersonalIdentityFieldsDto>? Failure)>
        LoadPersonalActorAsync(PlatformUserId userIdentityId, CancellationToken cancellationToken)
    {
        var user = await users.GetByIdAsync(userIdentityId, cancellationToken).ConfigureAwait(false);
        if (user is null || user.Status is not AccountStatus.Active)
        {
            return (null, null, ApplicationResult<PersonalIdentityFieldsDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Active Personal account is required."));
        }

        if (user.IsOrganizationScopedStaff || user.HomeOrganizationId is not null)
        {
            return (null, null, ApplicationResult<PersonalIdentityFieldsDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Organization-scoped accounts cannot use the Personal identity contract."));
        }

        if (roles is not null)
        {
            var activeRoles = await roles.ListActiveByUserAsync(userIdentityId, cancellationToken).ConfigureAwait(false);
            if (activeRoles.Count > 0)
            {
                return (null, null, ApplicationResult<PersonalIdentityFieldsDto>.Failure(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "Platform-role accounts cannot use the Personal identity contract."));
            }
        }

        var allProfiles = await profiles.ListByUserAsync(userIdentityId, cancellationToken).ConfigureAwait(false);
        if (allProfiles.Any(p => p.IsActive && p.AccountClass == AccountClass.Platform))
        {
            return (null, null, ApplicationResult<PersonalIdentityFieldsDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Platform accounts cannot use the Personal identity contract."));
        }

        var profile = allProfiles.FirstOrDefault(p => p.IsActive && p.AccountClass == AccountClass.Personal);
        if (profile is null)
        {
            return (null, null, ApplicationResult<PersonalIdentityFieldsDto>.Failure(
                ApplicationErrorCodes.AccountScopeDenied,
                "Active Personal account profile is required."));
        }

        return (user, profile, null);
    }

    private async Task<ApplicationResult<PersonalIdentityFieldsDto>> BuildDtoAsync(
        PlatformUser user,
        AccountProfile profile,
        CancellationToken cancellationToken)
    {
        var pubResult = await publicIdentity.ExecuteAsync(user.Id, cancellationToken).ConfigureAwait(false);
        var publicUserId = pubResult.IsSuccess ? pubResult.Value?.PublicUserId : user.PublicUserId;
        var qrPayload = pubResult.IsSuccess ? pubResult.Value?.QrPayload : null;

        return ApplicationResult<PersonalIdentityFieldsDto>.Success(new PersonalIdentityFieldsDto(
            user.Id.Value,
            profile.Id.Value,
            "Personal",
            user.HomeOrganizationId?.Value,
            user.Username,
            user.DisplayName,
            user.NormalizedEmail,
            publicUserId,
            qrPayload,
            user.Phone,
            user.FirstName,
            user.LastName,
            user.Status.ToString()));
    }
}
