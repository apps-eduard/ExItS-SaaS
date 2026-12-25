using System.Net.Http.Json;
using ExItS.Platform.Application.Workflows;

namespace ExItS.Platform.Infrastructure.Workflows;

public sealed class HttpConsumerOrganizationBlockProbe(HttpClient httpClient) : IConsumerOrganizationBlockProbe
{
    public async Task<bool> IsOrganizationBlockedAsync(
        Guid personalUserIdentityId,
        Guid organizationId,
        CancellationToken cancellationToken = default)
    {
        using var response = await httpClient
            .GetAsync(
                $"/api/v1/internal/workflows/organization-blocks/{personalUserIdentityId:D}/{organizationId:D}",
                cancellationToken)
            .ConfigureAwait(false);
        response.EnsureSuccessStatusCode();
        var payload = await response.Content
            .ReadFromJsonAsync<BlockProbeResponse>(cancellationToken)
            .ConfigureAwait(false);
        return payload?.Blocked == true;
    }

    private sealed record BlockProbeResponse(bool Blocked);
}
