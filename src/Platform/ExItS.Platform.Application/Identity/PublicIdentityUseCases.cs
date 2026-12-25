using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Application.Identity;

public sealed record PublicIdentityDto(
    string PublicUserId,
    string QrPayload,
    string DisplayName,
    string Status);

public sealed record ResolvePublicUserIdRequest(
    string PublicUserIdOrQrPayload,
    string? Purpose = null);

public sealed record ResolvedPublicUserDto(
    string PublicUserId,
    Guid UserIdentityId,
    string DisplayName,
    string? MaskedEmail,
    string Status,
    bool IsSelf);

/// <summary>Ensures the caller has an immutable public ExItS ID and returns QR payload data.</summary>
public sealed class GetOrAssignPublicIdentity
{
    private readonly IPlatformUserRepository _users;
    private readonly IPublicUserIdGenerator _generator;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IAuditWriter _audit;

    public GetOrAssignPublicIdentity(
        IPlatformUserRepository users,
        IPublicUserIdGenerator generator,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IAuditWriter audit)
    {
        _users = users;
        _generator = generator;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _audit = audit;
    }

    public async Task<ApplicationResult<PublicIdentityDto>> ExecuteAsync(
        PlatformUserId userId,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var user = await _users.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
            if (user is null)
            {
                return ApplicationResult<PublicIdentityDto>.Failure(
                    ApplicationErrorCodes.UserNotFound,
                    "User was not found.");
            }

            if (string.IsNullOrWhiteSpace(user.PublicUserId))
            {
                var assigned = false;
                for (var attempt = 0; attempt < 8 && !assigned; attempt++)
                {
                    var candidate = await _generator.GenerateUniqueAsync(cancellationToken).ConfigureAwait(false);
                    user.AssignPublicUserId(candidate, _clock.UtcNow);
                    await _users.UpdateAsync(user, cancellationToken).ConfigureAwait(false);
                    try
                    {
                        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                        assigned = true;
                        await _audit.WriteAsync(
                            $"platform-user:{userId.Value:D}",
                            AuditActorType.PlatformUser,
                            PlatformAuditActions.PlatformUserPublicIdAssigned,
                            nameof(PlatformUser),
                            userId.Value.ToString("D"),
                            AuditOutcome.Succeeded,
                            summary: "Public ExItS ID assigned.",
                            cancellationToken: cancellationToken).ConfigureAwait(false);
                    }
                    catch
                    {
                        // Collision race — reload and retry with a new candidate.
                        user = await _users.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
                        if (user is null)
                        {
                            return ApplicationResult<PublicIdentityDto>.Failure(
                                ApplicationErrorCodes.UserNotFound,
                                "User was not found.");
                        }

                        if (!string.IsNullOrWhiteSpace(user.PublicUserId))
                        {
                            assigned = true;
                        }
                    }
                }

                if (string.IsNullOrWhiteSpace(user.PublicUserId))
                {
                    return ApplicationResult<PublicIdentityDto>.Failure(
                        ApplicationErrorCodes.ConcurrencyConflict,
                        "Could not allocate an ExItS ID.");
                }
            }

            return ApplicationResult<PublicIdentityDto>.Success(new PublicIdentityDto(
                user.PublicUserId!,
                PublicUserIdRules.BuildQrPayload(user.PublicUserId!),
                user.DisplayName,
                user.Status.ToString()));
        }
        catch (DomainException ex)
        {
            return ApplicationResult<PublicIdentityDto>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}

/// <summary>
/// Exact-match public ID lookup. Never supports partial search.
/// Returns a generic not-found for unknown/blocked identities to reduce enumeration.
/// </summary>
public sealed class ResolvePublicUserId
{
    private readonly IPlatformUserRepository _users;
    private readonly IAuditWriter _audit;
    private readonly IAccountProfileRepository? _profiles;
    private readonly IPlatformRoleAssignmentRepository? _roles;

    public ResolvePublicUserId(
        IPlatformUserRepository users,
        IAuditWriter audit,
        IAccountProfileRepository? profiles = null,
        IPlatformRoleAssignmentRepository? roles = null)
    {
        _users = users;
        _audit = audit;
        _profiles = profiles;
        _roles = roles;
    }

    public async Task<ApplicationResult<ResolvedPublicUserDto>> ExecuteAsync(
        PlatformUserId actorUserId,
        ResolvePublicUserIdRequest request,
        CancellationToken cancellationToken = default)
    {
        string normalized;
        try
        {
            normalized = PublicUserIdRules.TryExtractFromQrPayload(request.PublicUserIdOrQrPayload);
        }
        catch (DomainException)
        {
            return ApplicationResult<ResolvedPublicUserDto>.Failure(
                DomainErrorCodes.InvalidPublicUserId,
                "ExItS ID format is invalid.");
        }

        var purpose = string.IsNullOrWhiteSpace(request.Purpose)
            ? "unspecified"
            : request.Purpose.Trim().ToLowerInvariant();
        if (purpose.Length > 64)
        {
            purpose = purpose[..64];
        }

        var requiresPersonalTarget = purpose.StartsWith("personal", StringComparison.Ordinal)
            || purpose is "utang-people";

        var target = await _users.GetByPublicUserIdAsync(normalized, cancellationToken).ConfigureAwait(false);
        var targetEligible = target is not null && target.Status is AccountStatus.Active;
        if (targetEligible && requiresPersonalTarget)
        {
            targetEligible = await IsEligiblePersonalTargetAsync(target!, cancellationToken).ConfigureAwait(false);
        }

        await _audit.WriteAsync(
            $"platform-user:{actorUserId.Value:D}",
            AuditActorType.PlatformUser,
            PlatformAuditActions.PlatformUserPublicIdResolved,
            "public_user_id",
            normalized,
            targetEligible ? AuditOutcome.Succeeded : AuditOutcome.Denied,
            summary: $"purpose={purpose}",
            cancellationToken: cancellationToken).ConfigureAwait(false);

        // Generic not-found for missing, non-active, or scope-ineligible users (no existence leak).
        if (!targetEligible || target is null)
        {
            return ApplicationResult<ResolvedPublicUserDto>.Failure(
                ApplicationErrorCodes.UserNotFound,
                "No active user matched that ExItS ID.");
        }

        return ApplicationResult<ResolvedPublicUserDto>.Success(new ResolvedPublicUserDto(
            target.PublicUserId!,
            target.Id.Value,
            target.DisplayName,
            MaskEmail(target.NormalizedEmail),
            target.Status.ToString(),
            IsSelf: target.Id == actorUserId));
    }

    private async Task<bool> IsEligiblePersonalTargetAsync(PlatformUser target, CancellationToken cancellationToken)
    {
        if (target.HomeOrganizationId is not null || target.IsOrganizationScopedStaff)
        {
            return false;
        }

        if (_roles is not null)
        {
            var activeRoles = await _roles.ListActiveByUserAsync(target.Id, cancellationToken).ConfigureAwait(false);
            if (activeRoles.Count > 0)
            {
                return false;
            }
        }

        if (_profiles is not null)
        {
            var profiles = await _profiles.ListByUserAsync(target.Id, cancellationToken).ConfigureAwait(false);
            if (profiles.Any(p => p.IsActive && p.AccountClass == AccountClass.Platform))
            {
                return false;
            }

            if (!profiles.Any(p => p.IsActive && p.AccountClass == AccountClass.Personal))
            {
                return false;
            }
        }

        return true;
    }

    private static string MaskEmail(string normalizedEmail)
    {
        var at = normalizedEmail.IndexOf('@');
        if (at <= 1)
        {
            return "***";
        }

        return normalizedEmail[0] + "***" + normalizedEmail[at..];
    }
}
