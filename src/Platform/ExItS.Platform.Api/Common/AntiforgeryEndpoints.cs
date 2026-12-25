using Microsoft.AspNetCore.Antiforgery;

namespace ExItS.Platform.Api.Common;

internal static class AntiforgeryEndpoints
{
    public static IEndpointRouteBuilder MapAntiforgeryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet(PlatformAntiforgeryDefaults.TokenRoute, (HttpContext http, IAntiforgery antiforgery) =>
        {
            var tokens = antiforgery.GetAndStoreTokens(http);
            return Results.Ok(new
            {
                headerName = PlatformAntiforgeryDefaults.HeaderName,
                token = tokens.RequestToken,
            });
        })
        .AllowAnonymous()
        .DisableRateLimiting();

        app.MapPost(PlatformAntiforgeryDefaults.ValidateRoute, async (HttpContext http, IAntiforgery antiforgery) =>
        {
            try
            {
                await antiforgery.ValidateRequestAsync(http).ConfigureAwait(false);
                return Results.NoContent();
            }
            catch (AntiforgeryValidationException)
            {
                return Results.Json(
                    new
                    {
                        title = "Antiforgery token validation failed.",
                        status = StatusCodes.Status400BadRequest,
                        detail = "A valid browser antiforgery token is required for this request.",
                        errorCode = PlatformAntiforgeryDefaults.InvalidErrorCode,
                        traceId = http.TraceIdentifier
                    },
                    contentType: "application/problem+json",
                    statusCode: StatusCodes.Status400BadRequest);
            }
        })
        .RequireAuthorization()
        .DisableRateLimiting();

        return app;
    }
}
