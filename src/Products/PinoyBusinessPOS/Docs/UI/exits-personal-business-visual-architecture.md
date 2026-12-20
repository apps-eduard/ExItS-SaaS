# Personal / Business visual architecture (Stage 1)

**Status:** Implemented — Stage 1 + Stage 1.1 closeout, plus Stage 1.2 CSS isolation enforcement and design-governance reconciliation. Stage 2A.1 playground modernization is complete on `main`. Stage 2A.2 and later visual work are paused.
**Scope:** PinoyBusinessPOS React (`ExItS.PinoyBusinessPOS.React`).
**Product direction:** [`PRODUCT.md`](../../../../PRODUCT.md).

## Purpose

Establish independent **Personal** and **Business** visual ownership inside one React application while:

- preserving current computed appearances
- keeping shared technical primitives (a11y, focus, validation, loading, disabled)
- letting Admin and POS share one Business foundation

This is **not** a redesign and does **not** introduce a third design system.

## Experiences

| Experience | DOM marker | Shells |
| --- | --- | --- |
| Personal | `data-exits-experience="personal"` | `PersonalShell`, personal `AppShell` fallbacks |
| Business | `data-exits-experience="business"` | `AdminManagementShell`, `OperationsShell` (sell/ops), business `AppShell` |

React context: `ExitsExperienceProvider` / `useExitsExperience()` in `src/lib/theme/ExitsExperienceScope.tsx`.

Portaled overlays (modal, confirm, side drawer, dropdown menu) copy the active experience onto the portal root so theme tokens stay correct outside the shell tree.

## Style folders

```
src/styles/
  shared/               # technical + experience token re-bind (`experience-tokens.css`)
  personal/             # Personal-owned CSS (current Premium Balanced appearance preserved)
  business/             # Business Admin + POS + Operations CSS
  globals.css           # Tailwind entry, document theme tokens, remaining mixed legacy
```

`globals.css` imports `shared/`, `personal/`, and `business/` indexes. Document-level `:root` / `[data-theme]` tokens remain in `globals.css` for Stage 1 (existing contracts/tests). Experience scopes **re-bind** the same `--exits-*` names with `inherit` so Stage 1 looks identical while overrides on one experience cannot leak into the other.

## Ownership rules

1. New Personal presentation → `styles/personal/` or `.personal-*` selectors.
2. New Business / Admin / POS presentation → `styles/business/` or Business-scoped selectors (`admin-shell`, `operations-shell`, `.sell-*`, `.org-ehg-*`).
3. **Future Business visual changes must stay Business-scoped** — do not restyle Business via Personal CSS, shared default token mass-edits, or unscoped globals that leak into Personal.
4. Shared components keep APIs and behavior; they consume semantic `--exits-*` tokens from the nearest experience.
5. Personal shell markup must not use `admin-shell*` classes. Personal sidebar uses `personal-sidebar*` only (Stage 1.1); shared `SidebarBrandHeader` / `SidebarNavGroup` take `chrome="personal"|"admin"`.
6. Automated guards: `src/lib/theme/experience-architecture.guard.test.ts` and `src/lib/theme/experience-css-isolation.guard.test.ts`.

## Isolation proof

Vitest: `src/lib/theme/experience-visual-isolation.test.ts`
Overrides cover typography, field radius, button appearance, surfaces, borders, shadows, and representative dialog/drawer portal hosts (plus primary).
Stage 1.2 adds PostCSS-based CSS ownership guards, a `globals.css` unscoped-selector baseline, negative leak fixtures, and Playwright coverage in `e2e/stage-1-2-experience-isolation.spec.ts`.

## Stage 1.2 governance

- **Shared:** technical foundation, semantic intents, accessibility, approved shared defaults.
- **Personal:** Modern Solid / Premium Balanced; independent visual ownership; current appearance preserved.
- **Business:** independent shared foundation for Admin, POS, and Operations; performance-first and touch-first; final visual direction pending approval.
- **Legacy:** Soft Glass, Hybrid Glass, and EHG remain historical references. Existing rendering stays. New active Glass use requires explicit approval.
- `/ui-standards` remains the central component playground. Preview CSS must not load on product screens.

Documented CSS exceptions (preserve rendering, not a license for new leaks): mixed unscoped selectors still in `globals.css`; `personal-commerce.css` sell-class reuse under Personal hosts. Dead Personal `admin-sidebar*` leftovers and Business-folder `org-ehg-qa-glass.css` ownership were removed after Stage 1.1 markup no longer used those Business class names.

## Related

- Cursor rule: `.cursor/rules/exits-personal-business-visual-architecture.mdc`
- Experience isolation: `exits-personal-org-visual-isolation.mdc`
- Surface code ownership: `exits-personal-org-admin-separation.mdc`
