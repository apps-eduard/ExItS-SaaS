# ExITS SaaS Portfolio Vision

[Home](../index.md) | [Dashboard](../portfolio-progress.md) | [Capability boundary](../engineering/platform-product-capability-boundary.md)

## Vision

Create one commercial SaaS ecosystem where an organization can use one or more ExITS products under centrally managed identity, subscription, billing and entitlement controls.

**Recorded Stage A1 direction:** Consumer / Pinoy One is an independent cross-product consumer application. Personal Finance remains a Consumer domain. Consumer users may be customers of multiple products and may become business owners. Business is a classification and a potential common design foundation for independent business products. Current runtime still hosts Personal inside the combined POS React client. Stage A2 designed the split. Stage B0–B1 authorized the freeze and baseline only; B2 is not started. See [`PROJECT_STATE.md`](../../PROJECT_STATE.md).

## Platform responsibilities

- Global users and sign-in
- Platform organizations and membership
- Product catalog
- Plans, trials, subscriptions and add-ons
- Payments and billing status
- Product entitlements
- Platform administration and support
- Platform-wide audit events

## Product responsibilities

### PinoyBusinessPOS

Compact, multilingual, offline-capable retail management for Philippine SMEs — initially optimized for Sari-Sari stores and mini groceries, architected for broader small retail (convenience, generic pharmacy inventory, hardware, apparel, office supply, and similar). Owns stores, customers, CustomerCredit/Utang, products, sales, inventory, expenses, suppliers, purchasing and cashier operations.

Domain language stays generic (`Store`, `Customer`, `CustomerCredit`, …). Do not treat the product as Sari-Sari-only.

## Principles

1. Share domain-neutral patterns only where ownership and dependency boundaries remain explicit.
2. Keep product-specific assumptions out of the Platform and other products.
3. Keep each product’s database, migrations, API, tests and deployment independently operable.
4. Normal product operations must not synchronously depend on Platform availability.
5. Use compact, accessible, multilingual interfaces.
6. Support English and Filipino/Tagalog from the first PinoyBusinessPOS MVP.
7. Support light, dark and system theme preferences.
8. Keep `ExItS.slnx` limited to active portfolio projects.
