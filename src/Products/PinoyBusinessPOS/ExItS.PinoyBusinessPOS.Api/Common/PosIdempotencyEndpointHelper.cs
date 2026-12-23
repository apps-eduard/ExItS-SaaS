using System.Buffers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Common;

namespace ExItS.PinoyBusinessPOS.Api.Common;

internal static class PosIdempotencyEndpointHelper
{
    public const string TransactionRetriesHeader = "X-Pos-Transaction-Retries";
    private const int MaxBufferedPayloadBytes = 1_048_576;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    public static async Task<IResult> ExecuteMutationAsync<TDomain, TDto>(
        HttpRequest request,
        Guid organizationId,
        string operationType,
        IPosIdempotencyService idempotency,
        Func<CancellationToken, Task<ApplicationResult<TDomain>>> executeUseCase,
        Func<TDomain, TDto> map,
        Func<TDto, IResult> onCreated,
        CancellationToken ct,
        bool allowTransientTransactionRetry = false,
        Func<CancellationToken, Task>? beforeFirstTransaction = null,
        Func<CancellationToken, Task<ApplicationResult<TDomain>?>>? reconcileAmbiguousDirectCommit = null,
        Func<TDomain, bool>? isDomainReplay = null)
    {
        if (!PosIdempotencyRequestHeaders.TryRead(request, out var headers, out var validationProblem))
        {
            return validationProblem!;
        }

        if (!headers.IsPresent)
        {
            if (!allowTransientTransactionRetry)
            {
                if (beforeFirstTransaction is not null)
                {
                    await beforeFirstTransaction(ct).ConfigureAwait(false);
                }

                var direct = await executeUseCase(ct).ConfigureAwait(false);
                return PosApiResults.FromResult(direct, d => onCreated(map(d)));
            }

            try
            {
                var transientOutcome = await idempotency.ExecuteTransientAsync(
                        executeUseCase,
                        shouldCommit: static r => r.IsSuccess,
                        ct: ct,
                        beforeFirstTransaction: beforeFirstTransaction,
                        reconcileAmbiguousCommit: reconcileAmbiguousDirectCommit)
                    .ConfigureAwait(false);

                RecordRetryHeader(request.HttpContext, transientOutcome.RetryCount);
                return PosApiResults.FromResult(transientOutcome.Result, d => onCreated(map(d)));
            }
            catch (PersistenceConflictException ex)
            {
                RecordRetryHeader(request.HttpContext, ex.RetryCount);
                if (string.Equals(ex.ErrorCode, ApplicationErrorCodes.ConcurrencyConflict, StringComparison.Ordinal))
                {
                    request.HttpContext.Response.Headers["Retry-After"] = "1";
                }

                return PosApiResults.Problem(ex.ErrorCode, ex.Message, PosApiResults.MapStatusCode(ex.ErrorCode));
            }
        }

        var normalizedClientHash = headers.PayloadHash!.Trim().ToLowerInvariant();
        var (verifiedPayloadHash, rawBodyHash) = await ComputeVerifiedPayloadHashesAsync(
                request,
                normalizedClientHash,
                ct)
            .ConfigureAwait(false);
        var domainAlreadyExisted = false;

        try
        {
            var outcome = await idempotency.ExecuteAsync(
                    new PosIdempotencyRequest(
                        organizationId,
                        PosProductCodes.PinoyBusinessPos,
                        operationType,
                        headers.IdempotencyKey!,
                        verifiedPayloadHash,
                        headers.OperationId,
                        AllowTransientTransactionRetry: allowTransientTransactionRetry,
                        LegacyClientPayloadHash: normalizedClientHash,
                        RawBodyPayloadHash: rawBodyHash),
                    async ct2 =>
                    {
                        domainAlreadyExisted = false;
                        var result = await executeUseCase(ct2).ConfigureAwait(false);
                        if (!result.IsSuccess)
                        {
                            throw new PosIdempotencyAbortException(result.ErrorCode!, result.ErrorMessage!);
                        }

                        domainAlreadyExisted = isDomainReplay?.Invoke(result.Value!) == true;
                        var dto = map(result.Value!);
                        var reference = ExtractServerReference(dto);
                        return new PosIdempotencyExecutionResult(
                            "succeeded",
                            JsonSerializer.Serialize(dto, JsonOptions),
                            reference);
                    },
                    ct,
                    beforeFirstTransaction)
                .ConfigureAwait(false);

            RecordRetryHeader(request.HttpContext, outcome.RetryCount);

            if (outcome.IsConflict)
            {
                return Results.Conflict(new
                {
                    outcome.IsReplay,
                    outcome.IsConflict,
                    outcome.OutcomeCode,
                    outcome.ServerReference,
                    outcome.OutcomeBodyJson
                });
            }

            if (outcome.IsReplay || domainAlreadyExisted)
            {
                var replay = DeserializeOutcome<TDto>(outcome.OutcomeBodyJson);
                return replay is null
                    ? PosApiResults.Problem(
                        ApplicationErrorCodes.DomainViolation,
                        "Stored idempotency outcome could not be deserialized.",
                        StatusCodes.Status500InternalServerError)
                    : Results.Ok(replay);
            }

            var created = DeserializeOutcome<TDto>(outcome.OutcomeBodyJson);
            return created is null
                ? PosApiResults.Problem(
                    ApplicationErrorCodes.DomainViolation,
                    "Idempotency outcome could not be deserialized.",
                    StatusCodes.Status500InternalServerError)
                : onCreated(created);
        }
        catch (PosIdempotencyAbortException ex)
        {
            if (string.Equals(ex.ErrorCode, ApplicationErrorCodes.ConcurrencyConflict, StringComparison.Ordinal))
            {
                request.HttpContext.Response.Headers["Retry-After"] = "1";
            }

            return PosApiResults.Problem(ex.ErrorCode, ex.Message, PosApiResults.MapStatusCode(ex.ErrorCode));
        }
        catch (PersistenceConflictException ex)
        {
            RecordRetryHeader(request.HttpContext, ex.RetryCount);
            if (string.Equals(ex.ErrorCode, ApplicationErrorCodes.ConcurrencyConflict, StringComparison.Ordinal))
            {
                request.HttpContext.Response.Headers["Retry-After"] = "1";
            }

            return PosApiResults.Problem(ex.ErrorCode, ex.Message, PosApiResults.MapStatusCode(ex.ErrorCode));
        }
    }

    private static void RecordRetryHeader(HttpContext? httpContext, int retryCount)
    {
        if (httpContext is not null && retryCount > 0)
        {
            httpContext.Response.Headers[TransactionRetriesHeader] = retryCount.ToString(
                System.Globalization.CultureInfo.InvariantCulture);
        }
    }

    internal static async Task<string> ComputeVerifiedPayloadHashAsync(
        HttpRequest request,
        string normalizedClientHash,
        CancellationToken ct)
    {
        var (verified, _) = await ComputeVerifiedPayloadHashesAsync(request, normalizedClientHash, ct)
            .ConfigureAwait(false);
        return verified;
    }

    internal static async Task<(string VerifiedCompositeHash, string? RawBodySha256)> ComputeVerifiedPayloadHashesAsync(
        HttpRequest request,
        string normalizedClientHash,
        CancellationToken ct)
    {
        if (!request.Body.CanSeek)
        {
            return (normalizedClientHash, null);
        }

        request.Body.Position = 0;
        using var ms = new MemoryStream();
        var buffer = ArrayPool<byte>.Shared.Rent(8192);
        try
        {
            var totalRead = 0;
            while (true)
            {
                var read = await request.Body.ReadAsync(buffer.AsMemory(0, buffer.Length), ct).ConfigureAwait(false);
                if (read <= 0)
                {
                    break;
                }

                totalRead += read;
                if (totalRead > MaxBufferedPayloadBytes)
                {
                    break;
                }

                ms.Write(buffer, 0, read);
            }
        }
        finally
        {
            ArrayPool<byte>.Shared.Return(buffer);
            if (request.Body.CanSeek)
            {
                request.Body.Position = 0;
            }
        }

        var rawSpan = ms.GetBuffer().AsSpan(0, (int)ms.Length);
        var rawBodySha256 = Convert.ToHexString(SHA256.HashData(rawSpan)).ToLowerInvariant();
        var canonicalBodyHash = ComputeCanonicalBodyDigest(rawSpan);
        var method = (request.Method ?? string.Empty).Trim().ToUpperInvariant();
        var path = (request.Path.Value ?? string.Empty).Trim();
        var branchScope = request.Headers[PosOrganizationHeaders.BranchHeaderName].FirstOrDefault()?.Trim() ?? string.Empty;

        var composite = $"{normalizedClientHash}\n{method}\n{path}\n{branchScope}\n{canonicalBodyHash}";
        var digest = SHA256.HashData(Encoding.UTF8.GetBytes(composite));
        return ("v2:" + Convert.ToHexString(digest).ToLowerInvariant(), rawBodySha256);
    }

    internal static string ComputeCanonicalBodyDigest(ReadOnlySpan<byte> rawBody)
    {
        if (rawBody.IsEmpty)
        {
            return "empty";
        }

        try
        {
            using var doc = JsonDocument.Parse(rawBody.ToArray());
            var buffer = new ArrayBufferWriter<byte>(Math.Max(128, rawBody.Length));
            using (var writer = new Utf8JsonWriter(buffer))
            {
                WriteCanonicalElement(writer, doc.RootElement);
            }

            return Convert.ToHexString(SHA256.HashData(buffer.WrittenSpan)).ToLowerInvariant();
        }
        catch (JsonException)
        {
            return Convert.ToHexString(SHA256.HashData(rawBody)).ToLowerInvariant();
        }
    }

    private static void WriteCanonicalElement(Utf8JsonWriter writer, JsonElement element)
    {
        switch (element.ValueKind)
        {
            case JsonValueKind.Object:
                writer.WriteStartObject();
                foreach (var prop in element.EnumerateObject()
                             .Where(p => p.Value.ValueKind != JsonValueKind.Null)
                             .OrderBy(p => p.Name, StringComparer.Ordinal))
                {
                    writer.WritePropertyName(prop.Name);
                    WriteCanonicalElement(writer, prop.Value);
                }

                writer.WriteEndObject();
                break;

            case JsonValueKind.Array:
                writer.WriteStartArray();
                foreach (var item in element.EnumerateArray())
                {
                    WriteCanonicalElement(writer, item);
                }

                writer.WriteEndArray();
                break;

            default:
                element.WriteTo(writer);
                break;
        }
    }

    private static TDto? DeserializeOutcome<TDto>(string? json) =>
        string.IsNullOrWhiteSpace(json) ? default : JsonSerializer.Deserialize<TDto>(json, JsonOptions);

    private static string? ExtractServerReference<TDto>(TDto dto) => dto switch
    {
        Application.Customers.POSCustomerDto c => c.CustomerId.ToString("D"),
        Application.Credit.CreditEntryDto e => e.CreditEntryId.ToString("D"),
        Application.Payments.RepaymentDto r => r.RepaymentId.ToString("D"),
        Application.Payments.PosRepaymentDto p => p.RepaymentId.ToString("D"),
        Application.Payments.BusinessRepaymentDto br => br.RepaymentId.ToString("D"),
        Application.Sales.PosSaleDto s => s.SaleId.ToString("D"),
        Application.Expenses.PosExpenseDto e => e.ExpenseId.ToString("D"),
        Application.Purchasing.PosPurchaseOrderDto p => p.PurchaseOrderId.ToString("D"),
        Application.Purchasing.PosGoodsReceiptDto g => g.GoodsReceiptId.ToString("D"),
        Application.Inventory.PosInventoryAccountDto a => a.ProductId.ToString("D"),
        Application.Inventory.PosStockMovementDto sm => sm.MovementId.ToString("D"),
        Application.Inventory.StockUseDto su => su.StockUseId.ToString("D"),
        Application.Inventory.WasteLossDto wl => wl.WasteLossId.ToString("D"),
        Application.Inventory.ProductionRunDto pr => pr.ProductionRunId.ToString("D"),
        Application.CashierShifts.PosCashierShiftMovementDto m => m.MovementId.ToString("D"),
        Application.Returns.PosSaleReturnDto r => r.ReturnId.ToString("D"),
        Application.Permissions.PosRoleAssignmentDto a => a.AssignmentId.ToString("D"),
        Application.Catalog.PosCatalogImportJobDto j => j.JobId.ToString("D"),
        Application.CustomerOrdering.CustomerOrderDto o => o.OrderId.ToString("D"),
        Application.SupplierPayables.PosSupplierPayablePaymentDto sp => sp.PaymentId.ToString("D"),
        _ => null
    };
}
