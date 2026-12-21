> Pinoy One Web copy (Stage B4). Paths are relative to `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`. This document governs the Consumer application only; Business and Admin keep their own standards.

# ExItS 2030 — Animate UI first · component audit

Authoritative A–E map for shared interactive components in Pinoy One Web. Originally recorded on the ExItS-Shadcn port 2030 implementation; that history is kept, but new work happens in this application.

Installed (resolved): `@animate-ui/react@2.4.6`, `radix-ui@1.8.1`, `motion@14.14.0`.

**Classes**

| Class | Meaning |
| --- | --- |
| **A** | Animate UI already implemented in shared wrapper |
| **B** | Animate UI available; migration appropriate when verified |
| **C** | Radix/shadcn preferred (or Animate UI N/A) |
| **D** | Custom Motion appropriate |
| **E** | CSS / native preferred |

Only wrappers that **import** `@animate-ui/react` count as Animate UI usage. Package presence ≠ usage.

| Component | Class | Path | Primitive / animation owner | Notes |
| --- | --- | --- | --- | --- |
| Button | C+E (+A optional) | `components/shadcn/button.tsx` | Radix Slot · CSS default; optional `motion` presets — CSS none/press/flip; Animate UI Click (ripple) + Shine (shimmer) | Default `motion="none"` preserves legacy; do not swap in Animate UI `RippleButton` as a second system |
| Card | E (+ interactive) | `components/shadcn/card.tsx` | CSS motion presets — none/lift/press/reveal/flip/expand; `CardFace` / `CardExpandPanel` composition | Default `motion="none"`; no Animate UI Card clone; financial KPI samples stay static |
| Input | E | `components/shadcn/input.tsx` | CSS focusMotion — none/reveal/glow/running/underline (`input-focus-motion.*`) | Default `focusMotion="none"`; thin shell only for running/underline; validation wins over decorative focus |
| Textarea | E | — | — | Not in shadcn yet |
| Checkbox | **A** | `checkbox.tsx` | Animate UI Checkbox · indicator Motion | Migrated |
| Radio Group | B | — | Animate UI available | Defer until product needs shared Radio |
| Switch | **A** | `switch.tsx` | Animate UI Switch · thumb Motion | Migrated; CSS track color only |
| Select | **A** | `select.tsx` | Animate UI + ExItS menu presets | |
| Tabs | **A** | `tabs.tsx` | Animate UI indicator + filled-pill | |
| Segmented Control | D | `StudioSegmentedControl.tsx` | Motion `layoutId` | Keep Motion; promote to exits when product needs |
| Dialog | **A** | `dialog.tsx` | Animate UI Dialog | |
| Alert Dialog | B | — | Animate UI available | Defer create until needed (Animate UI first) |
| Sheet | C | `sheet.tsx` | Radix Dialog · CSS slide | Working; Time Wheel consumers |
| Drawer | **A** | `drawer.tsx` | Animate UI Radix Drawer · ExItS motion presets | Appearance / UI Standards; keep Sheet for Time Wheel non-draggable sheets |
| Popover | **A** | `popover.tsx` | Animate UI + ExItS presets | |
| Dropdown Menu | **A** | `dropdown-menu.tsx` | Animate UI + ExItS presets | |
| Tooltip | **A** | `tooltip.tsx` | Animate UI Content · no CSS animate-in | Migrated |
| Accordion | B | — | Animate UI available | Defer create until needed |
| Collapsible | **A** | `collapsible.tsx` | Animate UI Content height Motion | Migrated |
| Context Menu | B | — | Animate UI available | Defer create until needed |
| Navigation Menu | B | — | Animate UI available | Defer |
| Slider | C/B | `slider.tsx` | Radix · CSS | Animate UI available; CSS thumb feedback sufficient for now |
| Progress | B | — | Animate UI available | Not in shadcn yet |
| Toast | **A** | `ToastProvider.tsx` | Animate UI Base UI Toast | `useExitsToast` · RULE 30 |
| Calendar / Date / Time / DateTime | E+C | `components/exits/date/*` | Popover/Sheet + native scroll-snap | Time Wheel native; no Animate UI force |
| Enterprise Table | E | `components/exits/enterprise-table/*` | Scroll / virtualization | Do not animate rows |
| Mobile Bottom Nav | D | `components/exits/mobile-nav/*` | Motion layoutId 220ms | Keep Motion |
| Theme Toggler | A/D | `components/exits/ExitsThemeToggler.tsx` | Animate UI effects ThemeToggler + icon Motion | |

## Animation ownership (shared overlays / controls)

| Component | Enter | Exit | Selected / indicator |
| --- | --- | --- | --- |
| Dialog | Animate UI | Animate UI | — |
| Select / Menu / Popover / Tooltip | Animate UI (+ ExItS presets) | Animate UI | — |
| Tabs filled-pill | — | — | Animate UI sliding indicator |
| Switch thumb | — | — | Animate UI Thumb |
| Checkbox check | Animate UI Indicator | Animate UI | — |
| Collapsible content | Animate UI | Animate UI | — |
| Sheet | CSS animate-in | CSS animate-out | — |
| Drawer | Animate UI | Animate UI | — |
| Segmented / Bottom nav | — | — | Motion layoutId |

## Feature-screen rule

Import `@/components/shadcn/*` or `@/components/exits/*` only — never `@animate-ui/*` or `radix-ui` in features.
