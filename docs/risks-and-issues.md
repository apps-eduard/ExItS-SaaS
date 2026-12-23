# Risks and Issues

[Home](index.md) | [Dashboard](portfolio-progress.md)

| ID | Risk | Priority | Mitigation | Status |
|---|---|---|---|---|
| R-001 | Platform or product regression during structural change | Critical | Baseline, tests, focused work packages, rollback | Open |
| R-002 | Product-specific rules become generic Platform rules | Critical | Capability ownership and architecture review | Open |
| R-003 | Platform outage blocks product operations | Critical | Local projections + state matrix (ADR-011/012, P1-WP02); numeric stale windows still Phase 3/7 | Open — states documented; durations deferred (R-022) |
| R-004 | Cross-product or cross-tenant data leakage | Critical | Separate DBs, server context, isolation tests | Open |
| R-005 | Ant Design coupling spreads into POS | Medium | ADR-010/015: Platform Admin owns Ant; POS uses native DesignSystem | **Mitigated** (strategy) |
| R-006 | Native reusable components become a full UI-framework project | High | Phase-gated catalog (MVP/Utang/Store/Full); build only phase-needed components | Open — catalog in reusable-component-catalog |
| R-007 | English-only strings escape into release | Medium | Resource-completeness tests; POS `en`/`fil` from MVP | Open |
| R-008 | Dark theme creates poor contrast | High | Semantic tokens and accessibility tests; Light/Dark/System | Open |
| R-009 | Duplicate offline financial transactions | Critical | Idempotency and append-only ledger | Open |
| R-010 | Unapproved nested repository inside ExITS monorepo | High | Repository safety tests and work-package authorization | **Closed** |
| R-011 | No EF global tenant query filters (service-only isolation) | Critical | Keep service checks; add filters/tests before multi-product sharing | Open — verified in early portfolio safety inventory |
| R-012 | Plans/trials/subscriptions/billing/entitlements missing | High | Catalog + subscription + manual payments + snapshots in P3-WP01–04; invoices/auto-billing/delivery still deferred | **Mitigated** (P3-WP05) — collection/delivery incomplete |
| R-013 | Parent repo missing root `.gitignore` | High | Root `.gitignore` added | **Mitigated** |
| R-014 | Full mobile solution build requires Android SDK environment | Medium | Document and validate supported build agents | **Mitigated** |
| R-015 | Nested-repository changes could evade root status checks | Medium | Repository safety tests and root ownership rules | **Closed** |
| R-016 | Root `origin` remote empty; `origin/main` gone | High | User-authorized first push of `main` + `phase-1-approved` | **Closed** (P2-WP05 Part A — remote verified) |
| R-017 | Accidental tracking of unapproved product sources | Critical | Architecture `RepositorySafetyTests` and solution inventory checks | **Mitigated** |
| R-018 | Local environment secrets enter source control | High | Ignore rules, secret checks, and review | **Mitigated** |
| R-019 | Distinct Admin and POS UI stacks drift in brand or accessibility | Medium | Shared semantic tokens, terminology, and UI-independent contracts | Open — **controlled technical separation** |
| R-020 | Integration/E2E validation differs across build environments | Medium | Run suites on approved agents and record exact evidence | Open |
| R-021 | Empty root remote delays shared portfolio publication | Medium | User-authorized `git push -u origin main` when ready | **Closed** with R-016 (P2-WP05 Part A) |
| R-022 | Entitlement projection staleness durations / conflict numerics underspecified | High | P1-WP02 defined states; P3-WP04 ships provisional 24h refresh policy via `IEntitlementRefreshPolicy` — **not** final | Open — provisional durations only (P3-WP04) |
| R-023 | Premature shared library / mega-utility before two consumers | Medium | Shared-code governance in capability boundary §22; prefer contracts/conventions | Open — governance documented P1-WP01 |
| R-024 | Contract major-version skew between Platform and products | High | Version negotiation, migration windows, quarantine unsupported majors (ADR-012) | Open — policy documented P1-WP02; runtime later |
| R-025 | Manual GCash recording errors / duplicate references | Medium | Required normalized reference; warn on duplicates (OD-11); cashier confirmation UX; no secrets stored; sync re-check | Open — documented POS MVP payment correction |
| R-026 | Unapproved product source or wholesale copy enters the portfolio | Critical | Repository boundaries and explicit work-package approval | **Mitigated** |
| R-027 | Production migration without restore rehearsal or rollback evidence | Critical | Require backup, restore, and rollback rehearsal before migration | Open |
| R-028 | Architecture closes while integration and entitlement windows remain open | Medium | Track deferred validation and R-022 durations | Open |
| R-029 | Solution format / SDK pin drift (`.slnx` + `global.json` 10.0.302) | Low | Pin recorded; CI should use `global.json` when added | Open — introduced P2-WP01 |
| R-030 | Local port collision for Platform API (5188 busy on assessment machine) | Low | Default launch URL set to **5288** | **Mitigated** (P2-WP01) |
| R-031 | Identity domain exists without authentication/persistence — misuse if callers assume login works | Medium | Docs + API has no identity routes; P2-WP02 report states auth absent | Open — introduced P2-WP02 |
| R-032 | Active membership uniqueness only enforced in application until DB unique index | Medium | Documented invariant; add unique constraint in persistence WP | Open — introduced P2-WP02 |
| R-033 | Commercial catalog codes uniqueness only at application boundary until persistence | Medium | Duplicate checks in use cases; DB unique indexes later | **Mitigated (P3-WP01)** — DB unique constraints + integration tests |
| R-034 | Entitlement composer policies (suspend/cancel/expiry) may need product-specific tuning | Medium | POS Utang codes explicit; keep composer product-neutral where possible | Open — introduced P2-WP03 |
| R-035 | PinoyBusinessPOS Utang trial is three calendar months; end-of-month rule undecided; Platform must not use 90-day substitute | High | Document calendar-month policy; keep TrialDefinition configurable; implement calendar math + EOM rule in later catalog/config WP | Open — corrected after P2-WP03 |
| R-036 | Contract major-version incompatibility between Platform and product consumers | High | Fail closed on unsupported majors; version negotiation later | Open — introduced P2-WP04 |
| R-037 | Projection version gaps / duplicate / conflict until transport + checkpoint persistence exist | High | Apply policy + reconciliation interfaces; implement transport later | Open — introduced P2-WP04 |
| R-038 | Organization mapping errors across product projections | High | Explicit reversible mapping contracts; no destructive ID rewrite | Open — introduced P2-WP04 |
| R-039 | Platform organization roles escalate into product-operational roles | Critical | Contracts exclude product roles; docs + architecture tests | Open — introduced P2-WP04 |
| R-040 | Contract interfaces mistaken for completed product integration | High | Reports state foundation-only status | Open — introduced P2-WP04 |
| R-041 | Duplicate identity / normalized-identifier collision during future mapping | High | Preflight detects duplicates; ambiguous → manual review | Open — introduced P2-WP05 |
| R-042 | False-positive email/username mapping treated as safe identity merge | High | Exact identifier match alone warns; explicit approved mapping preferred | Open — introduced P2-WP05 |
| R-043 | Migration dry-run mistaken for completed production migration | High | Status uses `Validated` not `Migrated`; docs + R-040 related | Open — introduced P2-WP05; reinforced P2-WP06 |
| R-044 | Incomplete rollback evidence before cutover | Critical | Rollback readiness validator; R-027 restore rehearsal still required | Open — introduced P2-WP05 |
| R-045 | Catalog/organization/subscription API endpoints are unauthenticated (development-stage) | Critical | Document limitation; require auth before production; no fake identity | Open — introduced P3-WP01; expanded P3-WP02 |
| R-046 | Local-dev connection strings / accidental auto-migrate or wrong DB target | High | No Migrate() at startup; isolated Docker port 5434; document workflow | Open — introduced P3-WP01 |
| R-047 | Manual/commercial ActivateSubscription mistaken for payment verification | High | Docs + API comments; confirmed SaaS payment required for payment-activation path; still not gateway-verified | **Mitigated** (P3-WP05) — awareness; auto-verify still open |
| R-048 | Missed trial/paid/grace expiration without background scheduler | Medium | Explicit Expire/PastDue/Grace commands + lifecycle evaluator; no Hangfire yet | Open — introduced P3-WP02 |
| R-049 | Repeat-trial eligibility policy undecided (one-trial-ever vs allow after Cancelled/Expired) | Medium | Safe default: allow when no active-like slot; document open decision | Open — introduced P3-WP02 |
| R-050 | Unsecured subscription lifecycle mutation endpoints before production | Critical | Same gate as R-045; do not expose beyond development | Open — introduced P3-WP02 |
| R-051 | Manual payment confirmation fraud/error without separation of duties | High | Require authenticated operator with payment-confirm permission; audit actor + timestamp; separation of duties | Open — introduced P3-WP03 |
| R-052 | Duplicate external reference scope is provisional (method + org) | Medium | Document provisional scope; review when multi-method or multi-org patterns emerge | Open — introduced P3-WP03 |
| R-053 | Payment amount not auto-reconciled against catalog plan price | High | Record manual amount; require explicit confirmation; defer automated price validation | Open — introduced P3-WP03 |
| R-054 | Void/reversal has no invoice or credit-note linkage | Medium | Void records reason + actor; no invoice/credit-note engine yet | Open — introduced P3-WP03 |
| R-055 | Unauthenticated payment mutation endpoints (production gate) | Critical | Same gate as R-045/R-050; payment confirmation requires auth before production | Open — introduced P3-WP03 |
| R-056 | No reconciliation engine for manual payments | Medium | Manual payments are recorded and confirmed by operator; no automated bank/GCash reconciliation | Open — introduced P3-WP03 |
| R-057 | Manual payment mistaken for automatic gateway integration | High | Documentation explicitly states no gateway; architecture tests forbid gateway/webhook/QR types | **Mitigated** (P3-WP05) — awareness; gateway still absent by design |
| R-058 | Snapshot-version race under concurrent generation | Medium | Unique index on (org, product, version); conflict → 409 | **Mitigated** (P3-WP04/05) |
| R-059 | Feature override misuse without authentication / separation of duties | High | Require authenticated operator with override permission before production | Open — introduced P3-WP04 |
| R-060 | Authoritative snapshot mistaken for completed product delivery | High | Docs + APIs state Platform-only persistence; no broker/delivery routes; closeout E2E asserts 404 on delivery paths | **Mitigated** (P3-WP05) — awareness; delivery still deferred |
| R-061 | Manual snapshot regeneration gaps without scheduler | Medium | Explicit generate/reconcile commands; no Hangfire yet | Open — introduced P3-WP04 |
| R-062 | Unauthenticated entitlement/override mutation endpoints | Critical | Same gate as R-045; do not expose beyond development | Open — introduced P3-WP04 |
| R-063 | Unauthenticated Platform Admin UI | Critical | Banner + docs; require Platform auth before production; no fake login | Open — introduced P4-WP01 |
| R-064 | Development operator context mistaken for authorization | High | Footer labels “not authorization”; disabled outside Development/Testing | Open — introduced P4-WP01 |
| R-065 | Admin UI / Platform API contract drift | Medium | Typed client + integration tests for Admin endpoints; keep DTOs aligned | Open — introduced P4-WP01 |
| R-066 | Partial dashboard counts mistaken for zeros | Medium | PartialFailures list; UI shows “—” for failed sections | **Mitigated** (P4-WP01) — awareness |
| R-067 | Admin screens mistaken for complete operational control | Medium | Explicit exclusions on deferred pages; mutation pages warn about auth/delivery limits | Open — updated P4-WP03 |
| R-068 | Manual SaaS payment view mistaken for provider verification | High | Warning copy on payment pages; confirm action labels manual verification | Open — reinforced P4-WP03 |
| R-069 | Entitlement snapshot view mistaken for completed product delivery | High | Warning copy on entitlement pages; R-060 awareness | Open — reinforced P4-WP01 |
| R-070 | Admin accessibility / large-list performance gaps | Medium | Semantic HTML + pagination; expand a11y tests in later Admin WPs | Open — introduced P4-WP01 |
| R-071 | Platform API unavailable while Admin is running | Medium | Unavailable error state; configurable base URL + timeouts | **Mitigated** (P4-WP01) — awareness |
| R-072 | Unauthenticated user/membership/product-access mutation APIs | Critical | Development-stage only; require auth before production; no fake claims | Open — introduced P4-WP02 |
| R-073 | Development operator acting without authorization on access changes | Critical | Banner/warnings; server-side authorization still required | Open — introduced P4-WP02 |
| R-074 | Platform organization role confused with product-local role | High | Docs + UI warnings; no product-role columns/selectors; architecture guards | Open — introduced P4-WP02 |
| R-075 | Product-access assignment mistaken for completed provisioning | High | Explicit commercial-entry wording; no delivery implementation | Open — introduced P4-WP02 |
| R-076 | Membership revocation propagation gaps | Medium | Cascade revoke of active assignments; effective-access fail-closed | **Mitigated** (P4-WP02) — awareness |
| R-077 | Subscription/entitlement changes not reflected immediately on assignments | Medium | Effective evaluation re-reads subscription + snapshot; historical rows may remain Active | Open — introduced P4-WP02 |
| R-078 | Cross-organization access leakage | High | Org-scoped membership/assignment checks; unique constraints; API tests | **Mitigated** (P4-WP02) — awareness |
| R-079 | Duplicate username/email policy edge cases | Medium | Global unique normalized username/email; 409 conflicts | **Mitigated** (P4-WP02) — awareness |
| R-080 | Missing invitation workflow | Medium | Implemented in P15-WP02 (create/resend/revoke/accept; email delivery out of band) | Closed — P15-WP02 |
| R-081 | Missing identity-provider linkage | High | Deferred with authentication WP | Open — introduced P4-WP02 |
| R-082 | Missing dedicated audit subsystem for access changes | Medium | Append-only `platform.audit_records` + mutation/denial coverage in P4-WP04; actor/reason/UTC retained on domain rows | **Mitigated** (P4-WP04) — awareness; retention/growth tracked as R-096 |
| R-083 | Admin UI contract drift for access endpoints | Medium | Typed client + integration tests | Open — introduced P4-WP02 |
| R-084 | Concurrency during concurrent access changes | Medium | PostgreSQL `xmin`; 409 on conflict | Open — introduced P4-WP02 |
| R-085 | Unauthenticated subscription/payment mutation via Admin | Critical | Development-stage only; same production gate as R-055/R-063; no fake auth | Open — introduced P4-WP03 |
| R-086 | Manual payment confirmation fraud or operator error | High | Actor/reason/UTC; void path; no automated bank/GCash reconciliation (R-056) | Open — introduced P4-WP03 |
| R-087 | Admin payment UI mistaken for gateway integration | High | Explicit no-gateway copy; architecture guards forbid Stripe/PayPal/card fields | Open — introduced P4-WP03 |
| R-088 | Subscription Admin changes mistaken for product provisioning | High | UI warnings; no entitlement delivery routes; fail-closed access evaluation only | Open — introduced P4-WP03 |
| R-089 | Provisional repeat-trial policy misapplied as automatic approval | Medium | Conflict/warning only; no automatic repeat-trial approval rules | Open — introduced P4-WP03 |
| R-090 | Concurrent Admin commercial lifecycle mutations | Medium | Domain concurrency + 409 ProblemDetails; UI refreshes after success | Open — introduced P4-WP03 |
| R-091 | Missing production authentication (JWT / passwords / MFA / SSO / AD) | Critical | Phase 13 delivered passwords, browser sessions, lifecycle tokens, org context, product Bearer, MFA readiness (non-enforcing), Google/Facebook external login, optional verified recovery email. Dev headers remain Dev/Testing-only. Residuals: MFA enrollment/enforcement; enterprise SSO/AD beyond Google/Facebook; auth email vendor not selected | **Closed (Phase 13 scope)** — introduced P4-WP04; closed P13-WP09 with residuals |
| R-092 | Authorization policy gaps (permission catalog / scope edge cases) | High | Fail-closed catalog; org-scoped vs platform-wide assignments; expand policy tests as roles evolve | Open — introduced P4-WP04 |
| R-093 | UI-only authorization assumptions (hiding nav treated as security) | High | Docs + UI copy: visibility is convenience; `PlatformAuthz.EnsureAsync` is authoritative → 403 + denied audit | Open — introduced P4-WP04; awareness |
| R-094 | Translation mistakes or incomplete Admin localization | Medium | `AdminResources` en/fil-PH + terminology guide; resource-completeness tests; English fallback | Open — introduced P4-WP04 |
| R-095 | Theme contrast / focus visibility regressions (Admin Light/Dark/System) | High | Semantic tokens; visible focus; a11y review; honor `prefers-reduced-motion` | Open — introduced P4-WP04; related R-008 |
| R-096 | Audit table growth without retention / archival policy | Medium | Append-only by design; define retention/archival before production volume | Open — introduced P4-WP04 |
| R-097 | Sensitive data written into Platform audit payloads | Critical | Forbidden fields (passwords, tokens, card/GCash secrets, PHI, raw payloads, exception dumps); safe summary only | **Mitigated** (P4-WP04) — by design; keep reviewing new writers |
| R-098 | Development operator full-access misuse outside controlled hosts | Critical | `GrantDevelopmentOperatorFullAccess` only on Development/Testing; optional `X-Dev-Platform-User-Id` for role-based principal; never enable in production | Open — introduced P4-WP04; production blocker |
| R-099 | Shared DesignSystem / UI coupling between Admin and POS | Medium | Keep DesignSystem UI-stack-agnostic (tokens + primitives); product shells own chrome; avoid Admin CSS in Maui and vice versa | Open — introduced P5-WP01 |
| R-100 | MAUI Blazor Hybrid vs Platform Admin web visual/behavior divergence | Medium | Shared `--exits-*` semantic tokens and terminology guides; separate implementations per ADR-010; expand visual regression later | Open — introduced P5-WP01 |
| R-101 | Android API-level / device compatibility gaps | High | Android-first TFM; Release APK evidence; expand device matrix before production; iOS/Windows not in P5-WP01 scope | Open — introduced P5-WP01 |
| R-102 | POS theme contrast / focus visibility regressions | High | Semantic tokens; visible focus; density-aware controls; honor `prefers-reduced-motion`; continue a11y hardening | Open — updated P5-WP02; related R-008 / R-095 |
| R-103 | Tagalog (fil-PH) gaps or awkward store copy | Medium | Expanded pos-terminology-guide; EN/fil-PH parity tests; English fallback; UI label Tagalog | Open — updated P5-WP03 |
| R-104 | Unsafe HTTP retries causing duplicate side effects | High | GET-only single retry on Unavailable/Timeout; mutations must not auto-retry without idempotency | **Mitigated** (P5-WP01) — by design; keep reviewing new client methods |
| R-105 | Platform API unavailable / misconfigured base URL on device | High | `ApiResult` Unavailable/Offline/Timeout classification; Settings diagnostics; emulator default `10.0.2.2`; no silent success | Open — introduced P5-WP01 |
| R-106 | Future secure token storage misuse or plaintext secrets | Critical | `ISecureTokenStore` stub unused (`NullSecureTokenStore`); no credentials persisted; require platform secure storage before auth WP | Open — introduced P5-WP01 |
| R-107 | Phone / tablet layout regressions as shell grows | Medium | Bottom nav + tablet/landscape CSS; compact default with ≥44px targets; continue validating as features land | Open — updated P5-WP02 |
| R-108 | Offline connectivity / foundation mistaken for offline business capability | High | P7-WP01 delivers DeviceId + empty foundation SQLite only; UI/docs still exclude queue, business cache, offline sales; Pending Sync states deferred to P7-WP02 | Open — updated P7-WP01 |
| R-109 | Interactive Android emulator/device validation unavailable | High | Release APK/build evidence recorded; do not claim interactive validation; attach emulator before claiming UX sign-off | Open — introduced P5-WP02 |
| R-110 | Compact density reducing touch usability | High | Compact keeps `--exits-touch-target-min` at 2.75rem; Comfortable available; regression tests for touch-target token | Open — introduced P5-WP02 |
| R-111 | Design-system / MAUI-web visual divergence after token polish | Medium | Shared `--exits-*` names; Admin still on `--color-*`; keep conventions aligned in docs | Open — introduced P5-WP02; related R-099/R-100 |
| R-112 | UI foundation mistaken for implemented POS business features | High | Deferred routes + Home empty-state copy; docs exclude sales/inventory/Utang; no fake metrics | Open — introduced P5-WP02 |
| R-113 | Missing or stale localization resource keys | Medium | EN↔fil-PH parity + critical-key tests for DesignSystem/Validation/Error/Pos resources | Open — introduced P5-WP03 |
| R-114 | Mixed-language screens or raw resource keys in UI | Medium | No hard-coded shell English sentences; localizer-only defaults; NotFound localized | Open — introduced P5-WP03 |
| R-115 | Culture formatting mistakes (UTC/local, currency display) | Medium | Central `CultureFormatting`; UTC label; display-only PHP formatting; unit tests | Open — introduced P5-WP03 |
| R-116 | DesignSystem coupled to POS-specific resources | Medium | POS terms forbidden in DesignSystem resource tests; product copy stays in PosResources | Open — introduced P5-WP03 |
| R-117 | Responsive data table/card pattern regressions on phone/tablet | Medium | Single `ResponsiveDataList` pattern; CSS switch at 768px; DesignSystem tests for markers | Open — introduced P5-WP04 |
| R-118 | MoneyDisplay misuse for pricing/FX/business calculations | Medium | Display-only decimal+currency code; no conversion; architecture/docs forbid business math | Open — introduced P5-WP04 |
| R-119 | Dev component showcase reachable outside Development/Testing | Medium | Gated by `IAppInfoService.EnvironmentName`; Release=Production unavailable; not in bottom nav | Open — introduced P5-WP04 |
| R-120 | Development identity mistaken for production authentication | Critical | Sign-in disabled outside Dev/Testing; UI labels non-production; R-091 remains OPEN | Open — introduced P5-WP05 |
| R-121 | Token/session leakage via Preferences, logs, or UI | Critical | SecureStorage only for session secrets; event sink forbids token/password keys; no password capture | Open — introduced P5-WP05; related R-106 |
| R-122 | Stale commercial access after session restore or org switch | High | Re-evaluate on restore/select; clear org preference on deny; fail closed | Open — introduced P5-WP05 |
| R-123 | Commercial POS access confused with operational roles | High | Product-local roles delivered in P10-WP06 (`PosRoleMatrix` + assignments); keep commercial grants distinct from operational roles; R-091 still required for production identity | **Mitigated** (P10-WP06) — product-local only |
| R-124 | POS customer API organization header mistaken for production authz | Critical | Document Dev/Testing-only scope; production JWT still required (R-091); fail closed cross-org 404 | Open — introduced P6-WP01 |
| R-125 | Customer notes misused as credit/utang records | High | Notes hint forbids credit meaning; dedicated `credit_entries` + UI copy | Open — introduced P6-WP01; mitigated further in P6-WP02 |
| R-126 | Duplicate mobile MVP rule too strict/loose for real stores | Medium | Document MVP active-mobile uniqueness; refine later | Open — introduced P6-WP01 |
| R-127 | Derived outstanding mistaken for stored balance / repayment ledger | High | Document sum-of-active-entries only; no edit/delete; repayments deferred to P6-WP03 | Mitigated in P6-WP03 — outstanding = active credits − active repayments; ledger is read-only; FIFO aging in P6-WP04 also derived |
| R-128 | Dev actor header mistaken for production audit identity | High | Document `X-Dev-Platform-User-Id` as Development/Testing-only; production JWT still required (R-091) | Open — introduced P6-WP03; also used for due-date set/clear in P6-WP04 |
| R-129 | Transitive SQLitePCLRaw NU1903 advisory on Microsoft.Data.Sqlite 10.0.4 | Medium | Track package upgrade when Microsoft ships fixed transitive; P7-WP03 mitigated by row-level AES-GCM instead of SQLCipher; advisory remains open on Microsoft.Data.Sqlite transitive | Open — introduced P7-WP01; WP03 avoided SQLCipher |
| R-130 | Current 2030 Personal replaced by legacy 5178 Personal during migration | Critical | Protect 2030; treat 5178 as legacy Personal / POS source; Stage B must start from 2030 Personal | Open — introduced Stage A1 |
| R-131 | Combined Personal/POS client split loses routes, session, or offline data | Critical | Feature parity matrix, rollback to combined clients, no A2 without authorization | Open — introduced Stage A1 |
| R-132 | Proposed ports 2031–2035 mistaken for running product apps | High | Port registry distinguishes current vs proposed; do not start planned products without authorization | Open — introduced Stage A1 |
| R-133 | Pre-existing `org-ehg-isolation` failures treated as resolved | High | Keep failures recorded until tests pass; Stage A1 did not claim resolution | Open — recorded Stage A1 |
| R-134 | Dirty 2030 worktree diverges from committed `feat/exits-shadcn-ui` | High | Stage A1 inspected 2030 read-only and did not commit it; later work must re-verify dirty state | Open — introduced Stage A1 |
| R-135 | Personal operational tables remain in Platform DB with FKs to `platform_users` | Critical | Stage A2 recommends a Consumer DB later; no extraction in A2 | Open — recorded Stage A2 |
| R-136 | Cookie session shared across ports on the same host | Critical | B3 (A2-D10): distinct hosts, host-only application cookies and server-side session/application binding; ports are never the isolation mechanism | Mitigated — Stage B3 (2026-12-21) for configured `ExItSApplicationHosts`; unconfigured hosts keep the legacy shared cookie by design (R-155) |
| R-137 | Live LV Platform schema ahead of `main` by 2030-only Personal migrations | High | Resolved in B2 R1: `20261130120000` and `20261130140000` ported to `main` (102 unique IDs); verified on disposable PostgreSQL | Closed — Stage B2 R1 (2026-12-21) |
| R-138 | Unresolved 370 solution test failures treated as Stage B complete | High | B2 final closure: 5230 passed / 1 failed / 0 skipped / 0 unexecuted of 5231 with unique-identity coverage. Remaining failure tracked as R-148 | Open — reduced to 1 in Stage B2 final closure (2026-12-21); not waived |
| R-139 | Stage B copies 2030 HEAD and drops uncommitted Personal reminder/cart/sidenav work | Critical | B1 external recovery checkpoint `c30bbe170` exists; original 2030 remains dirty; never copy 5178 Personal over 2030 | Open — mitigated for recoverability in Stage B1; original 2030 still dirty |
| R-140 | Buyer commerce extraction pulls POS sell-cart or seller order UI into Consumer | High | Split `customer-ordering` by role; Consumer keeps published buyer contracts only | Open — recorded Stage A2 |
| R-141 | B0/B1 documentation mistaken for B2 or later Stage B authorization | Critical | PROJECT_STATE and roadmap keep later stages unauthorized until owner start | Open — B2 later authorized as investigation only |
| R-145 | Shared POS INT collection rollback poisons later CreateProduct and payment-check migrations | High | Resolved in B2 R2: `SyncMb2PartyAccessAndSetupProgress.Down` fixed and POS rollback tests isolated to disposable containers | Closed — Stage B2 R2 (2026-12-21) |
| R-146 | `main` Platform API started against LV history IDs absent from `main` source | High | Resolved in B2 R1: `main` now matches 2030/LV 102 migration IDs; idempotent startup verified on disposable PostgreSQL | Closed — Stage B2 R1 (2026-12-21) |
| R-147 | B2 documentation mistaken for B3 cookie work or B7 persistence split | Critical | B3 was separately authorized and implemented; PROJECT_STATE keeps B4/B5/B7 unauthorized | Closed for B3 (2026-12-21); B7 still unauthorized |
| R-148 | Branch electronic-reservation proof unreachable: online GCash/Card is not entitled at branch checkout while Coming Soon; branchless checkout skips the gate | High | Owner decision: online GCash and Card stay Coming Soon. Checkout rejects them with or without a branch unless an online provider reports availability (none in production). P29 and 02C-H1 proofs use a test-only availability fixture; assertions unchanged | Closed — B2 payment closure (`a7d469bb4`, `e99fc7184`) |
| R-149 | Enabling tracking on an already-tracked product silently ignores `OpeningQuantity` | Medium | Ingredients are tracked at create; use `opening-stock`. Owner decides whether enable should reject or warn | Deferred by owner — runtime unchanged |
| R-150 | Branchless sale deducts organization stock but not the primary-branch balance | Medium | Branch header required for branch-accurate stock; owner decides whether branchless sales should be rejected | Deferred by owner — runtime unchanged |
| R-153 | External OAuth callback uses one public origin, so isolated-host social sign-in returns to a single host | High | Configure per-application callback origins before enabling social sign-in on isolated hosts | Open — recorded Stage B3 |
| R-154 | Web handoff that fails after minting the target session leaves an unused session until expiry | Low | Target session is application-bound, never returned on failure, and expires on the normal idle/absolute lifetime | Open — recorded Stage B3 |
| R-155 | Application isolation is inactive until hosts are configured; combined clients keep `.ExItS.Platform.Auth` | High | Configure `ExItSApplicationHosts` and per-app hosts at B4/B5 cutover; do not claim isolation on unconfigured hosts | Open — recorded Stage B3 |
| R-170 | Isolated Business host needs `ExItSApplicationHosts` on the POS API too; otherwise POS→Platform forwarding loses the Business cookie and Sell shows "Branch unavailable" | High | Configure the Business host on both APIs at cutover. `tools/Start-IsolatedApplicationStack.ps1` sets both APIs for the isolated dev stack; B4+B5 real-browser acceptance passed with it | Mitigated for isolated development (B4+B5 integration); cutover configuration still required |
| R-171 | Business source duplicated between the combined client and the B5 Web package until retirement | Medium | B8 retires the combined client after acceptance; avoid parallel feature work in both | Open — recorded Stage B5 |
| R-172 | Mocked Playwright specs inherited from the combined client fail on baseline and Web alike (≈210 shared failures) | Medium | Triage separately; do not weaken specs | Open — recorded Stage B5 |
| R-173 | `SetPrimaryBranch` reports `isPrimary: true` but never persists it (`OrganizationBranchDeviceEntityMapper.ApplyToRecord` omits `IsPrimary`); organizations without a structural primary branch cannot enable inventory tracking | High | Inherited Platform defect, not changed by B4/B5. Fixtures use Start a Business, which creates the primary MAIN branch. Fix needs a separately authorized Platform change with a PostgreSQL test | Resolved — `b6573320e` (B4+B5 corrective pass): `ApplyToRecord` maps `IsPrimary`; `SetPrimaryBranch` runs under the organization lock in one transaction; 9 PostgreSQL tests. Existing organizations without a primary are not backfilled |
| R-174 | POS device authorization forwards only bearer/session-token headers to Platform, not isolated-host cookies; with enforcement on, browser cookie sessions on the Business host get "Device authorization is temporarily unavailable" | High | Web/PWA policy keeps `PosDeviceAuthorization__EnforcementEnabled=false` (POS-PWA-OPTIONAL-DEVICE-REGISTRATION-01), as all launchers do. Decide cookie forwarding or token use before enabling enforcement on isolated hosts | Mitigated — `799984a79` (B4+B5 corrective pass): the authorizer sends the caller's own Platform session (resolved through the B3 cookie boundary) as `Authorization: PlatformSession`; no browser cookie is forwarded. Verified on the disposable stack with enforcement on and off (`a2a5dd057`). Production enablement stays a cutover decision |
| R-175 | Pinoy One entry and CSS exceed the proposed budgets (English catalog still carries Business copy); suspended non-English catalogs still name Pinoy Business POS | Low | Backlog: split the Consumer catalog; translations stay suspended | Open — recorded Stage B4 |
| R-176 | The isolated stack runs the POS API in Local Validation mode and writes the loopback as `127.1` so the Local Validation database guard (which pins `127.0.0.1`/`localhost` to 15534) does not apply to the disposable database | Medium | Development tooling only; it can only point away from 15534. Owner decides whether the guard should accept an explicit disposable-stack flag instead | Mitigated — `747b36816` (B4+B5 corrective pass): the 127.1 workaround is gone. `DisposableDatabase` mode (development only, requires Local Validation, refused in Production) validates the declared container, marker, port, database and owner against the connection string and verifies the database owner and container-bound marker before startup. Local Validation now treats every loopback spelling as host mode. The Platform API has no equivalent guard on the isolated stack (open follow-up) |
| R-177 | In Local Validation mode, login allows 200 per 15-minute fixed window per IP and queues 20 more instead of returning 429, so exhausted budgets hang sign-in (seen as 20–30 s stalls and a transient "Product access denied") | Low | Development only (production: 20 per window, no queue). Parallel agents on one IP share the budget; keep sign-ins minimal | Resolved — `7253f31a1` (B4+B5 corrective pass): the login policy never queues; exhausted budgets return 429 with `Retry-After`. Limits unchanged. The Local Validation AuthTokenOps and global limiters still queue (outside sign-in scope) |
| R-178 | After the B4+B5 main merge (2026-12-22), `main` carries two UI generations: the independent apps (Pinoy One 2130, Business POS 2031, each with copied shared code) and the legacy combined client (5178/5177) plus protected 2030. Fixes can drift between them | Medium | Keep the legacy clients as the rollback path only. Put new Consumer and Business work in the independent packages; keep the package guards. Retire the combined clients only at B8 acceptance | Open — recorded B4+B5 main merge |
| R-179 | On the disposable isolated stack, the Platform API has no `DisposableDatabase`-style identity guard (only POS has one, R-176), and a Platform restart re-runs the Local Validation `Full` seed reconcile, which revokes the fixture owner's membership | Low | Development tooling only; the launcher still refuses protected ports and never touches Local Validation. Start Platform once per stack (runbook). Add a Platform guard if the stack is reused more widely | Open — recorded B4+B5 corrective pass. B6 acceptance verified the Platform API's only database connections were to the disposable container (25571, `exits_platform_isolated`) |
| R-180 | Browsers may evict site storage. An evicted Business checkout recovery journal loses the local reminder of an unresolved sale | Medium | The server record and `Idempotency-Key` stay authoritative; a retry reuses the same sale id only while the journal exists. Persistence is requested when the app is installed or a checkout is unresolved, and a denial is accepted. Storage is never described as permanent | Open — B6 |
| R-181 | Browsers without Web Locks fall back to a 120-second lease, so a second Business tab can wait up to two minutes after the first tab crashes mid-checkout | Low | Web Locks are released automatically on crash where supported; the waiting tab shows "being confirmed on this device" with Check again | Open — B6 (B6.1 added browser coverage of a second tab refused without Web Locks) |
| R-182 | Business Web Playwright specs `pwa.spec` (3), `pwa-update.spec` (2) and `rmap-11-checkout-sale.spec` (4) fail identically on `main` and B6: they expect older copy and layout. `rmap-20-reports` terminology test times out at 5 s when run alone on `main` too | Low | B6 adds its own PWA, checkout recovery and cross-app specs. Fix the stale specs separately; do not weaken them | Open — inherited, recorded B6 |
| R-183 | The legacy combined client (5178/5177) still runs Workbox's default `cleanupOutdatedCaches`, which deletes every same-origin `-precache-` cache | Low | It runs on its own origins, which browsers partition from 2031 and 2130. B6 changed only the independent apps; the legacy client stays the rollback path until B8 | Open — B6 |
| R-184 | Pinoy One's one-time B6 migration moves legacy keys into `pinoy-one.*` and removes the legacy copies, so rolling back to B4 code shows default preferences and an empty cart on migrated devices | Low | Only device preferences and public cart data are affected; no server data. Pinoy One has no production installs yet. Rollback steps: [checkout recovery runbook](runbooks/b6-checkout-recovery.md#rollback) | Open — B6 |
| R-185 | B6 compared only the sale total and line count when deciding that a recorded earlier sale was "this cart", so a different cart with the same total could be cleared and shown as paid, and a second tab's late 403/429 could turn a retry into a fresh sale id while reporting a reuse | Critical | **Fixed in B6.1**: immutable one-way transaction fingerprint of the full wire payload, revision-guarded journal transitions, `expectSaleId` on retry, `resolved_elsewhere`, genuine lookup on Check again. Regression tests reproduced each defect before the fix | Closed — B6.1 (2026-12-22) |
| R-186 | A checkout recovery record written by the first B6 build has an older fingerprint, so it never matches a cart. After upgrading, a lost response from that build is shown as "an earlier sale was recorded" instead of completing the same cart automatically | Low | The safe direction: the cashier is told an earlier sale exists and the cart is not charged; nothing is resent. Only terminals that ran the pre-B6.1 build with an unresolved sale are affected, and B6 is not merged | Open — B6.1 |
| R-187 | The transaction fingerprint is a hash of the cart; it is stored on the device. A reused sale id whose original cart differs is shown as an earlier sale, never adopted for a different cart | Low | The hash is one-way and no payment reference, customer detail or cart content is stored in the record (guard test); a payment reference is part of the hashed input but cannot be recovered from it. A cashier who really intends to sell the changed cart must confirm it after the earlier sale is resolved, under a new sale id | Open — B6.1 design note |
| R-188 | A tab whose view is stale (another tab resolved the attempt) is blocked until the server answers, and a throttled lookup (429) keeps the attempt unresolved | Low | Deliberate fail-safe: checkout waits for a real server answer rather than guessing. The cashier presses Check again | Open — B6.1 |
| R-189 | A late checkout answer cleared whatever cart was open: after the cashier left checkout and started cart B, cart A's delayed success or reconciliation emptied cart B, showed "Payment recorded" and opened A's receipt. Identical carts were also indistinguishable | High | **Fixed in B6.1.1**: live cart identity (instance, revision, scope) checked at completion time; receipt only on the same mounted checkout for the newest submission; cart instance in the transaction fingerprint. Reproduced first in unit, mocked browser and real-API tests (with the service worker blocked and on) | Closed — B6.1.1 (2026-12-22) |
| R-190 | Offline, throttled, resolved-elsewhere and recorded-earlier messages said "This cart has not been charged" without the server's answer | High | **Fixed in B6.1.1**: unresolved states say "Payment status is unknown"; recorded states repeat only the server's sale number and amount; a guard test forbids paid/charged claims in every recovery message | Closed — B6.1.1 (2026-12-22) |
| R-191 | `complete(saleId)` deleted by id without scope or revision, and a slow journal read for a previous account could become the current account's reference | Medium | **Fixed in B6.1.1**: scoped, guarded `complete`; references reset on scope change and written only by the current run | Closed — B6.1.1 (2026-12-22) |
| R-192 | A sale that completes after the cashier changed the same cart (edited, not emptied), or after a branch, organization or account change, leaves the cart as it is. In a different scope nothing is shown, so the cart could still hold items that were already sold | Low | Deliberate: an unconfirmed cart is never cleared. In the same scope a toast names the recorded sale and says the cart was kept. The sale is in Sales, and the server records each sale id once. Changing branch while a sale is being confirmed is rare | Open — B6.1.1 |
| R-193 | Inherited browser test failures on baseline `2f6092c13` too: `rmap-21-offline-cash-sync` (5, failing identically on the baseline build) and an intermittent `b6-checkout-recovery` "survives sign-out" failure (the mocked second sign-in sometimes stays on Choose workspace; 4 of 5 repeats failed on the baseline) | Low | Not caused by B6.1.1 (identical on the baseline build). Fix the specs separately; do not weaken them | Open — inherited, recorded B6.1.1 |
| R-194 | Duplicate sale after recovery (NEW-1): a sale recorded after a lost response and confirmed by Check again left the cart, and Confirm or re-entering checkout recorded the same cart under a new sale id (two sales, two stock deductions) | High | **Fixed in B6.1.2**: one completion path for every recorded answer; the cart remembers the sale ids it was sent under; an owning cart is finished, a cart that may be the purchase is held until the cashier confirms a separate sale, and a cart with an unresolved sale is never sent under a new id. Reproduced first in unit, mocked browser and real-API tests; persisted sales, deductions and stock verified in PostgreSQL | Closed — B6.1.2 (2026-12-22) |
| R-195 | A single-window cashier was told "An earlier sale was handled in another window" after a successful check (NEW-3) | Medium | **Fixed in B6.1.2**: the recovery hook clears its reference when a sale is settled; the page calls `forget` for sales it settles | Closed — B6.1.2 (2026-12-22) |
| R-196 | "Transaction status could not be confirmed" stayed beside the recorded outcome (NEW-4) | Low | **Fixed in B6.1.2**: unresolved messages are removed once the outcome is known | Closed — B6.1.2 (2026-12-22) |
| R-197 | Cart sale links are kept in memory with the cart. After a reload or a new sign-in the cart is rebuilt, so ownership cannot be proven: a cart with the same items is held for confirmation, and a cart with different items (for example one item forgotten) only sees an informational notice | Low | Deliberate: the server records each sale id once and the notice names the recorded sale and amount; the journal itself is unchanged (no cart contents stored on the device) | Open — B6.1.2 |
| R-198 | A genuinely new purchase with the same items, rung up while an earlier identical sale's outcome was unresolved, is held until the cashier presses "Sell as a separate sale" (this changed the B6.1.1 identical-cart-B expectation from "no notice" to "explicit confirmation") | Low | Deliberate: from the app's side it is the same sequence as a duplicate; one confirmation keeps intentional identical purchases possible. Purchases started after a finished sale are not held | Open — B6.1.2 |
| R-199 | Cross-scope recovery: a delayed recovery or sale answer for cashier A showed A's sale number and amount to cashier B on the same device and held B's identical cart; a branch or organization change behaved the same way | High | **Fixed in B6.1.3**: every answer carries its origin account, organization and branch; settlement acts only while the live cart scope still matches (checked again after the stock refresh); stale answers show nothing, never touch the cart and keep the record for its own cashier, who recovers it on return. Reproduced first (unit 4 of 6 and mocked browser 2 of 3 cross-cashier tests failing on the baseline) | Closed — B6.1.3 (2026-12-22) |
| R-200 | An undecided hold was lost after a second reload or a sign-out and sign-in: the journal record was completed when the hold was shown, so the rebuilt identical cart sold again (2 sales for 1 intended checkout) | High | **Fixed in B6.1.3**: the record is kept while a cart is held and completed only when the cart is finished, a different cart is told, or the cashier sells separately. No journal schema change. Reproduced first (mocked browser: 2 sales instead of 1 after a second reload and after signing in again) | Closed — B6.1.3 (2026-12-22) |
| R-201 | B6, B6.1.1 and B6.1.2 reports described mocked checkout runs as "service worker on"; every mocked checkout test blocks the worker, and only the real-API delay-proxy tests verify interception | Medium | **Corrected in B6.1.3**: reports, runbook and project state now list mocked (worker blocked), worker-enabled browser (no checkout) and real-API worker-verified tests separately | Closed — B6.1.3 (2026-12-22) |
| R-202 | Not verified: a request started by cashier A that is answered 401 after cashier B signed in on the same device might be treated as B's session expiry (B3 area) | High | **Fixed in B6.1.4**: `session-expiry.ts` tracks a monotonic authenticated session epoch (`advanceAuthenticatedSessionEpoch` / `invalidateSessionEpoch`), and both `pos-http.ts` and `platform-http.ts` gate 401 expiry through `maybeNotifyAuthenticationLost({ requestSessionEpoch, isCurrentCredential })`. A delayed 401 from an earlier cashier or prior login still rejects its caller with 401 without expiring, clearing or redirecting the active session. Reproduced first across cross-cashier and same-account re-login unit, mocked-browser and real-API tests (B6-P21) | Closed — B6.1.4 (2026-12-22) |
| R-203 | A recorded sale whose cart was emptied, or whose cashier never returns, stays in the device journal until a checkout in that account and branch decides it | Low | Updated in B6.1.5: `awaiting_decision` records never silently expire by wall-clock TTL; informational notices can be dismissed (`infoDismissedAt`) without weakening matching-cart holds, passive reads do not mutate `updatedAt`, and per-scope cap (`CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE = 20`) fails safe with `holdOverflowed: true` requiring explicit cashier confirmation (B6-P25) | Open — fail-safe bounded, B6.1.5 |
| R-204 | Two tabs of the same cashier: if one tab with a different cart is told about the sale (completing the record) while another tab holds an identical cart, the held tab keeps its hold until it reloads; after a reload nothing holds the identical cart | High | **Fixed in B6.1.4**: recorded sales that are not `"finished"` (`"held"`, `"informed"`, `"undecided"`, `"elsewhere"`) transition to `state: "awaiting_decision"` instead of completing the record on `"informed"`. Only `"finished"` (owning cart completed) and explicit **Sell as a separate sale** delete the record. `awaiting_decision` is non-blocking for different purchases and reconciled via `listDecisionHolds` across reloads, restarts and sign-out/sign-in with and without Web Locks. Reproduced first in unit, mocked-browser and real-API PostgreSQL 18 tests (B6-P22) | Closed — B6.1.4 (2026-12-22) |
| R-205 | Duplicate sale after stock rejection (NEW-5 Scenarios A & B): reusing a `not_recorded` sale id in a new cart (`inherited: true`) or submitting after an earlier rejected revision in the same cart (`sends` still holding the rejected revision) prevented `ownsSale` on a fresh `HTTP 201 Created` sale, leaving the paid cart active and held | Critical | **Fixed in B6.1.4**: `checkoutSaleWithOutcome` distinguishes `HTTP 201 Created` (`"created"`) from `HTTP 200 OK` (`"replayed"`); `HTTP 201` invokes `cart.noteSaleCreated` to prove ownership (`inherited: false`, `sends` narrowed to the created `{ revision, terms }`), while `HTTP 200` preserves `inherited: true` replay protection. Definitive rejections prune the rejected revision via `cart.noteSaleRejected`, and `journal.releaseRejected` deletes never-ambiguous claims while retaining any `everAmbiguous: true` claim as `not_recorded`. Also restored `quotationId` wire serialization in `buildCheckoutSalePayload`. Reproduced first in unit, mocked-browser and real PostgreSQL 18 tests (B6-P19) | Closed — B6.1.4 (2026-12-22) |
| R-206 | Cashier/session/workspace switch or failed shift refresh during `CheckoutCashPage` submission allowed a stale request to dispatch with a newer session's bearer token or after a `500`/`404` shift check | High | **Fixed in B6.1.4**: `ShiftContextProvider.verifyActiveShift` surfaces `ok`, `stale`, `unavailable` and `failed` explicitly; `CheckoutCashPage` binds `(originSessionEpoch, originAccessToken, userId, organizationId, branchId, activeShiftId, cart.scopeKey)` across every async boundary (`verifyActiveShift`, `crypto.subtle.digest`) and validates synchronously before `fetch()` (`PosPreDispatchAbortError`), releasing unsent claims safely via `releaseUnsent`. Reproduced first against two real cashiers and two branches (B6-P20) | Closed — B6.1.4 (2026-12-22) |
| R-207 | Backend `SERIALIZABLE` checkout contention on unpatched `integration/b6-storage` returns `500` or retriable `409 pos.concurrency_conflict` under simultaneous multi-terminal bursts until Agent 2's M-3.1 (`fix/m3-pos-checkout-concurrency`) is integrated alongside B6.1.4/B6.1.5 | Medium | B6.1.4 and B6.1.5 verified client compatibility with `409 pos.concurrency_conflict` (`Retry-After: 1`, retaining `everAmbiguous` IDs and finishing cleanly on `HTTP 200` replay without duplicate dispatch). Backend retry/lock-ordering fix lives on `fix/m3-pos-checkout-concurrency` (`M31_READY`) awaiting owner-authorized integration | Open — awaiting M-3.1 integration |
| R-208 | Unscoped `exits.pos.pending-quotation-convert.v1` in `sessionStorage` stored customer PII, re-seeded carts on `/sell` remount, survived cart/customer clear and sign-out/workspace switches, and wedged checkout on cancelled/non-convertible quotations (`DEF-B614-01`) | Critical | **Fixed in B6.1.5**: `version: 2` requires `{ userId, organizationId, branchId }`, strips customer/product PII from `sessionStorage`, seeds once (`consumePendingQuotationSeed`), binds `cartInstanceId`, clears on cart/customer clear, session end and workspace/branch switches, and disarms terminal non-convertible quotation errors (`400`/`404`/`409`/`422`) so retry succeeds cleanly (B6-P23) | Closed — B6.1.5 (2026-12-23) |
| R-209 | `SessionCart` and mounted checkout state retained items, customers and quotation bindings across organization/branch switches (`DEF-B614-02`) | Critical | **Fixed in B6.1.5**: `SessionCartLifecycle` synchronously clears `SessionCart` and `PendingQuotationConvert` on any `userId\|organizationId\|branchId` transition, and `CheckoutCashPage` resets mounted customer/discount/reference/quotation state across `sessionEpoch\|userId\|organizationId\|branchId` changes while keeping late origin responses bound to origin scope (B6-P24) | Closed — B6.1.5 (2026-12-23) |
| R-210 | Silent 24 h TTL expiry and 5-row FIFO eviction of `awaiting_decision` holds could drop unresolved duplicate-sale protection, passive reads bumped `updatedAt`, and informational banners lacked dismissal (`DEF-B614-03`) | High | **Fixed in B6.1.5**: removed silent 24 h TTL deletion, made `listDecisionHolds` read-only and `markAwaitingDecision` idempotent on `awaiting_decision`, added explicit informational **Dismiss** (`infoDismissedAt`) preserving matching-cart holds across tabs/reloads, and enforced fail-safe `holdOverflowed: true` at `CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE = 20` (B6-P25) | Closed — B6.1.5 (2026-12-23) |
| R-211 | Optional manual payment references (`requireReference = false`) were omitted from `CheckoutCartTerms`, and `409 conflict_payload_mismatch` could auto-finish when cart items matched (`DEF-B614-04`) | High | **Fixed in B6.1.5**: any non-empty transmitted manual payment reference is included in `CheckoutCartTerms` regardless of `requireReference`, and `failure.kind === "recorded_elsewhere"` prunes the rejected send and passes `{ payloadMismatch: true }` to `settleRecordedSale`, holding with `confirmation: "required"` (B6-P26) | Closed — B6.1.5 (2026-12-23) |
| R-212 | `SessionProvider.refreshSession` lacked stale async guards across concurrent sign-out/expiry/re-login, and `checkout-integrity-b614.test.tsx` checked `x-idempotency-payload-hash` instead of `x-pos-payload-hash` (`DEF-B614-05`) | Medium | **Fixed in B6.1.5**: `refreshSession` guards `await resolveBootstrapSession()` with a monotonic sequence, `captureSessionEpoch()`, and `signInLock`/`signOutLock` checks; test header assertion corrected to `x-pos-payload-hash` (B6-P27) | Closed — B6.1.5 (2026-12-23) |
| R-151 | Runtime profile upload remains in git history at `183201772` | Medium | Untracked and ignored in `d9df2ee7c`; history not rewritten. Owner decides on history purge or credential/data review | Open — residual historical exposure |
| R-152 | Plan `MaxAreas = 0` persisted as 1 | Medium | Fixed: EF sentinel `-1` and mapper keep 0 | Closed — Stage B2 final closure (2026-12-21) |
| R-142 | Historical multi-employer employment docs treated as current runtime permission | High | B0 reconciles docs; current guards remain single active staff employer | Open — recorded Stage B0 |
| R-143 | Missing Agent 2 Consumer checkpoint treated as completed B1 Consumer baseline | High | Agent 2 handoff validated on 2026-12-20; runtime still not re-walked | Open — checkpoint validated; live runtime unverified |
| R-144 | POS source inventory treated as live cashier or browser verification | High | B1 classifies unverified rows; do not claim browser-verified POS | Open — recorded Stage B1 |


## Phase 9 note (P9-WP06 closeout)

P9-WP06 closed Phase 9 with an honest Commercial MVP readiness board: Development/Testing/CI and controlled internal technical pilot are **Ready with documented non-blocking risks**; restricted external pilot and Production remain **Blocked** (R-091, R-109, R-129, TLS-PROD, MAUI-HTTPS). Product-local POS-ROLES later closed in P10-WP06; production authentication (R-091) remains open. **P10-WP08** closed Phase 10 Full POS with documented risks — see [P10-WP08-phase-10-closeout.md](reports/P10-WP08-phase-10-closeout.md). Exact next: **Phase 11** (do not begin). **Not production-ready.**

## Phase 14 — Production Deployment and Operations (in progress)

**P14-WP02** added default `deploy/docker/compose.yaml` packaging baseline (Platform API + POS API + separate PostgreSQL) for local `docker compose build/up/ps/down`. Pilot Compose remains NON-PRODUCTION. TLS/proxy deferred. Production remains **Blocked**. Exact next: **P14-WP03** (do not begin). **Not production-ready.**

**P14-WP01** published authoritative Production deployment architecture (customer on-prem; Platform + per-product PostgreSQL; reverse-proxy HTTPS) and Production readiness audit. **Docs only — no packaging implementation in WP01.**

## Phase 13 — Production Authentication and Identity (complete with residuals)

**P13-WP09** closed Phase 13. Reconciled WP01–WP08; closed the WP08 recovery-email gap (optional post-social recovery email with skip/verify/later-change; recovery-only; reuses credential tokens). **R-091 closed for Phase 13 scope** with residuals (MFA enforcement, email vendor, enterprise SSO/AD beyond Google/Facebook). Access chain preserved. Tests **1261 / 0 / 0**. Exact next: await authorization for next phase (scope TBD). **Not production-ready.**

**P13-WP08** added Google/Facebook external authentication that creates or links Platform User and issues browser sessions. Social login never grants Platform Administrator, membership, entitlement, or product roles.

**P13-WP07** added MFA readiness contracts/DTO signals (non-enforcing), suspend/deactivate session+token revoke, token-ops/email-verification rate limits, Production MFA-flag and access-token lifetime guards, Admin/POS HTTPS BaseUrl guards. **No MFA enrollment/challenge / IdP.**

**P13-WP06** added Platform opaque Bearer access tokens, Admin product-entry exchange, MAUI password login with Bearer attachment, and POS API introspection (identity + org + product access) before product-local roles. Dev GUID/headers remain Dev/Testing-only.

**P13-WP05** added trusted server-side organization context on browser sessions from active memberships (none/one/many, select/switch, stale invalidation on membership/org changes, Admin switcher).

**P13-WP01** published authoritative authentication architecture and threat model. Locked access chain User → Membership → Product Access → Product-Local Role. Decisions D-P13-01…06 recorded.

## Phase 12 — Product foundation (complete with open decisions)

**P12-WP07** closed Phase 12. Foundation package: reference, templates, product-context rule, bootstrap prompt, fictional ReferenceLoan under `docs/Product-Foundation/Reference-Product/` (no `src/Products/ReferenceLoan/`). Hardening fixed template `reports/` index links. Open preserved: **R-091**, **D-P12-03**, **D-P12-04**, **D-P12-05**. Exact next: **Phase 13 — Production Authentication and Identity** (do not begin). **Not production-ready.**

P12-WP06 validated the foundation with fictional **ReferenceLoan** docs (template foundation-link defect fixed).

P12-WP05 published `docs/Product-Foundation/product-bootstrap-prompt.md` (docs-only product bootstrap; no SampleProduct folder).

P12-WP04 added `.cursor/rules/exits-product-context.mdc` for narrow product context loading.

P12-WP03 published reusable product documentation templates under `docs/Product-Foundation/Templates/`. D-P12-03 and R-091 remain open (marked in templates; not invented).

P12-WP02 finalized the authoritative Product Foundation reference at `docs/Product-Foundation/exits-product-foundation-reference.md`. D-P12-01/D-P12-02 intent closed.

P12-WP01 completed a Platform–Product contract audit from repository evidence (separate DBs, SaaS vs operational money, product-local roles, pilot multi-image deploy). No application code.

## Phase 11 — Web UI and Reporting Design System closeout

P11-WP08 reconciled P11-WP01–P11-WP07 (Admin audit through localization/theme/a11y/responsive QA). Sole `MainLayout`, shared forms/tables/reporting, dashboard/list migration, EN/fil-PH and System/Light/Dark validated. No Tailwind/shadcn/Flowbite/DaisyUI. No business/API/migration changes. R-091/R-109/R-129/TLS/MAUI-HTTPS remain open. Formal WCAG certification not claimed. Tests **1186 / 0 / 0**. Phase 12 later closed via P12-WP07. **Not production-ready.**

## Phase 10 — Full POS closeout

P10-WP08 reconciled P10-WP01–P10-WP07 (suppliers through multiple registers). Migration chain apply/rollback/re-apply validated. Product-local roles closed; R-091/R-109/R-129/TLS/MAUI-HTTPS remain open. ManualGCash remains unverified. Android Release build succeeded; interactive device validation not claimed. Tests **1147 / 0 / 0**. Phase 11 closed later via P11-WP08. **Not production-ready.**

## Phase 9 note (P9-WP05)

P9-WP05 delivered non-production pilot/deployment packaging (`deploy/docker`, `ops/deploy`), `ExItS.Deployment` config/backup/readiness gates, smoke contracts, runbooks, and rehearsal automation. Readiness: **Ready for controlled internal technical pilot**; Production and restricted external pilot remain **Blocked**. R-091 / R-109 / R-129 / Production TLS remain open. **Not production-ready.** Superseded as "next WP" by P9-WP06.

## Phase 9 note (P9-WP04)

P9-WP04 hardened accessibility/localization/theme QA: Admin page chrome localized EN/fil-PH; StatusBadge text+marker; skip links; Dialog/ConfirmDialog labelled-by + focus; MoneyDisplay accessible labels; DesignSystem contrast token tests; culture fallback and resource parity guards. Interactive TalkBack/device theme walkthrough remains R-109. RTL unsupported. **Not production-ready.** Superseded as "next WP" by P9-WP05.

## Phase 9 note (P9-WP03)

P9-WP03 delivered independent Platform and POS PostgreSQL logical backup/restore (`ExItS.BackupRestore`, CLI, `ops/backup` scripts), manifests/SHA-256, destructive-restore guards, retention dry-run (never deletes latest complete), AES-256-GCM protect helper, runbooks, and Testcontainers recovery drills. PITR explicitly deferred. Local MAUI SQLite/SecureStorage excluded from server backups (unsynced local loss is a release risk). R-091 / R-109 / R-129 remain open. **Not production-ready.** Next: **P9-WP04 — Accessibility, Localization and Theme QA** when authorized.

## Phase 9 note (P9-WP02)

P9-WP02 added liveness vs readiness (`/health`, `/health/ready`), reporting batch queries, justified POS indexes (`AddPosPerformanceIndexes`), sale/expense idempotency client headers, expense attempt-id retention on ambiguous failures, and offline `BlockedByAccess` reclaim. CI scaled warm-path latency smoke is provisional only. R-091 / R-109 / R-129 remain open. **Not production-ready.** Superseded as "next WP" by P9-WP03.

## Phase 9 note (P9-WP01)

P9-WP01 hardened Platform and POS Production guards: Development/Testing headers and `/dev` probes unavailable outside approved environments; Production startup fails on missing secure configuration, known-dev DB password, or `AllowedHosts=*`; CORS deny-by-default; partitioned rate limiting; safe exception ProblemDetails; security headers; HTTPS when `Security:EnforceHttps`. Base appsettings no longer embed the development DB password. R-091 / R-109 / R-129 remain open. **Not production-ready.**

## Phase 8 note (P8-WP07)

P8-WP07 closed Phase 8 Basic Store. Reconciled P8-WP01-P8-WP06; consolidated `store-*` capability matrix; Phase 8 migration-chain apply/rollback/re-apply; deferred-scope architecture guards. **No new business capability.** R-109 remains open (`adb` unavailable). Dev commercial/actor headers remain Development/Testing-only. Online-only Basic Store surfaces remain by design. Report export, Manual GCash verification, production auth/roles, tax/refund/accounting remain deferred. **Not production-ready.** Next: **Phase 9 / P9-WP01 — Security and Privacy Hardening** when authorized.

## Phase 8 note (P8-WP06)

P8-WP06 delivered operational dashboard and read-only reports from immutable Basic Store data. Features `store-dashboard-view` / `store-reports-view`. Max report span 366 inclusive days. Export file generation deferred. **No P&L, valuation, accounting, or offline authoritative caches.** R-109 remains open. **Not production-ready.** Superseded as "next WP" by P8-WP07.

## Phase 8 note (P8-WP05)

P8-WP05 delivered store expenses (`pos.expense_categories`, `pos.expenses`, `pos.expense_number_sequences`; migration `AddPosExpenses`). Cash/ManualGCash; immutable Recorded entries; void corrections; derived summaries. Features `store-expenses-view` / `store-expenses-manage`. **No AP, payroll, GL, offline expenses, or P&L.** R-109 remains open. **Not production-ready.** Next: **P8-WP06 — Dashboard and Reports** when authorized.

## Phase 8 note (P8-WP04)

P8-WP04 delivered basic inventory (`pos.inventory_accounts`, `pos.stock_movements`; migration `AddPosBasicInventory`). Optional tracking, opening/manual adjustments, atomic sale deduction and void restoration for Cash/ManualGCash/Utang, low-stock monitoring. Features `store-inventory-view` / `store-inventory-manage`. Superseded as “next WP” by P8-WP05.

## Phase 8 note (P8-WP03)

P8-WP03 delivered atomic Product-Based Utang: one completed sale + linked remarks credit (`AddProductBasedUtang`; `sales.customer_id` / `linked_credit_entry_id`, `credit_entries.source_sale_id`). Payment method `Utang`; create requires `store-sales-create` + `customer-credit-create`; void requires `store-sales-void` + `ReverseCredit`; standalone linked-credit reverse blocked. Superseded as “next WP” by P8-WP04.

## Phase 8 note (P8-WP02)

P8-WP02 delivered organization-isolated simple retail sales (`pos.sales`, `pos.sale_lines`, `pos.sale_number_sequences`; migration `AddPosSimpleSales`). Cash and ManualGCash; server-authoritative totals; AwayFromZero 2-dp rounding; idempotent checkout; explicit void. Features `store-sales-view` / `store-sales-create` / `store-sales-void`. Superseded as “next WP” by P8-WP03.

## Phase 8 note (P8-WP01)

P8-WP01 delivered organization-owned online-only product catalog and barcode foundation (`pos.product_categories`, `pos.products`; migration `AddPosCatalogAndBarcodes`). Feature codes `store-catalog-view` / `store-catalog-manage` with continuity (view-only PastDue/Cancelled/Expired). **No stock, inventory, or offline catalog cache/queue.** R-109 remains open (`adb` unavailable). Commercial/org headers remain Development-stage only. Superseded as “next WP” by P8-WP02.

## Phase 7 note (P7-WP05 closeout)

Phase 7 Offline Synchronization is **closed**. P7-WP05 reconciled WP01–WP04, hardened confirmed defects (projection rebuild, encryption of pending due-date/reversal fields, safe conflict JSON, per-operation capability revalidation, RecoveryRequired UX), and documented the recovery matrix. R-109 remains open. R-022 remains open. R-129 / full-DB encryption remains an explicit production gate. OD-10 retained. **Not production-ready.** Phase 8 started with P8-WP01.

## Phase 7 note (P7-WP04)

P7-WP04 delivered encrypted local repayment projections and offline `RepaymentCreate`, `RepaymentReverse`, `CreditReverse`, `CreditDueDateSet`, and `CreditDueDateClear` via the generic queue. Row-level AES-GCM chosen; SQLCipher deferred (R-129 not worsened). **No offline statements/receipts.** R-109 remains open. R-022 remains open. OD-10 retained. Superseded as “next WP” by P7-WP05.

## Phase 7 note (P7-WP03)

P7-WP03 delivered encrypted local customer/credit read models and offline `CustomerCreate` / `CustomerUpdate` / `CreditCreate` via the generic queue. Row-level AES-GCM chosen; SQLCipher deferred (R-129 not worsened). **No offline repayments.** R-109 remains open. R-022 remains open. OD-10 retained. Next: **P7-WP04 — Payment Sync and Recovery** when authorized.

## Phase 7 note (P7-WP02)

P7-WP02 delivered the generic encrypted offline outbox, FIFO processor, server idempotency, OD-10 retention resolution, and operational sync indicator. **No offline business mutations.** R-109 remains open. R-022 remains open. Next: **P7-WP03 — Customer and Credit Sync** when authorized.

## Phase 7 note (P7-WP01)

P7-WP01 delivered SQLite foundation, DeviceId, local-context isolation, sync-status shell (Online/Offline/Reconnect), and Dev diagnostics. **No offline business operations.**

## Phase 6 note (P6-WP06 closeout)

Phase 6 Utang MVP is **closed**. P6-WP06 reconciled WP01–WP05, hardened Production commercial-header fail-closed behavior, localized statement/receipt share strings, and added full lifecycle + migration-chain tests. **OD-07 / OD-08 / OD-09 remain resolved** (P6-WP05). Commercial/actor headers remain Development/Testing-stage only — **not production-secure**. R-109 remains open (no interactive Android validation). Not production-ready.
## Phase 6 note (P6-WP04)

P6-WP04 delivered optional credit due dates (`current_due_date` + append-only `credit_due_date_changes`), FIFO aging as a read model, and overdue monitoring APIs/MAUI. Effective business date is server UTC calendar day only (org timezone not defined). Superseded as “next WP” by P6-WP05.

## Phase 5 note (P5-WP05 closeout)

Phase 5 is **Complete with documented risks**. P5-WP05 delivered Development/Testing authentication, secure session handling, onboarding, organization selection, and commercial POS access gating. **Not delivered / still open:** production JWT/MFA/SSO (R-091), POS operational roles, sales/inventory, offline sync, interactive emulator validation (R-109).

## Phase 4 closeout note (P4-WP04)

Phase 4 is **Complete with documented risks**. P4-WP04 delivered Platform system-role authorization (server-side), append-only audit, Admin redesign, System/Light/Dark themes, and EN/fil-PH Admin resources. **Production blockers remain OPEN:** R-045/R-050/R-055/R-062/R-063/R-072/R-085/R-091/R-098 (and related unauthenticated mutation gates). Gateways, invoices, entitlement delivery, R-022, and R-035 remain open. Superseded as “next WP” by Phase 5 / P5-WP01 (now complete).

## Phase 4 note (P4-WP03)

P4-WP03 delivered Admin subscription lifecycle, trial start, and manual SaaS payment confirmation/activation by reusing Phase 3 APIs. Authentication, gateway/invoice automation, entitlement delivery, R-035 calendar EOM, and production authorization remain open. Superseded as “next WP” by Phase 4 closeout (P4-WP04).

## Phase 4 note (P4-WP02)

P4-WP02 delivered Platform users, memberships, product-access assignments, and effective commercial access evaluation. Authentication, SSO/AD, product delivery, and production authorization remain open. Next: **P4-WP03 — Subscriptions, Payments and Trials** when authorized.

## Phase 4 note (P4-WP01)

P4-WP01 delivered a **read-only** Platform Admin shell. Authentication, membership Admin, mutation workflows, and product delivery remain open. Next: **P4-WP02 — Organizations, Users and Product Access** when authorized.

## Phase 3 closeout note (P3-WP05)

Phase 3 is **Complete with documented risks**. Commercial catalog, subscription lifecycle, manual SaaS payments, and entitlement snapshots are validated. Authentication, product delivery, invoices/gateways, R-022 numeric refresh policy, and R-035 calendar EOM remain open. Next: Phase 4 / P4-WP01 when authorized.

## Phase 2 closeout note (P2-WP06)

Phase 2 **closed with documented non-blocking risks**. Dry-run/contract success does **not** close R-020, R-027, R-031–R-044, or cutover gates. Next: Phase 3 / P3-WP01 when authorized.
