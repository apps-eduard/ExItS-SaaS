# Stage B7.3 — Dedicated Consumer API

[Project state](../../PROJECT_STATE.md) | [B7.1 foundation](stage-b7-consumer-database-foundation.md) | [B7.3 report](../reports/STAGE-B73-consumer-api.md)

**Status:** B7.3.2D independent acceptance **PASS** on `integration/b732-consumer-hardening`. Combined B7.5 architecture is on `integration/b75-consumer-combined`. Runtime cutover is not authorized. Platform still hosts Personal HTTP and the 21 `personal_*` tables.
**Baseline:** foundation `580e33db7e06ed6050884667e68d17d41584280a` merged to `main`. Shared contracts frozen in the B7 handoff directory.

## Host

| Item | Value |
|---|---|
| Project | `src/Consumer/ExItS.Consumer.Api` |
| Application | `src/Consumer/ExItS.Consumer.Application` |
| Persistence | `ConsumerDbContext` / `ExItS_Consumer` / `exits_consumer` / schema `consumer` |
| Identity | Browser cookies / `X-ExItS-Session-Token` / `PlatformSession` via `GET /api/v1/platform/auth/me` (with `OriginalHost` B3 cookie binding); Personal Bearer tokens via `POST /api/v1/platform/auth/introspect` |
| Pool default | `MaxPoolSize=12` |
| Startup migrate | Forbidden |
| Disposable verification URL | `http://127.0.0.1:6491` (not a reserved environment port) |

Pinoy One still calls Platform Personal HTTP. This package does not change Pinoy One base URLs, PWA storage, Local Validation, protected 2030, or 5178.

## Ownership

Consumer-owned on the dedicated host: health, dashboard composition, profile/addresses/settings, people connections, Personal Utang except organization migration, todos, reminders/delivery audit, notifications, organization blocks, features/rewards/ads eligibility, and account-lifecycle status.

Remain on Platform until later authorized packages: login/session, linked merchants, customer-link, workplaces, start-business, and organization Utang-migration routes.

## Security

- Personal class, null `HomeOrganizationId`, and an enabled identity are required.
- Staff, Platform, organization-bound, and disabled identities fail closed.
- Platform unreachable returns `503`. Anonymous callers receive `401`.
- Consumer never opens `ExItS_Platform`.
- Organization block writes fail closed when Platform organization lookup is unavailable.
- Reminder and todo workers use `FOR UPDATE SKIP LOCKED`, leases, unique delivery keys, and DeadLetter after the attempt maximum.

## Compatibility

Published Personal paths and money rules stay compatible with current Platform Personal HTTP. Loan and Adjustment still require notes (`platform.personal.utang.notes.required`). English catalogs remain the UI source; this package adds no locale files.

## Explicit exclusions

No runtime cutover, no `main` merge of B7.3, no Local Validation mutation, no protected 2030 change, no Design System integration, no Capacitor, no offline checkout, no new third-party packages, and no Agent 2 saga files.
