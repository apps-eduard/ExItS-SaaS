# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Personal / Owner.** Signs in with a real email. Uses Personal for tracker, people, utang, and personal commerce. May start a business on the same Personal identity. Never becomes Organization staff through invite attach.
- **Organization Owner and Staff.** Owners manage the organization and entitled products. Staff and cashiers use org-scoped logins (`<local>@ORG######`) for sell, catalog, inventory, shifts, and related operations. Staff have no Personal profile and cannot create or switch organizations.
- **Platform Admin.** Separate Platform identity and roles. Manages SaaS administration. Must not be silently created from Personal or Organization staff identities.

Identity rules: [`.cursor/rules/exits-identity-model.mdc`](.cursor/rules/exits-identity-model.mdc), [`docs/architecture/user-creation-flow-and-account-scope-rules.md`](docs/architecture/user-creation-flow-and-account-scope-rules.md).

## Product Purpose

ExItS is a multi-product SaaS portfolio. The Platform owns shared identity, organizations, plans, subscriptions, entitlements, and Platform Admin. PinoyBusinessPOS is the first independent retail product: catalog, sales, inventory, credit/utang, and cashier operations for Philippine SMEs, starting with sari-sari and mini-grocery retail.

**Recorded direction:** Consumer / Pinoy One is an independent cross-product consumer application. Personal Finance remains a Consumer domain. Consumer users may be customers across products and may become business owners. Business is a classification and a potential common design foundation for independent business products. Since Stage B4+B5 (merged into `main` 2026-12-22), Consumer and Business are separate applications. Pinoy One (`src/Consumer/PinoyOne/ExItS.PinoyOne.Web`) runs on temporary development port **2130**. Pinoy Business POS Web (`src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`) runs on independent POS port **2031**. Both share the Platform and POS APIs and are isolated by B3 application sessions. Protected legacy Consumer **2030** must not be replaced by legacy Personal from **5178**. The legacy combined clients (**5178**, **5177**) stay in service. B6 storage and PWA isolation is formally closed. Dedicated Consumer database separation is mandatory before production; B7 architecture planning is authorized and implementation is not. Production cutover has not happened. Canonical: [`PROJECT_STATE.md`](PROJECT_STATE.md).

Success is reliable, isolated product operations under explicit entitlements, with Personal/Consumer and Business remaining independent experiences.

Canonical: [`README.md`](README.md), [`docs/product/portfolio-vision.md`](docs/product/portfolio-vision.md), [`docs/product/pinoy-business-pos-requirements.md`](docs/product/pinoy-business-pos-requirements.md), [`docs/Product-Foundation/exits-product-foundation-reference.md`](docs/Product-Foundation/exits-product-foundation-reference.md).

## Positioning

One Platform control plane plus independently subscribed products. Product operational data stays in the product database. There are no cross-product foreign keys or Platform reads of product operational tables. Personal, Organization staff, and Platform Admin identities stay distinct.

## Operating Context

- **Personal / current Consumer precursor:** mobile-first Personal account in `ExItS.PinoyBusinessPOS.React`. Current implementation is protected on port **2030**. Legacy Personal remains on **5178** as a migration source.
- **Business:** Organization admin, POS, and Operations currently share the same React client, with Business visual ownership (`data-exits-experience="business"`) on `main`.
- **Platform Admin:** separate React app at `src/Platform/ExItS.Platform.Admin.Web`.
- Browser clients are React + TypeScript PWAs. Capacitor is the native-packaging direction. MAUI and Blazor hosts are retired ([ADR-024](docs/decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md)).
- Session entry: [`PROJECT_STATE.md`](PROJECT_STATE.md). Local environments and ports: [`docs/development-environments.md`](docs/development-environments.md). This product is not production-ready.

Client ownership: [`docs/architecture/client-experience-boundaries.md`](docs/architecture/client-experience-boundaries.md).

## Capabilities and Constraints

**Capabilities (implemented reference):** Platform commercial and identity administration; PinoyBusinessPOS retail operations; Personal utang and related flows. Domain language stays generic (`Store`, `Customer`, `CustomerCredit`). POS must not contain PHI.

**Technical constraints:**
- Preserve React, TypeScript, Tailwind, Radix Slot, Lucide, Motion, Recharts, and existing ExItS components.
- No new UI libraries or runtime dependencies.
- UI projects must not reference Infrastructure, EF Core, or Npgsql.
- Development-stage APIs must not be described as production-secure. Do not invent production authentication.
- User-facing copy is English until multiple languages are explicitly resumed ([`.cursor/rules/exits-english-only.mdc`](.cursor/rules/exits-english-only.mdc)).

**Experience and design constraints:**
- Stage 1 and Stage 1.1 Personal / Business boundaries remain authoritative. Prevent CSS leakage. Shared visual changes require cross-experience verification.
- Personal and Business own independent visual styling. Reuse existing design tokens where appropriate.
- Retain [`src/Products/PinoyBusinessPOS/Docs/UI/EXITS_UI_STANDARD.md`](src/Products/PinoyBusinessPOS/Docs/UI/EXITS_UI_STANDARD.md) and `/ui-standards` as the central component reference and playground.
- Preserve semantic intents, component contracts, accessibility, and functional behavior.
- Platform Admin ownership stays separate from Personal and from POS Organization/Business UI.

**Open decisions:**
- Business visual direction is approved (owner, 2026-12-25): [`exits-business-design-standard.md`](src/Products/PinoyBusinessPOS/Docs/UI/exits-business-design-standard.md). Business screens that have not moved to it yet are not an approved permanent standard.
- Soft Glass, Hybrid Glass, and EHG are legacy references only. Future active use requires explicit approval. Existing implementation is preserved until reconciliation.
- Stage 1.2 reconciled active Cursor rules and UI docs so Soft Glass, Hybrid Glass, and EHG cannot auto-activate as mandatory styling. Historical lock files remain as legacy references.
- PinoyLoanManager and PinoyPawnManager are not in scope for invented product rules. Pawn remains scaffold-only.

Architecture: [`src/Products/PinoyBusinessPOS/Docs/UI/exits-personal-business-visual-architecture.md`](src/Products/PinoyBusinessPOS/Docs/UI/exits-personal-business-visual-architecture.md), [`.cursor/rules/exits-personal-business-visual-architecture.mdc`](.cursor/rules/exits-personal-business-visual-architecture.mdc), [`.cursor/rules/exits-personal-org-admin-separation.mdc`](.cursor/rules/exits-personal-org-admin-separation.mdc), [`.cursor/rules/exits-workflow.mdc`](.cursor/rules/exits-workflow.mdc).

## Brand Commitments

- Product name: **ExItS**. Retail product name: **PinoyBusinessPOS**.
- **Personal:** Modern Solid / Premium Balanced. Preserve existing functionality and visual independence. Soft Glass is not the mandatory Personal standard.
- **Business:** Admin, POS, and Operations share one independent Business design system. Prioritize performance, usability, mobile and tablet use, and fast retail workflows. Follows the approved Business Design Standard.
- Do not apply Personal styling to Business, or the reverse.
- Current incumbent UI (including Soft Glass / EHG implementations) is evidence, not automatic approval of those recipes as future standards.

## Evidence on Hand

- Product and architecture docs under `docs/`, `README.md`, and `src/Products/PinoyBusinessPOS/Docs/`.
- Component playground: `/ui-standards` (development only).
- Do not fabricate testimonials, pricing claims, production-readiness claims, or customer case studies.

## Product Principles

1. Keep Platform, product, Personal, Organization, and Platform Admin ownership boundaries intact.
2. Preserve working behavior, contracts, and accessibility when changing presentation.
3. Personal and Business stay visually independent; shared changes must be verified on both experiences.
4. Reuse the ExItS UI Standard and existing components before inventing UI.
5. Legacy glass recipes and unapproved Business visuals are not permanent design law.

## Accessibility & Inclusion

No formal WCAG conformance claim is recorded. Known needs: keyboard and focus, named icon-only actions, light/dark/system theme, reduced motion, readable type, and touch-friendly mobile/tablet use. HIG guidance: [`.cursor/rules/exits-ux-hig.mdc`](.cursor/rules/exits-ux-hig.mdc). English is the current UI language.
