# Stage B2 — API contract inventory

[Project state](../../PROJECT_STATE.md) | [B2 report](../reports/STAGE-B2-database-schema-and-api-reconciliation.md) | [Schema comparison](stage-b2-schema-comparison.md) | [Remediation](stage-b2-remediation-plan.md)

**Status:** Frozen published-route baseline from `main` source on 2026-12-20. No endpoint, DTO, or auth changes.
**Hosts today:** Platform API and POS API. Combined React clients call `/platform-api` and `/pos-api`.

Authentication is development-stage. Do not describe current APIs as production-secure.

## 1. Session and identity

| Contract | Auth | DTO owner | Consumers | Freeze action |
|---|---|---|---|---|
| `POST /api/v1/platform/auth/login`, logout, `/me`, token, introspect, revoke | Cookie `.ExItS.Platform.Auth` and/or bearer | Platform | Combined PWA, Admin, POS API introspection | Preserve |
| Account profiles, organization context, workspaces, web-handoff | Authenticated session | Platform | Personal and Organization shells | Preserve; version only if cookie isolation changes hosts |
| Register, activate, email/recovery, password reset | Mixed anonymous + authenticated | Platform | Personal / Owner | Preserve |
| External auth challenge/complete | Provider redirect | Platform | Browser clients | Preserve |
| Public identity / QR resolve | Authenticated or rate-limited public resolve | Platform | Personal, staff, storefront acquisition | Preserve |
| Platform users, credentials, RBAC, audit | Platform staff / org admin policies | Platform | Admin and org admin | Preserve |

Cookie scope is host-based. Ports do not isolate `.ExItS.Platform.Auth`. B3 still needs owner decision A2-D10.

POS API authenticates with Platform bearer introspection plus commercial-access and role middleware. Catalog create remains development-stage organization capability checks.

## 2. Organizations, staff, invitations, workplaces

| Contract | Auth | DTO owner | Consumers | Freeze action |
|---|---|---|---|---|
| `/api/v1/platform/organizations` CRUD, plan, branding, business-type activations | Org / Platform session | Platform | Org admin, Personal Start a Business | Preserve |
| Memberships, branch assignments, staff photos, staff ID settings | Org session | Platform | Org admin, POS | Preserve |
| Invitations create/list/resend/revoke/accept | Org or invite token | Platform | Org admin, Personal accept | Preserve current runtime: new staff identity; do not attach Personal membership |
| `accept-as-personal` invitation routes | Personal or invite token | Platform | Current combined client | Preserve until owner decides A2-D23; do not treat as staff-on-Personal |
| Workplaces, staff password-reset requests | Personal session for workplace discovery; org session for staff reset | Platform | Personal workplaces; org staff | Preserve |
| Branches, devices, areas, delivery policy, ownership transfer | Org session | Platform | Org admin, POS | Preserve |
| Product-local roles and enabled products | Org session | Platform | Org / POS | Preserve |

Current runtime remains **single active staff employer per product**. Tests that expect the same contact email to create staff in two organizations conflict with that policy. Do not change employment rules in B2.

## 3. Consumer profile, People, Utang, Todo

All under `/api/v1/personal`. Personal session plus Personal account class.

| Area | Representative routes | Pagination | Freeze action |
|---|---|---|---|
| Profile / settings / addresses | `/me`, `/profile`, `/settings` | n/a | Preserve |
| People / contacts | `/utang/contacts`, connections, block/unlink | Contact list currently unpaged | Preserve behavior; later add pagination before scale |
| Utang | relationships, entries, confirm/dispute, invitations, reminders | Lent/borrowed currently unpaged | Preserve. Loan/Adjustment notes required (`platform.personal.utang.notes.required`) |
| Todo | `/todos` list/create/complete | Status list currently unpaged | Preserve; later paginate |
| Notifications | `/notifications` | Optional page | Preserve |
| Rewards / personal features | reward-points, features redeem | activity paged | Preserve |
| Start a Business / Utang migration preview | `/start-business`; org `utang-migrations` | n/a | Preserve contracts; destination org stays Platform |

2030 Personal also depends on contact soft-delete and Utang `transaction_date`. Those columns are live on LV and absent from `main` source.

## 4. Customer links, storefront, cart, checkout, orders

| Contract | Auth | DTO owner | Consumers | Freeze action |
|---|---|---|---|---|
| Org customer CRUD and link eligibility / with-personal-link / link-requests | Org session | Platform | Org admin, POS customer link | Preserve |
| Personal linked-merchants, customer-link-requests, blocked businesses | Personal session | Platform | Consumer | Preserve. Linked-customer context now includes `allowDeliveryBeyondNormalDistance` |
| `GET /api/v1/public/stores/{publicOrganizationId}` and branch fulfillment | Anonymous, rate-limited | Platform | Buyer store landing | Preserve; A2-D22 owner still decides UI owner |
| POS `GET .../customer-orders/organizations/{seller}/storefront` | Customer session | POS | Buyer | Preserve as published POS customer contract |
| POS customer place/cancel/schedule; seller accept/reject/complete | Customer or org POS session | POS | Consumer buyer; POS seller | Preserve. Seller `/orders` stays POS-owned |
| POS customers `by-linked-personal` / `by-platform-business-customer` | POS org session | POS | POS, linked Consumer | Preserve opaque IDs |

Cart and checkout UI currently live in the combined client. Persistence of orders is POS.

## 5. POS operations, inventory, sales, business credit

| Area | Route prefix | Auth | Freeze action |
|---|---|---|---|
| Catalog | `/api/v1/pos/catalog/*` | POS capability + org scope | Preserve |
| Inventory, lots, transfers, stock requests, waste | `/api/v1/pos/inventory` and related | POS capability | Preserve |
| Sales, quotes, voids, returns | `/api/v1/pos/.../sales` and returns | POS capability | Preserve |
| Cashier shifts, registers, operational setup | POS prefixes | POS capability | Preserve. Cash-count default is now Required |
| Customers, credit, statements, repayments, write-offs | POS credit prefixes | POS capability | Preserve. Business credit is POS-owned |
| Purchasing, connected suppliers, supplier payables | POS prefixes | POS capability | Preserve |
| Offline grants / price authority | POS offline prefixes | POS | Preserve; do not move outbox to Consumer |

## 6. Subscriptions and entitlements

| Contract | Auth | Owner | Freeze action |
|---|---|---|---|
| `/api/v1/commercial/plans` | Authenticated | Platform | Preserve. MVP POS plans are Starter, Growth, Pro, ProPlus |
| `/api/v1/platform/subscriptions` and org current subscription | Platform / org | Platform | Preserve |
| Entitlement snapshots and feature overrides | Platform | Platform | Preserve |
| POS commercial access middleware | Bearer + entitlement | POS reads Platform contract | Preserve |
| SaaS / provider payment endpoints and PayMongo webhook mapping | Platform payment policies | Platform | Preserve current mapping. Architecture tests still forbid webhook fragments; that is an outdated-assertion conflict, not a B2 code change |

## 7. Cross-application dependencies

- Combined clients depend on both APIs and one host-scoped cookie.
- POS depends on Platform introspection, entitlements, org/branch identity, and customer-link facts.
- Consumer depends on Platform Personal, invitation, workplace, and customer-link contracts, plus published POS storefront/order contracts.
- No product may query another product database.

## 8. Preservation versus later extraction

| Keep on Platform API for first UI split (A2-D11 still pending) | Later Consumer API candidate | Stay on POS API |
|---|---|---|
| Auth, orgs, invitations, workplaces, customer links, public store, subscriptions | `/api/v1/personal/*` after Consumer DB decision | Catalog, inventory, sales, credit, seller and buyer order APIs |

Version only if a later split changes paths or auth hosts. B2 freezes the current published list; it does not extract or rename routes.
