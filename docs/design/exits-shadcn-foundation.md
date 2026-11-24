# ExItS Shadcn UI Foundation

Worktree: `ExItS-Shadcn` · Branch: `feat/exits-shadcn-ui` · Dev port: **2030**

## Goal

Migrate the PinoyBusinessPOS React UI toward shadcn/ui + Lucide + Tailwind while preserving authentication, APIs, TanStack Query, routing, financial logic, and PWA behavior.

This is a **UI migration**, not an application rewrite.

## Stack (verified baseline)

| Area | Choice |
| --- | --- |
| React | 19.x |
| Vite | 7.x (`strictPort`) |
| TypeScript | 5.9 |
| Tailwind | 4.x (`@tailwindcss/vite`) — already present |
| shadcn CLI | 4.x · style `new-york` · Radix via `radix-ui` package |
| Icons | `lucide-react` (existing) |
| Data | TanStack Query (existing) |
| Forms | Existing validation / RHF only when already used |
| Toasts (new) | `sonner` via `@/components/shadcn/sonner` |

Legacy ExItS components under `src/components/ui` and `src/components/exits` remain until screens are migrated intentionally.

## Paths

| Concern | Path |
| --- | --- |
| shadcn primitives | `src/components/shadcn/*` |
| Token bridge CSS | `src/styles/exits-shadcn.css` |
| Lucide conventions | `src/lib/icons/exits-lucide.ts` |
| Playground (DEV only, outside RequireSession) | `/ui-standards/shadcn` |
| Legacy playground (still session-gated) | `/ui-standards` |

## Themes & palettes

- Theme: Light / Dark / System via existing Preferences (`data-theme`)
- Primary showcase palettes: Blue · Violet · Orange · Teal (approved ExItS `data-primary` values)
- Semantic tokens map shadcn `--background`, `--primary`, … onto `--exits-*`

## Size ladder (starting)

| Role | sm | md (default) | lg |
| --- | --- | --- | --- |
| Button | 36px | 40px | 48px |
| Input | 40px | 44px | 48px |
| Icon | 18px | 20px | 24px |
| Card padding | 12px | 16px | 24px |

## Backend

Port **2030** uses the same fast-local API proxies as **5178** → Platform `:5288`, POS `:5290`. Do not stand up a second backend or database.

Start:

```bash
npm run dev:shadcn
```

## WIP reconciliation (5178)

Inventoried on source `main` at `a9f2e130d`. **No auth / API / routing / session WIP** was present.

Not transferred into this worktree (by design):

- Personal Home polish WIP (KPI premium compact, recent todos, surface-style CSS)
- Org EHG select / QA glass WIP and Cursor rule edits
- Agent e2e screenshots / pixel-proof scripts
- `.cursor/skills`, MCP local config, Platform `App_Data` photos

Committed HEAD already provides functional Personal Home, auth, and API clients for foundation validation. Mass Personal Home redesign is explicitly out of scope for this foundation phase.
