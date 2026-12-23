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
    internal const string EmptyBodySha256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
    internal const string EmptyJsonObjectSha256 = "44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a";
    private const int MaxBufferedPayloadBytes = 1_048_576;
    private static readonly UTF8Encoding StrictUtf8 = new(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);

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
        var method = (request.Method ?? string.Empty).Trim().ToUpperInvariant();
        var path = (request.Path.Value ?? string.Empty).Trim();
        var canonicalQueryHash = ComputeCanonicalQueryDigest(request.QueryString);
        var branchScope = request.Headers[PosOrganizationHeaders.BranchHeaderName].FirstOrDefault()?.Trim() ?? string.Empty;

        if (!request.Body.CanSeek)
        {
            request.EnableBuffering();
        }

        if (!request.Body.CanSeek)
        {
            if (request.ContentLength is 0)
            {
                var emptyComposite = $"v2-canonical\n{method}\n{path}\n{canonicalQueryHash}\n{branchScope}\nempty";
                var emptyDigest = SHA256.HashData(Encoding.UTF8.GetBytes(emptyComposite));
                return ("v2:" + Convert.ToHexString(emptyDigest).ToLowerInvariant(), EmptyBodySha256);
            }

            var unbufferedComposite = $"{normalizedClientHash}\n{method}\n{path}\n{canonicalQueryHash}\n{branchScope}\nunbuffered";
            var unbufferedDigest = SHA256.HashData(Encoding.UTF8.GetBytes(unbufferedComposite));
            return ("v2:" + Convert.ToHexString(unbufferedDigest).ToLowerInvariant(), null);
        }

        request.Body.Position = 0;
        using var ms = new MemoryStream();
        using var incrementalRawHash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        var buffer = ArrayPool<byte>.Shared.Rent(8192);
        var exceededBufferCap = false;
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

                incrementalRawHash.AppendData(buffer, 0, read);
                totalRead += read;
                if (!exceededBufferCap)
                {
                    if (totalRead <= MaxBufferedPayloadBytes)
                    {
                        ms.Write(buffer, 0, read);
                    }
                    else
                    {
                        exceededBufferCap = true;
                    }
                }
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

        var rawBodySha256 = Convert.ToHexString(incrementalRawHash.GetHashAndReset()).ToLowerInvariant();
        var canonicalBodyHash = exceededBufferCap
            ? rawBodySha256
            : ComputeCanonicalBodyDigest(ms.GetBuffer().AsSpan(0, (int)ms.Length));

        var composite = $"v2-canonical\n{method}\n{path}\n{canonicalQueryHash}\n{branchScope}\n{canonicalBodyHash}";
        var digest = SHA256.HashData(Encoding.UTF8.GetBytes(composite));
        return ("v2:" + Convert.ToHexString(digest).ToLowerInvariant(), rawBodySha256);
    }

    internal static string ComputeCanonicalQueryDigest(QueryString queryString)
    {
        var raw = queryString.Value;
        if (string.IsNullOrEmpty(raw))
        {
            return "empty";
        }

        var span = raw.AsSpan();
        if (span.StartsWith("?", StringComparison.Ordinal))
        {
            span = span[1..];
        }

        if (span.IsEmpty)
        {
            return "empty";
        }

        List<(DecodedQueryAtom Key, List<DecodedQueryAtom> Values)>? groups = null;
        while (!span.IsEmpty)
        {
            var ampIdx = span.IndexOf('&');
            ReadOnlySpan<char> segment;
            if (ampIdx < 0)
            {
                segment = span;
                span = ReadOnlySpan<char>.Empty;
            }
            else
            {
                segment = span[..ampIdx];
                span = span[(ampIdx + 1)..];
            }

            if (segment.IsEmpty)
            {
                continue;
            }

            var eqIdx = segment.IndexOf('=');
            var rawKey = eqIdx >= 0 ? segment[..eqIdx] : segment;
            var rawValue = eqIdx >= 0 ? segment[(eqIdx + 1)..] : ReadOnlySpan<char>.Empty;
            var decodedKey = DecodeQueryComponent(rawKey);
            var decodedValue = DecodeQueryComponent(rawValue);

            groups ??= [];
            var existingIdx = groups.FindIndex(g => g.Key == decodedKey);
            if (existingIdx >= 0)
            {
                groups[existingIdx].Values.Add(decodedValue);
            }
            else
            {
                groups.Add((decodedKey, [decodedValue]));
            }
        }

        if (groups is null || groups.Count == 0)
        {
            return "empty";
        }

        groups.Sort(static (a, b) => a.Key.CompareTo(b.Key));

        var buffer = new ArrayBufferWriter<byte>(Math.Max(128, raw.Length * 2));
        using (var writer = new Utf8JsonWriter(buffer))
        {
            writer.WriteStartArray();
            foreach (var (key, values) in groups)
            {
                writer.WriteStartArray();
                WriteQueryAtom(writer, key);
                writer.WriteStartArray();
                foreach (var val in values)
                {
                    WriteQueryAtom(writer, val);
                }

                writer.WriteEndArray();
                writer.WriteEndArray();
            }

            writer.WriteEndArray();
        }

        return Convert.ToHexString(SHA256.HashData(buffer.WrittenSpan)).ToLowerInvariant();
    }

    private readonly record struct DecodedQueryAtom(bool IsValidUtf8, string Value) : IComparable<DecodedQueryAtom>
    {
        public int CompareTo(DecodedQueryAtom other)
        {
            var validityOrder = other.IsValidUtf8.CompareTo(IsValidUtf8);
            return validityOrder != 0
                ? validityOrder
                : string.CompareOrdinal(Value, other.Value);
        }
    }

    private static DecodedQueryAtom DecodeQueryComponent(ReadOnlySpan<char> raw)
    {
        if (raw.IsEmpty)
        {
            return new DecodedQueryAtom(IsValidUtf8: true, string.Empty);
        }

        using var bytes = new MemoryStream(raw.Length);
        Span<byte> utf8CharBuf = stackalloc byte[4];
        for (var i = 0; i < raw.Length; i++)
        {
            var ch = raw[i];
            if (ch == '+')
            {
                bytes.WriteByte((byte)' ');
            }
            else if (ch == '%'
                     && i + 2 < raw.Length
                     && TryParseHexByte(raw[i + 1], raw[i + 2], out var decodedByte))
            {
                bytes.WriteByte(decodedByte);
                i += 2;
            }
            else if (Rune.TryGetRuneAt(raw.ToString(), i, out var rune))
            {
                var written = rune.EncodeToUtf8(utf8CharBuf);
                bytes.Write(utf8CharBuf[..written]);
                if (rune.Utf16SequenceLength == 2)
                {
                    i++;
                }
            }
            else
            {
                // Unpaired UTF-16 surrogate: preserve deterministic byte representation as invalid UTF-8.
                var hi = (byte)(ch >> 8);
                var lo = (byte)(ch & 0xFF);
                return new DecodedQueryAtom(
                    IsValidUtf8: false,
                    Convert.ToHexString(bytes.ToArray()) + $"_SURR_{hi:X2}{lo:X2}");
            }
        }

        var decodedSpan = bytes.GetBuffer().AsSpan(0, (int)bytes.Length);
        try
        {
            return new DecodedQueryAtom(IsValidUtf8: true, StrictUtf8.GetString(decodedSpan));
        }
        catch (DecoderFallbackException)
        {
            return new DecodedQueryAtom(IsValidUtf8: false, Convert.ToHexString(decodedSpan));
        }
    }

    private static bool TryParseHexByte(char hi, char lo, out byte value)
    {
        var hiNibble = HexNibble(hi);
        var loNibble = HexNibble(lo);
        if (hiNibble < 0 || loNibble < 0)
        {
            value = 0;
            return false;
        }

        value = (byte)((hiNibble << 4) | loNibble);
        return true;
    }

    private static int HexNibble(char c) => c switch
    {
        >= '0' and <= '9' => c - '0',
        >= 'a' and <= 'f' => c - 'a' + 10,
        >= 'A' and <= 'F' => c - 'A' + 10,
        _ => -1
    };

    private static void WriteQueryAtom(Utf8JsonWriter writer, DecodedQueryAtom atom)
    {
        if (atom.IsValidUtf8)
        {
            writer.WriteStringValue(atom.Value);
            return;
        }

        writer.WriteStartObject();
        writer.WriteString("invalidUtf8Hex", atom.Value);
        writer.WriteEndObject();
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
