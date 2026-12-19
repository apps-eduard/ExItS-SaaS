# ExItS project adapter (UI/UX Pro Max)

Thin adapter only. ExItS `.cursor/rules` locks and `AGENTS.md` always win over Pro Max dataset recommendations, sibling skills (`ui-styling`, `design-system`, etc.), and any `--design-system` / MASTER persist output.

## Stack

- **Product UI:** React + TypeScript (PinoyBusinessPOS React client; Platform Admin React where applicable).
- Prefer Pro Max `--stack react` for implementation tips.
- Do **not** introduce **shadcn/ui** as a component system.
- Do **not** treat Pro Max / `ui-styling` Tailwind or shadcn recipes as greenfield setup. Existing Tailwind (if present) is already wired; do not re-init Tailwind, add shadcn CLI, or invent a second design system.
- Do **not** install unrelated packages for Pro Max guidance.

## Design system authority

1. Read ExItS locks first: `PRODUCT.md`, `exits-component-priority`, `exits-ui-architecture`, table/modal/tooltip defaults, Stage 1 experience isolation, Personal vs Org vs Admin separation. Soft Glass / Org EHG files are legacy references only.
2. Reuse locked ExItS components under `components/exits/` and `/ui-standards` patterns.
3. Style with existing `--exits-*` CSS variables and scoped product CSS — do not invent parallel token trees or persist a competing `design-system/.../MASTER.md` unless the user explicitly asks.
4. Honor light/dark via existing theme (`data-theme`) and ExItS tokens.
5. Mobile-first / responsive behavior follows ExItS responsive and HIG rules already in the repo.

## Forbidden for ExItS product work

- Overwriting or weakening `.cursor/rules` ExItS locks
- Redesigning surfaces “from Pro Max palettes” when ExItS Soft Glass / Org EHG recipes already apply
- Copy-pasting shadcn / generic Tailwind component kits into product UI
- Touching backend, API, DB, or production config as part of UI Pro Max guidance

## When Pro Max is useful here

UX review, accessibility outcomes, motion/contrast checklists, React performance tips, and chart/layout reasoning — **adapted** to ExItS components and tokens, never as a license to replace them.
