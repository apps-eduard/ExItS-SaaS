using System.Collections.Concurrent;
using System.Net;
using System.Text;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Api.Inventory;
using ExItS.PinoyBusinessPOS.Api.OperationalSetup;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Branches;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Infrastructure;
using ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Npgsql;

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

    [Fact]
    public async Task M31_AUD_01_Concurrent_branch_and_tax_metadata_bursts_coalesce_and_reuse_branch_data_without_fanout()
    {
        var orgId = Guid.Parse("aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb");
        var branchId = Guid.Parse("cccccccc-1111-2222-3333-dddddddddddd");
        var userId = Guid.Parse("eeeeeeee-1111-2222-3333-ffffffffffff");
        var pathCounts = new ConcurrentDictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        var handler = new CountingPlatformHandler(async req =>
        {
            var path = req.RequestUri?.AbsolutePath ?? string.Empty;
            pathCounts.AddOrUpdate(path, 1, (_, count) => count + 1);
            await Task.Delay(40);

            if (path.EndsWith("/branches", StringComparison.OrdinalIgnoreCase))
            {
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(
                        $$"""[{"id":"{{branchId:D}}","name":"Main Store","code":"MAIN","isPrimary":true,"status":"Active","branchType":"RetailStore"}]""",
                        Encoding.UTF8,
                        "application/json")
                };
            }

            if (path.EndsWith("/primary-branch", StringComparison.OrdinalIgnoreCase))
            {
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(
                        $$"""{"branchId":"{{branchId:D}}"}""",
                        Encoding.UTF8,
                        "application/json")
                };
            }

            if (path.EndsWith("/branch-display-names", StringComparison.OrdinalIgnoreCase))
            {
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(
                        $$"""[{"id":"{{branchId:D}}","displayName":"Main Store"}]""",
                        Encoding.UTF8,
                        "application/json")
                };
            }

            if (path.EndsWith("/compliance-status", StringComparison.OrdinalIgnoreCase))
            {
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(
                        """{"taxConfigurationEnabled":true}""",
                        Encoding.UTF8,
                        "application/json")
                };
            }

            return new HttpResponseMessage(HttpStatusCode.NotFound);
        });

        var accessor = new AsyncLocalHttpContextAccessor();
        var services = new ServiceCollection();
        services.AddSingleton<IHttpContextAccessor>(accessor);
        services.AddSingleton<IHttpClientFactory>(new SingleHandlerHttpClientFactory(handler));
        services.AddTransient(_ => new HttpClient(handler, disposeHandler: false)
        {
            BaseAddress = new Uri("http://platform.local")
        });
        services.AddSingleton<IOptions<PlatformAuthOptions>>(
            Options.Create(new PlatformAuthOptions { BaseUrl = "http://platform.local" }));
        services.AddSingleton<IHostEnvironment>(new StubHostEnvironment());
        services.AddLogging();
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["PosPlatformClient:MaxConcurrentRequests"] = "16",
            ["PosPlatformClient:MetadataCacheTtlSeconds"] = "5"
        }).Build();
        services.AddSingleton<IConfiguration>(config);
        using var sp = services.BuildServiceProvider();

        var branchDir = ActivatorUtilities.CreateInstance<PosOrganizationBranchDirectory>(sp);
        var taxClient = ActivatorUtilities.CreateInstance<PlatformOrganizationTaxConfigurationCapabilityClient>(sp);

        var callers = Enumerable.Range(0, 20).Select(_ => Task.Run(async () =>
        {
            var ctx = new DefaultHttpContext();
            ctx.Request.Headers.Authorization = "Bearer valid-session-token-1";
            _ = ctx.Request.Cookies.Count;
            ctx.Items[PosAuthItems.ProductAccessAllowed] = true;
            ctx.Items[PosAuthItems.OrganizationId] = orgId;
            ctx.Items[PosAuthItems.UserId] = userId;
            accessor.HttpContext = ctx;

            async Task WarmBranchAsync()
            {
                await BranchRetailSalesGuard.RejectIfWarehouseAsync(branchDir, orgId, branchId);
                var primary = await branchDir.GetPrimaryBranchIdAsync(orgId);
                var names = await branchDir.GetNamesAsync(orgId, [branchId]);
                Assert.Equal(branchId, primary);
                Assert.Equal("Main Store", names[branchId]);
            }

            async Task WarmTaxAsync()
            {
                var enabled = await taxClient.IsTaxConfigurationEnabledAsync(orgId);
                Assert.True(enabled);
            }

            await Task.WhenAll(WarmBranchAsync(), WarmTaxAsync());
        }));

        await Task.WhenAll(callers);

        Assert.Equal(1, pathCounts.GetValueOrDefault($"/api/v1/platform/organizations/{orgId:D}/branches"));
        Assert.Equal(0, pathCounts.GetValueOrDefault($"/api/v1/platform/organizations/{orgId:D}/primary-branch"));
        Assert.Equal(0, pathCounts.GetValueOrDefault($"/api/v1/platform/organizations/{orgId:D}/branch-display-names"));
        Assert.Equal(1, pathCounts.GetValueOrDefault($"/api/v1/platform/organizations/{orgId:D}/compliance-status"));
    }

    [Fact]
    public void M31_AUD_01_Pos_infrastructure_applies_explicit_default_pool_budget_for_postgres_100_limit()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:PosDatabase"] = "Host=127.0.0.1;Port=5432;Database=exits_pos_test;Username=exits;Password=exits"
            })
            .Build();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddPosPersistence(config);
        using var sp = services.BuildServiceProvider();
        using var scope = sp.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<PosDbContext>();
        var csb = new NpgsqlConnectionStringBuilder(db.Database.GetConnectionString()!);

        Assert.Equal(32, csb.MaxPoolSize);
    }

    [Fact]
    public async Task M31_AUD_01_Coordinator_isolates_aborted_waiters_isolates_sessions_and_never_caches_error_responses()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["PosPlatformClient:MaxConcurrentRequests"] = "4",
                ["PosPlatformClient:MetadataCacheTtlSeconds"] = "5"
            })
            .Build();
        var coordinator = new PosPlatformOutboundCoordinator(config);

        // 1. Aborted waiter must NOT cancel sibling waiter sharing singleflight leader.
        var leaderCalls = 0;
        using var abortedCts = new CancellationTokenSource(TimeSpan.FromMilliseconds(15));
        var abortedTask = coordinator.ExecuteAsync(
            "caller:branches:org-1:session-a",
            allowShortTtlCache: true,
            async ct =>
            {
                Interlocked.Increment(ref leaderCalls);
                await Task.Delay(80, ct);
                return new PosPlatformFetchOutcome<string>("ok-payload", Cacheable: true);
            },
            abortedCts.Token);

        var survivingTask = coordinator.ExecuteAsync(
            "caller:branches:org-1:session-a",
            allowShortTtlCache: true,
            async ct =>
            {
                Interlocked.Increment(ref leaderCalls);
                await Task.Delay(80, ct);
                return new PosPlatformFetchOutcome<string>("ok-payload", Cacheable: true);
            },
            CancellationToken.None);

        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => abortedTask);
        Assert.Equal("ok-payload", await survivingTask);
        Assert.Equal(1, leaderCalls);

        // 2. Non-2xx / denied / transient error responses (Cacheable: false) are NEVER cached.
        var errorCalls = 0;
        var firstErr = await coordinator.ExecuteAsync(
            "caller:branches:org-1:revoked-session",
            allowShortTtlCache: true,
            _ =>
            {
                Interlocked.Increment(ref errorCalls);
                return Task.FromResult(new PosPlatformFetchOutcome<string?>("denied", Cacheable: false));
            },
            CancellationToken.None);
        var secondErr = await coordinator.ExecuteAsync(
            "caller:branches:org-1:revoked-session",
            allowShortTtlCache: true,
            _ =>
            {
                Interlocked.Increment(ref errorCalls);
                return Task.FromResult(new PosPlatformFetchOutcome<string?>("denied-again", Cacheable: false));
            },
            CancellationToken.None);
        Assert.Equal("denied", firstErr);
        Assert.Equal("denied-again", secondErr);
        Assert.Equal(2, errorCalls);

        // 3. Different session credentials produce distinct caller-scoped keys; revoked/denied contexts return null key (no cache).
        var orgId = Guid.NewGuid();
        var ctxA = new DefaultHttpContext();
        ctxA.Request.Headers.Authorization = "Bearer session-alpha";
        var ctxB = new DefaultHttpContext();
        ctxB.Request.Headers.Authorization = "Bearer session-beta";
        var ctxDenied = new DefaultHttpContext();
        ctxDenied.Request.Headers.Authorization = "Bearer session-alpha";
        ctxDenied.Items[PosAuthItems.Denied] = true;

        var keyA = PosPlatformOutboundCoordinator.BuildCallerScopedKey(ctxA, orgId, "branches");
        var keyB = PosPlatformOutboundCoordinator.BuildCallerScopedKey(ctxB, orgId, "branches");
        var keyDenied = PosPlatformOutboundCoordinator.BuildCallerScopedKey(ctxDenied, orgId, "branches");

        Assert.NotNull(keyA);
        Assert.NotNull(keyB);
        Assert.NotEqual(keyA, keyB);
        Assert.Null(keyDenied);
    }

    [Fact]
    public void M31_AUD_02_EncodeStoredRecordFields_supports_dual_compatible_v2_and_legacy_rollback_and_blocks_spoofed_tampering()
    {
        var orgId = Guid.NewGuid();
        var rawOriginal = "9c195d1111111111111111111111111111111111111111111111111111111111";
        var rawTampered = "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";
        var v2Composite = "v2:a331172222222222222222222222222222222222222222222222222222222222";
        var v2DiffBranch = "v2:b442283333333333333333333333333333333333333333333333333333333333";

        var createReq = new PosIdempotencyRequest(
            orgId,
            PosProductCodes.PinoyBusinessPos,
            "pos.sale.checkout",
            "idem-dual-1",
            PayloadHash: v2Composite,
            LegacyClientPayloadHash: rawOriginal,
            RawBodyPayloadHash: rawOriginal);

        var (storedPayloadHash, storedOutcomeCode) = PosIdempotencyService.EncodeStoredRecordFields(createReq, "succeeded");

        // Pre-M3.1 rollback invariant: stored payload_hash is exact 64-hex raw body hash, outcome_code <= 64 chars.
        Assert.Equal(rawOriginal, storedPayloadHash);
        Assert.True(storedOutcomeCode.Length <= 64);

        var (logicalOutcome, embeddedVerifier) = PosIdempotencyService.SplitStoredOutcomeCode(storedOutcomeCode);
        Assert.Equal("succeeded", logicalOutcome);
        Assert.Contains("|v2:", storedOutcomeCode, StringComparison.Ordinal);
        Assert.Equal(48, embeddedVerifier?.Length);

        // Honest M-3.1.1 replay -> matches.
        Assert.True(PosIdempotencyService.PayloadMatches(storedPayloadHash, createReq, storedOutcomeCode));

        // Branch header tampered with identical body -> rejected via embedded v2 verifier!
        var branchTamperedReq = createReq with { PayloadHash = v2DiffBranch };
        Assert.False(PosIdempotencyService.PayloadMatches(storedPayloadHash, branchTamperedReq, storedOutcomeCode));

        // Pre-M3.1 legacy row ("succeeded" without embedded v2) replayed honestly vs spoofed static X-Pos-Payload-Hash:
        Assert.True(PosIdempotencyService.PayloadMatches(rawOriginal, createReq, "succeeded"));
        var spoofedLegacyReplay = createReq with
        {
            PayloadHash = v2DiffBranch,
            LegacyClientPayloadHash = rawOriginal, // attacker reuses original X-Pos-Payload-Hash
            RawBodyPayloadHash = rawTampered       // but sends a modified JSON body
        };
        Assert.False(PosIdempotencyService.PayloadMatches(rawOriginal, spoofedLegacyReplay, "succeeded"));
    }

    [Fact]
    public void M311_DEF_01_EncodeStoredRecordFields_and_PayloadMatches_preserve_web_pwa_wire_and_empty_outbox_contracts_without_weakening_verification()
    {
        var orgId = Guid.NewGuid();
        var emptyBodyHash = PosIdempotencyEndpointHelper.EmptyBodySha256;
        var emptyJsonObjHash = PosIdempotencyEndpointHelper.EmptyJsonObjectSha256;
        var nonEmptyBodyHash = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
        var v2EmptyDelete = "v2:1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";

        // Web/PWA outbox-processor.ts hashes "{}" when envelope.body === undefined (0-byte HTTP body):
        var pwaOutboxEmptyReq = new PosIdempotencyRequest(
            orgId,
            PosProductCodes.PinoyBusinessPos,
            "credit.due_date.clear",
            "idem-empty-outbox",
            PayloadHash: v2EmptyDelete,
            LegacyClientPayloadHash: emptyJsonObjHash,
            RawBodyPayloadHash: emptyBodyHash);

        var (storedHash, storedOutcome) = PosIdempotencyService.EncodeStoredRecordFields(pwaOutboxEmptyReq, "succeeded");
        Assert.Equal(emptyJsonObjHash, storedHash); // Rollback to Pre-M3.1 matches Web/PWA X-Pos-Payload-Hash!
        Assert.Contains("|v2:", storedOutcome, StringComparison.Ordinal);

        // Pre-M3.1 legacy row created by Web/PWA outbox with "{}" hash and 0-byte body upgrades cleanly:
        Assert.True(PosIdempotencyService.PayloadMatches(emptyJsonObjHash, pwaOutboxEmptyReq, "succeeded"));

        // Attacker smuggling a non-empty JSON body onto that Pre-M3.1 legacy row with static "{}" header is REJECTED:
        var smuggledBodyReplay = pwaOutboxEmptyReq with { RawBodyPayloadHash = nonEmptyBodyHash };
        Assert.False(PosIdempotencyService.PayloadMatches(emptyJsonObjHash, smuggledBodyReplay, "succeeded"));

        // Spoofed arbitrary client hash on a non-empty body is NEVER trusted over RawBodyPayloadHash:
        var spoofedHeaderReq = new PosIdempotencyRequest(
            orgId,
            PosProductCodes.PinoyBusinessPos,
            "customer.create",
            "idem-spoof",
            PayloadHash: v2EmptyDelete,
            LegacyClientPayloadHash: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
            RawBodyPayloadHash: nonEmptyBodyHash);
        var (storedNonEmptyHash, _) = PosIdempotencyService.EncodeStoredRecordFields(spoofedHeaderReq, "succeeded");
        Assert.Equal(nonEmptyBodyHash, storedNonEmptyHash);
        Assert.False(PosIdempotencyService.PayloadMatches(
            "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
            spoofedHeaderReq,
            "succeeded"));
    }

    [Fact]
    public async Task M311_DEF_02_CanonicalQueryDigest_covers_empty_tampering_encoding_repeated_params_and_equivalent_requests()
    {
        // 1. Empty / bare '?' / empty delimiters are equivalent.
        Assert.Equal("empty", PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(QueryString.Empty));
        Assert.Equal("empty", PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?")));
        Assert.Equal("empty", PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?&&")));

        // 2. Encoding equivalence: '+' vs '%20', hex case '%c3%a9' vs '%C3%A9' vs UTF-8 'é', unreserved '%43' vs 'C', and distinct key reordering.
        var qFormEncoded = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(
            new QueryString("?reason=Cleared+by+caf%c3%a9&checkExpectedDueDate=true&expectedCurrentDueDate=2027-01-15"));
        var qPercentReordered = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(
            new QueryString("?expectedCurrentDueDate=2027-01-15&%72eason=%43leared%20by%20caf%C3%A9&checkExpectedDueDate=true&"));
        var qLiteralUtf8 = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(
            new QueryString("?checkExpectedDueDate=true&reason=Cleared%20by%20café&expectedCurrentDueDate=2027-01-15"));
        Assert.Equal(qFormEncoded, qPercentReordered);
        Assert.Equal(qFormEncoded, qLiteralUtf8);

        // 3. '%2B' (literal '+') must NOT collapse into '+' (space).
        var qPlusSpace = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?reason=A+B"));
        var qEncodedPlus = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?reason=A%2BB"));
        Assert.NotEqual(qPlusSpace, qEncodedPlus);

        // 4. Delimiter smuggling ('%26' / '%3D' inside value vs real '&' / '=') must NOT collide.
        var qSmuggled = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(
            new QueryString("?reason=ok%26checkExpectedDueDate%3Dtrue"));
        var qSeparateParams = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(
            new QueryString("?reason=ok&checkExpectedDueDate=true"));
        Assert.NotEqual(qSmuggled, qSeparateParams);

        // 5. Repeated parameters: preserved in value order; extra or reordered repeated values conflict.
        var qRepeatAB1 = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?tag=alpha&other=1&tag=beta"));
        var qRepeatAB2 = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?other=1&tag=alpha&tag=beta"));
        var qRepeatBA = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?other=1&tag=beta&tag=alpha"));
        var qSingleA = PosIdempotencyEndpointHelper.ComputeCanonicalQueryDigest(new QueryString("?other=1&tag=alpha"));
        Assert.Equal(qRepeatAB1, qRepeatAB2);
        Assert.NotEqual(qRepeatAB1, qRepeatBA);
        Assert.NotEqual(qRepeatAB1, qSingleA);

        // 6. VerifiedPayloadHash on empty-body DELETE request binds QueryString and supports equivalent JSON/empty wire hashes.
        var delCtx1 = new DefaultHttpContext();
        delCtx1.Request.Method = "DELETE";
        delCtx1.Request.Path = "/api/v1/pos/credit/11111111-1111-1111-1111-111111111111/due-date";
        delCtx1.Request.QueryString = new QueryString("?reason=Cleared+by+owner");

        var delCtxTampered = new DefaultHttpContext();
        delCtxTampered.Request.Method = "DELETE";
        delCtxTampered.Request.Path = delCtx1.Request.Path;
        delCtxTampered.Request.QueryString = new QueryString("?reason=Tampered+reason");

        var delCtxEquivalent = new DefaultHttpContext();
        delCtxEquivalent.Request.Method = "DELETE";
        delCtxEquivalent.Request.Path = delCtx1.Request.Path;
        delCtxEquivalent.Request.QueryString = new QueryString("?reason=Cleared%20by%20owner");

        var v2Del1 = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashAsync(
            delCtx1.Request,
            PosIdempotencyEndpointHelper.EmptyBodySha256,
            CancellationToken.None);
        var v2DelTampered = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashAsync(
            delCtxTampered.Request,
            PosIdempotencyEndpointHelper.EmptyBodySha256,
            CancellationToken.None);
        var v2DelEquivalent = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashAsync(
            delCtxEquivalent.Request,
            PosIdempotencyEndpointHelper.EmptyJsonObjectSha256,
            CancellationToken.None);

        Assert.NotEqual(v2Del1, v2DelTampered);
        Assert.Equal(v2Del1, v2DelEquivalent);
    }

    private sealed class AsyncLocalHttpContextAccessor : IHttpContextAccessor
    {
        private static readonly AsyncLocal<HttpContext?> Current = new();

        public HttpContext? HttpContext
        {
            get => Current.Value;
            set => Current.Value = value;
        }
    }

    private sealed class SingleHandlerHttpClientFactory(HttpMessageHandler handler) : IHttpClientFactory
    {
        public HttpClient CreateClient(string name) =>
            new(handler, disposeHandler: false)
            {
                BaseAddress = new Uri("http://platform.local")
            };
    }

    private sealed class StubHostEnvironment : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = Environments.Production;
        public string ApplicationName { get; set; } = "PosUnitTests";
        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }

    private sealed class CountingPlatformHandler(Func<HttpRequestMessage, Task<HttpResponseMessage>> responder) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            responder(request);
    }
}
