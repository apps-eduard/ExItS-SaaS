# Legacy UI locks (ARCHIVED)

Soft Glass / Org EHG / POS visual locks from the 5178 tree. They **conflict** with ExItS-Shadcn (:2030) Personal modernization.

## Status (enforced)

- All Soft Glass / Org EHG / table / modal creation locks in this folder are **`alwaysApply: false`**.
- Descriptions are prefixed **ARCHIVED**.
- Globs are limited to UI Standards playground + `Docs/UI` (historical reference), **not** Personal feature work.
- Broader `pos-react-*` / `exits-ui-*` locks remain `alwaysApply: false` with React/Docs globs for Org/POS edits only — they must **not** be re-enabled as always-applied.

## Prefer instead

- `.cursor/rules/exits-personal-modernization-contract.mdc` (Personal migrated UI)
- `.cursor/rules/exits-shadcn-*.mdc` / `exits-shadcn-shared-ui.mdc`
- `.cursor/rules/exits-2030-ui-standards.mdc`
- `docs/design/exits-2030-component-registry.md`
- `docs/design/exits-personal-ui-modernization-inventory.md`

Do **not** re-enable these as `alwaysApply: true` without an explicit product decision.
