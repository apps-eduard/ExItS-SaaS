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

## Rule

Use responsive presentation. Do **not** duplicate business logic for mobile vs desktop.
