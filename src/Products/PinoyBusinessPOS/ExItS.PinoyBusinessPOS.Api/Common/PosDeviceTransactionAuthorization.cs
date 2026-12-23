using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Application.Options;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;

namespace ExItS.PinoyBusinessPOS.Api.Common;

/// <summary>
/// Verifies that a money-affecting POS request originates from a registered active installation.
/// Authorization remains authoritative in Platform; no role, including Owner, bypasses this check
/// when <see cref="PosDeviceAuthorizationOptions.EnforcementEnabled"/> is true.
/// </summary>
internal interface IPosDeviceTransactionAuthorizer
{
    Task<IResult?> EnsureAuthorizedAsync(HttpRequest request, Guid organizationId, CancellationToken ct);

    /// <summary>Current enforcement flag (for POS runtime policy exposure).</summary>
    bool EnforcementEnabled { get; }
}

internal sealed class PosDeviceTransactionAuthorizer(
    HttpClient client,
    IHttpContextAccessor httpContextAccessor,
    IOptions<PlatformAuthOptions> options,
    IOptions<PosDeviceAuthorizationOptions> deviceAuthorizationOptions,
    IHostEnvironment environment,
    PosPlatformOutboundCoordinator? coordinator = null,
    IConfiguration? configuration = null) : IPosDeviceTransactionAuthorizer
{
    internal const string DeviceHeaderName = "X-Pos-Installation-Device-Id";
    private readonly PosPlatformOutboundCoordinator _coordinator =
        PosPlatformOutboundCoordinator.Resolve(coordinator, configuration);

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public bool EnforcementEnabled => deviceAuthorizationOptions.Value.EnforcementEnabled;

    public async Task<IResult?> EnsureAuthorizedAsync(HttpRequest request, Guid organizationId, CancellationToken ct)
    {
        // Web/PWA keeps EnforcementEnabled=false: device registration is off.
        // Capacitor Android/iOS sets EnforcementEnabled=true and always requires a device.
        if (!deviceAuthorizationOptions.Value.EnforcementEnabled)
        {
            return null;
        }

        return await EnsureRegisteredInstallationAsync(request, organizationId, ct).ConfigureAwait(false);
    }

    private async Task<IResult?> EnsureRegisteredInstallationAsync(
        HttpRequest request,
        Guid organizationId,
        CancellationToken ct)
    {
        var deviceId = request.Headers[DeviceHeaderName].FirstOrDefault()?.Trim();
        if (string.IsNullOrWhiteSpace(deviceId))
        {
            // Integration WebApplicationFactory has no Platform device service. Production and real
            // Development clients must still send a registered installation device id.
            if (environment.IsEnvironment("Testing"))
            {
                return null;
            }

            return Denied(
                "application.pos_device.registration_required",
                "Register this device before executing POS sales.");
        }

        if (client.BaseAddress is null)
        {
            var baseUrl = options.Value.BaseUrl;
            if (string.IsNullOrWhiteSpace(baseUrl))
            {
                return Unavailable();
            }

            client.BaseAddress = new Uri(baseUrl.TrimEnd('/') + "/", UriKind.Absolute);
        }

        var branchId = ParseOptionalBranchId(request);
        var http = httpContextAccessor.HttpContext;
        var sourceReq = http?.Request ?? request;
        var capturedAuth = CaptureDeviceAuthHeaders(sourceReq);
        var scopeKey = PosPlatformOutboundCoordinator.BuildCallerScopedKey(
            http,
            organizationId,
            $"pos-device-auth:{deviceId}:{branchId?.ToString("N") ?? "none"}");

        try
        {
            return await _coordinator.ExecuteAsync<IResult?>(
                scopeKey,
                allowShortTtlCache: false,
                async leaderCt =>
                {
                    using var platformRequest = new HttpRequestMessage(
                        HttpMethod.Post,
                        $"api/v1/platform/organizations/{organizationId:D}/pos-devices/authorize")
                    {
                        Content = JsonContent.Create(new
                        {
                            installationDeviceId = deviceId,
                            branchId
                        })
                    };
                    capturedAuth(platformRequest);

                    using var response = await client.SendAsync(platformRequest, leaderCt).ConfigureAwait(false);
                    if (response.IsSuccessStatusCode)
                    {
                        return new PosPlatformFetchOutcome<IResult?>(null, Cacheable: false);
                    }

                    var errorCode = await ReadErrorCodeAsync(response, leaderCt).ConfigureAwait(false);
                    if (response.StatusCode == HttpStatusCode.Forbidden
                        && errorCode is "application.pos_device.not_authorized"
                            or "application.pos_device.revoked"
                            or "application.pos_device.registration_required")
                    {
                        return new PosPlatformFetchOutcome<IResult?>(
                            Denied(
                                errorCode,
                                errorCode switch
                                {
                                    "application.pos_device.revoked" => "This POS device has been revoked.",
                                    "application.pos_device.registration_required" =>
                                        "Register this device before executing POS sales.",
                                    _ => "This POS device is not authorized for transactions.",
                                }),
                            Cacheable: false);
                    }

                    return new PosPlatformFetchOutcome<IResult?>(Unavailable(), Cacheable: false);
                },
                ct).ConfigureAwait(false);
        }
        catch (HttpRequestException)
        {
            return Unavailable();
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            return Unavailable();
        }
    }

    private static Guid? ParseOptionalBranchId(HttpRequest request)
    {
        if (!request.Headers.TryGetValue(PosOrganizationHeaders.BranchHeaderName, out var values)
            || string.IsNullOrWhiteSpace(values.FirstOrDefault()))
        {
            return null;
        }

        return Guid.TryParse(values.First(), out var parsed) && parsed != Guid.Empty
            ? parsed
            : null;
    }

    /// <summary>
    /// Sends only the caller's own Platform session. Browser cookies are never copied: on an isolated
    /// application host the cookie boundary has already reduced them to that application's session, which
    /// travels as <c>Authorization: PlatformSession</c>. Platform enforces the session's application binding,
    /// organization membership and branch access.
    /// </summary>
    internal static void ForwardAuthenticationHeaders(HttpRequestMessage destination, HttpRequest? source)
    {
        if (source is null)
        {
            return;
        }

        foreach (var name in new[] { "Authorization", "X-ExItS-Session-Token", "X-Dev-Platform-User-Id" })
        {
            if (source.Headers.TryGetValue(name, out var value))
            {
                destination.Headers.TryAddWithoutValidation(name, value.ToArray());
            }
        }

        var sessionToken = PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(source);
        if (string.IsNullOrWhiteSpace(sessionToken))
        {
            return;
        }

        // A product Bearer token is not a Platform session; Platform would answer 401.
        destination.Headers.Remove("Authorization");
        destination.Headers.Authorization = new AuthenticationHeaderValue("PlatformSession", sessionToken);
        if (!destination.Headers.Contains("X-ExItS-Session-Token"))
        {
            destination.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", sessionToken);
        }
    }

    private static Action<HttpRequestMessage> CaptureDeviceAuthHeaders(HttpRequest? source)
    {
        if (source is null)
        {
            return static _ => { };
        }

        var copiedHeaders = new List<(string Name, string?[] Values)>(3);
        foreach (var name in new[] { "Authorization", "X-ExItS-Session-Token", "X-Dev-Platform-User-Id" })
        {
            if (source.Headers.TryGetValue(name, out var value))
            {
                copiedHeaders.Add((name, value.ToArray()));
            }
        }

        var sessionToken = PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(source);
        return destination =>
        {
            foreach (var (name, values) in copiedHeaders)
            {
                destination.Headers.TryAddWithoutValidation(name, values);
            }

            if (!string.IsNullOrWhiteSpace(sessionToken))
            {
                destination.Headers.Remove("Authorization");
                destination.Headers.Authorization = new AuthenticationHeaderValue("PlatformSession", sessionToken);
                if (!destination.Headers.Contains("X-ExItS-Session-Token"))
                {
                    destination.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", sessionToken);
                }
            }
        };
    }

    private static async Task<string?> ReadErrorCodeAsync(HttpResponseMessage response, CancellationToken ct)
    {
        try
        {
            await using var stream = await response.Content.ReadAsStreamAsync(ct).ConfigureAwait(false);
            using var document = await JsonDocument.ParseAsync(stream, cancellationToken: ct).ConfigureAwait(false);
            return document.RootElement.TryGetProperty("errorCode", out var value) ? value.GetString() : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static IResult Denied(string errorCode, string detail) =>
        PosApiResults.Problem(errorCode, detail, StatusCodes.Status403Forbidden);

    private static IResult Unavailable() =>
        PosApiResults.Problem(
            "pos.device_authorization.unavailable",
            "Device authorization is temporarily unavailable. Retry when Platform is reachable.",
            StatusCodes.Status503ServiceUnavailable);
}
