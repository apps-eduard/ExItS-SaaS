# Pinoy One launch runbook (development and verification)

Scope: local development and verification of the Pinoy One Consumer web application
(`src/Consumer/PinoyOne/ExItS.PinoyOne.Web`). There is no production deployment or cutover in B4.

## Ports

| Purpose | Address |
| --- | --- |
| Pinoy One dev server | `http://one.exits.localhost:2130` (binds `127.0.0.1:2130`, strict port) |
| Pinoy One preview (Playwright default) | `http://127.0.0.1:4130` |
| Pinoy Business destination | `http://pos.exits.localhost:2031` (B5, not provided by this app) |

Protected ports are never used by Pinoy One: 2030 (current Personal), 5178 (reference), 5177 (Docker
Local Validation). Check listeners before starting:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 2130,4130 -ErrorAction SilentlyContinue
```

## First run

```powershell
cd src/Consumer/PinoyOne/ExItS.PinoyOne.Web
npm ci
npm run dev
```

Defaults proxy `/platform-api` to `http://127.0.0.1:5288` and `/pos-api` to
`http://127.0.0.1:5290`. Override only in `.env.local` (never committed). See `.env.example`.

Session isolation needs APIs configured with `ExItSApplicationHosts` that list
`one.exits.localhost` (Consumer) and `pos.exits.localhost` (Business). Without that the APIs fall
back to the shared legacy cookie. Do not change a shared or protected API's configuration for this.
Use a separately started API (as in the B4 live verification) when host isolation must be tested.

## Verify

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run guard:boundaries
npm run guard:bundle
node scripts/validate-pwa.mjs
npx playwright install chromium   # once per machine
npm run test:e2e
```

`npm run test:e2e` starts `npm run preview` on 4130 and runs the mocked suites. The live suite is
skipped unless `PINOY_ONE_LIVE=1`.

### Visual comparison with B1

```powershell
$env:B1_SCREENSHOT_DIR = "C:\Users\speed\Desktop\ExItS-B1-Handoff\consumer-verification\screenshots"
$env:PINOY_ONE_EVIDENCE_DIR = "<folder outside the repository>"
npx playwright test e2e/pinoy-one-visual.spec.ts
```

The run writes 40 screenshots and `comparison.json`. Keep evidence outside Git.

### Live B3 verification (opt-in, disposable only)

1. Start a disposable PostgreSQL container on an unused loopback port. Never use the Local
   Validation databases (15533/15534) or any shared database.
2. Apply the Platform schema with `dotnet ef migrations script --idempotent` to that database only.
3. Seed one synthetic business type and the `pinoy-business-pos` product row.
4. Start the Platform API from this worktree on an unused loopback port with `Development`
   environment, `ExItSApplicationHosts` for one/pos/admin, debug tokens exposed, and the POS API
   base URL pointed at an unused port.
5. Start Pinoy One dev on 2130 with `EXITS_ISOLATED_APP_HOSTS=one.exits.localhost,pos.exits.localhost`
   and the proxy targets pointed at that API.
6. Run:

```powershell
$env:PINOY_ONE_LIVE = "1"
$env:PINOY_ONE_LIVE_BUSINESS_TYPE_ID = "<synthetic business type id>"
$env:PLAYWRIGHT_BASE_URL = "http://one.exits.localhost:2130"
npx playwright test e2e/pinoy-one-live.spec.ts
```

7. Stop the API and Vite, and remove the disposable container.

Authentication endpoints are rate limited per IP per 15 minutes: login 20, registration and
activation 5, password reset 10. The sign-in page provider probes count toward the login limit.
Restart the disposable API between repeated runs, or space runs out.

### Live B4+B5 acceptance (opt-in, disposable stack only)

`e2e/pinoy-one-live-acceptance.spec.ts` runs real cross-application flows against the shared
disposable stack published in the B45 handoff (`STACK_READY.md`). It never starts a backend.

| Scenario | What it proves |
| --- | --- |
| A/B | Fresh registration (debug token or disposable Mailpit), form sign-in, Consumer-only HttpOnly cookie, To-do created in the form, Utang 500 + 250 = 750, People and preferences after reload |
| D | Owner Switch to business, Business workspace on 2031, Open Pinoy One back to `/personal/*`; preferences stay per application |
| C | Business adds the buyer by ExItS ID, buyer accepts the link, store → shop → cart → checkout → order, seller fulfils on Business, buyer sees the final status |
| E | Workplace invitation accepted in Pinoy One, generated `<name>@ORG######` login, Business `/sign-in?login=` prefill, staff password entered on Business only; another account cannot read the buyer's ledger |
| F | Consumer sign-out leaves Business signed in, and the reverse |
| G | `/pos-api` refused in that browser only: Home, To-do, Utang, People and Orders still render |
| Layout | Mobile 390, tablet 768, desktop 1440, light and dark, no sideways scroll, screenshots in `test-results` |

Start only Pinoy One on 2130 with the proxy targets from `STACK_READY.md`, then:

```powershell
$env:PINOY_ONE_LIVE = "1"
$env:PLAYWRIGHT_BASE_URL = "http://one.exits.localhost:2130"
$env:PINOY_ONE_LIVE_BUSINESS_ORIGIN = "http://pos.exits.localhost:2031"
$env:PINOY_ONE_LIVE_MAILPIT_API = "<disposable Mailpit HTTP URL>"
$env:PINOY_ONE_LIVE_SELLER_ORG_ID = "<seller organization id>"
$env:PINOY_ONE_LIVE_SELLER_PUBLIC_ID = "<ORG###### of the seller>"
$env:PINOY_ONE_LIVE_SELLER_BRANCH_ID = "<orderable branch id>"
$env:PINOY_ONE_LIVE_SELLER_OWNER_LOGIN = "<seller owner Personal email>"
$env:PINOY_ONE_LIVE_SHARED_PASSWORD_FILE = "<git-ignored file with the synthetic password>"
$env:PINOY_ONE_LIVE_PRODUCT_NAME = "<orderable product name>"
$env:PINOY_ONE_LIVE_INVITATION_ID = "<pending workplace invitation id>"   # optional
$env:PINOY_ONE_LIVE_INVITEE_LOGIN = "<that invitee's Personal email>"     # optional
npx playwright test e2e/pinoy-one-live-acceptance.spec.ts --workers=1
```

Passwords are read from the named local file and never printed. Each run registers one account
(two without a seeded invitation) and signs in about five times, so space runs to stay within the
per-IP limits shared with other testers. Accepting a seeded invitation consumes it; without one, the
owner invites a fresh account instead. The owner's ExItS ID lookups share a budget of 30 per 15
minutes per user and IP.

## Stop

Stop the Vite process started for 2130 or 4130. Pinoy One starts no other services.
