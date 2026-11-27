# ExItS 2030 — Shared component inventory

Worktree: ExItS-Shadcn (port 2030).  
Status classes: `EXISTING` · `PARTIAL` · `MISSING` · `DUPLICATED`.  
Animation owners: Animate UI (A) · Motion (D) · CSS/native (E) · Radix/shadcn (C).  
Studio = Design Studio `/ui-standards/shadcn` live mount of the **shared** component.

Registry: `docs/design/exits-2030-component-registry.md`.

Do **not** create new primitives without a product requirement or an authorized program. Prefer one canonical implementation.

## Primitives (`components/shadcn`)

| Family | Status | Path | Motion owner | Studio |
| --- | --- | --- | --- | --- |
| Button (+ icon sizes) | EXISTING | `button.tsx` | E+A optional (`motion` none/press/ripple/flip/shimmer) | Buttons (unified playground) |
| FAB / Speed dial | EXISTING | exits `ExitsSpeedDial` | E | FAB · Speed Dial |
| Input | EXISTING | `input.tsx` | E optional `focusMotion` | Inputs |
| Textarea | EXISTING | `textarea.tsx` | E | Inputs |
| Search | EXISTING | exits `ExitsSearchInput` | E | Inputs |
| Password / Number | EXISTING | Input `type` variants | E | Inputs playground |
| Checkbox | EXISTING | `checkbox.tsx` | A | Controls |
| Radio | EXISTING | `radio-group.tsx` | C | Controls |
| Switch | EXISTING | `switch.tsx` | A | Controls |
| Slider | EXISTING | `slider.tsx` | C/E | Controls |
| Select | EXISTING | `select.tsx` | A | Inputs |
| MultiSelect | EXISTING | exits `ExitsMultiSelectField` (2030); legacy `ExitsMultiSelect` | E/C | Inputs |
| Autocomplete / Combobox | EXISTING | exits `ExitsCombobox` | E | Inputs |
| Card | EXISTING | `card.tsx` | E optional (`motion`) | Cards |
| Interactive / KPI Card | EXISTING | Card `interactive` + exits `ExitsKpiCard` | E (KPI static) | Cards |
| Dialog | EXISTING | `dialog.tsx` | A | Overlays |
| Alert Dialog | EXISTING | `alert-dialog.tsx` | C | Overlays |
| Confirmation | EXISTING | exits `ExitsConfirmDialog` (2030); legacy `ConfirmActionDialog` | C | Overlays |
| Drawer | EXISTING | `drawer.tsx` | A | Overlays |
| Sheet / Bottom Sheet | EXISTING | `sheet.tsx` | C+E | Overlays |
| Popover | EXISTING | `popover.tsx` | A | Overlays |
| Dropdown Menu | EXISTING | `dropdown-menu.tsx` | A | Overlays |
| Context Menu | EXISTING | `context-menu.tsx` | C | Overlays |
| Tooltip | EXISTING | `tooltip.tsx` | A | Controls |
| Tabs | EXISTING | `tabs.tsx` | A (+ filled-pill) | Tabs |
| Segmented Control | EXISTING | exits `ExitsSegmentedControl` | D | Controls / Appearance |
| Accordion | EXISTING | `accordion.tsx` | C | Controls |
| Collapsible | EXISTING | `collapsible.tsx` | A | Controls |
| Breadcrumb | EXISTING | `breadcrumb.tsx` + exits `ExitsBreadcrumb` | E | Navigation |
| Sidebar | EXISTING | `sidebar.tsx` | C | Shell samples |
| Table (primitive) | EXISTING | `table.tsx` | E — no row anim | Used by Enterprise |
| Badge | EXISTING | `badge.tsx` | E | Badges |
| Avatar | EXISTING | `avatar.tsx` | E | Limited |
| Skeleton | EXISTING | `skeleton.tsx` | E restrained | Empty |
| Toast | EXISTING | `sonner.tsx` | Sonner | Overlays |
| Progress | EXISTING | `progress.tsx` | E | Controls |
| Label / Separator / Scroll Area | EXISTING | matching files | E | Supporting |
| Alert (inline) | EXISTING | `alert.tsx` | E | Supporting |

## Composed ExItS (`components/exits`)

| Family | Status | Path | Motion | Studio |
| --- | --- | --- | --- | --- |
| Date / Time / DateTime / Range | EXISTING | `date/*` | E+C | Pickers |
| Calendar | EXISTING | `ExitsCalendar.tsx` | E | Pickers |
| Enterprise Table / Pagination / Toolbar | EXISTING | `enterprise-table/*` | E | Tables + Enterprise Table |
| Mobile Bottom Nav | EXISTING | `mobile-nav/*` | D layoutId 220ms | Mobile |
| Theme Toggler | EXISTING | `ExitsThemeToggler.tsx` | A+D | Appearance |
| Empty / Error / Loading | EXISTING | matching | E | Empty |
| Charts | EXISTING | `charts/ExitsChartFrame.tsx` + Studio Recharts samples | selective intro only | Charts |
| Money display | EXISTING | `MoneyDisplay.tsx` | none | Cards KPI |
| Legacy Soft Glass / Org EHG | DUPLICATED (legacy boundary) | many | legacy | Not 2030 default |

## Duplications / boundaries

- **2030 vs legacy:** Soft Glass / Org EHG / `components/ui` must not be forked into new 2030 screens (`exits-shadcn-core.mdc`, `exits-2030-ui-standards.mdc`).
- **Breadcrumb:** shadcn primitive + `ExitsBreadcrumb` composition — keep ExItS as product API.
- **Table:** shadcn `Table` inside `EnterpriseDataTable` — one product table API.
- **Button:** single `components/shadcn/button.tsx` — do not add Animate UI `RippleButton`.
- **Confirmation:** new 2030 uses `ExitsConfirmDialog`; do not auto-migrate every `ConfirmActionDialog` caller.

## Program status

| Metric | Count |
| --- | --- |
| PARTIAL (remaining) | 0 |
| MISSING | 0 |

## Token inheritance

Property-level Auto / Custom / Hybrid via `shape` / `size` / `density` on Button, Input, Card (+ FAB shape). Auto inherits `--exs-radius-*` and Appearance context (`ExitsAppearanceProvider`). See `lib/design/exits-token-inheritance.ts`.

## Priority upgrades (remaining)

1. Migrate product `ConfirmActionDialog` callers to `ExitsConfirmDialog` over time (not automatic).
2. Optional richer chart series helpers atop `ExitsChartFrame`.
3. Optional product migration of legacy Org EHG FABs to `ExitsSpeedDial` when authorized.
