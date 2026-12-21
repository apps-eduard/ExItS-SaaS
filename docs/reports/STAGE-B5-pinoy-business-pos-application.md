# Stage B5 report — Independent Pinoy Business POS application

[Project state](../../PROJECT_STATE.md) | [B5 design](../architecture/stage-b5-pinoy-business-pos-application.md) | [B3 report](STAGE-B3-session-and-authentication-isolation.md)

| Field | Value |
|---|---|
| Status | Implemented on `feat/b5-pos-web`; not merged into `main` |
| Date | 2026-12-21 |
| Baseline | `main` `52aaea41fb0c2af82ad94278e17da3ad65312efc` |
| Worktree | `C:\Users\speed\Desktop\ExItS-B5-POS` |
| Authorization | Owner authorized B5 in parallel with Agent 2 (B4). B6/B7 not authorized |

## Delivered

- Independent package `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`, installable, buildable and runnable on its own (`npm ci`, `npm run build`, `npm run dev` on `pos.exits.localhost:2031`).
- Business-only router, shell, navigation and session. Consumer modules, CSS and dependencies were removed from the import graph, not hidden.
- Pinoy One handoff through the existing web-handoff contract and a configurable origin (`VITE_PINOY_ONE_ORIGIN`, default dev `http://one.exits.localhost:2130`).
- Business-scoped Cursor rule `.cursor/rules/pos-web-business-ui.mdc` and DEV-only Business UI Standards.
- Guards for imports, CSS, bundle content, playground leakage and session boundaries, plus an authenticated Playwright spec.

## Explicit exclusions

- No change to the combined client (5178), protected 2030, Platform Admin, APIs, databases, migrations, launchers or running services.
- No B6 (offline/PWA store isolation) or B7 (persistence split). Offline Business capability is carried over unchanged.
- No redesign, dependency upgrade or new UI library. No shared Business visual package.
- English catalog only for changed strings.

## Functional parity (B1 matrix)

Router path literals: baseline 224, Web 179. The 45 removed paths are all Consumer, Personal, buyer or pre-organization checkout routes (Personal home, Utang, Todo, People, My QR, workplaces, rewards, notifications, start-business, ownership transfers, linked merchants and merchant shop, buyer order detail, `/store`, `/connect`, `/subscription-checkout`). One path was added: `/no-business`. Every B1 Business row (auth and staff, roles, branches, devices, shifts, registers, Sell, cart, checkout and payments, catalog, inventory, warehouse, purchasing, suppliers, returns, quotations, expenses, seller orders, customers and Business Credit, reports, subscriptions and billing return, Operations) keeps its routes and modules.

> **Correction (B4+B5 integration, 2026-12-21).** An AST count that also resolves route paths written as constants gives baseline 243 route entries / 224 unique paths and Web 190 entries / **181** unique paths. 45 paths were removed (unchanged) and **2** were added: `/no-business` and the constant-defined `/staff/invitations/accept`. The constant `/personal/invitations/accept` remains as a redirect. The original 179 missed the two constant-defined paths. Seller orders (`orders`, `orders/:orderId`) are intact. See the [integration report](STAGE-B4-B5-integration.md).

Behavior fixes needed for the standalone app:

- The Pinoy One handoff ensures an active Personal account profile before requesting a ticket. The combined client's in-SPA switch did this. Without it the Platform returned `application.auth.web_handoff_unauthorized`.
- The account menu stays open with a visible error when the handoff cannot start.
- The DEV UI Standards top-bar shortcut and external sign-in return path no longer point at Personal.

## Consumer dependency removal

- Deleted Consumer folders: `features/personal`, `features/store`, `features/connect`, `styles/personal`, Personal manifest, Personal Platform API clients and buyer customer-ordering screens.
- `verify-business-bundle` passes on the production build: no Consumer markers, Personal manifest or playground in `dist`.

## Bundle comparison (production `vite build`)

| Metric | Baseline combined client | Web | Change |
|---|---|---|---|
| JS | 8944 KiB | 8211 KiB | −8.2% |
| CSS | 2108 KiB | 1006 KiB | −52.3% |
| CSS gzip | 228 KiB | 122 KiB | −46.5% |

## Verification

| Check | Result |
|---|---|
| Clean install (`npm ci`) | Passed |
| `tsc -b` | 0 errors |
| `npm run build` | Passed |
| `npm run verify:bundle` | OK |
| Boundary and CSS guards | Passed |
| Full unit run (vitest) | 3067 passed / 70 failed / 1 skipped of 3138 before the last fix. The one Web-only failure (`UiStandardsPage` shell expecting a Personal experience) was updated for the Business-only playground and passes. The remaining 69 also fail in the baseline combined client (74 failures of 3570) |
| Targeted unit tests for changed files | 124 tests; the only failure (`account shell … workspace context`) also fails in the baseline |
| Mocked Playwright (shared specs, preview builds) | Baseline 129 passed / 227 failed / 27 skipped. Web 139 passed / 217 failed / 30 skipped of 386. No Web-only failure remains: five passed when rerun serially (load timing), and the Sign-in axe check now waits for entry animations to finish |
| Authenticated Playwright (`b5-authenticated-live.spec.ts`) | **5 / 5 passed** |
| `ExItS.slnx` Release build | Succeeded, 0 errors, 105 warnings (none from changed files) |
| `ExItS.ArchitectureTests` (Release) | 230 passed / 0 failed / 0 skipped |

Three .NET architecture tests asserted that the directory `ExItS.PinoyBusinessPOS.Web` does not exist, to guard the retired Blazor Organization Web. B5 reuses that path as the owner required. The checks now assert that the path holds no .NET or Blazor source (`.csproj`, `.cs`, `.razor`, `.cshtml`, solution files). The checks that the solution and project files are absent are unchanged. The full integration regression was not rerun because B5 changes no .NET runtime code.

Mocked Playwright failures shared with the baseline come from specs that predate current UI copy and layout. They are not B5 regressions and were not changed.

### Authenticated E2E (real APIs, not mocked)

Disposable stack, all torn down afterwards: PostgreSQL 18 container on 127.0.0.1:25561 with throwaway Platform and POS databases; Platform API 6388 and POS API 6390 built from the worktree (Staging, Local Validation synthetic seed, `ExItSApplicationHosts` Business `pos.exits.localhost` and Consumer `one.exits.localhost` on **both** APIs); Web dev server on 2031.

| Test | Viewport / theme | Result |
|---|---|---|
| Owner signs in, opens Manage business, inventory, seller orders, catalog, customers and reports; reload keeps the session | Desktop, light | Passed |
| Owner hands off to Pinoy One; the URL carries only a one-time `ticket` | Tablet, dark | Passed |
| Staff cashier `<local>@ORG######`: opens a shift, sells a product, pays cash and gets a Transaction Summary | Mobile, dark | Passed |
| Personal-only account lands on No business; Personal routes are not found | Tablet, light | Passed |
| Consumer session (either cookie name) is anonymous on the Business host; the Business session cookie has no Domain and is rejected on the Consumer host | API | Passed |

The owner sets up the cashier's prerequisites through real APIs in the spec: branch, branch assignment, product-local Cashier role, device registration, register and product.

## Security limitations

- Development-stage; not production-secure.
- Isolation is active only where both APIs configure `ExItSApplicationHosts` (R-155). Fast-local and Local Validation do not.
- External OAuth still uses one callback origin (R-153).

## Portfolio independence

No nested foreign product tree, no new solution project, no cross-product database access. The guard keeps all relative imports inside the package.

## Risks and open decisions

| ID | Risk | Status |
|---|---|---|
| R-170 | The POS API also needs `ExItSApplicationHosts` for the Business cookie, otherwise Sell shows "Branch unavailable" on the isolated host | Open — configure at cutover |
| R-171 | Business code is duplicated between the combined client and Web until the combined client retires | Open — B8 decides retirement |
| R-172 | Mocked Playwright specs inherited from the combined client have many baseline failures | Open — triage separately |

Risk numbers may need renumbering if B4 claims the same range during integration.

Web e2e screenshot evidence is written to the package's ignored `e2e/artifacts/evidence`. The inherited specs used to overwrite the combined client's signed-off report screenshots under `docs/Mobile-React/Reports`; a guard now prevents that.

## Commits

Branch `feat/b5-pos-web` from `52aaea41f`:

| Commit | Scope |
|---|---|
| `60e475333` | `feat(pos-web)`: independent Business POS package |
| `3120f7692` | `test(pos-web)`: Business Playwright coverage, authenticated B3 workflows |
| `2c52b8c71` | `test(architecture)`: retired Blazor path guards allow the React package |
| `f4aaab090` | `chore(pos-web)`: Business-scoped Cursor UI rule |

Documentation: `a78fdeab2` (`docs(b5)`), followed by a hash-record commit.

## Rollback

Do not merge `feat/b5-pos-web`, or revert its commits. The combined client and 2030 are untouched.

## Next work package

Owner review of B5 and B4, then integration into `main` and B6 (offline/PWA isolation) only when authorized.
