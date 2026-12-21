using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Application.Credit;
using ExItS.PinoyBusinessPOS.Domain.Credit;

namespace ExItS.PinoyBusinessPOS.IntegrationTests.Support;

/// <summary>
/// New Utang requires an approved CustomerCreditPolicy (CustomerCreditAuthorizationService).
/// Tests that record manual credit approve a policy first through the public API.
/// </summary>
internal static class PosCustomerCreditApprovalSupport
{
    private static readonly Guid ApproverActor = Guid.Parse("a9a9a9a9-0000-4000-8000-000000000001");

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Converters = { new JsonStringEnumConverter() }
    };

    public static async Task ApproveAsync(
        HttpClient client,
        Func<HttpMethod, string, HttpRequestMessage> scopedRequest,
        Guid customerId,
        decimal creditLimit = 100000m)
    {
        var policyPath = $"/api/v1/pos/customers/{customerId:D}/credit-policy";

        var current = await GetAsync(client, scopedRequest, policyPath);
        if (current.Status == nameof(CustomerCreditPolicyStatus.Approved))
        {
            return;
        }

        using var put = WithApprover(scopedRequest(HttpMethod.Put, policyPath));
        put.Content = JsonContent.Create(
            new UpsertCustomerCreditPolicyRequest(creditLimit, 30, "test configure", current.ExpectedUpdatedAtUtc));
        using var putResponse = await client.SendAsync(put);
        putResponse.EnsureSuccessStatusCode();

        var policy = await GetAsync(client, scopedRequest, policyPath);
        Assert.NotNull(policy.ExpectedUpdatedAtUtc);

        using var approve = WithApprover(scopedRequest(HttpMethod.Post, $"{policyPath}/approve"));
        approve.Content = JsonContent.Create(
            new ApproveCustomerCreditPolicyRequest("test approve", policy.ExpectedUpdatedAtUtc!.Value));
        using var approveResponse = await client.SendAsync(approve);
        approveResponse.EnsureSuccessStatusCode();
    }

    // Credit policy writes record an approving actor; bearer-scoped requests already carry one.
    private static HttpRequestMessage WithApprover(HttpRequestMessage request)
    {
        if (request.Headers.Authorization is null
            && !request.Headers.Contains(PosOrganizationHeaders.ActorHeaderName))
        {
            request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.ActorHeaderName, ApproverActor.ToString("D"));
        }

        return request;
    }

    private static async Task<CustomerCreditPolicyReadDto> GetAsync(
        HttpClient client,
        Func<HttpMethod, string, HttpRequestMessage> scopedRequest,
        string policyPath)
    {
        using var get = scopedRequest(HttpMethod.Get, policyPath);
        using var response = await client.SendAsync(get);
        response.EnsureSuccessStatusCode();
        var policy = await response.Content.ReadFromJsonAsync<CustomerCreditPolicyReadDto>(JsonOptions);
        Assert.NotNull(policy);
        return policy!;
    }
}
