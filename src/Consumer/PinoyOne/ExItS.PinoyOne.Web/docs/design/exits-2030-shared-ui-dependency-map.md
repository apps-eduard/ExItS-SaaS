> Pinoy One Web copy (Stage B4). Paths are relative to `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`. This document governs the Consumer application only; Business and Admin keep their own standards.

# ExItS 2030 shared UI dependency map

Authoritative composition map for Pinoy One Web (`one.exits.localhost:2130`).
Paths are relative to `src/`.

Architecture rules: `.cursor/rules/exits-shadcn-shared-ui.mdc`, `.cursor/rules/exits-radix-animate-default.mdc`.
Primitive / animation owners: `docs/design/exits-2030-radix-animate-component-audit.md`.

```
Shared primitives (components/shadcn)
        ↓
Composed shared components (components/exits)
        ↓
Design Studio live examples (design-studio/design-studio)
        ↓
Feature consumers (product routes — migrate explicitly)
```

## Layer 0 — Tokens & motion

| Asset | Path |
| --- | --- |
| `--exs-*` tokens | `styles/exits-2030-design-system.css` |
| Semantic tones (success/warning/danger/info/neutral) | `--exs-{tone}-*` + `lib/design-system/exits-semantic-tones.ts` |
| Bridge / legacy `--exits-*` | `styles/exits-shadcn.css` |
| Motion presets | `lib/motion/exits-motion-presets.ts` |
| Studio Appearance (preview-only storage) | `design-system/personal/studio-controls.tsx` (`pinoy-one.design-studio.v1`) |

## Layer 1 — Shared primitives (`components/shadcn/`)

Button · Input · Select · Dialog · Sheet · Popover · Tabs · Checkbox · Switch · Badge · Card · Dropdown Menu · Tooltip · Scroll Area · Separator · Skeleton · Avatar · Breadcrumb (shadcn) · Label · Sonner

Overlay motion: `components/shadcn/popover.tsx`, `dialog.tsx` use Animate UI + `exitsMenuTransition`.

Optional surface motion:

- Button — `button-motion.ts` / `button-motion.css` (`motion` none/press/ripple/flip/shimmer)
- Card — `card-motion.ts` / `card-motion.css` (`motion` none/lift/press/reveal/flip/expand); default `none`
- Input — `input-focus-motion.ts` / `input-focus-motion.css` (`focusMotion` none/reveal/glow/running/underline); default `none`

Inventory: `docs/design/exits-2030-component-inventory.md`.

## Layer 2 — Composed ExItS components

### Date / time stack — `components/exits/date/`

**Foundation lock:** `design-system/locks/picker-foundation-global-default.ts` (`ext picker foundation global-default`). Cursor: `exits-shadcn-shared-ui.mdc` RULE 13.

| Component | File | Depends on |
| --- | --- | --- |
| `ExitsCalendar` | `ExitsCalendar.tsx` | date utils, shadcn `Button` |
| `ExitsTimeWheel` | `ExitsTimeWheel.tsx` | date utils (hour/minute/meridiem helpers) |
| `ExitsPickerCloseButton` | `ExitsPickerCloseButton.tsx` | Button Foundation; desktop 12px inset tokens in CSS |
| `ExitsDatePicker` | `ExitsDatePicker.tsx` | `ExitsCalendar`, Popover, Sheet, Dialog; provisional draft + selected-date header + Clear/Today/Set date |
| `ExitsTimePicker` | `ExitsTimePicker.tsx` | `ExitsTimeWheel`, Popover, Sheet, Dialog, Input (type mode); selected-time header + Clear/Now/Set time; compact 5×32/5×44 wheel |
| `ExitsDateRangePicker` | `ExitsDateRangePicker.tsx` | `ExitsCalendar`, Popover, Sheet, Dialog |
| `ExitsDateTimePicker` | `ExitsDateTimePicker.tsx` | `ExitsCalendar` + `ExitsTimeWheel` + Animate UI Tabs, Popover, Sheet, Dialog |

| Utils | `exits-date-utils.ts` | local wall-clock helpers only |
| Styles | `exits-date-field.css` | `--exs-*` · `--exits-picker-close-*` |

Barrel: `components/exits/date/index.ts`.

**Purpose → component:** date → `ExitsDatePicker` · time → `ExitsTimePicker` · date-range → `ExitsDateRangePicker` · datetime → `ExitsDateTimePicker`.

**Propagation**

- Change `ExitsCalendar` → Date Picker, Date Range Picker, DateTime Picker.
- Change `ExitsTimeWheel` → Time Picker, DateTime Picker (+ Studio wheel demo).
- Change Close / surface chrome in `exits-date-field.css` → all four pickers.

### Enterprise table — `components/exits/enterprise-table/`

| Component | File | Role |
| --- | --- | --- |
| `EnterpriseDataTable` | `EnterpriseDataTable.tsx` | Composes toolbar, grid, footer, output actions |
| `EnterpriseTableToolbar` | `EnterpriseTableToolbar.tsx` | Search / filters / density chrome |
| `EnterpriseTableFooter` | `EnterpriseTableFooter.tsx` | Footer V3/V4 chrome → mounts `EnterpriseTablePagination` |
| `EnterpriseTablePagination` | `EnterpriseTablePagination.tsx` | Shared page controls (via Footer) |
| `EnterpriseTableOutputActions` | `EnterpriseTableOutputActions.tsx` | Print / Export |
| `EnterpriseDataTableMobile` | `EnterpriseDataTableMobile.tsx` | Narrow card layout |
| Hook / export helpers | `lib/enterprise-table/` | Data + export pipelines |

Barrel: `components/exits/enterprise-table/index.ts`.

**Propagation**

- Change pagination / footer / output actions → every `EnterpriseDataTable` consumer (Studio Tables + Enterprise Table sections).

### Other composed ExItS

| Component | Path |
| --- | --- |
| `ExitsBreadcrumb` | `components/exits/ExitsBreadcrumb.tsx` |
| `ExitsTimeline` | `components/exits/ExitsTimeline.tsx` |
| `ExitsExpandableSearch` | `components/exits/ExitsExpandableSearch.tsx` |
| `PersonalTopBarExtension` | `features/personal/PersonalTopBarExtension.tsx` (hosted by `PersonalTopBar`) |
| `ExitsMobileBottomNav` | `components/exits/mobile-nav/ExitsMobileBottomNav.tsx` |
| `ExitsSignatureFinancialCarousel` | `components/exits/signature-financial/` |
| `MoneyDisplay` | `components/exits/MoneyDisplay.tsx` |

**Propagation**

- Change `ExitsExpandableSearch` → Personal To-do sticky search + Design Studio Input → Expandable Search (and every future expandable toolbar search).
- Change `PersonalTopBarExtension` / Top Bar scrolled chrome → Personal To-do extension band + Design Studio Input → Top Bar Extension (and future People / Utang / Orders when migrated).
- Change `ExitsMobileBottomNav` → Design Studio mobile dock (and future Personal / POS / Loan / Admin docks that mount it).
- Change `ExitsSignatureFinancialCarousel` → Personal Home Financial Overview + Studio Signature Financial section.

## Layer 3 — Design Studio live examples

| Studio section | File | Shared imports |
| --- | --- | --- |
| Components / primitives | `StudioSections.tsx` | Button (+ Button Animations playground), Input, Select, Dialog, Sheet, Tabs, … |
| Pickers | `StudioPickersSection.tsx` | Date / Range / Time / TimeWheel / DateTime, Breadcrumb, Timeline, Popover |
| Tables | `StudioTablesSection.tsx` | `EnterpriseDataTable` + Responsive Records Auto (`responsive-records-global-default.ts`) |
| Enterprise Table | `StudioEnterpriseTableSection.tsx` | same `EnterpriseDataTable` |
| Charts | `StudioChartsSection.tsx` | shared chart wrappers + shadcn chrome |
| Signature Financial | `StudioSignatureFinancialSection.tsx` | `ExitsSignatureFinancialCarousel` (fixtures only) |
| Appearance | `AppearanceDrawer.tsx` + `components/shadcn/drawer.tsx` + `studio-controls.tsx` | Animate UI Drawer; preview-only; does not write production Preferences |

## Layer 4 — Feature consumers

Product routes migrate **explicitly** onto Layer 2. Until authorized, legacy Soft Glass / Org EHG / `components/ui` remain out of scope (see RULE 10).

Example already on shared date stack (where adopted): feature imports from `@/components/exits/date` — not Studio-local copies.

## Verification checklist (shared change)

1. Update the single shared file.
2. Open Design Studio live preview for that family.
3. Exercise dependent composed components from the tables above.
4. Confirm Studio Appearance still isolated from production Preferences.
5. Run typecheck + family Vitest + relevant Playwright + build.
