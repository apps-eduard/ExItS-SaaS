# ExItS 2030 Design System Boundary

Port **2030** (`ExItS-Shadcn`) runs two presentation layers temporarily.

Shared UI architecture (single source of truth): `.cursor/rules/exits-shadcn-shared-ui.mdc`.  
Dependency map: `docs/design/exits-2030-shared-ui-dependency-map.md`.

## Ownership

| Layer | Tokens | Scope | Storage |
| --- | --- | --- | --- |
| **Legacy** | `--exits-*` | Product shells, Soft Glass, globals | UI Preferences (`data-theme`, `data-primary`, …) |
| **New (2030 shadcn)** | `--exs-*` | `[data-exits-design-system="shadcn"]` | Studio only: `exits.design-studio.v1` |

Do not write Studio Appearance onto legacy `data-theme` / `data-primary` / `data-accent`.

## CSS import order

`globals.css`:

1. `tailwindcss`
2. `exits-shadcn.css` — transitional bridge (`--primary` → `--exits-*` on `:root`)
3. `exits-2030-design-system.css` — `--exs-*` + scoped remaps
4. legacy feature CSS (Soft Glass, Personal chrome, …)

Design Studio CSS (`design-studio.css`) is imported only by the DEV Studio route.

## Scope attributes

On Studio mount (root + `html` for portals):

- `data-exits-design-system="shadcn"`
- `data-exs-theme="light|dark"`
- `data-exs-primary="blue|violet|orange|teal"`
- inline `--exs-radius-*` from Appearance shapes

On Studio unmount: clear those attrs/vars and re-apply `readUiPreferences()`.

## Component shapes

| Category | Token |
| --- | --- |
| Buttons | `--exs-radius-button` (Appearance) |
| Inputs & Selects (closed) | `--exs-radius-field` (Appearance) |
| Badges | `--exs-radius-badge` (Appearance) |
| Cards | `--exs-radius-card` = **16px** (structural) |
| Dialogs & Sheets | `--exs-radius-overlay` = **24px** (structural) |
| Dropdowns / Popovers | `--exs-radius-menu` = **12px** (structural) |
| Options / Hover Glide / embedded search | `--exs-radius-option` = **8px** (structural) |
| Signature Financial | `--exs-radius-financial` = **22px** (locked) |
| Mobile SideNav exposed corners | `--exs-radius-sidenav` = **20px** (structural) |
| Floating Bottom Nav | **pill** `9999px` (unchanged) |

Defaults: button/field/card/overlay = **soft**; badge = **pill**.

## How to add a shadcn component

1. Add under `src/components/shadcn/` (Radix + Tailwind + Lucide).
2. Prefer `data-slot` markers.
3. Consume semantic colors (`bg-primary`, `border-border`) so scoped `--color-*` remaps apply.
4. Do not import Soft Glass / Org EHG recipes into new shadcn surfaces.

## How to migrate a legacy screen safely

1. Keep feature hooks / API clients unchanged.
2. Wrap the new presentation in `[data-exits-design-system="shadcn"]` (or a shared shell that sets it).
3. Replace legacy primitives with shadcn equivalents incrementally.
4. Leave neighboring legacy routes on `--exits-*` until migrated.
5. Verify Studio Appearance changes do not recolor unmigrated routes.

## Borders (audit note)

Outline shadcn `Button` previously used Tailwind `border` without `border-border`, so computed color followed **foreground** (`#151a23`) — almost black — not `--exits-border`. Inputs/cards that use `border-input` / `border-border` resolve through `--exits-border` (light `#e1e4ea`, dark `#2a303c`). Under the 2030 scope, borders remap to `--exs-border`.

## Remaining limitations

- Global `:root` shadcn bridge still maps `--primary` → `--exits-*` for transitional non-scoped usage.
- Tailwind `@theme` defaults still point at `--exits-*` outside the scope.
- `/ui-standards/personal-concepts` may still toggle legacy `data-theme` (DEV gallery).
- Full Personal Home migration is out of scope for this boundary work.
