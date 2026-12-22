using System.Text;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace ExItS.PinoyBusinessPOS.UnitTests.Sales;

public sealed class PosConcurrencyUnitTests
{
    [Fact]
    public void CanonicalBodyDigest_is_invariant_to_whitespace_property_order_and_null_omission_but_detects_value_changes()
    {
        var jsonA = Encoding.UTF8.GetBytes("""{"lines":[{"productId":"11111111-1111-1111-1111-111111111111","quantity":2}],"paymentMethod":"Cash","saleId":null}""");
        var jsonB = Encoding.UTF8.GetBytes("""
            {
              "paymentMethod": "Cash",
              "lines": [
                {
                  "quantity": 2,
                  "productId": "11111111-1111-1111-1111-111111111111"
                }
              ]
            }
            """);
        var jsonMutatedQty = Encoding.UTF8.GetBytes("""{"paymentMethod":"Cash","lines":[{"productId":"11111111-1111-1111-1111-111111111111","quantity":3}]}""");

        var digestA = PosIdempotencyEndpointHelper.ComputeCanonicalBodyDigest(jsonA);
        var digestB = PosIdempotencyEndpointHelper.ComputeCanonicalBodyDigest(jsonB);
        var digestMutated = PosIdempotencyEndpointHelper.ComputeCanonicalBodyDigest(jsonMutatedQty);

        Assert.Equal(digestA, digestB);
        Assert.NotEqual(digestA, digestMutated);
        Assert.Equal("empty", PosIdempotencyEndpointHelper.ComputeCanonicalBodyDigest(ReadOnlySpan<byte>.Empty));
    }

    [Fact]
    public async Task VerifiedPayloadHash_binds_route_branch_body_and_client_hash_within_128_chars()
    {
        var ctx1 = new DefaultHttpContext();
        ctx1.Request.Method = "POST";
        ctx1.Request.Path = "/api/v1/pos/sales";
        ctx1.Request.Headers[PosOrganizationHeaders.BranchHeaderName] = "11111111-1111-1111-1111-111111111111";
        ctx1.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes("""{"paymentMethod":"Cash","amountTendered":50}"""));

        var ctx2 = new DefaultHttpContext();
        ctx2.Request.Method = "POST";
        ctx2.Request.Path = "/api/v1/pos/sales";
        ctx2.Request.Headers[PosOrganizationHeaders.BranchHeaderName] = "22222222-2222-2222-2222-222222222222";
        ctx2.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes("""{"paymentMethod":"Cash","amountTendered":50}"""));

        var hash1 = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashAsync(ctx1.Request, "clienthash", CancellationToken.None);
        var hash2 = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashAsync(ctx2.Request, "clienthash", CancellationToken.None);

        Assert.StartsWith("v2:", hash1, StringComparison.Ordinal);
        Assert.True(hash1.Length <= 128);
        Assert.NotEqual(hash1, hash2);
        Assert.Equal(0, ctx1.Request.Body.Position); // Rewound cleanly after digest calculation.
    }

    [Fact]
    public void PayloadMatches_verifies_v2_composite_hash_and_preserves_legacy_pre_m31_rows()
    {
        var req = new PosIdempotencyRequest(
            Guid.NewGuid(),
            PosProductCodes.PinoyBusinessPos,
            "pos.sale.checkout",
            "idem-1",
            PayloadHash: "v2:111122223333",
            LegacyClientPayloadHash: "legacyraw64hex");

        Assert.True(PosIdempotencyService.PayloadMatches("v2:111122223333", req));
        Assert.False(PosIdempotencyService.PayloadMatches("v2:999999999999", req));
        Assert.True(PosIdempotencyService.PayloadMatches("legacyraw64hex", req));
        Assert.False(PosIdempotencyService.PayloadMatches("differentlegacyhex", req));
    }

    [Fact]
    public void ComputeRetryDelayMs_respects_remaining_budget_and_tier_bounds()
    {
        for (var i = 0; i < 20; i++)
        {
            var early = PosIdempotencyService.ComputeRetryDelayMs(attempt: 0, remainingBudgetMs: 1000);
            Assert.InRange(early, 1, 14);

            var capped = PosIdempotencyService.ComputeRetryDelayMs(attempt: 18, remainingBudgetMs: 15);
            Assert.InRange(capped, 1, 10);
        }
    }

    [Fact]
    public void IsTransientConcurrencyException_distinguishes_transient_conflicts_from_business_conflicts()
    {
        Assert.True(PosIdempotencyService.IsTransientConcurrencyException(
            new DbUpdateConcurrencyException("row modified"),
            allowPersistenceConflictRetry: false));

        Assert.True(PosIdempotencyService.IsTransientConcurrencyException(
            new PersistenceConflictException(ApplicationErrorCodes.ConcurrencyConflict, "busy"),
            allowPersistenceConflictRetry: true));

        Assert.False(PosIdempotencyService.IsTransientConcurrencyException(
            new PersistenceConflictException(ApplicationErrorCodes.ConcurrencyConflict, "busy"),
            allowPersistenceConflictRetry: false));

        Assert.False(PosIdempotencyService.IsTransientConcurrencyException(
            new PersistenceConflictException(ApplicationErrorCodes.MobileConflict, "duplicate mobile"),
            allowPersistenceConflictRetry: true));
    }
}
