# Architecture documentation

Authoritative architecture notes for ExItS SaaS. Prefer these over ad-hoc chat summaries when they conflict with older drafts.

Current client standard: React + TypeScript in the browser, and React PWA/Capacitor for mobile. .NET MAUI is removed. Blazor hosts remain only for the gaps in [ADR-024](../decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md). ASP.NET Core APIs stay.

| Document | Purpose |
|---|---|
| [Project state](../../PROJECT_STATE.md) | Session entry point: current architecture, ports, checkpoints, next authorized phase |
| [Enterprise architecture and portfolio](enterprise-architecture-and-portfolio.md) | Current vs recorded vs proposed portfolio architecture |
| [Consumer architecture](consumer-architecture.md) | Current Personal and recorded Consumer direction |
| [Business product architecture](business-product-architecture.md) | Current POS and proposed independent business products |
| [Application ownership and dependencies](application-ownership-and-dependency-boundaries.md) | App, API, storage, and dependency boundaries |
| [Consumer / legacy Personal parity](consumer-legacy-personal-feature-parity.md) | 2030 vs 5178 feature and dependency matrix |
| [Stage A2 architecture design](stage-a2-enterprise-architecture-and-migration-design.md) | Detailed target architecture, current vs recommended, migration design |
| [Stage A2 decision register](stage-a2-decision-register.md) | Implemented, recommended, and owner-pending A2 decisions, plus B0 overlay |
| [Stage B0/B1 authorization and business baseline](stage-b0-b1-authorization-and-business-baseline.md) | B0 freeze, employment lifecycle, POS preservation matrix |
| [Stage B2 schema comparison](stage-b2-schema-comparison.md) | `main` vs 2030 vs LV migration IDs, Personal ownership matrix |
| [Stage B2 API contract inventory](stage-b2-api-contract-inventory.md) | Frozen published Platform/POS contracts |
| [Stage B2 remediation plan](stage-b2-remediation-plan.md) | Confirmed root causes, owner decisions, later corrective order |
| [Stage B3 session and authentication isolation](stage-b3-session-and-authentication-isolation.md) | A2-D10: application-bound sessions, isolated hosts and cookies, compatibility boundaries |
| [Database architecture standard](DATABASE_ARCHITECTURE_STANDARD.md) | Stage B2.1 database governance standard, guards and rules |
| [Stage A–E migration roadmap](stage-a-to-e-migration-roadmap.md) | Architecture migration stages, Stage B subphases, acceptance, rollback |
| [Domain and subdomain strategy](domain-and-subdomain-strategy.md) | Canonical `exitsapps.com` brand domain, marketing paths, and application subdomains |
| [Client experience boundaries](client-experience-boundaries.md) | **Approved MVP** Mobile vs Web ownership (Platform Admin, Personal, Org Owner essentials, full Org Admin, POS ops) |
| [SaaS scopes, users, boundaries, navigation](saas-scopes-users-boundaries-navigation.md) | Account classes, scopes, and navigation model |
| [Product catalog, entitlement, and role model](product-catalog-entitlement-and-role-model.md) | Catalog, entitlements, product-local roles |
| [User creation flow and account scope rules](user-creation-flow-and-account-scope-rules.md) | Identity and membership creation rules |
| [ExItS Realtime (SignalR)](exits-realtime-signalr-architecture.md) | Platform change notifications, envelope contract, hubs, React lifecycle, and event registry |
| [Organization-scoped staff identities (P19)](../reports/P19-organization-scoped-staff-identities.md) | Staff login `local@ORG######` vs Personal/Owner |
| [P16-WP01 entity/API impact matrix](p16-wp01-entity-api-impact-matrix.md) | Phase 16 entity and API impact |
| [ADR-021 linked customer statements](../decisions/ADR-021-linked-customer-statements-and-personal-monetization.md) | Personal read projection of POS Business Utang; Personal-only monetization (Phase 24) |

Related engineering summaries live under [docs/engineering](../engineering/approved-architecture-summary.md).
