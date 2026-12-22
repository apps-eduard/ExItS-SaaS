# Business product architecture

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md) | [Consumer architecture](consumer-architecture.md)

**Status:** Current POS implementation plus recorded Business classification, Stage A2 Business design, Stage B1 POS preservation baseline, and Stage B2 POS schema/API freeze.
**Stage B5 (branch `feat/b5-pos-web`, not merged):** independent Business POS package `ExItS.PinoyBusinessPOS.Web` on `pos.exits.localhost:2031`. See [B5 design](stage-b5-pinoy-business-pos-application.md).
**Not implemented:** operational BNPL / Loan / Pawn / Service Pro apps.

## Current implementation

PinoyBusinessPOS is the only operational business product. Its React client currently also hosts Personal.

| Surface | Current owner |
|---|---|
| Organization admin, POS, Operations | Combined React client, Business experience on `main` |
| POS API / `ExItS_PinoyBusinessPOS` | PinoyBusinessPOS product |
| Platform Admin | Separate React app |
| 5178 | Existing POS and legacy Personal reference |
| 2030 | Current Personal, still co-hosting Organization and POS |
| 5177 | Local Validation combined client |

Business visual ownership on `main` uses `data-exits-experience="business"`. Final Business visual direction is pending approval. Soft Glass, Hybrid Glass, and EHG are legacy references.

## Recorded Business direction

Business is a classification for independent business products. It may later become a common design foundation. That foundation is not approved as a shared runtime package.

Each business product remains independently subscribed, deployed, and persisted.

| Product | Proposed port | Verified status |
|---|---|---|
| Pinoy Business POS | 2031 | Operational inside the combined client on `main`; independent Web package implemented on `feat/b5-pos-web` |
| Pinoy Buy Now Pay Later | 2032 | Not operational. Domain/solution projects exist; product docs still say implementation not started |
| Pinoy Loan Manager | 2033 | Planning plus identity scaffold; implementation absent/paused |
| Pinoy Pawn Manager | 2034 | Scaffold only |
| Pinoy Service Pro | 2035 | Documentation only |

Ports 2032–2035 are proposed allocations, not running services.

## Boundaries

- A Consumer user who starts a business becomes an Organization owner. That does not convert the Consumer app into the POS app.
- Organization staff stay on org-scoped identities and must not receive Consumer/Personal profiles.
- Product databases stay separate. Future products need explicit authorization before implementation.
- Platform Admin stays on its own client. Proposed Admin port remains **5195** for fast-local and **8095** for Local Validation.

## Proposed Stage B–D path

1. Stage B: separate Pinoy One from Business POS without losing either feature set. B0–B5 are complete on `main`. B6 (storage, PWA and checkout recovery isolation) is implemented on `integration/b6-storage` and awaits owner acceptance. B7–B8 are not started.

**Business ownership after B5:** POS owns seller orders, operational inventory, pricing and Business Credit. Pinoy One owns shopping and the public store landing. The Business app links to Pinoy One only through the web-handoff ticket.
2. Stage C: independent UI standards for Consumer and Business.
3. Stage D: modernize Business POS on the separated app.
4. Stage E: expand future products only when authorized.

Roadmap: [stage-a-to-e-migration-roadmap.md](stage-a-to-e-migration-roadmap.md). POS preservation matrix: [stage-b0-b1-authorization-and-business-baseline.md](stage-b0-b1-authorization-and-business-baseline.md).
