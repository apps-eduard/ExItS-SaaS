# ExItS 2030 — Component registry

Canonical imports for Design Studio and new 2030 UI. Prefer these over legacy Soft Glass / Org EHG / `components/ui`.

Worktree: ExItS-Shadcn (port 2030). Studio: `/ui-standards/shadcn`.

## Primitives (`@/components/shadcn/*`)

| Family | Import | Variants / notes | Studio |
| --- | --- | --- | --- |
| Button | `button` | variant; `size` (+ `auto`); `density`; `shape` auto\|standard\|soft\|pill; `motion` | Buttons |
| Input | `input` | `size` (+ `auto`); `density`; `shape` auto\|…; `focusMotion`; type password/number OK | Inputs |
| Textarea | `textarea` | size sm/default/md/lg | Inputs |
| Checkbox | `checkbox` | Animate UI | Controls |
| Radio | `radio-group` | `RadioGroup` + `RadioGroupItem` | Controls |
| Switch | `switch` | Animate UI | Controls |
| Slider | `slider` | — | Controls |
| Select | `select` | Animate UI | Inputs |
| Card | `card` | `shape` auto\|…; `motion` none/lift/press/reveal/flip/expand; `interactive` | Cards |
| Dialog | `dialog` | Animate UI; `shape` auto\|… (local; semantic overlay Soft) | Overlays |
| Alert Dialog | `alert-dialog` | Confirm destructive / irreversible; `shape` auto\|… | Overlays |
| Sheet | `sheet` | Radix + CSS; `shape` auto\|… (local) | Overlays |
| Drawer | `drawer` | Animate UI | Overlays |
| Popover | `popover` | Animate UI | Overlays |
| Dropdown Menu | `dropdown-menu` | Animate UI | Overlays |
| Context Menu | `context-menu` | Radix | Overlays |
| Tooltip | `tooltip` | Animate UI | Controls |
| Tabs | `tabs` | `appearance` default \| filled-pill | Tabs |
| Accordion | `accordion` | single/multiple | Controls |
| Collapsible | `collapsible` | Animate UI | Controls |
| Progress | `progress` | 0–100 value | Controls |
| Badge | `badge` | tone + appearance | Badges |
| Avatar | `avatar` | — | Limited |
| Skeleton | `skeleton` | — | Empty |
| Alert (inline) | `alert` | tone | Supporting |
| Breadcrumb | `breadcrumb` | + `ExitsBreadcrumb` | Navigation |
| Table | `table` | Used by Enterprise Table | Tables |
| Label / Separator / Scroll Area | matching files | Supporting | — |
| Toast | `sonner` | Sonner | Overlays |

## Composed ExItS (`@/components/exits/*`)

| Family | Import | Notes | Studio |
| --- | --- | --- | --- |
| Segmented Control | `ExitsSegmentedControl` | Sliding pill; `--exs-radius-button` | Controls / Appearance |
| Search Input | `ExitsSearchInput` | Input + search + clear | Inputs |
| MultiSelect | `ExitsMultiSelectField` | Popover + Checkbox; controlled/uncontrolled | Inputs |
| Combobox / Autocomplete | `ExitsCombobox` | Filterable; optional `creatable` | Inputs |
| Confirm | `ExitsConfirmDialog` | Alert Dialog product API | Overlays |
| KPI Card | `ExitsKpiCard` | Card + `MoneyDisplay`; static | Cards |
| Chart frame | `charts/ExitsChartFrame` | Accessible chart shell | Charts |
| FAB / Speed Dial | `ExitsSpeedDial` | Primary FAB + optional actions; Escape / outside close | FAB |
| Date stack | `date/*` | Calendar, TimeWheel, pickers | Pickers |
| Enterprise Table | `enterprise-table/*` | No row motion | Enterprise Table |
| Mobile Bottom Nav | `mobile-nav/*` | layoutId 220ms | Mobile |
| Theme Toggler | `ExitsThemeToggler` | — | Appearance |
| Empty / Error / Loading | matching | — | Empty |
| Money | `MoneyDisplay` | Tabular nums; no amount tween | Cards KPI |

## Design tokens

Ownership: `src/styles/exits-2030-design-system.css` (`--exs-*`).  
Surfaces: `--exs-surface-page|primary|elevated|interactive|hover|pressed`, `--exs-overlay`, `--exs-separator`, `--exs-text-primary|secondary|muted`.  
Shapes: `--exs-radius-button|field|badge` (Appearance) + structural `--exs-radius-card|overlay|menu|option|financial|sidenav`.  
**Global shapes (Appearance):** Button, Field, Badge only.  
**Structural (not Appearance):** menu **12px**, option **8px**, card **16px**, financial **22px**, overlay **24px**, sidenav exposed **20px**. Local `shape` overrides only — never inherit Button/Field Pill as a card/dialog/menu capsule.  
Motion: `--exs-motion-fast|normal|expressive` + `exits-motion-presets.ts`.

## Token inheritance (Auto / Custom / Hybrid)

- Helpers: `@/lib/design/exits-token-inheritance` · context: `ExitsAppearanceProvider`
- Priority: explicit prop → appearance context (Button/Field/Badge) → family `--exs-radius-*` / default
- Card / Overlay: explicit local `shape` → semantic CSS token (no global Appearance field)
- Omit `shape` / use `auto` to inherit; pass `standard` \| `soft` \| `pill` for Custom
- Hybrid = mix Auto and Custom props on one instance
- Studio playgrounds expose Auto/Custom editors (no separate sidebar pages)
- Retired Studio storage keys `cardShape` / `overlayShape` are ignored on read and omitted on write

## Legacy boundary

Do not import Soft Glass / Org EHG / `components/ui` into new 2030 screens. See `exits-shadcn-core.mdc` and `exits-2030-ui-standards.mdc`.  
Do not auto-migrate legacy FAB or `ConfirmActionDialog` consumers.

Enforcement: `npm run check:exits-2030`.
