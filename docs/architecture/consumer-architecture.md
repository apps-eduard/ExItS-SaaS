# Consumer architecture

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md) | [Feature parity](consumer-legacy-personal-feature-parity.md)

**Status:** Recorded Stage A1 direction, current implementation facts, Stage A2 Consumer design, validated Agent 2 A2 2030 analysis, and Stage B0 Consumer source direction.
**Implemented:** Pinoy One (`ExItS.PinoyOne.Web`) as an independent Consumer UI on `main`; B3 cookie isolation; B6 storage isolation; B7.1.1 Consumer persistence foundation on `main`. **B7.3 (feature branch, not merged):** dedicated Consumer API host. **Not implemented:** runtime cutover, Pinoy One base-URL switch, and production cutover. Dedicated Consumer database separation is a mandatory pre-production requirement. See [B7.1 foundation](stage-b7-consumer-database-foundation.md) and [B7.3 Consumer API](stage-b73-consumer-api.md). Detailed design: [stage-a2-enterprise-architecture-and-migration-design.md](stage-a2-enterprise-architecture-and-migration-design.md). Schema matrix: [stage-b2-schema-comparison.md](stage-b2-schema-comparison.md). B1 Consumer checkpoint validated: recovery `c30bbe170`, original 2030 HEAD `aef2d3b69`, dirty reminder/cart/sidenav source preserved externally.

## Current implementation

The current consumer experience is named **Personal** and lives inside `ExItS.PinoyBusinessPOS.React`.

| Item | 2030 current Personal | 5178 legacy Personal |
|---|---|---|
| Worktree | `ExItS-Shadcn` | `ExItS-SaaS` `main` |
| Branch | `feat/exits-shadcn-ui` | `main` |
| Home route | `/personal` redirects to `/personal/home` | `/personal` renders `PersonalHomePage` |
| Session gate | `RequirePersonalSession` | `RequirePersonalSession` |
| Co-hosted with | Organization and POS routes in the same SPA | Organization and POS routes in the same SPA |

**2030 is the current Personal implementation and is protected.** It is not an experimental leftover. Stage A1 and Agent 2 inspected it read-only. Stage A2 did not commit or push that worktree.

Agent 2 validated findings (2030 HEAD `aef2d3b69`, dirty):

- Canonical Home is `/personal/home` / Home V3. Do not restore 5178 `PersonalHomePage` over it.
- 2030-only Personal capabilities include deleted contacts, dedicated shop cart, `PersonalCommerceLayout`, Design Studio, and extra 2030 UI libraries.
- Uncommitted reminder-sheet, cart-line, and sidenav work is user-visible and must be checkpointed before any Stage B copy.
- Buyer commerce currently depends on published POS customer contracts plus some POS sell-cart helpers. Seller order UI stays with POS.
- Personal Web remains online-only.
- 2030 does not currently carry Stage 1.2 `data-exits-experience` isolation. Re-home isolation after the split; do not restyle 2030 Personal to 5178 Business chrome.

5178 Personal is the legacy migration source. It must not overwrite 2030.

## Recorded Consumer direction

Consumer is an independent cross-product application. It is not a PinoyBusinessPOS screen family.

Consumer owns, at minimum:

- Personal identity session and profile for Consumer users
- Personal Finance domains: tracker, people, utang, todos, and related records
- Cross-product customer participation: linked merchants, orders, rewards, customer links
- Start a Business / owned businesses as a Consumer-to-owner path
- Consumer PWA install, offline Personal caches, and Consumer visual ownership

Personal Finance stays inside Consumer. It does not become a separate product in Stage A–B.

Organization staff (`<local>@ORG######`) are not Consumer users. Platform Admin is not Consumer.

## Proposed runtime (Stage B, not started)

- Consumer UI destination: port **2030**
- Consumer continues to use Platform APIs for identity; Personal HTTP contracts may stay on Platform API until an owner-approved Consumer API exists
- Product operational APIs remain product-owned; Consumer may call published customer contracts only
- POS / Organization move toward a separate Business POS app on proposed port **2031**
- Shared Local Validation databases stay shared until an authorized split
- Stage A2 recommends a dedicated Consumer database for `personal_*` tables. Current persistence is still Platform. Do not extract data in Stage A2
- Cookie isolation must use host and cookie name, not port alone

## Current versus planned boundaries

| Concern | Current | Planned |
|---|---|---|
| App package | Combined POS React client | Independent Consumer app |
| Visual ownership | Personal experience inside the combined client; Stage 1.2 isolation exists on 5178 `main` | Consumer design system independent of Business POS |
| Routing | `/personal/*` inside the POS SPA | Consumer-owned routes |
| Offline | IndexedDB `exits-offline-${scope}-${scopeKey}` in the combined client | Consumer-scoped stores; no POS operational leakage |

## Protection rules

1. Do not replace 2030 with 5178 Personal.
2. Do not change 2030 ports, branches, source, or runtime data without authorization.
3. Do not migrate Consumer by copying 5178 over 2030.
4. Preserve Stage 1 / 1.1 / 1.2 Personal / Business isolation on `main` until a later authorized stage re-homes it.

Feature differences: [consumer-legacy-personal-feature-parity.md](consumer-legacy-personal-feature-parity.md).
