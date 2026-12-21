# Stage B4 — Pinoy One Consumer application

Status: implemented on branch `feat/b4-pinoy-one-web`. Not merged to `main`. No production cutover.

Related:

- [Feature parity](stage-b4-pinoy-one-feature-parity.md)
- [Performance before and after](stage-b4-pinoy-one-performance.md)
- [Integration notes for Pinoy Business (B5)](stage-b4-pinoy-one-integration-notes.md)
- [Launch runbook](../runbooks/pinoy-one-launch.md)
- [Rollback runbook](../runbooks/pinoy-one-rollback.md)
- [Stage report](../reports/STAGE-B4-pinoy-one-consumer-application.md)
- [B3 session and authentication isolation](stage-b3-session-and-authentication-isolation.md)

## Purpose

Pinoy One is the independent Consumer (Personal) web application. It is extracted from the combined
React package at recovery checkpoint `c30bbe170` (the protected port 2030 implementation). The
checkpoint and the 2030 worktree are read-only sources. Neither was modified.

| Item | Value |
| --- | --- |
| Application path | `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/` |
| Package name | `@exits/pinoy-one-web` (private) |
| Development URL | `http://one.exits.localhost:2130` (Vite binds `127.0.0.1:2130`) |
| Preview port | `127.0.0.1:4130` (`npm run preview`, Playwright default) |
| Business destination | `http://pos.exits.localhost:2031` (`VITE_PINOY_BUSINESS_ORIGIN`) |
| APIs | Same-origin `/platform-api` and `/pos-api`, proxied by Vite to loopback only |
| Not part of `ExItS.slnx` | Frontend package only. No .NET project was added or changed. |

## What Pinoy One owns

- Personal home, Utang (lent, owe, relationships, invitations, reminders), To-do, People
  (local and ExItS contacts, deleted contacts), My QR, notifications, guide, profile.
- Consumer preferences at `/settings/preferences` (appearance, language and region, navigation) inside
  the Personal shell.
- Consumer account flows: sign-in, register, activate, forgot and reset password, external login
  callback, invitation acceptance.
- Buyer commerce: linked merchants, store pages (`/store/...`), shop, cart, checkout, my orders,
  receipts, customer links, blocked businesses, rewards.
- Consumer-side business relationships: workplaces, staff invitations, ownership transfers, my
  businesses, explore, product subscriptions, Start a Business, subscription checkout and payment
  result pages.
- The Pinoy One PWA manifest (`id /?app=pinoy-one`, name `Pinoy One`, start `/personal/home`,
  theme `#0F766E`) and service worker.

## What Pinoy One does not own

- Seller Business operations: sell floor, catalog, inventory, purchasing, suppliers, branches,
  shifts, registers, staff, reports, returns, warehouse, devices, Business dashboard, Business
  onboarding, Business sign-in. These belong to Pinoy Business (B5).
- Organization staff sessions. An Organization session that reaches Pinoy One sees the
  `account-class-denied` screen with a link to the Business sign-in.
- Offline Personal data (IndexedDB LocalStore, outbox, PIN/DEK, grants). The web channel was already
  online-only at the checkpoint (`PERS-WEB-ONLINE-ONLY-01`). Pinoy One keeps the cache seams as no-op
  stubs. Migration of any legacy device data is B6 and was not started.
- The UI Standards playground and Design Studio. These remain DEV-only and are excluded from the
  production build.
- Any database. Pinoy One talks only to the Platform API and the POS API buyer endpoints.

## Session and handoff model (B3)

Pinoy One relies on the B3 host-scoped cookies. The APIs must list the Consumer and Business hosts in
`ExItSApplicationHosts`.

- The Consumer session is `.ExItS.Consumer.Session`, host-only and HttpOnly on `one.exits.localhost`.
- Pinoy One never receives or creates `.ExItS.Business.Session`.
- "Switch to business" and "Open Pinoy Business" call
  `POST /api/v1/platform/auth/web-handoff` with
  `{ targetApp: "organization", organizationId, returnPath: null }`. The response is a one-time
  `ticket`. Pinoy One then navigates to
  `<business origin>/session/establish?ticket=<ticket>`.
- The Business host redeems the ticket and creates its own Business session. A Consumer session is
  never converted into a Business session in place. Redeeming the ticket on the Consumer host fails.
- Start a Business creates the organization from the Consumer session (`201`, empty
  `sessionToken`). It does not sign the user into Business. The user continues with the handoff.
- Organization staff workplaces link to the Business sign-in with `?login=<generated login>`.
  Pinoy One never asks for a staff password.
- Sign-out ends only the Consumer session. A Business session on the other host is unaffected.
- Business → Pinoy One arrives at `/session/establish?ticket=<ticket>`. Pinoy One clears the ticket
  from the address bar, redeems it once (StrictMode-safe), accepts only `targetApp = "personal"` for a
  `Personal` account, and opens only `/personal/...` paths (anything else goes to `/personal/home`).
  If a redeem returns any other session, Pinoy One signs it out and shows an error.
- The POS buyer bearer comes from `POST /api/v1/platform/auth/token` (`grantType: "session"`), which
  shares Platform's per-IP sign-in limit. Concurrent callers share one grant, the bearer stays in
  memory only, and a grant that completes after sign-out or sign-in is discarded.

## Dependency ownership

| Dependency | Owner | Notes |
| --- | --- | --- |
| React, React DOM, React Router, TanStack Query/Table/Virtual | Pinoy One | Same versions as the checkpoint |
| Tailwind 4, Radix, Base UI, Animate UI, CVA, clsx, lucide-react, motion | Pinoy One | Personal visual system and shared primitives copied into the package |
| `@microsoft/signalr` | Pinoy One | Personal notifications realtime |
| `jspdf`, `jspdf-autotable` | Pinoy One | Lazy, only for Personal exports |
| `jsqr`, `qrcode` | Pinoy One | My QR and scan |
| `@noble/hashes` | Pinoy One | Unchanged from checkpoint |
| `vite-plugin-pwa`, Playwright, vitest | Pinoy One (dev) | Separate config from the combined package |
| `idb`, `fake-indexeddb` | Removed | Offline Personal storage is out of scope on the web |
| `leaflet`, `react-leaflet`, `@types/leaflet` | Removed | Business branch maps only |

No library was added. No dependency version changed. The lockfile was regenerated by `npm install`
for the reduced manifest and verified with a clean `npm ci`.

Shared code was copied, not imported across product boundaries. Pinoy One does not import from
`src/Products/**`, and the combined Business package does not import from Pinoy One.

## Guards

| Guard | Command | Enforces |
| --- | --- | --- |
| Source boundaries | `npm run guard:boundaries` | No Business feature folders, no `offline`/`workspace`/`cart`/`api/pos`/`Products` source folders, no seller POS client or POS session-grant imports, no IndexedDB or map libraries, no Business CSS selectors (`.sell-*`, Org EHG, `.operations-shell`, `.ui-standards-page`), only Consumer style entries, no Business route paths, UI Standards routes DEV-only |
| Production bundle | `npm run guard:bundle` (after build) | No Business or DEV-only chunks, no Design Studio, concepts or operations-shell markers, no offline IndexedDB code, on-demand locale and export chunks not precached, entry JS gzip within the interim budget (400 kB); B1 proposed budgets reported |
| PWA | `npm run test:pwa` | Pinoy One manifest identity, icons, no legacy Personal manifest, network-only API caching, service worker identity, locale and export chunks not precached |
| Guard self-tests | `npx vitest run scripts` (also part of `npm test`) | Fixture tests prove each guard catches its violations |

## Defects addressed in B4

- D01 fixed. `/settings/preferences` renders inside the Personal shell for Personal sessions. No
  Business chrome.
- D17 fixed. The UI Standards nav item is not present, and `/ui-standards` routes return the
  Consumer not-found page in production.
- D14 resolved by extraction. The document title is `Pinoy One`. The sign-in development tools render
  only outside production.
- D16 resolved by extraction. The production build contains no POS page chunks. Buyer commerce still
  calls POS buyer endpoints by design.

Other B1 defects are recorded in the [stage report](../reports/STAGE-B4-pinoy-one-consumer-application.md).
