using System.Security.Claims;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;

namespace ExItS.Platform.Api.Organizations;

/// <summary>
/// Organization-scoped Personal Utang → Business Credit migration (P16-WP08).
/// </summary>
internal static class UtangMigrationEndpoints
{
    public static IEndpointRouteBuilder MapUtangMigrationEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/v1/organizations/{organizationId:guid}/utang-migrations/preview", async (
            Guid organizationId,
            PreviewUtangMigrationRequest body,
            HttpContext http,
            PreviewPersonalUtangMigration preview,
            PlatformMembershipAuthz membershipAuthz,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out var userId))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var denied = await membershipAuthz.EnsureCanManageMembershipsAsync(
                PlatformAuditActions.UtangMigrationPreviewed,
                nameof(PersonalUtangMigrationBatch),
                organizationId.ToString("D"),
                organizationId,
                summary: "Preview Personal Utang migration into organization Business Credit.",
                cancellationToken: ct).ConfigureAwait(false);
            if (denied is not null)
            {
                return denied;
            }

            var result = await preview.ExecuteAsync(
                PlatformUserId.From(userId),
                PlatformOrganizationId.From(organizationId),
                body,
                ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, Results.Ok);
        });

        app.MapPost("/api/v1/organizations/{organizationId:guid}/utang-migrations", async (
            Guid organizationId,
            ExecuteUtangMigrationRequest body,
            HttpContext http,
            ExecutePersonalUtangMigration execute,
            PlatformMembershipAuthz membershipAuthz,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out var userId))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var denied = await membershipAuthz.EnsureCanManageMembershipsAsync(
                PlatformAuditActions.UtangMigrationExecuted,
                nameof(PersonalUtangMigrationBatch),
                body.BatchId.ToString("D"),
                organizationId,
                summary: "Execute Personal Utang migration into organization Business Credit.",
                cancellationToken: ct).ConfigureAwait(false);
            if (denied is not null)
            {
                return denied;
            }

            var result = await execute.ExecuteAsync(
                PlatformUserId.From(userId),
                PlatformOrganizationId.From(organizationId),
                body,
                ct).ConfigureAwait(false);
            if (result.IsSuccess)
            {
                await membershipAuthz.Inner.AuditSucceededAsync(
                    PlatformAuditActions.UtangMigrationExecuted,
                    nameof(PersonalUtangMigrationBatch),
                    body.BatchId.ToString("D"),
                    organizationId,
                    cancellationToken: ct).ConfigureAwait(false);
            }

            return PlatformApiResults.FromResult(result, Results.Ok);
        });

        app.MapPost("/api/v1/organizations/{organizationId:guid}/utang-migrations/recover", async (
            Guid organizationId,
            HttpContext http,
            RecoverPersonalUtangMigrations recover,
            PlatformMembershipAuthz membershipAuthz,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out var userId))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var denied = await membershipAuthz.EnsureCanManageMembershipsAsync(
                PlatformAuditActions.UtangMigrationExecuted,
                nameof(PersonalUtangMigrationBatch),
                organizationId.ToString("D"),
                organizationId,
                summary: "Recover incomplete Personal Utang migration sagas.",
                cancellationToken: ct).ConfigureAwait(false);
            if (denied is not null)
            {
                return denied;
            }

            var recovered = await recover
                .ExecuteAsync(PlatformOrganizationId.From(organizationId), ct)
                .ConfigureAwait(false);
            return Results.Ok(new { recovered });
        });

        app.MapGet("/api/v1/organizations/{organizationId:guid}/utang-migrations/reconciliation", async (
            Guid organizationId,
            HttpContext http,
            ReconcilePlatformWorkflows reconcile,
            PlatformMembershipAuthz membershipAuthz,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out _))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var denied = await membershipAuthz.EnsureCanManageMembershipsAsync(
                PlatformAuditActions.UtangMigrationPreviewed,
                nameof(PersonalUtangMigrationBatch),
                organizationId.ToString("D"),
                organizationId,
                summary: "Reconcile incomplete Personal Utang migration sagas.",
                cancellationToken: ct).ConfigureAwait(false);
            if (denied is not null)
            {
                return denied;
            }

            var diagnostic = await reconcile
                .ExecuteAsync(PlatformOrganizationId.From(organizationId), ct)
                .ConfigureAwait(false);
            return Results.Ok(diagnostic);
        });

        app.MapPost("/api/v1/personal/account/deletion-coordination", async (
            HttpContext http,
            CoordinatePersonalAccountDeletion coordinate,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out var userId))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var result = await coordinate.CoordinateAsync(
                    PlatformUserId.From(userId),
                    erasureAuthorized: false,
                    ct)
                .ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, Results.Ok);
        });

        app.MapPost("/api/v1/personal/account/erasure", async (
            HttpContext http,
            CoordinatePersonalAccountDeletion coordinate,
            CancellationToken ct) =>
        {
            if (!TryGetUserId(http, out var userId))
            {
                return PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized);
            }

            var result = await coordinate.RequestErasureAsync(
                    PlatformUserId.From(userId),
                    separatelyAuthorized: false,
                    ct)
                .ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, Results.Ok);
        });

        return app;
    }

    private static bool TryGetUserId(HttpContext http, out Guid userId)
    {
        userId = Guid.Empty;
        var raw = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out userId) && userId != Guid.Empty;
    }
}
