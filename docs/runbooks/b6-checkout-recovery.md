# Runbook — Business POS checkout recovery (B6)

Applies to the independent Pinoy Business POS Web app (2031 and its production build). Design: [stage-b6-pos-storage-isolation.md](../architecture/stage-b6-pos-storage-isolation.md).

## What the cashier sees

| Card or message | Meaning | What to do |
| --- | --- | --- |
| "Confirming transaction" | The connection dropped after the sale was sent. The app is asking the server whether it was recorded. | Wait. Do not take payment again. |
| "An earlier sale was recorded" with **View sale** | The server has a sale under this sale reference, with the sale number and amount it recorded. The app does not know which items the customer paid for. | Open the sale and check its items with the customer before taking payment again. Confirm the current cart only if it is a new sale. |
| "An earlier sale is not confirmed yet" with **Check again** ("Payment status is unknown") | The server could not be reached. The sale may or may not exist. | Do not take payment again. Restore the connection, then press **Check again**. Confirming the cart is refused until the server answers. |
| "An earlier sale is not confirmed yet" with a note about too many requests, or a note that the device is offline | The server is rate-limiting this device, or the browser is offline. The sale may or may not exist. | Do not take payment again. Wait a moment (or restore the connection), then press **Check again**. |
| "This sign-in cannot check the earlier sale" ("Payment status is unknown") | The server answered, but this account cannot read sales (sign-in expired, permission missing, or an unexpected answer). **Check again** still asks the server each time. | Confirming again reuses the same sale reference, so it cannot be recorded twice. Sign in again if the session expired, or ask a manager to check the sale in Sales. |
| "An earlier sale was handled in another window" ("Payment status is unknown") | Another window of this browser finished or replaced the earlier sale while this window was open. Whether it was recorded is not known in this window. | Press **Check again**, then confirm the cart only if it is still a new sale. |
| Toast "Sale … was recorded after you left checkout. Its items were removed from the cart." | The cashier left checkout before the server answered. The answer arrived later and the cart was still exactly the confirmed cart, so its items were removed. | Nothing to do. The sale is in Sales. |
| Toast "Sale … was recorded after you left checkout. Your current cart was not changed." | The cashier left checkout and started or changed a cart before the server answered. The earlier sale was recorded; the current cart was kept as it is. | Check the earlier sale with its customer. Do not charge the current cart for those items again. |
| "A sale is already being confirmed on this device" | Another window or tab of this browser is sending a sale for the same branch. | Finish in that window. Then press **Check again**. |
| "This browser cannot save checkout progress…" / "out of storage" | Checkout recovery cannot be written on this device, so a lost response could not be recovered safely. Nothing was sent. | Allow site storage for the POS, free browser storage, or use another device. |

"An earlier sale was recorded" appears whenever the server holds a sale for the unresolved reference and this cart is **not** the same transaction as that sale (different products, quantities, units, discounts, price overrides, payment method or customer, even with the same total). The paid receipt appears only when the cart matches the original transaction exactly. A sale started by the first B6 build always shows as an earlier sale, never as a match. Since B6.1.1 a cart that was emptied and filled again is a separate transaction even when its items are identical.

No recovery message says a cart was paid, unpaid, charged or not charged. Unless the server has answered, the payment status is unknown and the card says so.

The **Sale reference** shown on the card is the first characters of the sale id. Support can match it to the sale id in Sales or in the POS API logs.

## Rules that do not change

- The app never resends a sale by itself and never reports a payment as successful without the server's sale.
- Retrying a sale always reuses its sale id. The server records a sale id at most once. A retry never turns into a new sale id because another window resolved the attempt first; it stops and asks the cashier to check again.
- An unresolved attempt keeps the identity of the cart it was first sent for. Changing the cart never rewrites it.
- A late answer for a sale only clears the exact cart that was confirmed (same cart, unchanged, same user, organization and branch). The receipt opens only if the cashier is still on that checkout. Otherwise the cart, quotation and customer are left as they are.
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
- Real APIs on the disposable stack ([B4+B5 runbook](b4-b5-integration.md)): `Invoke-B45Acceptance.ps1 -Grep "B6"` (lost response against the real POS API, a changed cart while an earlier sale is recorded, and a delayed success for cart A while an identical cart B is in progress; each asserts one `SaleDeduction` for the original sale id) and `Invoke-B45Acceptance.ps1 -B6Storage` (cross-application storage, sign-out, site-data clear and upgrade).
- B6.1.1 with the service worker on (real APIs): serve the POS preview with `EXITS_POS_API_PROXY_TARGET=http://127.0.0.1:6491`, set `B611_SW_DELAY_PROXY_PORT=6491`, then run `Invoke-B45Acceptance.ps1 -Grep "with the service worker on"`. The spec starts a delay proxy on that port in front of the real POS API (Playwright routing would bypass the service worker) and checks that the sale and lookup requests were answered through the worker.

## Rollback

B6 is on `integration/b6-storage`, not on `main`. If it is merged and must be undone before deployment, revert the B6 merge commits with revert commits; never reset or rewrite history.

- Business: the recovery database `exits-pos-checkout-recovery` is additive. Older builds never open it, and it can stay on devices. Resolve any open recovery card with the server before rolling back a terminal. The pre-B6 `workbox-*` caches that B6 removed are rebuilt by the older worker on its next install.
- Pinoy One: B6 moved its legacy keys into the `pinoy-one.` namespace and removed the legacy copies. A rollback to B4 code shows default preferences and an empty cart on devices that already migrated (R-184). No server data is affected.
- No database, migration or API contract changed, so there is no server rollback.
