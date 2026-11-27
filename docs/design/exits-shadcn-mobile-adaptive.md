# Mobile-first adaptive standards (foundation)

Target viewports: 375 · 390 · 430 · 768 · 1024 · 1280 · 1440.

## Mobile

- Bottom navigation for primary Personal/Org destinations (when a shell is migrated)
- Bottom sheets (`Sheet` side=`bottom`) for compact actions
- Control heights follow sm/md/lg ladder; prefer ≥40px hit targets on touch
- Content padding includes `env(safe-area-inset-*)`
- Prefer responsive cards / stacked forms over horizontal table scroll

## Desktop

- Sidebar navigation where the product already uses a sidebar
- Anchored dropdowns / popovers (`DropdownMenu`, Select)
- Centered dialogs for short decisions
- Full-width tables only when column density requires it
- Keyboard focus rings via `--ring`

## Personal mobile bottom navigation

- `PersonalShell` owns exactly one production dock: `PersonalMobileBottomNav` (`ExitsMobileBottomNav`).
- Destinations come from `personal-nav-config` (Home V3 Lucide adapters).
- Pages and `PersonalHomeV3Shell` must not mount a second bottom navigation.
- Shell reserves bottom space once (dock height + safe-area); page layouts must not double-pad for the dock.

## Personal scrolling and safe areas (Phase 4)

- Primary vertical scroll: `#main-content.personal-shell__content` (`data-testid="personal-shell-scroll"`).
- Home V3 content padding stays on `.home-v3-shell__content`, but that node must **not** be an additional overflow scroller.
- Safe-area: `env(safe-area-inset-top|bottom|left|right)` via `personal-shell-layout.css` — once per edge.
- Header behavior config: `personal-shell-layout.ts` (`fixed` default; `scrolling` / `collapsing` prepared, not activated).
- Scroll restoration: `PersonalScrollRestoration` (sessionStorage keyed by pathname; POP restores).
- Viewport: `viewport-fit=cover` + `100dvh` (with `100vh` fallback).

## Personal page transitions (Phase 5)

- Owner: `PersonalPageTransition` inside `PersonalShell` (around `Outlet` only).
- Native CSS keyframes — fade 150ms · forward/back 180ms · form 200ms · reduced 0ms.
- Design Studio: `/ui-standards/shadcn?section=page-transitions` (live production primitives).
- Do not animate query-only updates; do not remount Top Bar / Sidebar / Bottom Nav for transitions.

## Rule

Use responsive presentation. Do **not** duplicate business logic for mobile vs desktop.
