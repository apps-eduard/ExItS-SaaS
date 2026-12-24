using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

public sealed class HttpPlatformIdentityClient(HttpClient http) : IPlatformIdentityClient
{
    private static readonly JsonSerializerOptions Json = new() { PropertyNameCaseInsensitive = true };

    public async Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var introspection = await PostAsync<IntrospectionResponse>(
                "/api/v1/platform/auth/introspect",
                credentials,
                credentials.BearerToken is null ? null : JsonSerializer.Serialize(new { token = credentials.BearerToken }),
                cancellationToken)
            .ConfigureAwait(false);
        if (introspection is null || !introspection.Active || introspection.UserId is not Guid userId || userId == Guid.Empty)
        {
            return introspection is { Active: false }
                ? new PlatformCallerSession(Guid.Empty, null, string.Empty, null, null, null, null, false)
                : null;
        }

        var me = await GetAsync<SessionResponse>("/api/v1/platform/auth/me", credentials, cancellationToken)
            .ConfigureAwait(false);
        if (me is null || me.UserId != userId)
        {
            return null;
        }

        return new PlatformCallerSession(
            me.UserId,
            me.AccountProfileId,
            me.AccountClass ?? string.Empty,
            me.HomeOrganizationId,
            me.DisplayName,
            me.Email,
            me.Username,
            true);
    }

    public async Task<ConsumerIdentitySnapshot?> GetIdentitySnapshotAsync(
        Guid identityId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var caller = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        if (caller is null || !caller.Active || caller.UserId != identityId)
        {
            return null;
        }

        return new ConsumerIdentitySnapshot(caller.UserId, caller.AccountClass, caller.HomeOrganizationId, false);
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

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/v1/platform/organizations/{organizationId:D}/document-public-identity");
        ApplyCredentials(request, credentials);
        using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
        if ((int)response.StatusCode >= 500 || response.StatusCode == System.Net.HttpStatusCode.Unauthorized)
        {
            throw new InvalidOperationException("Platform organization lookup is unavailable.");
        }

        return new ConsumerOrganizationSnapshot(organizationId);
    }

    private async Task<T?> GetAsync<T>(string path, PlatformCallerCredentials credentials, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, path);
        ApplyCredentials(request, credentials);
        using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
        if (!response.IsSuccessStatusCode)
        {
            return default;
        }

        await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        return await JsonSerializer.DeserializeAsync<T>(stream, Json, cancellationToken).ConfigureAwait(false);
    }

    private async Task<T?> PostAsync<T>(
        string path,
        PlatformCallerCredentials credentials,
        string? json,
        CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, path);
        ApplyCredentials(request, credentials);
        if (json is not null)
        {
            request.Content = new StringContent(json, Encoding.UTF8, "application/json");
        }

        using var response = await http.SendAsync(request, cancellationToken).ConfigureAwait(false);
        if (!response.IsSuccessStatusCode)
        {
            return default;
        }

        await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        return await JsonSerializer.DeserializeAsync<T>(stream, Json, cancellationToken).ConfigureAwait(false);
    }

    private static void ApplyCredentials(HttpRequestMessage request, PlatformCallerCredentials credentials)
    {
        if (!string.IsNullOrWhiteSpace(credentials.BearerToken))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", credentials.BearerToken);
        }

        if (!string.IsNullOrWhiteSpace(credentials.CookieHeader))
        {
            request.Headers.TryAddWithoutValidation("Cookie", credentials.CookieHeader);
        }
    }

    private sealed record IntrospectionResponse(bool Active, Guid? UserId);

    private sealed record SessionResponse(
        Guid UserId,
        Guid? AccountProfileId,
        string? AccountClass,
        Guid? HomeOrganizationId,
        string? DisplayName,
        string? Email,
        string? Username);
}
