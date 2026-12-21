# Pinoy Business POS Web

Independent Business-only React application for Pinoy Business POS (Stage B5). Organization administration, Sell, checkout, shifts, registers, inventory, purchasing, suppliers, catalog, customers and Business Credit, seller orders, reports, subscriptions, branches, devices and Operations.

- Path: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web/`
- Package: `@exits/pinoy-business-pos-web` (private, ESM)
- Stack: React, TypeScript strict, Vite, Tailwind, React Router, TanStack Query, React Hook Form, Zod, Lucide
- Locale: English
- Dev: `http://pos.exits.localhost:2031` (`strictPort`)
- Preview: `http://127.0.0.1:4231` (`strictPort`)

Consumer (Pinoy One) screens are not part of this app. Personal-only accounts land on `/no-business`. "Open Pinoy One" uses the Platform web-handoff ticket and appears only when `VITE_PINOY_ONE_ORIGIN` is set.

```powershell
npm ci
npm run dev
```

Proxy targets default to the fast-local APIs `127.0.0.1:5288` and `127.0.0.1:5290`. Override them with `EXITS_PLATFORM_API_PROXY_TARGET` and `EXITS_POS_API_PROXY_TARGET`. Isolated Business sessions need `ExItSApplicationHosts__Business__0=pos.exits.localhost` on both APIs. See `.env.example`.

```powershell
npm run typecheck
npm run test
npm run build
npm run verify:bundle   # after build: no Consumer, Personal manifest or UI Standards playground in dist
npm run test:e2e        # mocked, against the preview build
```

The authenticated spec `e2e/b5-authenticated-live.spec.ts` runs with `playwright.live.config.ts` against disposable services only. Its header lists the required variables. It refuses the protected ports.

Design and verification: [Stage B5 design](../../../../docs/architecture/stage-b5-pinoy-business-pos-application.md), [Stage B5 report](../../../../docs/reports/STAGE-B5-pinoy-business-pos-application.md). UI rule: `.cursor/rules/pos-web-business-ui.mdc`.
