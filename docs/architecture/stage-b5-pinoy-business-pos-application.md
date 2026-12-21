# Stage B5 — Independent Pinoy Business POS application

[Project state](../../PROJECT_STATE.md) | [Roadmap](stage-a-to-e-migration-roadmap.md) | [B3 session isolation](stage-b3-session-and-authentication-isolation.md) | [B5 report](../reports/STAGE-B5-pinoy-business-pos-application.md)

**Status:** Implemented on branch `feat/b5-pos-web` (2026-12-21). Not merged into `main`. Owner authorized B5 in parallel with Agent 2's B4.
**Baseline:** `main` `52aaea41fb0c2af82ad94278e17da3ad65312efc`, combined client `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` (5178).

## Application

| Item | Value |
|---|---|
| Package | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web` (`@exits/pinoy-business-pos-web`, private) |
| Development URL | `http://pos.exits.localhost:2031` (Vite `strictPort`; `127.0.0.1:2031` also answers but is a legacy, non-isolated host) |
| Preview (Playwright) | `http://127.0.0.1:4231` |
| Install identity | Business PWA manifest only; no Personal manifest |
| APIs | Unchanged Platform API and POS API through same-origin `/platform-api` and `/pos-api` |
| Databases | Unchanged. No migration, schema or data change |

The package has its own `package.json` and lockfile, Vite config, entry, router, layouts, providers, navigation, auth/session, components, styles, tokens, themes, assets, env examples, unit tests, Playwright specs and DEV-only Business UI Standards. It does not import from the combined client, the Consumer package or Platform Admin.

## Folder structure

```text
ExItS.PinoyBusinessPOS.Web/
  package.json, package-lock.json     own dependency graph
  vite.config.ts, vite.*.ts           2031 host, isolated-host proxy, SW dev block
  index.html, public/                 Business shell and PWA assets
  src/app/                            router (Business routes + /no-business, /session/establish)
  src/features/                       Business features (org, sell, checkout, shifts, registers,
                                      inventory, purchasing, suppliers, catalog, customers,
                                      customer-ordering seller orders, reports, subscription
                                      billing return, branches, devices, operations, ui-standards)
  src/handoff/                        Pinoy One web handoff (configurable origin)
  src/architecture/                   boundary guards
  src/styles/                         Business-owned CSS (no styles/personal)
  e2e/                                mocked Playwright specs + authenticated live spec
  scripts/                            start-dev, verify-business-bundle
```

## What was removed

The router no longer declares Consumer routes. The import graph was pruned from the production entries, and unreachable modules, their tests and their CSS were deleted rather than hidden.

- Personal Finance, Utang personal screens, Todo, People, Consumer Home, My QR, workplaces, rewards, notifications, start-business, ownership transfers.
- Buyer shopping: linked merchants, merchant shop and checkout, buyer order detail, public `/store` landing, `/connect`.
- Personal pre-organization subscription checkout (`/subscription-checkout`). The Business billing return page stays.
- Personal CSS (`styles/personal`), Consumer-only components and Platform API clients for Personal domains.

`LEGACY_STAFF_INVITATION_ACCEPT_PATH` remains as a redirect so existing staff invitation links keep working. A Personal-only account that signs in lands on `/no-business`, which offers the Pinoy One handoff.

## Sessions and ownership

- `pos.exits.localhost` is always treated as an isolated Business host by the Vite proxy (`EXITS_ISOLATED_APP_HOSTS` adds more). The proxy preserves the host so the Platform API issues `.ExItS.Business.Session` (or `__Host-` under HTTPS).
- **Both APIs need the host registry.** The Platform API needs `ExItSApplicationHosts__Business__0=pos.exits.localhost`. The POS API needs the same setting so `PlatformApplicationSessionCookieBoundaryMiddleware` maps the Business cookie for POS→Platform forwarding (branch directory, operational branch). Without it, Sell shows "Branch unavailable". This is configuration only; B3 contracts are unchanged.
- Staff `<local>@ORG######` logins and Organization owners sign in on the Business host. Consumer sessions are anonymous there (verified against the live API).
- **Pinoy One handoff:** "Open Pinoy One" appears only when `VITE_PINOY_ONE_ORIGIN` is a bare http(s) origin (default dev value `http://one.exits.localhost:2130`). It uses the existing `POST /api/v1/platform/auth/web-handoff` contract (`targetApp: "personal"`) and navigates to `{origin}/session/establish?ticket=…`. No session token is placed in the URL. If the owner has no active Personal account profile, the app calls the existing `account-profiles/ensure` (`Personal`) first, as the combined client's "Switch to Personal" did. Staff never see the action.
- POS keeps seller orders, operational inventory, pricing and Business Credit. Pinoy One keeps shopping and the public store landing.

## UI ownership

- Business-scoped Cursor rule: `.cursor/rules/pos-web-business-ui.mdc` (globs limited to the package).
- No redesign, no new UI library, no mandatory Glass/EHG. Existing locked components (ExitsTable, ExitsModal, ExitsTooltip, etc.) are package-local copies.
- DEV-only UI Standards at `/ui-standards` offers Foundation, Business and Legacy experiences. Personal was removed. The production bundle guard fails if playground markers ship.

## Guards

| Guard | Checks |
|---|---|
| `src/architecture/pos-web-boundaries.guard.test.ts` | Relative imports stay in the package; no Consumer, combined-client or Admin modules; only declared packages; no Consumer folders, manifest or routes; no Personal-scoped CSS; e2e evidence stays in the package |
| `src/lib/theme/experience-*.guard.test.ts` | Business-only experience architecture and CSS isolation |
| `scripts/verify-business-bundle.mjs` (`npm run verify:bundle`) | Built `dist` has no Consumer markers, Personal manifest or UI Standards playground |
| `vite.application-host.test.ts`, `vite.proxy-cookie.test.ts` | Isolated-host proxy and cookie handling |
| `e2e/b5-authenticated-live.spec.ts` | Real B3 session boundaries against isolated services |

## Launch

```powershell
cd src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web
npm ci
# Fast-local APIs 5288/5290 by default; or point at isolated APIs:
# $env:EXITS_PLATFORM_API_PROXY_TARGET = 'http://127.0.0.1:<platform>'
# $env:EXITS_POS_API_PROXY_TARGET = 'http://127.0.0.1:<pos>'
# $env:VITE_PINOY_ONE_ORIGIN = 'http://one.exits.localhost:2130'
npm run dev            # http://pos.exits.localhost:2031
```

Session isolation is active only when both APIs list `pos.exits.localhost` in `ExItSApplicationHosts:Business`. Current fast-local and Local Validation APIs do not, so against them the app runs on the legacy cookie (R-155). Do not change those shared launchers without authorization.

## Rollback

The combined client on 5178 and the protected 2030 are unchanged. Rollback is to not merge `feat/b5-pos-web`, or to revert its commits. No database, API or launcher change needs reverting.
