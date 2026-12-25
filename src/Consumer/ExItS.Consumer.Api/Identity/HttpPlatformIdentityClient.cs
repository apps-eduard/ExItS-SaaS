using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Consumer.Api.Security;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

public sealed class HttpPlatformIdentityClient(
    HttpClient http,
    IConfiguration configuration,
    IHttpContextAccessor? httpContextAccessor = null,
    ConsumerBearerIntrospectionGuard? bearerGuard = null,
    IHostEnvironment? hostEnvironment = null) : IPlatformIdentityClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private static readonly ConsumerBearerIntrospectionGuard DefaultBearerGuard = new();

    public async Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (credentials.IsDisallowedApplicationHost
            || credentials.HasMalformedCredentialHeader
            || credentials.CookieSessionTokens.Count > 1)
        {
            return InactiveSession();
        }

        var hasHeaderSession = !string.IsNullOrWhiteSpace(credentials.SessionTokenHeader);
        var hasPlatformSessionAuth = !string.IsNullOrWhiteSpace(credentials.PlatformSessionToken);
        var hasBearer = !string.IsNullOrWhiteSpace(credentials.BearerToken);
        var cookieToken = credentials.CookieSessionTokens.Count == 1 ? credentials.CookieSessionTokens[0] : null;
        var hasCookie = !string.IsNullOrWhiteSpace(cookieToken);

        if (!hasHeaderSession && !hasPlatformSessionAuth && !hasBearer && !hasCookie)
        {
            return InactiveSession();
        }

        try
        {
            PlatformCallerSession? explicitSession = null;

            if (hasHeaderSession)
            {
                if (!ConsumerApplicationCodes.IsSessionTokenAllowedOnConsumerHost(
                        credentials.SessionTokenHeader,
                        credentials.ResolvedApplication,
                        credentials.HasIsolatedHostsConfigured))
                {
                    return InactiveSession();
                }

                explicitSession = await ValidateSingleSessionTokenAsync(
                        credentials.SessionTokenHeader!,
                        cookiePair: null,
                        credentials.OriginalHost,
                        credentials.ResolvedApplication,
                        credentials.HasIsolatedHostsConfigured,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (explicitSession is null)
                {
                    return null;
                }

                if (!explicitSession.Active)
                {
                    return InactiveSession();
                }
            }

            if (hasPlatformSessionAuth)
            {
                if (!ConsumerApplicationCodes.IsSessionTokenAllowedOnConsumerHost(
                        credentials.PlatformSessionToken,
                        credentials.ResolvedApplication,
                        credentials.HasIsolatedHostsConfigured))
                {
                    return InactiveSession();
                }

                var authHeaderSession = await ValidateSingleSessionTokenAsync(
                        credentials.PlatformSessionToken!,
                        cookiePair: null,
                        credentials.OriginalHost,
                        credentials.ResolvedApplication,
                        credentials.HasIsolatedHostsConfigured,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (authHeaderSession is null)
                {
                    return null;
                }

                if (!authHeaderSession.Active)
                {
                    return InactiveSession();
                }

                if (explicitSession is not null && explicitSession.UserId != authHeaderSession.UserId)
                {
                    return InactiveSession();
                }

                explicitSession ??= authHeaderSession;
            }

            PlatformCallerSession? bearerSession = null;
            if (hasBearer)
            {
                bearerSession = await ValidateBearerTokenAsync(
                        credentials.BearerToken!,
                        credentials.OriginalHost,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (bearerSession is null)
                {
                    return null;
                }

                if (!bearerSession.Active)
                {
                    return InactiveSession();
                }

                if (explicitSession is not null && explicitSession.UserId != bearerSession.UserId)
                {
                    return InactiveSession();
                }
            }

            if (hasCookie)
            {
                var cookieAllowed = ConsumerApplicationCodes.IsSessionTokenAllowedOnConsumerHost(
                    cookieToken,
                    credentials.ResolvedApplication,
                    credentials.HasIsolatedHostsConfigured);
                if (!cookieAllowed)
                {
                    // Foreign session token stuffed into a Consumer cookie is always rejected.
                    return InactiveSession();
                }

                var cookiePair = credentials.SessionCookiePair ?? $".ExItS.Consumer.Session={cookieToken}";
                var cookieSession = await ValidateSingleSessionTokenAsync(
                        cookieToken!,
                        cookiePair,
                        credentials.OriginalHost,
                        credentials.ResolvedApplication,
                        credentials.HasIsolatedHostsConfigured,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (cookieSession is null)
                {
                    return null;
                }

                if (cookieSession.Active)
                {
                    if (explicitSession is not null && cookieSession.UserId != explicitSession.UserId)
                    {
                        return InactiveSession();
                    }

                    if (bearerSession is not null && cookieSession.UserId != bearerSession.UserId)
                    {
                        return InactiveSession();
                    }

                    if (bearerSession is not null && !string.Equals(bearerSession.AccountClass, "Personal", StringComparison.Ordinal))
                    {
                        return bearerSession;
                    }

                    return cookieSession;
                }

                // Expired/revoked leftover browser session cookie: match ExItS.Platform.Api behavior.
                // If an explicit Bearer or session header was validated active above, authenticate via that explicit token;
                // otherwise reject 401 Unauthorized.
                return bearerSession ?? explicitSession ?? InactiveSession();
            }

            if (bearerSession is not null && explicitSession is not null)
            {
                return !string.Equals(bearerSession.AccountClass, "Personal", StringComparison.Ordinal)
                    ? bearerSession
                    : explicitSession;
            }

            return bearerSession ?? explicitSession ?? InactiveSession();
        }
        catch (PlatformIdentityUnavailableException)
        {
            throw;
        }
        catch (ConsumerCallerRateLimitedException)
        {
            throw;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
        {
            return null;
        }
    }

    public async Task<BrowserAntiforgeryValidationStatus> ValidateBrowserAntiforgeryAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(credentials.CookieHeader)
            || string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader))
        {
            return BrowserAntiforgeryValidationStatus.Invalid;
        }

        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, "api/v1/platform/antiforgery/validate");
            if (!string.IsNullOrWhiteSpace(credentials.OriginalHost))
            {
                request.Headers.Host = credentials.OriginalHost;
            }

            request.Headers.TryAddWithoutValidation("Cookie", credentials.CookieHeader);
            request.Headers.TryAddWithoutValidation(
                ConsumerBrowserAntiforgeryMiddleware.AntiforgeryHeaderName,
                credentials.AntiforgeryTokenHeader);

            using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
            if (response.StatusCode is HttpStatusCode.NoContent or HttpStatusCode.OK)
            {
                return BrowserAntiforgeryValidationStatus.Valid;
            }

            if (response.StatusCode == HttpStatusCode.Unauthorized)
            {
                return BrowserAntiforgeryValidationStatus.Unauthorized;
            }

            if (response.StatusCode == HttpStatusCode.BadRequest)
            {
                return BrowserAntiforgeryValidationStatus.Invalid;
            }

            return BrowserAntiforgeryValidationStatus.Unavailable;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException && !cancellationToken.IsCancellationRequested)
        {
            return BrowserAntiforgeryValidationStatus.Unavailable;
        }
    }

    public async Task<ConsumerIdentitySnapshot?> GetIdentitySnapshotAsync(
        Guid identityId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (identityId == Guid.Empty)
        {
            return null;
        }

        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken))
        {
            try
            {
                using var request = CreateInternalS2SRequest(
                    HttpMethod.Get,
                    $"api/v1/platform/internal/identities/{identityId:D}/eligibility",
                    internalToken);
                using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
                if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    return null;
                }

                if (!response.IsSuccessStatusCode)
                {
                    return null;
                }

                var dto = await response.Content
                    .ReadFromJsonAsync<InternalEligibilityResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (dto is null || dto.IdentityId != identityId || string.IsNullOrWhiteSpace(dto.AccountClass))
                {
                    return null;
                }

                return new ConsumerIdentitySnapshot(
                    dto.IdentityId,
                    dto.AccountClass,
                    dto.HomeOrganizationId,
                    dto.IsDisabled || !dto.Active);
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                return null;
            }
        }

        var caller = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        if (caller is { Active: true } && caller.UserId == identityId)
        {
            return new ConsumerIdentitySnapshot(caller.UserId, caller.AccountClass, caller.HomeOrganizationId, false);
        }

        return null;
    }

    public async Task<ConsumerOrganizationSnapshot?> GetOrganizationSnapshotAsync(
        Guid organizationId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (organizationId == Guid.Empty)
        {
            return null;
        }

        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken))
        {
            var callerUserId = await ResolveVerifiedCallerUserIdAsync(credentials, cancellationToken).ConfigureAwait(false);
            if (callerUserId == Guid.Empty)
            {
                throw new PlatformIdentityUnavailableException("Verified Personal caller identity is required for organization lookup.");
            }

            try
            {
                using var request = CreateInternalS2SRequest(
                    HttpMethod.Get,
                    $"api/v1/platform/internal/users/{callerUserId:D}/authorized-organizations/{organizationId:D}",
                    internalToken);
                using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
                if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    return null;
                }

                if (!response.IsSuccessStatusCode)
                {
                    throw new PlatformIdentityUnavailableException(
                        $"Platform S2S organization lookup failed with status {(int)response.StatusCode}.");
                }

                var dto = await response.Content
                    .ReadFromJsonAsync<AuthorizedOrganizationItemResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (dto is null
                    || dto.OrganizationId != organizationId
                    || string.IsNullOrWhiteSpace(dto.OrganizationDisplayName))
                {
                    throw new PlatformIdentityUnavailableException("Platform S2S organization lookup returned malformed payload.");
                }

                return new ConsumerOrganizationSnapshot(dto.OrganizationId, dto.OrganizationDisplayName.Trim());
            }
            catch (PlatformIdentityUnavailableException)
            {
                throw;
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                throw new PlatformIdentityUnavailableException("Platform organization lookup is temporarily unavailable.", ex);
            }
        }

        var callerOrganizations = await ListCallerOrganizationNamesCoreAsync(credentials, cancellationToken)
            .ConfigureAwait(false);
        if (callerOrganizations.TryGetValue(organizationId, out var displayName))
        {
            return new ConsumerOrganizationSnapshot(organizationId, displayName);
        }

        try
        {
            using var capabilityReq = CreateCallerOutboundRequest(
                HttpMethod.Get,
                $"api/v1/personal/linked-merchants/{organizationId:D}/ordering-capability",
                credentials);
            using var capabilityRes = await http.SendAsync(capabilityReq, cancellationToken).ConfigureAwait(false);
            if (capabilityRes.IsSuccessStatusCode)
            {
                var cap = await capabilityRes.Content
                    .ReadFromJsonAsync<OrderingCapabilityResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (cap is null || cap.OrganizationId != organizationId || string.IsNullOrWhiteSpace(cap.OrganizationDisplayName))
                {
                    throw new PlatformIdentityUnavailableException("Platform ordering-capability payload was malformed.");
                }

                return new ConsumerOrganizationSnapshot(organizationId, cap.OrganizationDisplayName.Trim());
            }

            if (capabilityRes.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.Forbidden or HttpStatusCode.BadRequest)
            {
                return null;
            }

            throw new PlatformIdentityUnavailableException(
                $"Platform organization verification failed with status {(int)capabilityRes.StatusCode}.");
        }
        catch (PlatformIdentityUnavailableException)
        {
            throw;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
        {
            throw new PlatformIdentityUnavailableException("Platform organization lookup is temporarily unavailable.", ex);
        }
    }

    public async Task<IReadOnlyDictionary<Guid, string>> ListCallerOrganizationNamesAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default) =>
        await ListCallerOrganizationNamesCoreAsync(credentials, cancellationToken).ConfigureAwait(false);

    public async Task<ConsumerResolvedPublicUser?> ResolvePublicUserAsync(
        string publicUserIdOrQrPayload,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var result = await ResolvePublicUserDetailedAsync(publicUserIdOrQrPayload, credentials, cancellationToken)
            .ConfigureAwait(false);
        if (result.IsSuccess)
        {
            return result.Value;
        }

        if (result.StatusCode is 404
            || (result.StatusCode == 400
                && !string.Equals(
                    result.ErrorCode,
                    ConsumerBrowserAntiforgeryMiddleware.InvalidErrorCode,
                    StringComparison.Ordinal)))
        {
            return null;
        }

        throw new PlatformIdentityUnavailableException(
            result.ErrorMessage ?? "Platform public user resolution is temporarily unavailable.");
    }

    public async Task<ConsumerResult<ConsumerResolvedPublicUser>> ResolvePublicUserDetailedAsync(
        string publicUserIdOrQrPayload,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(publicUserIdOrQrPayload))
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.Validation,
                "Public ExItS ID or QR payload is required.",
                400);
        }

        if (credentials.IsDisallowedApplicationHost || credentials.HasMalformedCredentialHeader)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        if (credentials.IsBrowserCookieOnly && string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader))
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerBrowserAntiforgeryMiddleware.InvalidErrorCode,
                "A valid browser antiforgery token is required for this request.",
                400);
        }

        if (credentials.HasAnyCredentials)
        {
            try
            {
                using var req = CreateCallerOutboundRequest(HttpMethod.Post, "api/v1/users/resolve-public-id", credentials);
                req.Content = JsonContent.Create(new
                {
                    publicUserIdOrQrPayload = publicUserIdOrQrPayload.Trim(),
                    purpose = "personal_contact"
                });

                using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
                return await ParsePublicUserResolutionResponseAsync(res, cancellationToken).ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform public-ID resolution is temporarily unavailable.",
                    503);
            }
        }

        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken))
        {
            var actorUserId = await ResolveVerifiedCallerUserIdAsync(credentials, cancellationToken).ConfigureAwait(false);
            if (actorUserId == Guid.Empty)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    401);
            }

            try
            {
                using var req = CreateInternalS2SRequest(
                    HttpMethod.Post,
                    "api/v1/platform/internal/identities/resolve-public-id",
                    internalToken);
                req.Content = JsonContent.Create(new
                {
                    actorUserIdentityId = actorUserId,
                    publicUserIdOrQrPayload = publicUserIdOrQrPayload.Trim(),
                    purpose = "personal_contact"
                });

                using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
                return await ParsePublicUserResolutionResponseAsync(res, cancellationToken).ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform public-ID resolution is temporarily unavailable.",
                    503);
            }
        }

        return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
            ConsumerErrorCodes.SessionInvalid,
            "Authentication is required.",
            401);
    }

    public async Task<ConsumerResult<PlatformPersonalIdentitySnapshot>> UpdatePersonalIdentityAsync(
        UpdatePlatformPersonalIdentityRequest request,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (credentials.IsDisallowedApplicationHost || credentials.HasMalformedCredentialHeader)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        if (credentials.IsBrowserCookieOnly && string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader))
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerBrowserAntiforgeryMiddleware.InvalidErrorCode,
                "A valid browser antiforgery token is required for this request.",
                400);
        }

        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken))
        {
            Guid actorUserId;
            try
            {
                actorUserId = await ResolveVerifiedCallerUserIdAsync(credentials, cancellationToken).ConfigureAwait(false);
            }
            catch (PlatformIdentityUnavailableException)
            {
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform Personal identity service is temporarily unavailable.",
                    503);
            }

            if (actorUserId == Guid.Empty)
            {
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    401);
            }

            try
            {
                using var req = CreateInternalS2SRequest(
                    HttpMethod.Put,
                    $"api/v1/platform/internal/identities/{actorUserId:D}/personal-identity",
                    internalToken);
                req.Content = JsonContent.Create(new
                {
                    displayName = request.DisplayName,
                    firstName = request.FirstName,
                    lastName = request.LastName,
                    phone = request.Phone
                });

                using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
                if (res.StatusCode == HttpStatusCode.BadRequest)
                {
                    var err = await TryReadErrorCodeAsync(res, cancellationToken).ConfigureAwait(false);
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        err.ErrorCode ?? ConsumerErrorCodes.Validation,
                        err.Message ?? "Invalid Personal identity fields.",
                        400);
                }

                if (res.StatusCode == HttpStatusCode.Unauthorized)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.SessionInvalid,
                        "Authentication is required.",
                        401);
                }

                if (res.StatusCode == HttpStatusCode.Forbidden)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.AccountScopeDenied,
                        "This action requires a Personal session.",
                        403);
                }

                if (!res.IsSuccessStatusCode)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.IdentityUnavailable,
                        $"Platform Personal identity update failed with status {(int)res.StatusCode}.",
                        503);
                }

                var dto = await res.Content
                    .ReadFromJsonAsync<InternalEligibilityResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (dto is null || dto.IdentityId != actorUserId || !dto.Active || dto.AccountProfileId is null)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.IdentityUnavailable,
                        "Platform Personal identity update returned malformed payload.",
                        503);
                }

                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Success(new PlatformPersonalIdentitySnapshot(
                    dto.IdentityId,
                    dto.AccountProfileId.Value,
                    dto.Username ?? string.Empty,
                    dto.DisplayName ?? string.Empty,
                    dto.Email ?? string.Empty,
                    dto.PublicUserId,
                    dto.QrPayload,
                    dto.Phone,
                    dto.FirstName,
                    dto.LastName));
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform Personal identity update is temporarily unavailable.",
                    503);
            }
        }

        if (!credentials.HasAnyCredentials)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        try
        {
            using var req = CreateCallerOutboundRequest(HttpMethod.Put, "api/v1/personal/identity", credentials);
            req.Content = JsonContent.Create(new
            {
                displayName = request.DisplayName,
                firstName = request.FirstName,
                lastName = request.LastName,
                phone = request.Phone
            });

            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode == HttpStatusCode.OK)
            {
                var dto = await res.Content
                    .ReadFromJsonAsync<PersonalIdentityFieldsResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (dto is null || dto.UserIdentityId == Guid.Empty || dto.AccountProfileId == Guid.Empty)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.IdentityUnavailable,
                        "Platform returned a malformed Personal identity payload.",
                        503);
                }

                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Success(new PlatformPersonalIdentitySnapshot(
                    dto.UserIdentityId,
                    dto.AccountProfileId,
                    dto.Username ?? string.Empty,
                    dto.DisplayName ?? string.Empty,
                    dto.Email ?? string.Empty,
                    dto.PublicUserId,
                    dto.QrPayload,
                    dto.Phone,
                    dto.FirstName,
                    dto.LastName));
            }

            if (res.StatusCode == HttpStatusCode.BadRequest)
            {
                var err = await TryReadErrorCodeAsync(res, cancellationToken).ConfigureAwait(false);
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    err.ErrorCode ?? ConsumerErrorCodes.Validation,
                    err.Message ?? "Personal identity fields are invalid.",
                    400);
            }

            if (res.StatusCode == HttpStatusCode.Unauthorized)
            {
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    401);
            }

            if (res.StatusCode == HttpStatusCode.Forbidden)
            {
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.AccountScopeDenied,
                    "This action requires a Personal session.",
                    403);
            }

            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform identity service is unavailable.",
                503);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform identity service is unavailable.",
                503);
        }
    }

    /// <summary>
    /// Strict fail-closed recipient eligibility check backed exclusively by live authenticated Platform S2S state.
    /// Zero volatile in-memory caches are consulted or maintained.
    /// </summary>
    public async Task<bool> IsRecipientIdentityEligibleAsync(
        Guid identityId,
        string? knownPublicUserId = null,
        CancellationToken cancellationToken = default) =>
        (await CheckRecipientEligibilityAsync(identityId, knownPublicUserId, cancellationToken).ConfigureAwait(false)).IsEligible;

    public async Task<RecipientEligibilityCheckResult> CheckRecipientEligibilityAsync(
        Guid identityId,
        string? knownPublicUserId = null,
        CancellationToken cancellationToken = default)
    {
        if (identityId == Guid.Empty)
        {
            return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
        }

        var internalToken = ResolveInternalServiceToken();
        if (string.IsNullOrWhiteSpace(internalToken))
        {
            return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
        }

        try
        {
            using var req = CreateInternalS2SRequest(
                HttpMethod.Get,
                $"api/v1/platform/internal/identities/{identityId:D}/eligibility",
                internalToken,
                servicePartition: "consumer-worker");
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode == HttpStatusCode.TooManyRequests)
            {
                var retryAfter = ParseBoundedRetryAfter(res.Headers.RetryAfter);
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.TransientlyThrottled, retryAfter);
            }

            if (res.StatusCode != HttpStatusCode.OK)
            {
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
            }

            var snap = await res.Content
                .ReadFromJsonAsync<InternalEligibilityResponse>(JsonOptions, cancellationToken)
                .ConfigureAwait(false);
            if (snap is null || snap.IdentityId != identityId)
            {
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
            }

            if (!snap.Active || snap.IsDisabled)
            {
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
            }

            if (snap.EligibleForConsumer == false)
            {
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
            }

            if (!string.Equals(snap.AccountClass, "Personal", StringComparison.Ordinal)
                || snap.HomeOrganizationId is not null)
            {
                return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
            }

            return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Eligible);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
        {
            return new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible);
        }
    }

    private static TimeSpan ParseBoundedRetryAfter(RetryConditionHeaderValue? header)
    {
        if (header?.Delta is TimeSpan delta && delta > TimeSpan.Zero)
        {
            var seconds = Math.Clamp((int)Math.Ceiling(delta.TotalSeconds), 5, 60);
            return TimeSpan.FromSeconds(seconds);
        }

        return TimeSpan.FromSeconds(15);
    }

    private async Task<PlatformCallerSession?> ValidateSingleSessionTokenAsync(
        string sessionToken,
        string? cookiePair,
        string? originalHost,
        string resolvedApplication,
        bool hasIsolatedHostsConfigured,
        CancellationToken cancellationToken)
    {
        using var meReq = new HttpRequestMessage(HttpMethod.Get, "api/v1/platform/auth/me");
        if (!string.IsNullOrWhiteSpace(originalHost))
        {
            meReq.Headers.Host = originalHost;
        }

        if (!string.IsNullOrWhiteSpace(cookiePair))
        {
            meReq.Headers.TryAddWithoutValidation("Cookie", cookiePair);
        }
        else
        {
            meReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", sessionToken);
        }

        using var meRes = await http.SendAsync(meReq, cancellationToken).ConfigureAwait(false);
        if (meRes.StatusCode == HttpStatusCode.Unauthorized)
        {
            return InactiveSession();
        }

        if (!meRes.IsSuccessStatusCode)
        {
            return null;
        }

        var me = await meRes.Content
            .ReadFromJsonAsync<AuthMeResponse>(JsonOptions, cancellationToken)
            .ConfigureAwait(false);
        if (me is null || me.UserId == Guid.Empty || string.IsNullOrWhiteSpace(me.AccountClass))
        {
            return null;
        }

        var tokenApplication = ConsumerApplicationCodes.FromSessionToken(sessionToken);
        if (!ConsumerApplicationCodes.IsSessionTokenAllowedOnConsumerHost(
                sessionToken,
                resolvedApplication,
                hasIsolatedHostsConfigured))
        {
            return InactiveSession();
        }

        var probeCreds = new PlatformCallerCredentials(
            BearerToken: null,
            CookieHeader: cookiePair,
            SessionTokenHeader: cookiePair is null ? sessionToken : null,
            PlatformSessionToken: null,
            OriginalHost: originalHost)
        {
            CookieSessionTokens = cookiePair is null ? [] : [sessionToken],
            SessionCookiePair = cookiePair,
            ResolvedApplication = resolvedApplication,
            HasIsolatedHostsConfigured = hasIsolatedHostsConfigured
        };

        var isPersonal = string.Equals(me.AccountClass, "Personal", StringComparison.Ordinal);
        // Prefer authenticated S2S identity hydration when InternalServiceToken is configured so session reads
        // never share Platform's public 240/min per-IP GlobalLimiter (never GET /api/v1/personal/profile).
        var personalIdentity = isPersonal
            ? await TryHydratePersonalIdentityForSessionAsync(me.UserId, probeCreds, cancellationToken).ConfigureAwait(false)
            : null;
        var publicIdentity = isPersonal && personalIdentity is null
            ? await TryFetchMyPublicIdentityAsync(probeCreds, cancellationToken).ConfigureAwait(false)
            : null;

        return new PlatformCallerSession(
            me.UserId,
            personalIdentity is { AccountProfileId: var pid } && pid != Guid.Empty ? pid : me.AccountProfileId,
            me.AccountClass,
            me.HomeOrganizationId,
            personalIdentity?.DisplayName ?? me.DisplayName,
            personalIdentity?.Email ?? me.Email,
            personalIdentity?.Username ?? me.Username,
            Active: true,
            PublicUserId: personalIdentity?.PublicUserId ?? publicIdentity?.PublicUserId,
            QrPayload: personalIdentity?.QrPayload ?? publicIdentity?.QrPayload,
            Phone: personalIdentity?.Phone,
            FirstName: personalIdentity?.FirstName,
            LastName: personalIdentity?.LastName,
            SessionApplication: tokenApplication);
    }

    private async Task<PlatformCallerSession?> ValidateBearerTokenAsync(
        string bearerToken,
        string? originalHost,
        CancellationToken cancellationToken)
    {
        var guard = bearerGuard ?? DefaultBearerGuard;
        var utcNow = DateTimeOffset.UtcNow;
        var callerIp = ResolveCallerRemoteIp();

        if (!ConsumerBearerIntrospectionGuard.IsSyntacticallyValidOpaqueToken(bearerToken))
        {
            guard.RecordInvalidAttemptAndThrowIfExceeded(callerIp, utcNow);
            return InactiveSession();
        }

        var tokenHash = ConsumerBearerIntrospectionGuard.ComputeTokenHash(bearerToken);
        if (guard.IsKnownInvalidTokenHash(tokenHash, utcNow))
        {
            guard.RecordInvalidAttemptAndThrowIfExceeded(callerIp, utcNow);
            return InactiveSession();
        }

        guard.ThrowIfCallerIpAbusive(callerIp, utcNow);

        using var concurrencySlot = await guard.AcquireOutboundSlotAsync(cancellationToken).ConfigureAwait(false);
        var internalToken = ResolveInternalServiceToken();
        var usedS2SIntrospect = false;
        HttpResponseMessage? introspectRes = null;
        try
        {
            if (!string.IsNullOrWhiteSpace(internalToken) && internalToken.Length >= 32)
            {
                using var s2sReq = CreateInternalS2SRequest(
                    HttpMethod.Post,
                    "api/v1/platform/internal/auth/introspect",
                    internalToken,
                    servicePartition: "consumer-api");
                s2sReq.Content = new StringContent(
                    JsonSerializer.Serialize(new { token = bearerToken }, JsonOptions),
                    System.Text.Encoding.UTF8,
                    "application/json");
                introspectRes = await http.SendAsync(s2sReq, cancellationToken).ConfigureAwait(false);
                usedS2SIntrospect = true;

                // Support non-Production slim test stubs that only map legacy /api/v1/platform/auth/introspect.
                if (introspectRes.StatusCode == HttpStatusCode.NotFound && !IsProductionEnvironment())
                {
                    introspectRes.Dispose();
                    introspectRes = null;
                    usedS2SIntrospect = false;
                }
            }

            if (introspectRes is null)
            {
                using var publicReq = new HttpRequestMessage(HttpMethod.Post, "api/v1/platform/auth/introspect");
                publicReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bearerToken);
                publicReq.Content = new StringContent(
                    JsonSerializer.Serialize(new { token = bearerToken }, JsonOptions),
                    System.Text.Encoding.UTF8,
                    "application/json");
                introspectRes = await http.SendAsync(publicReq, cancellationToken).ConfigureAwait(false);
            }

            if (introspectRes.StatusCode == HttpStatusCode.Unauthorized && !usedS2SIntrospect)
            {
                guard.RecordInvalidTokenHash(tokenHash, utcNow);
                guard.RecordInvalidAttemptAndThrowIfExceeded(callerIp, utcNow);
                return InactiveSession();
            }

            if (!introspectRes.IsSuccessStatusCode)
            {
                return null;
            }

            var introspected = await introspectRes.Content
                .ReadFromJsonAsync<IntrospectResponse>(JsonOptions, cancellationToken)
                .ConfigureAwait(false);
            if (introspected is null || !introspected.Active || introspected.UserId is null || introspected.UserId == Guid.Empty)
            {
                guard.RecordInvalidTokenHash(tokenHash, utcNow);
                guard.RecordInvalidAttemptAndThrowIfExceeded(callerIp, utcNow);
                return InactiveSession();
            }

            if (introspected.OrganizationId is not null
                || !string.IsNullOrWhiteSpace(introspected.ProductCode)
                || introspected.HomeOrganizationId is not null)
            {
                return new PlatformCallerSession(
                    introspected.UserId.Value,
                    introspected.AccountProfileId,
                    AccountClass: "Organization",
                    HomeOrganizationId: introspected.HomeOrganizationId ?? introspected.OrganizationId,
                    DisplayName: introspected.DisplayName,
                    Email: introspected.Email,
                    Username: introspected.Username,
                    Active: true,
                    PublicUserId: introspected.PublicUserId,
                    SessionApplication: ConsumerApplicationCodes.Consumer);
            }

            // Never infer Personal accountClass when Platform introspection omits authoritative classification.
            if (string.IsNullOrWhiteSpace(introspected.AccountClass))
            {
                if (string.IsNullOrWhiteSpace(internalToken))
                {
                    throw new PlatformIdentityUnavailableException(
                        "Platform token introspection did not supply authoritative accountClass.");
                }

                using var eligReq = CreateInternalS2SRequest(
                    HttpMethod.Get,
                    $"api/v1/platform/internal/identities/{introspected.UserId.Value:D}/eligibility",
                    internalToken,
                    servicePartition: "consumer-api");
                using var eligRes = await http.SendAsync(eligReq, cancellationToken).ConfigureAwait(false);
                if (!eligRes.IsSuccessStatusCode)
                {
                    throw new PlatformIdentityUnavailableException(
                        "Platform S2S identity classification check failed.");
                }

                var elig = await eligRes.Content
                    .ReadFromJsonAsync<InternalEligibilityResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (elig is null || elig.IdentityId != introspected.UserId.Value || string.IsNullOrWhiteSpace(elig.AccountClass))
                {
                    throw new PlatformIdentityUnavailableException(
                        "Platform S2S identity classification returned malformed payload.");
                }

                if (!elig.Active || elig.IsDisabled)
                {
                    return InactiveSession();
                }

                return new PlatformCallerSession(
                    elig.IdentityId,
                    elig.AccountProfileId,
                    elig.AccountClass,
                    elig.HomeOrganizationId,
                    elig.DisplayName ?? introspected.DisplayName,
                    elig.Email ?? introspected.Email,
                    elig.Username ?? introspected.Username,
                    Active: true,
                    PublicUserId: elig.PublicUserId,
                    QrPayload: elig.QrPayload,
                    Phone: elig.Phone,
                    FirstName: elig.FirstName,
                    LastName: elig.LastName,
                    SessionApplication: ConsumerApplicationCodes.Consumer);
            }

            if (!string.Equals(introspected.AccountClass, "Personal", StringComparison.Ordinal))
            {
                return new PlatformCallerSession(
                    introspected.UserId.Value,
                    introspected.AccountProfileId,
                    AccountClass: introspected.AccountClass,
                    HomeOrganizationId: introspected.HomeOrganizationId,
                    DisplayName: introspected.DisplayName,
                    Email: introspected.Email,
                    Username: introspected.Username,
                    Active: true,
                    PublicUserId: introspected.PublicUserId,
                    SessionApplication: ConsumerApplicationCodes.Consumer);
            }

            if (introspected.AccountProfileId is null || introspected.AccountProfileId == Guid.Empty)
            {
                return InactiveSession();
            }

            PersonalIdentityFieldsResponse? bearerIdentity = null;
            if (!usedS2SIntrospect
                && (string.IsNullOrWhiteSpace(introspected.PublicUserId)
                    || (introspected.FirstName is null && introspected.LastName is null && introspected.Phone is null)))
            {
                var bearerProbeCreds = new PlatformCallerCredentials(
                    BearerToken: bearerToken,
                    CookieHeader: null,
                    OriginalHost: originalHost);
                bearerIdentity = await TryFetchPersonalIdentityFieldsAsync(bearerProbeCreds, cancellationToken)
                    .ConfigureAwait(false);
            }

            var publicUserId = bearerIdentity?.PublicUserId ?? introspected.PublicUserId;
            var qrPayload = bearerIdentity?.QrPayload
                ?? (string.IsNullOrWhiteSpace(publicUserId) ? null : $"exits://qr/v1/personal/{publicUserId}");

            return new PlatformCallerSession(
                introspected.UserId.Value,
                bearerIdentity is { AccountProfileId: var bpid } && bpid != Guid.Empty ? bpid : introspected.AccountProfileId,
                AccountClass: "Personal",
                HomeOrganizationId: null,
                DisplayName: bearerIdentity?.DisplayName ?? introspected.DisplayName,
                Email: bearerIdentity?.Email ?? introspected.Email,
                Username: bearerIdentity?.Username ?? introspected.Username,
                Active: true,
                PublicUserId: publicUserId,
                QrPayload: qrPayload,
                Phone: bearerIdentity?.Phone ?? introspected.Phone,
                FirstName: bearerIdentity?.FirstName ?? introspected.FirstName,
                LastName: bearerIdentity?.LastName ?? introspected.LastName,
                SessionApplication: ConsumerApplicationCodes.Consumer);
        }
        finally
        {
            introspectRes?.Dispose();
        }
    }

    private async Task<Dictionary<Guid, string>> ListCallerOrganizationNamesCoreAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken))
        {
            var callerUserId = await ResolveVerifiedCallerUserIdAsync(credentials, cancellationToken).ConfigureAwait(false);
            if (callerUserId == Guid.Empty)
            {
                throw new PlatformIdentityUnavailableException("Verified Personal caller identity is required for organization lookup.");
            }

            try
            {
                using var req = CreateInternalS2SRequest(
                    HttpMethod.Get,
                    $"api/v1/platform/internal/users/{callerUserId:D}/authorized-organizations",
                    internalToken);
                using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
                if (!res.IsSuccessStatusCode)
                {
                    throw new PlatformIdentityUnavailableException(
                        $"Platform S2S organization list failed with status {(int)res.StatusCode}.");
                }

                var body = await res.Content
                    .ReadFromJsonAsync<AuthorizedOrganizationListResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false);
                if (body?.Items is null)
                {
                    throw new PlatformIdentityUnavailableException("Platform S2S organization list returned malformed payload.");
                }

                var result = new Dictionary<Guid, string>();
                foreach (var item in body.Items)
                {
                    if (item.OrganizationId != Guid.Empty && !string.IsNullOrWhiteSpace(item.OrganizationDisplayName))
                    {
                        result[item.OrganizationId] = item.OrganizationDisplayName.Trim();
                    }
                }

                return result;
            }
            catch (PlatformIdentityUnavailableException)
            {
                throw;
            }
            catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
            {
                throw new PlatformIdentityUnavailableException("Platform organization lookup is temporarily unavailable.", ex);
            }
        }

        var map = new Dictionary<Guid, string>();
        try
        {
            using (var linkedReq = CreateCallerOutboundRequest(HttpMethod.Get, "api/v1/personal/linked-merchants?page=1&pageSize=200", credentials))
            using (var linkedRes = await http.SendAsync(linkedReq, cancellationToken).ConfigureAwait(false))
            {
                EnsurePersonalLookupSuccessOrThrow(linkedRes, "linked-merchants");
                var page = await linkedRes.Content
                    .ReadFromJsonAsync<LinkedMerchantsPageResponse>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false)
                    ?? throw new PlatformIdentityUnavailableException("Platform linked-merchants payload was malformed.");
                foreach (var item in page.Items ?? [])
                {
                    if (item.OrganizationId != Guid.Empty && !string.IsNullOrWhiteSpace(item.OrganizationDisplayName))
                    {
                        map[item.OrganizationId] = item.OrganizationDisplayName.Trim();
                    }
                }
            }

            using (var pendingReq = CreateCallerOutboundRequest(HttpMethod.Get, "api/v1/personal/customer-link-requests", credentials))
            using (var pendingRes = await http.SendAsync(pendingReq, cancellationToken).ConfigureAwait(false))
            {
                EnsurePersonalLookupSuccessOrThrow(pendingRes, "customer-link-requests");
                var pending = await pendingRes.Content
                    .ReadFromJsonAsync<CustomerLinkRequestItemResponse[]>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false)
                    ?? throw new PlatformIdentityUnavailableException("Platform customer-link-requests payload was malformed.");
                foreach (var item in pending)
                {
                    if (item.OrganizationId != Guid.Empty && !string.IsNullOrWhiteSpace(item.OrganizationDisplayName))
                    {
                        map.TryAdd(item.OrganizationId, item.OrganizationDisplayName.Trim());
                    }
                }
            }

            using (var historyReq = CreateCallerOutboundRequest(HttpMethod.Get, "api/v1/personal/customer-link-requests/history?take=200", credentials))
            using (var historyRes = await http.SendAsync(historyReq, cancellationToken).ConfigureAwait(false))
            {
                EnsurePersonalLookupSuccessOrThrow(historyRes, "customer-link-requests/history");
                var history = await historyRes.Content
                    .ReadFromJsonAsync<CustomerLinkRequestItemResponse[]>(JsonOptions, cancellationToken)
                    .ConfigureAwait(false)
                    ?? throw new PlatformIdentityUnavailableException("Platform customer-link-requests/history payload was malformed.");
                foreach (var item in history)
                {
                    if (item.OrganizationId != Guid.Empty && !string.IsNullOrWhiteSpace(item.OrganizationDisplayName))
                    {
                        map.TryAdd(item.OrganizationId, item.OrganizationDisplayName.Trim());
                    }
                }
            }

            return map;
        }
        catch (PlatformIdentityUnavailableException)
        {
            throw;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException && !cancellationToken.IsCancellationRequested)
        {
            throw new PlatformIdentityUnavailableException("Platform organization lookup is temporarily unavailable.", ex);
        }
    }

    private static void EnsurePersonalLookupSuccessOrThrow(HttpResponseMessage response, string endpointName)
    {
        if (!response.IsSuccessStatusCode)
        {
            throw new PlatformIdentityUnavailableException(
                $"Platform {endpointName} lookup failed with status {(int)response.StatusCode}.");
        }
    }

    private static async Task<ConsumerResult<ConsumerResolvedPublicUser>> ParsePublicUserResolutionResponseAsync(
        HttpResponseMessage response,
        CancellationToken cancellationToken)
    {
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.NotFound,
                "No Personal ExItS account matches that ExItS ID or QR code.",
                404);
        }

        if (response.StatusCode == HttpStatusCode.BadRequest)
        {
            var (errorCode, message) = await TryReadErrorCodeAsync(response, cancellationToken).ConfigureAwait(false);
            if (string.Equals(errorCode, ConsumerBrowserAntiforgeryMiddleware.InvalidErrorCode, StringComparison.Ordinal))
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerBrowserAntiforgeryMiddleware.InvalidErrorCode,
                    message ?? "A valid browser antiforgery token is required for this request.",
                    400);
            }

            if (string.Equals(errorCode, "platform.public_user_id.invalid", StringComparison.Ordinal)
                || string.Equals(errorCode, "domain.public_user_id.invalid", StringComparison.Ordinal))
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.Validation,
                    message ?? "Public ExItS ID or QR payload format is invalid.",
                    400);
            }

            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                errorCode ?? ConsumerErrorCodes.Validation,
                message ?? "Public ExItS ID or QR payload format is invalid.",
                400);
        }

        if (response.StatusCode == HttpStatusCode.Unauthorized)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        if (response.StatusCode == HttpStatusCode.Forbidden)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.AccountScopeDenied,
                "This action requires a Personal session.",
                403);
        }

        if (!response.IsSuccessStatusCode)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                $"Platform public-ID resolution failed with status {(int)response.StatusCode}.",
                503);
        }

        var dto = await response.Content
            .ReadFromJsonAsync<ResolvedPublicUserResponse>(JsonOptions, cancellationToken)
            .ConfigureAwait(false);
        if (dto is null
            || dto.UserIdentityId == Guid.Empty
            || string.IsNullOrWhiteSpace(dto.PublicUserId)
            || !string.Equals(dto.Status, "Active", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform public-ID resolution returned malformed payload.",
                503);
        }

        return ConsumerResult<ConsumerResolvedPublicUser>.Success(
            new ConsumerResolvedPublicUser(
                dto.PublicUserId,
                dto.UserIdentityId,
                dto.DisplayName ?? string.Empty,
                dto.MaskedEmail,
                IsActive: true,
                dto.IsSelf));
    }

    private static async Task<(string? ErrorCode, string? Message)> TryReadErrorCodeAsync(
        HttpResponseMessage response,
        CancellationToken cancellationToken)
    {
        try
        {
            using var doc = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false),
                cancellationToken: cancellationToken).ConfigureAwait(false);
            var code = doc.RootElement.TryGetProperty("errorCode", out var c) && c.ValueKind == JsonValueKind.String
                ? c.GetString()
                : null;
            var detail = doc.RootElement.TryGetProperty("detail", out var d) && d.ValueKind == JsonValueKind.String
                ? d.GetString()
                : null;
            return (code, detail);
        }
        catch
        {
            return (null, null);
        }
    }

    private async Task<Guid> ResolveVerifiedCallerUserIdAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        if (httpContextAccessor?.HttpContext?.Items.TryGetValue(ConsumerAuthentication.CallerItemKey, out var cached) == true
            && cached is ConsumerCallerContext verifiedCaller
            && verifiedCaller.UserId != Guid.Empty)
        {
            return verifiedCaller.UserId;
        }

        var session = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        if (session is null)
        {
            throw new PlatformIdentityUnavailableException("Platform caller verification is temporarily unavailable.");
        }

        return session is { Active: true } && string.Equals(session.AccountClass, "Personal", StringComparison.Ordinal)
            ? session.UserId
            : Guid.Empty;
    }

    private async Task<PersonalIdentityFieldsResponse?> TryHydratePersonalIdentityForSessionAsync(
        Guid userId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        var internalToken = ResolveInternalServiceToken();
        if (!string.IsNullOrWhiteSpace(internalToken) && internalToken.Length >= 32)
        {
            try
            {
                using var req = CreateInternalS2SRequest(
                    HttpMethod.Get,
                    $"api/v1/platform/internal/identities/{userId:D}/eligibility",
                    internalToken,
                    servicePartition: "consumer-api");
                using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
                if (res.IsSuccessStatusCode)
                {
                    var elig = await res.Content
                        .ReadFromJsonAsync<InternalEligibilityResponse>(JsonOptions, cancellationToken)
                        .ConfigureAwait(false);
                    if (elig is not null && elig.IdentityId == userId && elig.AccountProfileId is Guid pid && pid != Guid.Empty)
                    {
                        return new PersonalIdentityFieldsResponse(
                            UserIdentityId: elig.IdentityId,
                            AccountProfileId: pid,
                            AccountClass: elig.AccountClass,
                            HomeOrganizationId: elig.HomeOrganizationId,
                            Username: elig.Username,
                            DisplayName: elig.DisplayName,
                            Email: elig.Email,
                            PublicUserId: elig.PublicUserId,
                            QrPayload: elig.QrPayload,
                            Phone: elig.Phone,
                            FirstName: elig.FirstName,
                            LastName: elig.LastName,
                            Status: elig.Active ? "Active" : "Suspended");
                    }
                }
                else if (res.StatusCode != HttpStatusCode.NotFound || IsProductionEnvironment())
                {
                    return null;
                }
            }
            catch
            {
                return null;
            }
        }

        return await TryFetchPersonalIdentityFieldsAsync(credentials, cancellationToken).ConfigureAwait(false);
    }

    private async Task<PersonalIdentityFieldsResponse?> TryFetchPersonalIdentityFieldsAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        try
        {
            using var req = CreateCallerOutboundRequest(HttpMethod.Get, "api/v1/personal/identity", credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (!res.IsSuccessStatusCode)
            {
                return null;
            }

            return await res.Content
                .ReadFromJsonAsync<PersonalIdentityFieldsResponse>(JsonOptions, cancellationToken)
                .ConfigureAwait(false);
        }
        catch
        {
            return null;
        }
    }

    private async Task<PublicIdentityMeResponse?> TryFetchMyPublicIdentityAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        try
        {
            using var req = CreateCallerOutboundRequest(HttpMethod.Get, "api/v1/me/public-identity", credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (!res.IsSuccessStatusCode)
            {
                return null;
            }

            return await res.Content
                .ReadFromJsonAsync<PublicIdentityMeResponse>(JsonOptions, cancellationToken)
                .ConfigureAwait(false);
        }
        catch
        {
            return null;
        }
    }

    private string? ResolveInternalServiceToken()
    {
        var primary = configuration["PlatformAuth:InternalServiceToken"]?.Trim();
        if (!string.IsNullOrWhiteSpace(primary))
        {
            return primary;
        }

        var workerAlias = configuration["PlatformAuth:WorkerServiceToken"]?.Trim();
        return string.IsNullOrWhiteSpace(workerAlias) ? null : workerAlias;
    }

    private string ResolveCallerRemoteIp() =>
        httpContextAccessor?.HttpContext?.Connection.RemoteIpAddress?.ToString() ?? "unknown";

    private bool IsProductionEnvironment()
    {
        if (hostEnvironment is not null)
        {
            return hostEnvironment.IsProduction();
        }

        var env = configuration["ASPNETCORE_ENVIRONMENT"] ?? configuration["DOTNET_ENVIRONMENT"];
        return string.Equals(env, "Production", StringComparison.OrdinalIgnoreCase);
    }

    private static HttpRequestMessage CreateInternalS2SRequest(
        HttpMethod method,
        string relativeUri,
        string internalToken,
        string servicePartition = "consumer-api")
    {
        var request = new HttpRequestMessage(method, relativeUri);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", internalToken);
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", internalToken);
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", servicePartition);
        return request;
    }

    /// <summary>
    /// Creates an outbound Platform request preserving the exact verified caller credential mode.
    /// Never synthesizes X-ExItS-Session-Token from a browser cookie.
    /// </summary>
    private static HttpRequestMessage CreateCallerOutboundRequest(
        HttpMethod method,
        string relativeUri,
        PlatformCallerCredentials credentials)
    {
        var request = new HttpRequestMessage(method, relativeUri);
        if (!string.IsNullOrWhiteSpace(credentials.OriginalHost))
        {
            request.Headers.Host = credentials.OriginalHost;
        }

        if (!string.IsNullOrWhiteSpace(credentials.SessionTokenHeader))
        {
            request.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", credentials.SessionTokenHeader);
            return request;
        }

        if (!string.IsNullOrWhiteSpace(credentials.PlatformSessionToken))
        {
            request.Headers.TryAddWithoutValidation(
                "Authorization",
                $"PlatformSession {credentials.PlatformSessionToken}");
            return request;
        }

        if (!string.IsNullOrWhiteSpace(credentials.BearerToken))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", credentials.BearerToken);
            return request;
        }

        if (!string.IsNullOrWhiteSpace(credentials.CookieHeader))
        {
            request.Headers.TryAddWithoutValidation("Cookie", credentials.CookieHeader);
            if (!string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader))
            {
                request.Headers.TryAddWithoutValidation(
                    ConsumerBrowserAntiforgeryMiddleware.AntiforgeryHeaderName,
                    credentials.AntiforgeryTokenHeader);
            }
        }

        return request;
    }

    private static PlatformCallerSession InactiveSession() =>
        new(Guid.Empty, null, string.Empty, null, null, null, null, Active: false);

    private sealed record AuthMeResponse(
        Guid SessionId,
        Guid UserId,
        string? Username,
        string? DisplayName,
        string? Email,
        Guid? AccountProfileId,
        string? AccountClass,
        string? AllowedScope,
        Guid? HomeOrganizationId,
        bool OrganizationContextLocked);

    private sealed record IntrospectResponse(
        bool Active,
        Guid? UserId,
        string? Username,
        string? DisplayName,
        Guid? OrganizationId,
        string? ProductCode,
        string? AccountClass = null,
        Guid? AccountProfileId = null,
        Guid? HomeOrganizationId = null,
        string? Email = null,
        string? PublicUserId = null,
        string? FirstName = null,
        string? LastName = null,
        string? Phone = null);

    private sealed record PersonalIdentityFieldsResponse(
        Guid UserIdentityId,
        Guid AccountProfileId,
        string? AccountClass,
        Guid? HomeOrganizationId,
        string? Username,
        string? DisplayName,
        string? Email,
        string? PublicUserId,
        string? QrPayload,
        string? Phone,
        string? FirstName,
        string? LastName,
        string? Status);

    private sealed record PublicIdentityMeResponse(
        string? PublicUserId,
        string? QrPayload,
        string? DisplayName,
        string? Status);

    private sealed record ResolvedPublicUserResponse(
        string? PublicUserId,
        Guid UserIdentityId,
        string? DisplayName,
        string? MaskedEmail,
        string? Status,
        bool IsSelf);

    private sealed record InternalEligibilityResponse(
        Guid IdentityId,
        string? AccountClass,
        Guid? AccountProfileId,
        Guid? HomeOrganizationId,
        bool IsDisabled,
        bool Active,
        bool? EligibleForConsumer = null,
        string? PublicUserId = null,
        string? QrPayload = null,
        string? DisplayName = null,
        string? Email = null,
        string? Username = null,
        string? FirstName = null,
        string? LastName = null,
        string? Phone = null);

    private sealed record AuthorizedOrganizationListResponse(
        AuthorizedOrganizationItemResponse[]? Items);

    private sealed record AuthorizedOrganizationItemResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);

    private sealed record LinkedMerchantsPageResponse(
        LinkedMerchantItemResponse[]? Items);

    private sealed record LinkedMerchantItemResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);

    private sealed record CustomerLinkRequestItemResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);

    private sealed record OrderingCapabilityResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);
}
