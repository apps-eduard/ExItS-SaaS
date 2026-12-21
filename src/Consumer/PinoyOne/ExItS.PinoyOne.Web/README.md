# Pinoy One Web

Pinoy One is the ExItS Consumer application: Personal home, Utang, People, To-do, notifications, QR, shopping with linked stores, orders, workplaces, businesses, subscriptions and preferences. Pinoy Business (POS, operations and organization management) is a separate application.

- Path: `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`
- Package: `@exits/pinoy-one-web` (private, ESM)
- Stack: React 19, TypeScript strict, Vite 7, Tailwind 4, React Router 7, TanStack Query, Radix / shadcn wrappers, vite-plugin-pwa
- Locale: English only (other catalogs stay on disk, suspended)
- Development: `http://one.exits.localhost:2130` (also `127.0.0.1:2130`, `strictPort`)
- Production preview: `http://127.0.0.1:4130`
- Pinoy Business destination (development default): `http://pos.exits.localhost:2031`

Documentation at the repository root:

- Architecture and dependency ownership: `docs/architecture/stage-b4-pinoy-one-consumer-application.md`
- Feature parity: `docs/architecture/stage-b4-pinoy-one-feature-parity.md`
- Performance before and after: `docs/architecture/stage-b4-pinoy-one-performance.md`
- Launch: `docs/runbooks/pinoy-one-launch.md`
- Rollback: `docs/runbooks/pinoy-one-rollback.md`
- Integration notes for Pinoy Business (B5): `docs/architecture/stage-b4-pinoy-one-integration-notes.md`
- Stage report: `docs/reports/STAGE-B4-pinoy-one-consumer-application.md`

## Run

```powershell
npm ci
npm run dev
```

The dev server proxies `/platform-api` to `EXITS_PLATFORM_API_PROXY_TARGET` (default `http://127.0.0.1:5288`) and `/pos-api` to `EXITS_POS_API_PROXY_TARGET` (default `http://127.0.0.1:5290`). See `.env.example`. Never point these at an unknown or production API.

## Verify

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run guard:boundaries
npm run guard:bundle
npm run test:pwa
npx playwright test
```

`npx playwright test` serves the production build on `:4130` and mocks Platform and POS APIs with synthetic identities. It is mocked verification, not a live API test. `e2e/pinoy-one-visual.spec.ts` compares captures with B1 screenshots when `B1_SCREENSHOT_DIR` is set.

## Boundaries

- No Business routes, offline POS stores, cashier shifts, device authorization or POS session grants. `guard:boundaries` checks the source and `guard:bundle` checks the production build.
- Pinoy One never signs organization staff in. Staff logins go to Pinoy Business `/sign-in?login=`.
- Switch to business asks Platform for a one-time web-handoff ticket and opens Pinoy Business `/session/establish?ticket=`. The Consumer session is never converted into a Business session.
- Design Studio (`/ui-standards/shadcn`, `/ui-standards/personal-concepts`) exists only in development builds.
