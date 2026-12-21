# Stage B3 — Session and authentication isolation (A2-D10)

[Project state](../../PROJECT_STATE.md) · [Decision register](stage-a2-decision-register.md) · [Roadmap](stage-a-to-e-migration-roadmap.md) · [Report](../reports/STAGE-B3-session-and-authentication-isolation.md)

**Status:** Implemented on `main` (2026-12-21). Owner authorized B3 and approved A2-D10.
**Scope:** Independent session boundaries for Pinoy One Consumer, Pinoy Business POS (Organization / Admin-ops / staff) and Platform Admin. No application extraction (B4/B5), no database separation (B7), no redesign and no new libraries.

## Applications

| Application code | Application | Account classes that may sign in | Platform permissions | Organization context / organization access-token grants |
|---|---|---|---|---|
| `consumer` | Pinoy One Consumer | Personal | No | No (buyer `grantType=session` without organization still works) |
| `business` | Pinoy Business POS | Organization staff, Personal owner (Organization profile preferred) | No | Yes |
| `admin` | Platform Admin | Platform | Yes | No |
| `legacy` | Combined clients on unconfigured hosts | Any (existing behavior) | Yes, when the session is legacy or admin | Yes, when the session is legacy or business |

Source: `src/Platform/ExItS.Platform.Application/Identity/PlatformApplications.cs`.

## Server-side binding

- Session tokens for isolated applications are minted as `{application}.{opaque}`. The persisted session hash covers the whole token, so the prefix cannot be edited without invalidating the session. Legacy tokens stay unprefixed.
- The authentication handler adds claim `exits_application`. Authorization reads it from the session, never from a header, cookie name, port or frontend route.
- Platform staff authority (`PlatformActorContext.CanExercisePlatformPermissions`) applies only to `admin`, `legacy` or unbound sessions.
- Organization context selection and organization access-token grants return `OrganizationContextNotEligible` unless the session is `business` or `legacy`.
- Login, external login, account-profile switch, Start a Business and web handoff mint sessions for the request's application. A profile that the application does not allow returns `AccountProfileNotAvailable`; no profile is created.
- Start a Business from an isolated Consumer session never returns a Business token to the Consumer client: the minted token is revoked and the response carries no session.
- Web handoff tickets record their target application (`organization` → `business`, `personal` → `consumer`, `platform` → `admin`). Redeeming on another application's host revokes the minted session and returns `WebHandoffUnauthorized`. Isolated handoff never revokes or shares the source session.

## Hosts and cookies

Configuration section `ExItSApplicationHosts` (Platform API and POS API):

```json
"ExItSApplicationHosts": {
  "Consumer": [ "one.example" ],
  "Business": [ "pos.example" ],
  "Admin": [ "admin.example" ]
}
```

- Entries are exact host names. The Platform API refuses to start when an entry has a port, path or wildcard, or when a host is listed twice. Unlisted hosts are `legacy`.
- On an isolated host the API accepts only that application's session from any source (cookie, `X-ExItS-Session-Token` header or legacy cookie name). Foreign sessions are anonymous (401).
- Cookies are host-only (no `Domain`) and application-specific:
  - HTTP development: `.ExItS.{Consumer|Business|Admin}.Session` and `.ExItS.{…}.Antiforgery`.
  - HTTPS (`Secure`): `__Host-ExItS.{…}.Session` and `__Host-ExItS.{…}.Antiforgery`, `Path=/`.
- `HttpOnly`, `SameSite=Lax` and `Secure` follow the existing cookie policy. Production HTTPS enforcement is unchanged.
- Foreign and legacy cookies are dropped from the request on isolated hosts before authentication and antiforgery run, so one application's antiforgery token cannot authorize another application's mutation.
- A session cookie is written only when the token's application equals the host's application.
- POS API maps the host's session cookie to the forwarded Platform credential and drops other applications' cookies (`PlatformApplicationSessionCookieBoundaryMiddleware`).

## Compatibility boundaries

- With no `ExItSApplicationHosts` configuration, every host is `legacy` and the combined POS React client (5178, Local Validation 5177) and Admin Web keep `.ExItS.Platform.Auth` exactly as before.
- A legacy host accepts isolated tokens presented by header but never stores them in the legacy cookie, and authority stays limited to the token's application.
- Native and buyer API clients that send `X-ExItS-Session-Token` keep working. Buyer token exchange without an organization remains available to Consumer sessions.
- Existing staff login (`<local>@ORG######`), employment and ownership workflows are unchanged; account-class route scoping (`AccountScopeGuardMiddleware`) still applies.

## Development hosts (Vite)

- `EXITS_ISOLATED_APP_HOSTS` (comma-separated `*.localhost` names, no scheme or port) adds the hosts to Vite `allowedHosts` and preserves the browser `Host` on Platform and POS proxy requests so the APIs can resolve the application.
- The APIs must list the same names in `ExItSApplicationHosts`.
- The proxy cookie rewrite renames `__Host-ExItS.*` to `.ExItS.*` for HTTP development only.
- Unset, the Vite configuration is unchanged.

## Not covered by B3

- External OAuth callbacks still return to the single configured public origin; isolated-host social sign-in needs per-application callback origins before cutover.
- Separate Consumer and POS UI packages (B4/B5), offline store isolation (B6) and database separation (B7) are not started.
- Development-stage APIs remain not production-secure. No production hosts are configured by this stage.
