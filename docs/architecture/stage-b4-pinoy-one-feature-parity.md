# Stage B4 — Pinoy One feature parity

Source of truth for "before": recovery checkpoint `c30bbe170` (protected port 2030) and the B1
Consumer baseline (`ExItS-B1-Handoff/consumer-verification`, outside Git). "After": Pinoy One on
branch `feat/b4-pinoy-one-web`.

Verification legend:

- **E2E mocked**: Playwright against the production preview with a mocked Platform API
  (`e2e/pinoy-one-routes.spec.ts`, `e2e/pinoy-one-boundaries.spec.ts`).
- **Visual**: 4 viewports × light/dark compared with B1 screenshots (`e2e/pinoy-one-visual.spec.ts`).
- **Live**: real Platform API and disposable PostgreSQL (`e2e/pinoy-one-live.spec.ts`, opt-in).
- **Unit**: vitest suites carried over from the checkpoint.

## Routes and capabilities

| Capability | Route(s) | Parity | Verification |
| --- | --- | --- | --- |
| Personal home | `/personal/home` (V2/V3/fintech aliases redirect) | Same | E2E mocked, Visual, Live |
| Utang hub | `/personal/utang` | Same | E2E mocked, Unit |
| Utang lent / owe | `/personal/utang/lent`, `/personal/utang/owe` | Same | E2E mocked, Visual (lent) |
| Utang relationship detail | `/personal/utang/relationships/:id` | Same | E2E mocked, Unit |
| Utang invitations | `/personal/utang/invitations`, `/personal/utang/invitations/accept` | Same | Unit |
| To-do hub and detail | `/personal/todo`, `/personal/todo/:id` | Same | E2E mocked, Visual, Live (create) |
| People | `/personal/people`, `new`, `add`, `add/local`, `:contactId`, `deleted` | Same | E2E mocked, Visual, Unit |
| Contact invitations | `/personal/invitations`, `/personal/invitations/accept` | Same | Unit |
| My QR, connect | `/personal/my-qr`, `/connect/:publicUserId` | Same | E2E mocked |
| Notifications | `/personal/notifications`, `/archived` | Same | E2E mocked, Unit |
| More, guide | `/personal/more`, `/personal/guide` | Same | E2E mocked (Switch to business) |
| Profile | `/personal/profile` | Same | E2E mocked |
| Preferences | `/settings/preferences` (+ appearance, language-region, navigation) | Changed: Personal shell (D01 fix) | E2E mocked |
| Linked merchants, store | `/personal/linked-merchants`, `/store/:orgId`, `/store/:orgId/b/:branchId` | Same | E2E mocked |
| Shop, cart, checkout | `/personal/linked-merchants/:orgId/shop`, `/cart`, `/checkout` | Same | E2E mocked (add product to checkout), Visual (shop) |
| Orders, receipts | `/personal/orders`, `/orders/:id`, `.../receipts/:saleId` | Same | E2E mocked |
| Customer links, blocked businesses, rewards | `/personal/customer-links`, `/blocked-businesses`, `/rewards` | Same | Unit |
| Workplaces | `/personal/workplaces` | Changed: staff sign-in hands off to Business sign-in with `?login=` | E2E mocked |
| Staff invitations | `/personal/staff-invitations` | Changed: staff login link points to Business origin | E2E mocked |
| Ownership transfers | `/personal/ownership-transfers` | Same | Unit |
| My businesses, explore | `/personal/businesses`, `/personal/explore-pos` | Changed: "Open" uses the B3 web handoff | E2E mocked, Live (handoff API) |
| Product subscriptions, checkout, payment result | `/personal/subscriptions`, `/subscription-checkout/...`, `/billing/payment/*` | Same | E2E mocked, Unit |
| Start a Business | `/personal/start-business` | Changed: continues to Business via handoff, never by converting the session | Live (API), Unit |
| Account flows | `/sign-in`, `/forgot-password`, `/activate-account`, `/reset-password`, `/external-login-callback` | Same (Consumer copy and title) | Live (register, activate, sign-in) |
| Sign-out | account menu | Same order as checkpoint | Live |
| PWA install | manifest and service worker | Changed: Pinoy One identity | E2E mocked, `test:pwa` |

## Intentionally not carried over

| Capability at checkpoint | Reason | Where it lives |
| --- | --- | --- |
| Sell, catalog, inventory, purchasing, suppliers, branches, shifts, registers, staff, reports, returns, warehouse, devices, Business dashboard and onboarding | Business surface | Pinoy Business (B5) |
| Organization staff sign-in and Organization session on this host | Identity model: staff use Business | Pinoy Business |
| `/ui-standards`, Design Studio, Personal concepts | DEV-only playgrounds | Excluded from production build |
| Personal IndexedDB warm cache and legacy outbox drain | Web was online-only already; offline data is B6 | Deferred to B6 (not started) |
| Legacy Personal manifest `manifest-personal.webmanifest` | Replaced by Pinoy One manifest | — |

## Empty and denied states

| State | Verification |
| --- | --- |
| Empty home, To-do, People, Orders, Utang | E2E mocked (`installPersonalFixtures(page, true)`) |
| Empty checkout | E2E mocked (`checkout-empty`) |
| Organization session on Consumer routes | E2E mocked (`account-class-denied` with Business sign-in link) |
| Business and DEV-only paths (`/sell`, `/org/essentials`, `/role/cashier`, `/ui-standards`) | E2E mocked (`not-found-page`) |

## Live verification (B4+B5 integration stack)

`e2e/pinoy-one-live-acceptance.spec.ts` ran against the isolated B4+B5 stack (Platform, POS and Pinoy
Business from integration commit `e4f4b599e`). All 12 tests passed on 2026-12-21:

- Account, To-do, Utang and People persist across reload. The Consumer cookie is HttpOnly and no
  Business cookie exists on the Consumer host.
- A buyer added by ExItS ID in Pinoy Business accepts the link, shops, checks out with cash and sees the
  order reach a completed status after the owner fulfils it in Pinoy Business.
- The Switch to business button (real POS affiliation) lands in the Business workspace with a separate
  Business session. Pinoy One preferences do not leak into Business. The Business account menu returns
  to Pinoy One.
- A workplace invitation accepted in Pinoy One creates a generated `@ORG` staff login. Workplace
  sign-in shows that login with no password field and opens Pinoy Business `/sign-in?login=`. The staff
  password is entered on Pinoy Business only.
- Consumer and Business sign-out are independent. Another account cannot read a buyer's Utang ledger.
- Home, To-do, Utang and People keep working when POS requests fail.
- Home, To-do, Utang and Orders have no horizontal overflow at 390, 768 and 1440 px in light and dark.

## Not genuinely verified

- Organization-session denial on the Consumer host is verified with mocks; the server rule is covered
  by the B3 Platform tests.
- Delivery, online payment and store credit were not exercised: the test store has pickup only and no
  online payment entitlement.
