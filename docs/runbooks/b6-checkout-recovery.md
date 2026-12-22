# Runbook — Business POS checkout recovery (B6)

Applies to the independent Pinoy Business POS Web app (2031 and its production build). Design: [stage-b6-pos-storage-isolation.md](../architecture/stage-b6-pos-storage-isolation.md).

## What the cashier sees

| Card or message | Meaning | What to do |
| --- | --- | --- |
| "Confirming transaction" | The connection dropped after the sale was sent. The app is asking the server whether it was recorded. | Wait. Do not take payment again. |
| "An earlier sale was recorded" with **View sale** | The server has the earlier sale. The current cart was not charged. | Open the sale to confirm it with the customer. Confirm the current cart only if it is a new sale. |
| "An earlier sale is not confirmed yet" with **Check again** | The server could not be reached. The sale may or may not exist. | Do not take payment again. Restore the connection, then press **Check again**. Confirming the cart is refused until the server answers. |
| "An earlier sale is not confirmed yet" with a note about too many requests, or a note that the device is offline | The server is rate-limiting this device, or the browser is offline. The sale may or may not exist. | Do not take payment again. Wait a moment (or restore the connection), then press **Check again**. |
| "This sign-in cannot check the earlier sale" | The server answered, but this account cannot read sales (sign-in expired, permission missing, or an unexpected answer). **Check again** still asks the server each time. | Confirming again reuses the same sale reference, so it cannot be recorded twice. Sign in again if the session expired, or ask a manager to check the sale in Sales. |
| "An earlier sale was handled in another window" | Another window of this browser finished or replaced the earlier sale while this window was open. This cart was **not** charged. | Press **Check again**, then confirm the cart only if it is still a new sale. |
| "A sale is already being confirmed on this device" | Another window or tab of this browser is sending a sale for the same branch. | Finish in that window. Then press **Check again**. |
| "This browser cannot save checkout progress…" / "out of storage" | Checkout recovery cannot be written on this device, so a lost response could not be recovered safely. Nothing was sent. | Allow site storage for the POS, free browser storage, or use another device. |

"An earlier sale was recorded" appears whenever the server holds a sale for the unresolved reference and this cart is **not** the same transaction as that sale (different products, quantities, units, discounts, price overrides, payment method or customer, even with the same total). The paid receipt appears only when the cart matches the original transaction exactly. A sale started by the first B6 build always shows as an earlier sale, never as a match.

The **Sale reference** shown on the card is the first characters of the sale id. Support can match it to the sale id in Sales or in the POS API logs.

## Rules that do not change

- The app never resends a sale by itself and never reports a payment as successful without the server's sale.
- Retrying a sale always reuses its sale id. The server records a sale id at most once. A retry never turns into a new sale id because another window resolved the attempt first; it stops and asks the cashier to check again.
- An unresolved attempt keeps the identity of the cart it was first sent for. Changing the cart never rewrites it.
- Sign-out keeps unresolved attempts on the device. Another account on the device never sees them.
- Offline selling stays disabled (ORG-PWA-ONLINE-ONLY-01).

## Support checks

1. Find the sale by the sale reference (Sales list or `GET /api/v1/pos/sales/{saleId}` with ViewSales).
2. If the sale exists, the earlier attempt succeeded. Advise the cashier to view it and not to charge again.
3. If the sale does not exist (404 `pos.sale.not_found`), nothing was recorded. When the cashier confirms again, the app reuses the same sale id.
4. Device state, for diagnosis only: browser DevTools → Application → IndexedDB → `exits-pos-checkout-recovery` → `attempts`. Each row holds the sale id, scope, amount, line count, payment method name, state, a revision number, two one-way transaction fingerprints and timestamps. It holds no payment references, customer details, cart contents, credentials or tokens. The fingerprints are hashes; they cannot be reversed into the cart.

## Do not

- Do not delete `exits-pos-checkout-recovery` or `exits-offline-Organization-*` databases to "fix" a terminal. Deleting them loses the only device-side record of an unconfirmed sale. Resolve the sale with the server first.
- Do not clear all site data on a terminal with an open recovery card.
- Do not promise that browser storage is permanent. Persistence is requested on installed terminals and during an unresolved checkout, but the browser or the user can still clear it. The server is the record of every sale.

## App updates

An update waits while a checkout request is in flight: the update dialog stays hidden and **Refresh from server** is disabled until the request settles. Refresh from server clears only the POS app copy (POS worker and POS caches). It keeps offline data, checkout recovery records and other applications' data.

## Verification

- Unit and guard tests: `npx vitest run src/features/checkout src/storage src/pwa src/offline` in the Business Web package.
- Mocked browser tests (production build, service worker on): `npx playwright test e2e/b6-pwa-isolation.spec.ts e2e/b6-checkout-recovery.spec.ts e2e/b61-checkout-identity.spec.ts`.
- The disposable stack rate-limits sign-in per IP (20 per 15 minutes). Repeated acceptance runs can show "Temporarily unavailable" or a sign-in that never completes; wait for the window to pass. Do not restart the Platform API to clear it: a restart re-runs the seed and revokes the fixture owner's membership.
- Real APIs on the disposable stack ([B4+B5 runbook](b4-b5-integration.md)): `Invoke-B45Acceptance.ps1 -Grep "B6"` (lost response against the real POS API, and a changed cart while an earlier sale is recorded; each asserts one `SaleDeduction` for the original sale id) and `Invoke-B45Acceptance.ps1 -B6Storage` (cross-application storage, sign-out, site-data clear and upgrade).

## Rollback

B6 is on `integration/b6-storage`, not on `main`. If it is merged and must be undone before deployment, revert the B6 merge commits with revert commits; never reset or rewrite history.

- Business: the recovery database `exits-pos-checkout-recovery` is additive. Older builds never open it, and it can stay on devices. Resolve any open recovery card with the server before rolling back a terminal. The pre-B6 `workbox-*` caches that B6 removed are rebuilt by the older worker on its next install.
- Pinoy One: B6 moved its legacy keys into the `pinoy-one.` namespace and removed the legacy copies. A rollback to B4 code shows default preferences and an empty cart on devices that already migrated (R-184). No server data is affected.
- No database, migration or API contract changed, so there is no server rollback.
