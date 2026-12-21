# Stage B4 — Pinoy One integration notes

For the Pinoy Business application (B5) and for whoever merges B4 and B5. Pinoy One is complete on
`feat/b4-pinoy-one-web`. The items below are what Pinoy One expects from the other side. None of them
was implemented in B4.

## Pinoy Business must provide

| Contract | Detail | Pinoy One caller |
| --- | --- | --- |
| `GET /session/establish?ticket=<ticket>` | Redeem with `POST /api/v1/platform/auth/web-handoff/redeem { ticket }` on the Business host, then open the organization | Switch to business, Open business, Start a Business, ownership transfers, subscriptions |
| `GET /sign-in?login=<generated login>` | Prefill the staff login (for example `paul@ORG000111`). Pinoy One never collects staff passwords | Workplaces, staff invitations |
| `GET /sign-in` | Destination for an Organization session that reaches Pinoy One | `account-class-denied` screen |
| Origin | `http://pos.exits.localhost:2031` in development; Pinoy One reads `VITE_PINOY_BUSINESS_ORIGIN` | All of the above |

If Business onboarding needs to resume after Start a Business, it should accept `organizationId`
and `primaryBusinessTypeId` as query values. Pinoy One currently hands off through
`/session/establish` and does not pass a return path.

## B4+B5 integration corrections (`fix/b4-consumer-integration`)

Pinoy One's receiver `GET /session/establish?ticket=<ticket>[&returnPath=/personal/...]` now:

- Removes the ticket from the address bar before redeeming, and redeems once even under React
  StrictMode (`SessionEstablishPage`, `establish-consumer-session.ts`).
- Accepts only `targetApp = "personal"` for a `Personal` account. A ticket for another application
  is refused; if a redeem nevertheless returns an organization session, Pinoy One signs it out and
  shows an error instead of opening anything.
- Opens only paths under `/personal`. Unsafe or foreign paths (`/sell`, `//host`, encoded `..`,
  backslashes, control characters, absolute URLs) fall back to `/personal/home`. The query
  `returnPath` wins over the server path when both are safe; `/` from Business means Home.
- Maps Platform errors to clear messages: expired, already used, another application, invalid,
  no session, network. A reload with an existing Consumer session continues to Home.
- Server enforcement from B3 is unchanged: tickets are single use, live 60 seconds and are bound to
  the target application; a wrong-application redeem revokes the minted session.

Staff workplace sign-in stays on Business: Pinoy One shows the generated login read-only and goes to
`/sign-in?login=<login>`. Pinoy One asks for a password only when an invitation is accepted, because
accepting creates the new org-scoped staff credential (identity model).

## APIs must provide

- `ExItSApplicationHosts` with `Consumer = one.exits.localhost` and `Business = pos.exits.localhost`
  (plus Admin) in every environment that serves both applications. This is configuration only; the
  B3 code is already on `main`.
- No API code change was required by B4.

## Shared code

Pinoy One copied the shared primitives it uses. It does not import the combined package, and the
combined package does not import Pinoy One. When B5 extracts Pinoy Business, both sides may diverge
safely. A later shared-package decision is out of B4 scope.

## Known gaps to resolve during integration

- The English catalog still contains Business copy. Remove it once Pinoy Business owns its strings.
- Non-English catalogs still say "Pinoy Business POS". They are suspended under the English-only
  rule and were not edited.
- The sign-in page probes the external-provider challenge on each load. These probes count toward
  the authentication rate limit. This is checkpoint behavior and was not changed.
- Root status documents (`PROJECT_STATE.md`, portfolio progress, `FILE-MANIFEST`, docs index) were not
  updated on this branch, by instruction. Update them when B4 is merged.
