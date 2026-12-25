using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

public sealed class HttpPlatformIdentityClient(
    HttpClient http,
    IConfiguration? configuration = null) : IPlatformIdentityClient
{
    private static readonly JsonSerializerOptions Json = new() { PropertyNameCaseInsensitive = true };

    private static readonly ConcurrentDictionary<Guid, string> KnownPublicUserIds = new();
    private static readonly ConcurrentDictionary<Guid, bool> KnownDisabledIdentities = new();

    public static void MarkIdentityDisabled(Guid userId) => KnownDisabledIdentities[userId] = true;

    public static void MarkIdentityActive(Guid userId, string? publicUserId = null)
    {
        KnownDisabledIdentities.TryRemove(userId, out _);
        if (!string.IsNullOrWhiteSpace(publicUserId))
        {
            KnownPublicUserIds[userId] = publicUserId.Trim();
        }
    }

    public async Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (!credentials.HasAnyCredentials)
        {
            return InactiveSession();
        }

        PlatformCallerSession? sessionFromCookie = null;
        if (credentials.HasSessionCredentials)
        {
            using var meRequest = CreateSessionRequest(HttpMethod.Get, "/api/v1/platform/auth/me", credentials);
            using var meResponse = await http.SendAsync(meRequest, cancellationToken).ConfigureAwait(false);
            if (IsInfrastructureFailure(meResponse.StatusCode))
            {
                return null;
            }

            if (meResponse.StatusCode == HttpStatusCode.Unauthorized)
            {
                return InactiveSession();
            }

            if (!meResponse.IsSuccessStatusCode)
            {
                return null;
            }

            var me = await DeserializeAsync<SessionResponse>(meResponse, cancellationToken).ConfigureAwait(false);
            if (me is null || me.UserId == Guid.Empty)
            {
                return null;
            }

            var isPersonal = string.Equals(me.AccountClass, "Personal", StringComparison.OrdinalIgnoreCase);
            var personalIdentity = isPersonal
                ? await TryGetPlatformPersonalIdentityAsync(credentials, cancellationToken).ConfigureAwait(false)
                : null;
            var publicIdentity = personalIdentity is null
                ? await TryGetCallerPublicIdentityAsync(credentials, cancellationToken).ConfigureAwait(false)
                : null;
            var platformProfile = isPersonal && personalIdentity is null
                ? await TryGetPlatformPersonalProfileAsync(credentials, cancellationToken).ConfigureAwait(false)
                : null;

            var resolvedPubId = personalIdentity?.PublicUserId ?? publicIdentity?.PublicUserId ?? platformProfile?.PublicUserId;
            MarkIdentityActive(me.UserId, resolvedPubId);

            sessionFromCookie = new PlatformCallerSession(
                me.UserId,
                personalIdentity?.AccountProfileId ?? me.AccountProfileId,
                me.AccountClass ?? string.Empty,
                me.HomeOrganizationId,
                personalIdentity?.DisplayName ?? platformProfile?.DisplayName ?? me.DisplayName,
                personalIdentity?.Email ?? platformProfile?.Email ?? me.Email,
                personalIdentity?.Username ?? platformProfile?.Username ?? me.Username,
                Active: true,
                PublicUserId: resolvedPubId,
                QrPayload: personalIdentity?.QrPayload ?? publicIdentity?.QrPayload ?? platformProfile?.QrPayload,
                Phone: personalIdentity?.Phone ?? platformProfile?.Phone,
                FirstName: personalIdentity?.FirstName ?? platformProfile?.FirstName,
                LastName: personalIdentity?.LastName ?? platformProfile?.LastName);
        }

        if (!string.IsNullOrWhiteSpace(credentials.BearerToken))
        {
            using var introspectReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/introspect");
            introspectReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", credentials.BearerToken);
            introspectReq.Content = new StringContent(
                JsonSerializer.Serialize(new { token = credentials.BearerToken }),
                Encoding.UTF8,
                "application/json");

            using var introspectRes = await http.SendAsync(introspectReq, cancellationToken).ConfigureAwait(false);
            if (IsInfrastructureFailure(introspectRes.StatusCode))
            {
                return null;
            }

            if (introspectRes.StatusCode == HttpStatusCode.Unauthorized
                || introspectRes.StatusCode == HttpStatusCode.BadRequest)
            {
                return InactiveSession();
            }

            if (!introspectRes.IsSuccessStatusCode)
            {
                return null;
            }

            var introspection = await DeserializeAsync<IntrospectionResponse>(introspectRes, cancellationToken)
                .ConfigureAwait(false);
            if (introspection is null)
            {
                return null;
            }

            if (!introspection.Active || introspection.UserId is not Guid bearerUserId || bearerUserId == Guid.Empty)
            {
                return InactiveSession();
            }

            if (sessionFromCookie is not null)
            {
                if (sessionFromCookie.UserId != bearerUserId)
                {
                    return InactiveSession();
                }

                if (introspection.OrganizationId is Guid boundOrg && boundOrg != Guid.Empty)
                {
                    return sessionFromCookie with
                    {
                        AccountClass = "Organization",
                        HomeOrganizationId = boundOrg
                    };
                }

                return sessionFromCookie;
            }

            // Bearer-only caller (no browser session cookie):
            if (introspection.OrganizationId is Guid orgId && orgId != Guid.Empty)
            {
                return new PlatformCallerSession(
                    bearerUserId,
                    DeterministicProfileId(bearerUserId, "Organization"),
                    "Organization",
                    orgId,
                    introspection.DisplayName,
                    null,
                    introspection.Username,
                    Active: true);
            }

            if (LooksLikeOrganizationScopedStaffUsername(introspection.Username))
            {
                return new PlatformCallerSession(
                    bearerUserId,
                    DeterministicProfileId(bearerUserId, "Organization"),
                    "Organization",
                    Guid.Empty,
                    introspection.DisplayName,
                    null,
                    introspection.Username,
                    Active: true);
            }

            var bearerIdentity = await TryGetPlatformPersonalIdentityAsync(credentials, cancellationToken)
                .ConfigureAwait(false);
            MarkIdentityActive(bearerUserId, bearerIdentity?.PublicUserId);
            return new PlatformCallerSession(
                bearerUserId,
                bearerIdentity is { AccountProfileId: var pid } && pid != Guid.Empty
                    ? pid
                    : DeterministicProfileId(bearerUserId, "Personal"),
                "Personal",
                HomeOrganizationId: null,
                bearerIdentity?.DisplayName ?? introspection.DisplayName,
                Email: bearerIdentity?.Email,
                bearerIdentity?.Username ?? introspection.Username,
                Active: true,
                PublicUserId: bearerIdentity?.PublicUserId,
                QrPayload: bearerIdentity?.QrPayload,
                Phone: bearerIdentity?.Phone,
                FirstName: bearerIdentity?.FirstName,
                LastName: bearerIdentity?.LastName);
        }

        return sessionFromCookie;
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

        if (credentials.HasAnyCredentials)
        {
            var caller = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
            if (caller is null || !caller.Active || caller.UserId != identityId)
            {
                return null;
            }

            return new ConsumerIdentitySnapshot(caller.UserId, caller.AccountClass, caller.HomeOrganizationId, false);
        }

        var eligible = await IsRecipientIdentityEligibleAsync(
                identityId,
                KnownPublicUserIds.GetValueOrDefault(identityId),
                cancellationToken)
            .ConfigureAwait(false);
        return new ConsumerIdentitySnapshot(identityId, "Personal", null, IsDisabled: !eligible);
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

        // 1. Check Personal-authorized linked-merchant ordering capability route first (fast exact org lookup).
        using (var capReq = CreateSessionRequest(
            HttpMethod.Get,
            $"/api/v1/personal/linked-merchants/{organizationId:D}/ordering-capability",
            credentials))
        {
            using var capRes = await http.SendAsync(capReq, cancellationToken).ConfigureAwait(false);
            if (IsInfrastructureFailure(capRes.StatusCode) || capRes.StatusCode == HttpStatusCode.Unauthorized)
            {
                throw new InvalidOperationException($"Platform organization lookup unavailable ({(int)capRes.StatusCode}).");
            }

            if (capRes.StatusCode == HttpStatusCode.OK)
            {
                var cap = await DeserializeAsync<LinkedMerchantOrderingCapabilityResponse>(capRes, cancellationToken)
                    .ConfigureAwait(false)
                    ?? throw new InvalidOperationException("Platform returned malformed organization capability payload.");
                if (cap.OrganizationId == organizationId)
                {
                    var name = string.IsNullOrWhiteSpace(cap.OrganizationDisplayName)
                        ? "Business"
                        : cap.OrganizationDisplayName.Trim();
                    return new ConsumerOrganizationSnapshot(organizationId, name);
                }
            }
        }

        // 2. Check Personal-authorized linked merchants and pending/resolved customer link requests.
        //    Never treat 400, 403, or 404 as proof of organization existence!
        var authorizedOrgs = await ListCallerOrganizationNamesCoreAsync(
                credentials,
                throwOnFailure: true,
                cancellationToken)
            .ConfigureAwait(false);
        if (authorizedOrgs.TryGetValue(organizationId, out var displayName))
        {
            return new ConsumerOrganizationSnapshot(
                organizationId,
                string.IsNullOrWhiteSpace(displayName) ? "Business" : displayName);
        }

        return null;
    }

    public Task<IReadOnlyDictionary<Guid, string>> ListCallerOrganizationNamesAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default) =>
        ListCallerOrganizationNamesCoreAsync(credentials, throwOnFailure: false, cancellationToken);

    public async Task<ConsumerResolvedPublicUser?> ResolvePublicUserAsync(
        string publicUserIdOrQrPayload,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var detailed = await ResolvePublicUserDetailedAsync(publicUserIdOrQrPayload, credentials, cancellationToken)
            .ConfigureAwait(false);
        return detailed.IsSuccess ? detailed.Value : null;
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
                "ExItS ID or QR code is required.",
                400);
        }

        if (!credentials.HasAnyCredentials)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        try
        {
            using var req = CreateSessionRequest(HttpMethod.Post, "/api/v1/users/resolve-public-id", credentials);
            req.Content = new StringContent(
                JsonSerializer.Serialize(new { publicUserIdOrQrPayload = publicUserIdOrQrPayload.Trim(), purpose = "personal_contact" }),
                Encoding.UTF8,
                "application/json");
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);

            if (res.StatusCode == HttpStatusCode.Unauthorized)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    401);
            }

            if (res.StatusCode == HttpStatusCode.Forbidden)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.AccountScopeDenied,
                    "This action requires a Personal session.",
                    403);
            }

            if (res.StatusCode == HttpStatusCode.NotFound)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.NotFound,
                    "No Personal ExItS account matches that ExItS ID or QR code.",
                    404);
            }

            if (res.StatusCode == HttpStatusCode.BadRequest)
            {
                var (errorCode, detail) = await TryReadProblemAsync(res, cancellationToken).ConfigureAwait(false);
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    errorCode ?? ConsumerErrorCodes.Validation,
                    detail ?? "ExItS ID or QR code format is invalid.",
                    400);
            }

            if (IsInfrastructureFailure(res.StatusCode) || !res.IsSuccessStatusCode)
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform user directory is unavailable.",
                    503);
            }

            var dto = await DeserializeAsync<ResolvedPublicUserResponse>(res, cancellationToken).ConfigureAwait(false);
            if (dto is null || dto.UserIdentityId == Guid.Empty || string.IsNullOrWhiteSpace(dto.PublicUserId))
            {
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.IdentityUnavailable,
                    "Platform returned a malformed public identity payload.",
                    503);
            }

            var isActive = string.Equals(dto.Status, "Active", StringComparison.OrdinalIgnoreCase);
            if (isActive)
            {
                MarkIdentityActive(dto.UserIdentityId, dto.PublicUserId);
            }
            else
            {
                MarkIdentityDisabled(dto.UserIdentityId);
                return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                    ConsumerErrorCodes.NotFound,
                    "No Personal ExItS account matches that ExItS ID or QR code.",
                    404);
            }

            return ConsumerResult<ConsumerResolvedPublicUser>.Success(new ConsumerResolvedPublicUser(
                dto.PublicUserId,
                dto.UserIdentityId,
                dto.DisplayName ?? dto.PublicUserId,
                dto.MaskedEmail,
                isActive,
                dto.IsSelf));
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            return ConsumerResult<ConsumerResolvedPublicUser>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform user directory is unavailable.",
                503);
        }
    }

    public async Task<ConsumerResult<PlatformPersonalIdentitySnapshot>> UpdatePersonalIdentityAsync(
        UpdatePlatformPersonalIdentityRequest request,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (!credentials.HasAnyCredentials)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.SessionInvalid,
                "Authentication is required.",
                401);
        }

        try
        {
            using var req = CreateSessionRequest(HttpMethod.Put, "/api/v1/personal/identity", credentials);
            req.Content = new StringContent(
                JsonSerializer.Serialize(new
                {
                    displayName = request.DisplayName,
                    firstName = request.FirstName,
                    lastName = request.LastName,
                    phone = request.Phone
                }),
                Encoding.UTF8,
                "application/json");
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);

            if (res.StatusCode == HttpStatusCode.OK)
            {
                var dto = await DeserializeAsync<PlatformPersonalIdentitySnapshot>(res, cancellationToken)
                    .ConfigureAwait(false);
                if (dto is null || dto.UserIdentityId == Guid.Empty)
                {
                    return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                        ConsumerErrorCodes.IdentityUnavailable,
                        "Platform returned a malformed Personal identity payload.",
                        503);
                }

                MarkIdentityActive(dto.UserIdentityId, dto.PublicUserId);
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Success(dto);
            }

            if (res.StatusCode == HttpStatusCode.BadRequest)
            {
                var (errorCode, detail) = await TryReadProblemAsync(res, cancellationToken).ConfigureAwait(false);
                return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    errorCode ?? ConsumerErrorCodes.Validation,
                    detail ?? "Personal identity fields are invalid.",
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
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            return ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                ConsumerErrorCodes.IdentityUnavailable,
                "Platform identity service is unavailable.",
                503);
        }
    }

    public async Task<bool> IsRecipientIdentityEligibleAsync(
        Guid identityId,
        string? knownPublicUserId,
        CancellationToken cancellationToken = default)
    {
        if (identityId == Guid.Empty)
        {
            return false;
        }

        if (KnownDisabledIdentities.TryGetValue(identityId, out var isDisabled) && isDisabled)
        {
            return false;
        }

        var pathTemplate = configuration?["PlatformAuth:WorkerIdentityEligibilityPathTemplate"]
            ?? "/api/v1/platform/internal/identities/{userId}/eligibility";
        var workerToken = configuration?["PlatformAuth:WorkerServiceToken"];
        var path = pathTemplate.Replace("{userId}", identityId.ToString("D"), StringComparison.OrdinalIgnoreCase);

        try
        {
            using var req = new HttpRequestMessage(HttpMethod.Get, path);
            if (!string.IsNullOrWhiteSpace(workerToken))
            {
                req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", workerToken.Trim());
            }

            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode == HttpStatusCode.OK)
            {
                var snap = await DeserializeAsync<InternalIdentityEligibilityResponse>(res, cancellationToken)
                    .ConfigureAwait(false);
                if (snap is null || snap.IdentityId != identityId)
                {
                    return false;
                }

                var eligible = snap.Active != false
                    && !snap.IsDisabled
                    && string.Equals(snap.AccountClass ?? "Personal", "Personal", StringComparison.OrdinalIgnoreCase)
                    && snap.HomeOrganizationId is null;
                if (!eligible)
                {
                    MarkIdentityDisabled(identityId);
                }

                return eligible;
            }

            if (res.StatusCode is HttpStatusCode.Gone or HttpStatusCode.Forbidden)
            {
                // Note: If real Platform API (pre-B7.5 S2S route) returns 401/404 on /internal/identities,
                // fall through to public-ID resolution when available.
                if (string.IsNullOrWhiteSpace(workerToken))
                {
                    // Without S2S route on pre-B7.5 Platform, fall through to public-ID check below.
                }
                else
                {
                    return false;
                }
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception)
        {
            // Fail closed on transport failure when verifying background notification eligibility:
            // keep reminder leased/retried rather than notifying a potentially deactivated account.
            return false;
        }

        var publicId = !string.IsNullOrWhiteSpace(knownPublicUserId)
            ? knownPublicUserId
            : KnownPublicUserIds.GetValueOrDefault(identityId);
        if (!string.IsNullOrWhiteSpace(publicId) && !string.IsNullOrWhiteSpace(workerToken))
        {
            using var pubReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/users/resolve-public-id");
            pubReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", workerToken.Trim());
            pubReq.Content = new StringContent(
                JsonSerializer.Serialize(new { publicUserIdOrQrPayload = publicId, purpose = "worker_eligibility" }),
                Encoding.UTF8,
                "application/json");
            using var pubRes = await http.SendAsync(pubReq, cancellationToken).ConfigureAwait(false);
            if (pubRes.StatusCode == HttpStatusCode.NotFound)
            {
                MarkIdentityDisabled(identityId);
                return false;
            }

            if (pubRes.StatusCode == HttpStatusCode.OK)
            {
                var resolved = await DeserializeAsync<ResolvedPublicUserResponse>(pubRes, cancellationToken)
                    .ConfigureAwait(false);
                return resolved is not null
                    && resolved.UserIdentityId == identityId
                    && string.Equals(resolved.Status, "Active", StringComparison.OrdinalIgnoreCase);
            }
        }

        // Pre-B7.5 fallback when no S2S endpoint is mounted on Platform: rely on local lifecycle/disabled cache.
        return !KnownDisabledIdentities.GetValueOrDefault(identityId, false);
    }

    private async Task<IReadOnlyDictionary<Guid, string>> ListCallerOrganizationNamesCoreAsync(
        PlatformCallerCredentials credentials,
        bool throwOnFailure,
        CancellationToken cancellationToken)
    {
        var map = new Dictionary<Guid, string>();
        if (!credentials.HasAnyCredentials)
        {
            return map;
        }

        // 1. Active linked merchants
        using (var req = CreateSessionRequest(HttpMethod.Get, "/api/v1/personal/linked-merchants?page=1&pageSize=100", credentials))
        {
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (IsInfrastructureFailure(res.StatusCode) || res.StatusCode == HttpStatusCode.Unauthorized)
            {
                if (throwOnFailure)
                {
                    throw new InvalidOperationException($"Platform linked-merchants lookup failed ({(int)res.StatusCode}).");
                }

                return map;
            }

            if (res.StatusCode == HttpStatusCode.OK)
            {
                var page = await DeserializeAsync<LinkedMerchantPageResponse>(res, cancellationToken).ConfigureAwait(false);
                if (page is null && throwOnFailure)
                {
                    throw new InvalidOperationException("Malformed linked-merchants payload.");
                }

                if (page?.Items is not null)
                {
                    foreach (var item in page.Items)
                    {
                        if (item.OrganizationId != Guid.Empty)
                        {
                            map[item.OrganizationId] = string.IsNullOrWhiteSpace(item.OrganizationDisplayName)
                                ? "Business"
                                : item.OrganizationDisplayName.Trim();
                        }
                    }
                }
            }
        }

        // 2. Pending & resolved customer link requests
        foreach (var path in new[]
        {
            "/api/v1/personal/customer-link-requests",
            "/api/v1/personal/customer-link-requests/history"
        })
        {
            using var req = CreateSessionRequest(HttpMethod.Get, path, credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (IsInfrastructureFailure(res.StatusCode) || res.StatusCode == HttpStatusCode.Unauthorized)
            {
                if (throwOnFailure)
                {
                    throw new InvalidOperationException($"Platform customer-link lookup failed ({(int)res.StatusCode}).");
                }

                continue;
            }

            if (res.StatusCode == HttpStatusCode.OK)
            {
                var list = await DeserializeAsync<List<CustomerLinkRequestItemResponse>>(res, cancellationToken)
                    .ConfigureAwait(false);
                if (list is null && throwOnFailure)
                {
                    throw new InvalidOperationException("Malformed customer-link-requests payload.");
                }

                if (list is not null)
                {
                    foreach (var item in list)
                    {
                        if (item.OrganizationId != Guid.Empty && !map.ContainsKey(item.OrganizationId))
                        {
                            map[item.OrganizationId] = string.IsNullOrWhiteSpace(item.OrganizationDisplayName)
                                ? "Business"
                                : item.OrganizationDisplayName.Trim();
                        }
                    }
                }
            }
        }

        // 4. Caller-owned or member organizations (Start-a-Business / Personal owner organizations)
        using (var req = CreateSessionRequest(HttpMethod.Get, "/api/v1/platform/organizations?page=1&pageSize=100", credentials))
        {
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode == HttpStatusCode.OK)
            {
                var page = await DeserializeAsync<OrganizationsPageResponse>(res, cancellationToken).ConfigureAwait(false);
                if (page?.Items is not null)
                {
                    foreach (var item in page.Items)
                    {
                        if (item.Id != Guid.Empty && !map.ContainsKey(item.Id))
                        {
                            map[item.Id] = string.IsNullOrWhiteSpace(item.DisplayName)
                                ? "Business"
                                : item.DisplayName.Trim();
                        }
                    }
                }
            }
        }

        return map;
    }

    private async Task<PublicIdentityResponse?> TryGetCallerPublicIdentityAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        try
        {
            using var req = CreateSessionRequest(HttpMethod.Get, "/api/v1/me/public-identity", credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode != HttpStatusCode.OK)
            {
                return null;
            }

            return await DeserializeAsync<PublicIdentityResponse>(res, cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch
        {
            return null;
        }
    }

    private async Task<PlatformPersonalIdentitySnapshot?> TryGetPlatformPersonalIdentityAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        try
        {
            using var req = CreateSessionRequest(HttpMethod.Get, "/api/v1/personal/identity", credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode != HttpStatusCode.OK)
            {
                return null;
            }

            return await DeserializeAsync<PlatformPersonalIdentitySnapshot>(res, cancellationToken)
                .ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch
        {
            return null;
        }
    }

    private async Task<PlatformPersonalProfileSummary?> TryGetPlatformPersonalProfileAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken)
    {
        try
        {
            using var req = CreateSessionRequest(HttpMethod.Get, "/api/v1/personal/profile", credentials);
            using var res = await http.SendAsync(req, cancellationToken).ConfigureAwait(false);
            if (res.StatusCode != HttpStatusCode.OK)
            {
                return null;
            }

            return await DeserializeAsync<PlatformPersonalProfileSummary>(res, cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch
        {
            return null;
        }
    }

    private static HttpRequestMessage CreateSessionRequest(
        HttpMethod method,
        string path,
        PlatformCallerCredentials credentials)
    {
        var request = new HttpRequestMessage(method, path);
        if (!string.IsNullOrWhiteSpace(credentials.PlatformSessionToken))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("PlatformSession", credentials.PlatformSessionToken);
            request.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", credentials.PlatformSessionToken);
        }
        else if (!string.IsNullOrWhiteSpace(credentials.SessionTokenHeader))
        {
            request.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", credentials.SessionTokenHeader);
            request.Headers.Authorization = new AuthenticationHeaderValue("PlatformSession", credentials.SessionTokenHeader);
        }
        else if (!string.IsNullOrWhiteSpace(credentials.BearerToken))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", credentials.BearerToken);
        }

        if (!string.IsNullOrWhiteSpace(credentials.CookieHeader))
        {
            request.Headers.TryAddWithoutValidation("Cookie", credentials.CookieHeader);
            if (!string.IsNullOrWhiteSpace(credentials.OriginalHost))
            {
                request.Headers.Host = credentials.OriginalHost;
            }

            // Forward browser antiforgery token header on state-changing requests; never synthesize X-ExItS-Session-Token from a cookie.
            if (!HttpMethods.IsGet(method.Method)
                && !HttpMethods.IsHead(method.Method)
                && !HttpMethods.IsOptions(method.Method)
                && !string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader))
            {
                var headerName = string.IsNullOrWhiteSpace(credentials.AntiforgeryHeaderName)
                    ? "X-XSRF-TOKEN"
                    : credentials.AntiforgeryHeaderName;
                request.Headers.TryAddWithoutValidation(headerName, credentials.AntiforgeryTokenHeader);
            }
        }

        return request;
    }

    private static async Task<(string? ErrorCode, string? Detail)> TryReadProblemAsync(
        HttpResponseMessage response,
        CancellationToken cancellationToken)
    {
        try
        {
            var raw = await response.Content.ReadAsStringAsync(cancellationToken).ConfigureAwait(false);
            if (string.IsNullOrWhiteSpace(raw))
            {
                return (null, null);
            }

            using var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            string? errorCode = null;
            string? detail = null;
            if (root.ValueKind == JsonValueKind.Object)
            {
                if (root.TryGetProperty("errorCode", out var ec) && ec.ValueKind == JsonValueKind.String)
                {
                    errorCode = ec.GetString();
                }
                else if (root.TryGetProperty("extensions", out var ext)
                    && ext.ValueKind == JsonValueKind.Object
                    && ext.TryGetProperty("errorCode", out var extEc)
                    && extEc.ValueKind == JsonValueKind.String)
                {
                    errorCode = extEc.GetString();
                }

                if (root.TryGetProperty("detail", out var det) && det.ValueKind == JsonValueKind.String)
                {
                    detail = det.GetString();
                }
            }

            return (errorCode, detail);
        }
        catch
        {
            return (null, null);
        }
    }

    private static async Task<T?> DeserializeAsync<T>(HttpResponseMessage response, CancellationToken cancellationToken)
    {
        await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        return await JsonSerializer.DeserializeAsync<T>(stream, Json, cancellationToken).ConfigureAwait(false);
    }

    private static bool IsInfrastructureFailure(HttpStatusCode statusCode) =>
        statusCode == HttpStatusCode.TooManyRequests || (int)statusCode >= 500;

    private static PlatformCallerSession InactiveSession() =>
        new(Guid.Empty, null, string.Empty, null, null, null, null, Active: false);

    private static bool LooksLikeOrganizationScopedStaffUsername(string? username)
    {
        if (string.IsNullOrWhiteSpace(username))
        {
            return false;
        }

        var at = username.IndexOf("@org", StringComparison.OrdinalIgnoreCase);
        return at > 0 && username.Length >= at + 10;
    }

    private static Guid DeterministicProfileId(Guid userId, string accountClass)
    {
        var input = Encoding.UTF8.GetBytes($"exits-consumer-profile:{userId:D}:{accountClass}");
        var hash = SHA256.HashData(input);
        Span<byte> guidBytes = stackalloc byte[16];
        hash.AsSpan(0, 16).CopyTo(guidBytes);
        return new Guid(guidBytes);
    }

    private sealed record IntrospectionResponse(
        bool Active,
        Guid? UserId,
        string? Username,
        string? DisplayName,
        Guid? OrganizationId,
        string? ProductCode);

    private sealed record SessionResponse(
        Guid UserId,
        Guid? AccountProfileId,
        string? AccountClass,
        Guid? HomeOrganizationId,
        string? DisplayName,
        string? Email,
        string? Username);

    private sealed record PublicIdentityResponse(
        string? PublicUserId,
        string? QrPayload,
        string? DisplayName,
        string? Status);

    private sealed record PlatformPersonalProfileSummary(
        string? Username,
        string? DisplayName,
        string? Email,
        string? PublicUserId,
        string? QrPayload,
        string? Phone,
        string? FirstName,
        string? LastName);

    private sealed record LinkedMerchantOrderingCapabilityResponse(
        Guid OrganizationId,
        bool CanCustomerOrder,
        bool CanCustomerDelivery,
        string? OrganizationDisplayName);

    private sealed record LinkedMerchantPageResponse(
        List<LinkedMerchantItemResponse>? Items,
        int TotalCount);

    private sealed record LinkedMerchantItemResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);

    private sealed record CustomerLinkRequestItemResponse(
        Guid OrganizationId,
        string? OrganizationDisplayName);

    private sealed record OrganizationsPageResponse(
        List<OrganizationItemResponse>? Items,
        int TotalCount);

    private sealed record OrganizationItemResponse(
        Guid Id,
        string? DisplayName,
        string? Slug);

    private sealed record ResolvedPublicUserResponse(
        string? PublicUserId,
        Guid UserIdentityId,
        string? DisplayName,
        string? MaskedEmail,
        string? Status,
        bool IsSelf);

    private sealed record InternalIdentityEligibilityResponse(
        Guid IdentityId,
        string? AccountClass,
        Guid? HomeOrganizationId,
        bool IsDisabled,
        bool? Active);
}
