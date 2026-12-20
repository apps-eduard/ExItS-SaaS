# ADR-025 — Consumer independence and Business product separation

[Decisions](README.md) | [Project state](../../PROJECT_STATE.md) | [Roadmap](../architecture/stage-a-to-e-migration-roadmap.md)

| Field | Value |
|---|---|
| Status | **Recorded direction** — not implemented |
| Date | 2026-12-20 |
| Workstream | Stage A architecture migration |
| Does not supersede | ADR-016, ADR-017, ADR-019, ADR-024, or Platform/product database ADRs |

## Context

Personal, Organization, and POS currently share one React application. Current Personal work lives on port 2030. Port 5178 remains the existing POS and legacy Personal source. The owner recorded a portfolio direction in which Consumer is independent of business products.

## Decision

1. Consumer is an independent cross-product consumer application.
2. Personal Finance remains a functional domain within Consumer.
3. Consumer users may be customers of multiple products and may become business owners.
4. Business is a classification and a potential common design foundation for independent business products.
5. Port 2030 is the current Personal implementation and the proposed Consumer destination. It is protected. It must not be replaced by legacy Personal from 5178.
6. Proposed development ports 2031–2035 are planning allocations only until those apps exist and are verified.
7. Stage A–E is a separate architecture-migration workstream. Historical phase numbers and ADRs stay in force.

## Consequences

- Stage B may separate applications only after explicit authorization.
- Identity, session, and database ownership rules continue to apply across the future split.
- Planned products remain non-operational until implemented and verified.
- This ADR records direction. It does not split packages, change ports, or migrate UI.
