using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Api.Identity;

internal static class AccountDeletionGovernanceEndpoints
{
    internal static void Map(IEndpointRouteBuilder app)
    {
        // Never allow the development operator or a development user-id header to stand in for a session.
        var users = app.MapGroup("/api/v1/platform/users/{userId:guid}").RequireAuthorization();
        users.MapPost("/deletion-coordination", Handler(requestErasure: false));
        users.MapPost("/erasure", Handler(requestErasure: true));
    }

    private static Delegate Handler(bool requestErasure) => async (
        Guid userId,
        LifecycleReasonRequest? body,
        HttpRequest request,
        CoordinatePersonalAccountDeletion workflow,
        CancellationToken ct) =>
    {
        if (userId == Guid.Empty)
        {
            return PlatformApiResults.Problem(
                ApplicationErrorCodes.DomainViolation, "A target user is required.", StatusCodes.Status400BadRequest);
        }

        var keys = request.Headers["Idempotency-Key"];
        var result = await workflow.ExecuteAsync(
            PlatformUserId.From(userId), requestErasure, keys.Count == 1 ? keys[0] : null,
            body?.Reason, body?.ActorPassword, body?.MfaCode, ct).ConfigureAwait(false);
        return PlatformApiResults.FromResult(result, value => Results.Ok(new
        {
            value.Account.UserIdentityId,
            value.Account.IdentityStatus,
            value.Account.LoginDisabled,
            value.Account.FinanceRetained,
            value.Account.ErasurePerformed,
            value.Account.Status,
            value.IdempotentReplay
        }));
    };
}
