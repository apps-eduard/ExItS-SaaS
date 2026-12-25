using System.Security.Claims;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Api.Authentication;

/// <summary>
/// Enforces ADR-017 scope-bound sessions for authenticated Platform browser sessions.
/// DevelopmentOperator / unauthenticated actors are not scope-classified (legacy test path).
/// </summary>
public sealed class AccountScopeGuardMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? string.Empty;
        if (!path.StartsWith("/api/", StringComparison.OrdinalIgnoreCase))
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        if (IsExempt(path))
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        var user = context.User;
        if (user.Identity?.IsAuthenticated != true
            || !string.Equals(
                user.Identity.AuthenticationType,
                PlatformSessionClaimTypes.AuthenticationScheme,
                StringComparison.Ordinal))
        {
            // Unauthenticated / DevelopmentOperator paths keep existing permission checks.
            await next(context).ConfigureAwait(false);
            return;
        }

        var accountClassRaw = user.FindFirstValue(PlatformSessionClaimTypes.AccountClass);
        if (string.IsNullOrWhiteSpace(accountClassRaw)
            || !Enum.TryParse<AccountClass>(accountClassRaw, ignoreCase: true, out var accountClass))
        {
            await WriteDeniedAsync(context, "Session is missing a bound account class.").ConfigureAwait(false);
            return;
        }

        if (!IsPathAllowed(path, accountClass))
        {
            await WriteDeniedAsync(
                context,
                $"Account class '{accountClass}' is not allowed to call '{path}'.").ConfigureAwait(false);
            return;
        }

        await next(context).ConfigureAwait(false);
    }

    private static bool IsExempt(string path)
    {
        if (path.StartsWith("/api/v1/platform/auth/", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/auth/login", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/auth/logout", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/auth/me", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // CSRF bootstrap must work for any authenticated account class (e.g. Personal/Organization
        // clearing a Platform Admin React session via logout, which still requires antiforgery).
        if (path.Equals(PlatformAntiforgeryDefaults.TokenRoute, StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("/api/v1/platform/antiforgery/", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Shell permission discovery for any authenticated class. Returns empty Platform
        // permissions for Organization/Personal (see ResolveCurrentPermissions). Other
        // /authorization/* routes remain Platform-only.
        if (path.Equals("/api/v1/platform/authorization/me", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (path.StartsWith("/api/v1/platform/local-validation", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Browser CSRF bootstrap and validation must be reachable for every authenticated account class
        // that performs cookie-session mutations (Organization staff POS bind, Personal, etc.).
        if (path.Equals("/api/v1/platform/antiforgery/token", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/antiforgery/validate", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Internal service-to-service endpoints enforce dedicated S2S token authentication directly.
        if (path.StartsWith("/api/v1/platform/internal/", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Authenticated commercial catalog (any account class); endpoint enforces session auth.
        if (path.StartsWith("/api/v1/commercial", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Authenticated merchant discovery (global catalog templates/products/categories) —
        // cross-scope, any authenticated account class. Endpoint enforces session auth and
        // organization effective Business Type entitlements (WP03). Platform Admin with
        // ViewGlobalCatalog remains unrestricted. Mirrors /api/v1/commercial.
        if (path.StartsWith("/api/v1/catalog", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Public ExItS ID — any authenticated account class (Personal/Organization/Platform).
        if (path.Equals("/api/v1/me/public-identity", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/users/resolve-public-id", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/organizations/resolve-public-id", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/qr/resolve", StringComparison.OrdinalIgnoreCase)
            || (path.StartsWith("/api/v1/organizations/", StringComparison.OrdinalIgnoreCase)
                && path.EndsWith("/public-identity", StringComparison.OrdinalIgnoreCase)))
        {
            return true;
        }

        if (path.StartsWith("/health", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // External auth callback/login routes
        if (path.StartsWith("/api/v1/platform/auth/external", StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("/signin-", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // PayMongo calls this with no ExItS session. A signed-in Personal browser must not block it.
        if (IsPayMongoWebhookPath(path))
        {
            return true;
        }

        // Anonymous staff invite accept (token + password) creates a new org-scoped staff identity.
        if (path.Equals("/api/v1/platform/invitations/accept", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/auth/organization-invitations/accept", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Customer link accept/decline is identity-bound and must not create staff membership (WP07).
        if (path.Equals("/api/v1/organizations/customer-link-requests/accept", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/organizations/customer-link-requests/decline", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Public store discovery (AllowAnonymous + rate-limited). Authenticated Organization /
        // Personal / Platform sessions must reach the same public landing as anonymous callers.
        // Narrow prefix only — do not exempt unrelated /api/v1/public/* families.
        if (IsPublicStoreDiscoveryPath(path))
        {
            return true;
        }

        return false;
    }

    /// <summary>
    /// PayMongo subscription webhook. Signed by PayMongo, not by an ExItS account class.
    /// </summary>
    internal static bool IsPayMongoWebhookPath(string path) =>
        path.Equals("/api/v1/platform/webhooks/paymongo", StringComparison.OrdinalIgnoreCase)
        || path.Equals("/api/webhooks/paymongo", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// GET /api/v1/public/stores/{publicOrganizationId}[+ /branches] — Business QR / supplier connect discovery.
    /// </summary>
    internal static bool IsPublicStoreDiscoveryPath(string path)
    {
        const string prefix = "/api/v1/public/stores/";
        return path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsPathAllowed(string path, AccountClass accountClass)
    {
        if (path.Equals("/api/v1/me/public-identity", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/users/resolve-public-id", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/organizations/resolve-public-id", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/qr/resolve", StringComparison.OrdinalIgnoreCase)
            || (path.StartsWith("/api/v1/organizations/", StringComparison.OrdinalIgnoreCase)
                && path.EndsWith("/public-identity", StringComparison.OrdinalIgnoreCase)))
        {
            return true;
        }

        if (path.StartsWith("/api/v1/personal", StringComparison.OrdinalIgnoreCase))
        {
            return accountClass is AccountClass.Personal;
        }

        // Target Organization product family (WP03+). Deny for Personal/Platform.
        if (path.StartsWith("/api/v1/organizations", StringComparison.OrdinalIgnoreCase)
            || path.StartsWith("/api/v1/products", StringComparison.OrdinalIgnoreCase))
        {
            return accountClass is AccountClass.Organization;
        }

        if (path.StartsWith("/api/v1/platform", StringComparison.OrdinalIgnoreCase))
        {
            // Shared geography reference is not tenant data. Personal, organization, and platform
            // sessions may read it. Address records stay behind their own authorization.
            if (IsSharedGeographyReferencePath(path))
            {
                return accountClass is AccountClass.Personal or AccountClass.Organization or AccountClass.Platform;
            }

            // Ownership transfer accept/decline/list is Personal-recipient capable (and Organization).
            if (IsOwnershipTransferRecipientPath(path))
            {
                return accountClass is AccountClass.Personal or AccountClass.Organization;
            }

            if (IsPersonalStaffInvitationRecipientPath(path))
            {
                return accountClass is AccountClass.Personal;
            }

            // Owner cancel lives under /ownership-transfers/{id}/cancel (not /organizations/...).
            if (IsOwnershipTransferCancelPath(path))
            {
                return accountClass is AccountClass.Organization;
            }

            // Until WP03 remaps Organization APIs off /platform, Organization sessions may call
            // organization-scoped routes that still live under /api/v1/platform/organizations/*.
            // Platform administration, catalog, global subscriptions, RBAC, and users stay Platform-only.
            if (accountClass is AccountClass.Organization)
            {
                // Allow organization-scoped governance APIs that still live under /api/v1/platform/*.
                // These require trusted selected-organization context and server-side authorization.
                // PH locality reference search is merchant configuration (not Personal customer).
                return path.StartsWith("/api/v1/platform/organizations", StringComparison.OrdinalIgnoreCase)
                    || path.StartsWith("/api/v1/platform/memberships", StringComparison.OrdinalIgnoreCase)
                    || path.StartsWith("/api/v1/platform/pos-devices", StringComparison.OrdinalIgnoreCase)
                    || path.StartsWith("/api/v1/platform/reference/ph/", StringComparison.OrdinalIgnoreCase);
            }

            return accountClass is AccountClass.Platform;
        }

        return false;
    }

    internal static bool IsSharedGeographyReferencePath(string path) =>
        path.StartsWith("/api/v1/platform/reference/geography", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// Personal-recipient staff invite paths (list / decline / accept-by-id).
    /// Token accept under /auth/... remains exempt via IsExempt.
    /// </summary>
    private static bool IsPersonalStaffInvitationRecipientPath(string path)
    {
        if (path.Equals("/api/v1/platform/invitations/my-pending", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/api/v1/platform/invitations/accept-as-personal", StringComparison.OrdinalIgnoreCase)
            || path.Equals(
                "/api/v1/platform/auth/organization-invitations/accept-as-personal",
                StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        const string prefix = "/api/v1/platform/invitations/";
        if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        var remainder = path[prefix.Length..];
        var slash = remainder.IndexOf('/');
        if (slash <= 0 || slash >= remainder.Length - 1)
        {
            return false;
        }

        if (!Guid.TryParse(remainder[..slash], out _))
        {
            return false;
        }

        var action = remainder[(slash + 1)..];
        return action.Equals("decline", StringComparison.OrdinalIgnoreCase)
            || action.Equals("accept-as-personal", StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsOwnershipTransferRecipientPath(string path)
    {
        if (path.Equals("/api/v1/platform/ownership-transfers/my-pending", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return TryGetOwnershipTransferAction(path, out var action)
               && (action.Equals("accept", StringComparison.OrdinalIgnoreCase)
                   || action.Equals("decline", StringComparison.OrdinalIgnoreCase));
    }

    private static bool IsOwnershipTransferCancelPath(string path) =>
        TryGetOwnershipTransferAction(path, out var action)
        && action.Equals("cancel", StringComparison.OrdinalIgnoreCase);

    private static bool TryGetOwnershipTransferAction(string path, out string action)
    {
        action = string.Empty;
        const string prefix = "/api/v1/platform/ownership-transfers/";
        if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        var remainder = path[prefix.Length..];
        var slash = remainder.IndexOf('/');
        if (slash <= 0 || slash >= remainder.Length - 1)
        {
            return false;
        }

        action = remainder[(slash + 1)..];
        return true;
    }

    private static async Task WriteDeniedAsync(HttpContext context, string detail)
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsJsonAsync(new
        {
            type = "https://tools.ietf.org/html/rfc9110#section-15.5.4",
            title = "Forbidden",
            status = 403,
            detail,
            errorCode = ApplicationErrorCodes.AccountScopeDenied,
            traceId = context.TraceIdentifier
        }).ConfigureAwait(false);
    }
}
