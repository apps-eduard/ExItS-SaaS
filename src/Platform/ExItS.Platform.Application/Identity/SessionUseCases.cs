using System.Security.Cryptography;
using System.Text;
using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.LocalValidation;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using Microsoft.Extensions.Options;

namespace ExItS.Platform.Application.Identity;

public sealed class LoginPlatformUser
{
    private readonly IPlatformUserRepository _users;
    private readonly IPlatformUserCredentialRepository _credentials;
    private readonly IPlatformAuthSessionRepository _sessions;
    private readonly IOrganizationMembershipRepository _memberships;
    private readonly IPlatformOrganizationRepository _organizations;
    private readonly IOrganizationContextPreferenceRepository _orgPreferences;
    private readonly EnsureAccountProfilesForUser _ensureProfiles;
    private readonly IPlatformPasswordHasher _hasher;
    private readonly IPlatformSessionTokenService _tokens;
    private readonly IAuditWriter _auditWriter;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly PlatformLockoutOptions _lockout;
    private readonly PlatformSessionOptions _sessionOptions;
    private readonly IPlatformMfaReadinessService _mfa;
    private readonly LocalValidationOptions _localValidation;
    private readonly IPlatformRequestApplication? _requestApplication;
    private readonly IAccountProfileRepository? _profiles;

    public LoginPlatformUser(
        IPlatformUserRepository users,
        IPlatformUserCredentialRepository credentials,
        IPlatformAuthSessionRepository sessions,
        IOrganizationMembershipRepository memberships,
        IPlatformOrganizationRepository organizations,
        IOrganizationContextPreferenceRepository orgPreferences,
        EnsureAccountProfilesForUser ensureProfiles,
        IPlatformPasswordHasher hasher,
        IPlatformSessionTokenService tokens,
        IAuditWriter auditWriter,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IOptions<PlatformLockoutOptions> lockout,
        IOptions<PlatformSessionOptions> sessionOptions,
        IPlatformMfaReadinessService mfa,
        IOptions<LocalValidationOptions> localValidation,
        IPlatformRequestApplication? requestApplication = null,
        IAccountProfileRepository? profiles = null)
    {
        _requestApplication = requestApplication;
        _profiles = profiles;
        _users = users;
        _credentials = credentials;
        _sessions = sessions;
        _memberships = memberships;
        _organizations = organizations;
        _orgPreferences = orgPreferences;
        _ensureProfiles = ensureProfiles;
        _hasher = hasher;
        _tokens = tokens;
        _auditWriter = auditWriter;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _lockout = lockout.Value;
        _sessionOptions = sessionOptions.Value;
        _mfa = mfa;
        _localValidation = localValidation.Value;
    }

    public async Task<ApplicationResult<PlatformLoginResultDto>> ExecuteAsync(
        string? usernameOrEmail,
        string? password,
        string? ipAddress,
        string? userAgent,
        CancellationToken cancellationToken = default)
    {
        var utcNow = _clock.UtcNow;
        var identifier = (usernameOrEmail ?? string.Empty).Trim();
        if (identifier.Length == 0 || string.IsNullOrEmpty(password))
        {
            await WriteLoginFailedAsync(null, cancellationToken).ConfigureAwait(false);
            return LoginFailedResult();
        }

        // Public Admin login is email-only. Username lookup remains for Local Validation / API tooling.
        PlatformUser? user = null;
        try
        {
            if (identifier.Contains('@', StringComparison.Ordinal))
            {
                var normalizedEmail = PlatformUser.NormalizeEmail(identifier);
                user = await _users.GetByNormalizedEmailAsync(normalizedEmail, cancellationToken).ConfigureAwait(false);
            }
            else
            {
                var (_, normalizedUsername) = PlatformUser.NormalizeUsername(identifier);
                user = await _users.GetByNormalizedUsernameAsync(normalizedUsername, cancellationToken).ConfigureAwait(false);
            }
        }
        catch (DomainException)
        {
            await WriteLoginFailedAsync(
                null,
                cancellationToken,
                ApplicationErrorCodes.UserNotFound,
                "No account found for that email or username.").ConfigureAwait(false);
            return UserNotFoundResult();
        }

        if (user is null)
        {
            await WriteLoginFailedAsync(
                null,
                cancellationToken,
                ApplicationErrorCodes.UserNotFound,
                "No account found for that email or username.").ConfigureAwait(false);
            return UserNotFoundResult();
        }

        if (user.Status is not AccountStatus.Active)
        {
            await WriteLoginFailedAsync(
                user.Id,
                cancellationToken,
                ApplicationErrorCodes.AccountNotEligibleForLogin,
                "Account is not eligible for login.").ConfigureAwait(false);
            return ApplicationResult<PlatformLoginResultDto>.Failure(
                ApplicationErrorCodes.AccountNotEligibleForLogin,
                "Account is not eligible for login.");
        }

        var credential = await _credentials.GetByUserIdAsync(user.Id, cancellationToken).ConfigureAwait(false);
        if (credential is null || !credential.SupportsPasswordLogin)
        {
            await WriteLoginFailedAsync(user.Id, cancellationToken).ConfigureAwait(false);
            return LoginFailedResult();
        }

        if (credential.IsLockedOut(utcNow))
        {
            await WriteLoginFailedAsync(
                user.Id,
                cancellationToken,
                ApplicationErrorCodes.CredentialLockedOut,
                "Credential is locked out.").ConfigureAwait(false);
            return ApplicationResult<PlatformLoginResultDto>.Failure(
                ApplicationErrorCodes.CredentialLockedOut,
                "Credential is locked out.");
        }

        var verification = _hasher.VerifyHashedPassword(credential.PasswordHash, password);
        var localValidationSharedPassword =
            _localValidation.Enabled
            && !string.IsNullOrWhiteSpace(_localValidation.SharedPassword)
            && _localValidation.SharedPassword.Length >= 12
            && string.Equals(password, _localValidation.SharedPassword, StringComparison.Ordinal);

        if (verification == PlatformPasswordVerificationResult.Failed && !localValidationSharedPassword)
        {
            credential.RegisterFailedAccess(
                _lockout.MaxFailedAccessAttempts,
                TimeSpan.FromMinutes(Math.Max(1, _lockout.LockoutMinutes)),
                utcNow);
            await _credentials.UpdateAsync(credential, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            await WriteLoginFailedAsync(user.Id, cancellationToken).ConfigureAwait(false);

            if (credential.IsLockedOut(_clock.UtcNow))
            {
                await _auditWriter.WriteAsync(
                    $"platform-user:{user.Id.Value:D}",
                    AuditActorType.PlatformUser,
                    PlatformAuditActions.PlatformAuthLockoutStarted,
                    nameof(PlatformUserCredential),
                    user.Id.Value.ToString("D"),
                    AuditOutcome.Denied,
                    summary: "Credential lockout started after failed login attempts.",
                    cancellationToken: cancellationToken).ConfigureAwait(false);

                return ApplicationResult<PlatformLoginResultDto>.Failure(
                    ApplicationErrorCodes.CredentialLockedOut,
                    "Credential is locked out.");
            }

            return PasswordIncorrectResult();
        }

        if (verification == PlatformPasswordVerificationResult.SuccessRehashNeeded)
        {
            credential.ReplacePasswordHash(_hasher.HashPassword(password), _hasher.Algorithm, utcNow);
        }

        credential.RegisterSuccessfulAccess(utcNow);
        await _credentials.UpdateAsync(credential, cancellationToken).ConfigureAwait(false);

        var defaultProfile = await _ensureProfiles
            .ExecuteAsync(user.Id, preferredClass: null, cancellationToken: cancellationToken)
            .ConfigureAwait(false);
        var application = _requestApplication?.Current;
        var profile = await PlatformApplicationProfileSelector
            .SelectAsync(application, defaultProfile, _profiles, cancellationToken)
            .ConfigureAwait(false);
        if (profile is null)
        {
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            await WriteLoginFailedAsync(
                user.Id,
                cancellationToken,
                ApplicationErrorCodes.AccountProfileNotAvailable,
                $"Account has no profile for the '{application}' application.").ConfigureAwait(false);
            return ApplicationResult<PlatformLoginResultDto>.Failure(
                ApplicationErrorCodes.AccountProfileNotAvailable,
                "This account cannot sign in to this application.");
        }

        var opaqueToken = _tokens.CreateSessionToken(application);
        var tokenHash = _tokens.HashToken(opaqueToken);
        var idle = TimeSpan.FromMinutes(Math.Max(1, _sessionOptions.IdleTimeoutMinutes));
        var absolute = TimeSpan.FromHours(Math.Max(1, _sessionOptions.AbsoluteLifetimeHours));
        var session = PlatformAuthSession.Create(
            user.Id,
            profile.Id,
            profile.AccountClass,
            tokenHash,
            credential.SecurityStamp,
            utcNow,
            idle,
            absolute,
            ipAddress,
            HashUserAgent(userAgent));

        await _sessions.AddAsync(session, cancellationToken).ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        Guid? orgId = null;
        string? orgName = null;
        var selectionState = "None";
        var activeCount = 0;
        if (profile.AccountClass is AccountClass.Organization)
        {
            (orgId, orgName, selectionState, activeCount) = await OrganizationContextResolver
                .ResolveAsync(
                    session,
                    _memberships,
                    _organizations,
                    _sessions,
                    _unitOfWork,
                    cancellationToken,
                    _orgPreferences,
                    utcNow,
                    user.HomeOrganizationId)
                .ConfigureAwait(false);
        }

        await _auditWriter.WriteAsync(
            $"platform-user:{user.Id.Value:D}",
            AuditActorType.PlatformUser,
            PlatformAuditActions.PlatformAuthLoginSucceeded,
            nameof(PlatformAuthSession),
            session.Id.Value.ToString("D"),
            AuditOutcome.Succeeded,
            organizationId: session.SelectedOrganizationId,
            summary: $"Browser session established for {profile.AccountClass} account profile (token/password not recorded).",
            cancellationToken: cancellationToken).ConfigureAwait(false);

        var mfa = await _mfa.GetForUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
        return ApplicationResult<PlatformLoginResultDto>.Success(new PlatformLoginResultDto(
            opaqueToken,
            session.Id.Value,
            user.Id.Value,
            user.Username,
            user.DisplayName,
            user.NormalizedEmail,
            session.ExpiresAtUtc,
            session.AbsoluteExpiresAtUtc,
            orgId,
            orgName,
            selectionState,
            activeCount,
            mfa,
            profile.Id.Value,
            profile.AccountClass.ToString(),
            session.AllowedScope.ToString(),
            user.HomeOrganizationId?.Value,
            OrganizationContextLocked: user.IsOrganizationScopedStaff));
    }

    private static ApplicationResult<PlatformLoginResultDto> LoginFailedResult() =>
        ApplicationResult<PlatformLoginResultDto>.Failure(
            ApplicationErrorCodes.LoginFailed,
            "Invalid email or password.");

    private static ApplicationResult<PlatformLoginResultDto> UserNotFoundResult() =>
        ApplicationResult<PlatformLoginResultDto>.Failure(
            ApplicationErrorCodes.UserNotFound,
            "No account found for that email or username.");

    private static ApplicationResult<PlatformLoginResultDto> PasswordIncorrectResult() =>
        ApplicationResult<PlatformLoginResultDto>.Failure(
            ApplicationErrorCodes.PasswordInvalid,
            "Incorrect password.");

    private async Task WriteLoginFailedAsync(
        PlatformUserId? userId,
        CancellationToken cancellationToken,
        string? errorCode = null,
        string? detail = null)
    {
        await _auditWriter.WriteAsync(
            userId is null ? "anonymous" : $"platform-user:{userId.Value:D}",
            userId is null ? AuditActorType.System : AuditActorType.PlatformUser,
            PlatformAuditActions.PlatformAuthLoginFailed,
            nameof(PlatformUser),
            userId?.Value.ToString("D") ?? "unknown",
            AuditOutcome.Denied,
            summary: detail ?? "Login failed (credentials not recorded).",
            reason: errorCode ?? ApplicationErrorCodes.LoginFailed,
            cancellationToken: cancellationToken).ConfigureAwait(false);
    }

    private static string? HashUserAgent(string? userAgent)
    {
        if (string.IsNullOrWhiteSpace(userAgent))
        {
            return null;
        }

        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(userAgent.Trim()));
        return Convert.ToHexString(hash);
    }
}

public sealed class LogoutPlatformSession
{
    private readonly IPlatformAuthSessionRepository _sessions;
    private readonly IAuditWriter _auditWriter;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IPlatformSessionTokenService _tokens;

    public LogoutPlatformSession(
        IPlatformAuthSessionRepository sessions,
        IAuditWriter auditWriter,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IPlatformSessionTokenService tokens)
    {
        _sessions = sessions;
        _auditWriter = auditWriter;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _tokens = tokens;
    }

    public async Task<ApplicationResult<bool>> ExecuteAsync(
        string? opaqueToken,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(opaqueToken))
        {
            return ApplicationResult<bool>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        var session = await _sessions
            .GetByTokenHashAsync(_tokens.HashToken(opaqueToken), cancellationToken)
            .ConfigureAwait(false);
        if (session is null)
        {
            return ApplicationResult<bool>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        var utcNow = _clock.UtcNow;
        session.Revoke(utcNow);
        await _sessions.UpdateAsync(session, cancellationToken).ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        await _auditWriter.WriteAsync(
            $"platform-user:{session.UserId.Value:D}",
            AuditActorType.PlatformUser,
            PlatformAuditActions.PlatformAuthLogout,
            nameof(PlatformAuthSession),
            session.Id.Value.ToString("D"),
            AuditOutcome.Succeeded,
            summary: "Platform User browser session revoked (token not recorded).",
            cancellationToken: cancellationToken).ConfigureAwait(false);

        return ApplicationResult<bool>.Success(true);
    }
}

public sealed class ValidateAndRenewPlatformSession
{
    private readonly IPlatformUserRepository _users;
    private readonly IPlatformUserCredentialRepository _credentials;
    private readonly IPlatformAuthSessionRepository _sessions;
    private readonly IOrganizationMembershipRepository _memberships;
    private readonly IPlatformOrganizationRepository _organizations;
    private readonly IOrganizationContextPreferenceRepository _orgPreferences;
    private readonly IPlatformSessionTokenService _tokens;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly PlatformSessionOptions _sessionOptions;
    private readonly IPlatformMfaReadinessService _mfa;

    public ValidateAndRenewPlatformSession(
        IPlatformUserRepository users,
        IPlatformUserCredentialRepository credentials,
        IPlatformAuthSessionRepository sessions,
        IOrganizationMembershipRepository memberships,
        IPlatformOrganizationRepository organizations,
        IOrganizationContextPreferenceRepository orgPreferences,
        IPlatformSessionTokenService tokens,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IOptions<PlatformSessionOptions> sessionOptions,
        IPlatformMfaReadinessService mfa)
    {
        _users = users;
        _credentials = credentials;
        _sessions = sessions;
        _memberships = memberships;
        _organizations = organizations;
        _orgPreferences = orgPreferences;
        _tokens = tokens;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _sessionOptions = sessionOptions.Value;
        _mfa = mfa;
    }

    public async Task<ApplicationResult<PlatformAuthSessionInfoDto>> ExecuteAsync(
        string? opaqueToken,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(opaqueToken))
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        var utcNow = _clock.UtcNow;
        var session = await _sessions
            .GetByTokenHashAsync(_tokens.HashToken(opaqueToken), cancellationToken)
            .ConfigureAwait(false);
        if (session is null)
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        if (session.RevokedAtUtc is not null)
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        if (session.ExpiresAtUtc <= utcNow || session.AbsoluteExpiresAtUtc <= utcNow)
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionExpired,
                "Session has expired.");
        }

        var user = await _users.GetByIdAsync(session.UserId, cancellationToken).ConfigureAwait(false);
        if (user is null || user.Status is not AccountStatus.Active)
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        var credential = await _credentials.GetByUserIdAsync(user.Id, cancellationToken).ConfigureAwait(false);
        if (credential is null
            || !string.Equals(credential.SecurityStamp, session.SecurityStampAtIssue, StringComparison.Ordinal))
        {
            return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                ApplicationErrorCodes.SessionInvalid,
                "Session is invalid.");
        }

        if (_sessionOptions.SlidingRenewal
            && ShouldPersistSlidingRenewal(session.LastActivityAtUtc, utcNow, _sessionOptions.SlidingRenewalPersistSeconds))
        {
            var idle = TimeSpan.FromMinutes(Math.Max(1, _sessionOptions.IdleTimeoutMinutes));
            session.RecordActivity(utcNow, idle);
            await _sessions.UpdateAsync(session, cancellationToken).ConfigureAwait(false);
            try
            {
                await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (PersistenceConflictException)
            {
                // Another request already renewed this session (optimistic xmin). Reload and
                // authenticate if still valid — do not fail the request for a lost activity write.
                var refreshed = await _sessions
                    .GetByTokenHashAsync(session.TokenHash, cancellationToken)
                    .ConfigureAwait(false);
                if (refreshed is null || refreshed.RevokedAtUtc is not null)
                {
                    return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                        ApplicationErrorCodes.SessionInvalid,
                        "Session is invalid.");
                }

                if (refreshed.ExpiresAtUtc <= utcNow || refreshed.AbsoluteExpiresAtUtc <= utcNow)
                {
                    return ApplicationResult<PlatformAuthSessionInfoDto>.Failure(
                        ApplicationErrorCodes.SessionExpired,
                        "Session has expired.");
                }

                session = refreshed;
            }
        }

        Guid? orgId = null;
        string? orgName = null;
        var selectionState = OrganizationSelectionStates.None;
        var activeCount = 0;
        if (session.AccountClass is AccountClass.Organization)
        {
            (orgId, orgName, selectionState, activeCount) = await OrganizationContextResolver
                .ResolveAsync(
                    session,
                    _memberships,
                    _organizations,
                    _sessions,
                    _unitOfWork,
                    cancellationToken,
                    _orgPreferences,
                    utcNow,
                    user.HomeOrganizationId)
                .ConfigureAwait(false);
        }

        var mfa = await _mfa.GetForUserAsync(user.Id, cancellationToken).ConfigureAwait(false);
        return ApplicationResult<PlatformAuthSessionInfoDto>.Success(new PlatformAuthSessionInfoDto(
            session.Id.Value,
            user.Id.Value,
            user.Username,
            user.DisplayName,
            user.NormalizedEmail,
            session.ExpiresAtUtc,
            session.AbsoluteExpiresAtUtc,
            session.LastActivityAtUtc,
            orgId,
            orgName,
            selectionState,
            activeCount,
            mfa,
            session.AccountProfileId.Value,
            session.AccountClass.ToString(),
            session.AllowedScope.ToString(),
            user.HomeOrganizationId?.Value,
            OrganizationContextLocked: user.IsOrganizationScopedStaff));
    }

    internal static bool ShouldPersistSlidingRenewal(
        DateTimeOffset lastActivityAtUtc,
        DateTimeOffset utcNow,
        int persistSeconds)
    {
        if (persistSeconds <= 0)
        {
            return true;
        }

        return utcNow - lastActivityAtUtc >= TimeSpan.FromSeconds(persistSeconds);
    }
}
