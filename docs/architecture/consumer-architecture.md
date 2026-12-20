# Consumer architecture

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md) | [Feature parity](consumer-legacy-personal-feature-parity.md)

**Status:** Recorded Stage A1 direction plus current implementation facts.
**Not implemented:** a standalone Consumer application.

## Current implementation

The current consumer experience is named **Personal** and lives inside `ExItS.PinoyBusinessPOS.React`.

| Item | 2030 current Personal | 5178 legacy Personal |
|---|---|---|
| Worktree | `ExItS-Shadcn` | `ExItS-SaaS` `main` |
| Branch | `feat/exits-shadcn-ui` | `main` |
| Home route | `/personal` redirects to `/personal/home` | `/personal` renders `PersonalHomePage` |
| Session gate | `RequirePersonalSession` | `RequirePersonalSession` |
| Co-hosted with | Organization and POS routes in the same SPA | Organization and POS routes in the same SPA |

**2030 is the current Personal implementation and is protected.** It is not an experimental leftover. Stage A1 inspected it read-only and did not commit or push that worktree.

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
- Consumer continues to use Platform APIs for identity and Personal records
- Product operational APIs remain product-owned; Consumer may call published customer contracts only
- POS / Organization move toward a separate Business POS app on proposed port **2031**
- Shared Local Validation databases stay shared until an authorized split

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
