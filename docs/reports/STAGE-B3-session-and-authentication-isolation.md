# Stage B3 — Session and authentication isolation

| Field | Value |
|---|---|
| Status | Complete. B2 payment closure and B3 (A2-D10) implemented, verified and pushed. |
| Date | 2026-12-21 |
| Authorization | Owner authorized B2 final payment closure, Stage B3 session and authentication isolation (A2-D10 approved), and governance integration |
| Base | `main` = `origin/main` = `7352d950f` |
| Design | [B3 session and authentication isolation](../architecture/stage-b3-session-and-authentication-isolation.md) |
| Next phase | B4 / B5 — awaiting owner authorization |

## Delivered

### B2 payment closure (R-148)

- Online GCash and Card stay Coming Soon. `CheckoutSale` rejects them with or without a branch unless an `IOnlineCheckoutAvailability` implementation reports availability; production registers none.
- Manual GCash, single employer per product and contact archive/restore are unchanged.
- P29 WP12/WP13, payment-attempt and `BranchInventory02CH1` proofs use the test-only `OnlineCheckoutAvailableFixture`. Reservation, release, consumption, concurrency and inventory-audit assertions are unchanged.
- Architecture guard `PosOnlineCheckoutComingSoonArchitectureTests`.
- Deferred, runtime unchanged: R-149, R-150, suspended staff invite, PO cancel timestamp precision, Pro `DefaultTrialDays` seeding, Testing directory hours, multiple employers.

### B3 session isolation

- Applications `consumer`, `business`, `admin`, plus `legacy` for unconfigured hosts.
- Server-side binding: application-prefixed session tokens (prefix covered by the stored hash) and claim `exits_application`.
- Authority by session application: platform permissions for `admin`/`legacy`; organization context and organization access-token grants for `business`/`legacy`; buyer token exchange without organization for `consumer`.
- Login, external login, profile switch, Start a Business and web handoff mint sessions for the request's application. Disallowed profiles return `AccountProfileNotAvailable`; cross-application handoff redemption returns `WebHandoffUnauthorized` and revokes the minted session.
- `ExItSApplicationHosts` exact-host registry (startup validation), host-only `.ExItS.{App}.Session` / `.Antiforgery` (`__Host-` when Secure), foreign and legacy cookies dropped on isolated hosts, cookies written only for the host's own application.
- POS API maps the host's application session cookie to the forwarded Platform credential.
- POS React and Admin Web Vite: `EXITS_ISOLATED_APP_HOSTS` (`*.localhost` only) for allowed hosts and `Host` preservation; `__Host-` names normalised for HTTP development.

### Governance (Agent 2 B2.1 handoff)

- Patch 01: Platform/POS database governance guards, contact soft-delete integrity tests, four `exits-database-*` Cursor rules.
- Patch 03: gated Personal list query-plan evidence tool (no work unless `EXITS_PAGINATION_EVIDENCE` is set).
- Docs patch 04: `docs/architecture/DATABASE_ARCHITECTURE_STANDARD.md`.
- Runtime patch 02 (dashboard aggregation) not applied.

## Explicit exclusions

No B4/B5 application extraction, B6 offline isolation, B7 database separation, redesign, dependency upgrade or new library. No production host configuration. No change to 2030, 5178, 5177, 5195 or Local Validation configuration. No existing database mutation, migration, reset or server interruption. No history rewrite.

## Persistence and migrations

None. Web handoff tickets are in memory. Migration IDs remain Platform **102** and POS **148**.

## Verification

| Check | Result |
|---|---|
| Restore + Release build `ExItS.slnx` | Succeeded: 0 errors, 102 warnings (existing analyzer warnings and SSH.NET NU1903 advisory; none from files changed in this work) |
| Batched regression (12 projects, Testcontainers `postgres:18`) | **5313 discovered / 5313 passed / 0 failed / 0 skipped / 0 not executed** (47 TRX files). Architecture 230, Platform unit 1479, POS unit 2394, ApiClient 70, BNPL 70, Loan 13, Pawn 5, Deployment 40, LV Supervisor 3, BackupRestore 14, Platform integration 449 (16 batches), POS integration 546 (21 batches). Includes `MICA_FULL_API_E2E`, B3 isolation and governance guards. |
| Discarded attempt | One run inherited the temporary API's environment variables (8 unit failures caused by `ASPNETCORE_ENVIRONMENT=Development` and bootstrap settings). It was stopped, the variables cleared and the full run repeated clean. |
| B3 integration (`ApplicationSessionIsolationTests`, Testcontainers) | 8 / 8 |
| B3 unit (Platform 34, POS 4) | 38 / 38 |
| Vite (`vite.application-host`, `vite.proxy-cookie`) and `tsconfig.node` type checks (POS, Admin) | 18 / 18; type checks clean |
| Governance guards (Platform 17, POS 8) | 25 / 25 |
| Architecture / portfolio independence | 230 / 230 |

### Real-browser verification

Temporary environment: POS React Vite on **6230** with `EXITS_ISOLATED_APP_HOSTS`, B3 Platform API build on **6288** with `ExItSApplicationHosts`, disposable `postgres:18` on **25541** migrated from an idempotent script (98 tables). Synthetic identities: one Personal user and one bootstrapped Platform administrator. All processes, the container and the temporary Vite config were removed afterwards.

| Scenario | Result |
|---|---|
| Consumer login on `consumer.exits-b3.localhost` | 200; `consumer.` session; `auth/me` 200; session cookie not visible to scripts |
| Business host before its own login | `auth/me` 401 (Consumer cookie not sent or adopted) |
| Business login | 200; `business.` session; `Set-Cookie: .ExItS.Business.Session` host-only, `HttpOnly`, `SameSite=Lax` |
| CSRF | Cookie mutation without Business antiforgery → 400 `platform.antiforgery.invalid` |
| Admin host | Personal login refused (`account_profile_not_available`, no session); admin login 200 with `admin.` session; user list 200 |
| Simultaneous sessions | Consumer, Business and Admin `auth/me` all 200 at the same time |
| Buyer access | Consumer `grantType=session` token exchange 200; organization grant 403 `organization_context_not_eligible` |
| Independent logout | Consumer logout 204 → Consumer 401; Business and Admin remain 200 |
| Renewal | Business session renewed with expiry advancing |

## Security limitations

- Isolation applies only to hosts configured in `ExItSApplicationHosts` (R-155). Combined clients keep the legacy shared cookie.
- External OAuth callbacks use one public origin (R-153).
- A handoff that fails after minting leaves an unused target session until expiry (R-154).
- Development-stage APIs and the DevelopmentOperator (Testing only) remain not production-secure.

## Portfolio independence

Architecture guards 230 / 230 (no nested foreign product tree, tracked path or solution project). Governance guards confirm no cross-database FKs and no `personal_*` tables in the POS database.

## Risks and open decisions

R-153, R-154, R-155 opened. R-136 mitigated for configured hosts. R-147 closed for B3. R-148 closed. R-149, R-150 deferred. R-151 (historical upload at `183201772`) unchanged — history not rewritten. Pending: Consumer DB (A2-D05), Consumer API host (A2-D11), production hosts and deployment separation, multiple employers.

## Commits

| Commit | Scope |
|---|---|
| `a7d469bb4` | fix(pos): online GCash and Card Coming Soon with or without a branch |
| `e99fc7184` | test(pos): Coming Soon checkout coverage and electronic-payment fixtures |
| `7267e3e82` | feat(platform): application-bound sessions and hosts |
| `c4f1c6831` | feat(pos): POS API and Vite application cookie boundary |
| `2322bf5cc` | test(platform): B3 isolation tests |
| `d63608f5b` | test(platform): analyzer-clean B3 assertions |
| `2a3627b39` | test(db): governance guards, integrity tests and database rules (patch 01) |
| `e2eb0ac84` | test(db): gated query-plan evidence tool (patch 03) |
| `948aae8e5` | docs(db): database architecture standard (patch 04) |
| pending hash record | docs: B2/B3 governance records |

## Next work package

B4 Consumer UI extraction and B5 POS UI separation, only after owner authorization (READY_FOR_B4_B5).
