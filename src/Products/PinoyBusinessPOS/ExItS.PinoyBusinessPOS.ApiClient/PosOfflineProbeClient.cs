using System.Net.Http.Json;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Common;

namespace ExItS.PinoyBusinessPOS.ApiClient;

public interface IPosOfflineProbeClient
{
    Task<ApiResult<DevOfflineProbeClientResponse>> SubmitAsync(
        DevOfflineProbeClientRequest request,
        CancellationToken ct = default);
}

public sealed record DevOfflineProbeClientRequest(
    Guid OperationId,
    string IdempotencyKey,
    string PayloadHash,
    string EchoToken,
    int PayloadVersion = 1,
    string? DeviceId = null);

public sealed record DevOfflineProbeClientResponse(
    bool IsReplay,
    bool IsConflict,
    string OutcomeCode,
    string? ServerReference,
    string? OutcomeBodyJson);

public sealed class PosOfflineProbeClient(HttpClient httpClient, IConnectivityService? connectivity = null)
    : IPosOfflineProbeClient
{
    public async Task<ApiResult<DevOfflineProbeClientResponse>> SubmitAsync(
        DevOfflineProbeClientRequest request,
        CancellationToken ct = default)
    {
        if (connectivity is not null && !await connectivity.IsConnectedAsync(ct).ConfigureAwait(false))
        {
            return ApiResult<DevOfflineProbeClientResponse>.Offline();
        }

        try
        {
            using var response = await httpClient
                .PostAsJsonAsync("/api/v1/pos/dev/offline-probe", request, ct)
                .ConfigureAwait(false);

            if (response.StatusCode == System.Net.HttpStatusCode.Conflict)
            {
                var conflict = await response.Content
                    .ReadFromJsonAsync<DevOfflineProbeClientResponse>(cancellationToken: ct)
                    .ConfigureAwait(false);
                return new ApiResult<DevOfflineProbeClientResponse>
                {
                    Status = ApiCallStatus.Conflict,
                    Data = conflict,
                    Error = new ApiError("Conflict", "Idempotency payload mismatch", "conflict_payload_mismatch", null, 409)
                };
            }

            if (!response.IsSuccessStatusCode)
            {
                var status = (int)response.StatusCode;
                var apiStatus = status switch
                {
                    400 => ApiCallStatus.Validation,
                    401 => ApiCallStatus.Unauthorized,
                    403 => ApiCallStatus.Forbidden,
                    404 => ApiCallStatus.NotFound,
                    >= 500 => ApiCallStatus.Unavailable,
                    _ => ApiCallStatus.Failed
                };
                return ApiResult<DevOfflineProbeClientResponse>.Failure(
                    apiStatus,
                    new ApiError(response.ReasonPhrase, null, null, null, status));
            }

            var body = await response.Content
                .ReadFromJsonAsync<DevOfflineProbeClientResponse>(cancellationToken: ct)
                .ConfigureAwait(false);
            return body is null
                ? ApiResult<DevOfflineProbeClientResponse>.Failure(ApiCallStatus.Failed)
                : ApiResult<DevOfflineProbeClientResponse>.Success(body);
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            return ApiResult<DevOfflineProbeClientResponse>.Timeout();
        }
        catch (HttpRequestException)
        {
            return ApiResult<DevOfflineProbeClientResponse>.Offline();
        }
    }
}
