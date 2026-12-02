# Instruction consolidation — ExItS-Shadcn (:2030)

**Status:** Authoritative summary of the 2026-04 instruction audit.  
**Supersedes:** Soft Glass / Org EHG “when creating UI” always-apply locks as Personal defaults.

## Root cause (summary)

Twenty-two `_legacy-ui-locks/*.mdc` files remained `alwaysApply: true` while README claimed they were archived. Agents therefore preferred Soft Glass / Org EHG / Outline / glossy recipes over `exits-shadcn-core.mdc` and the 2030 registry. `exits-2030-ui-standards.mdc` excluded `features/personal/**`. Quality gate text wrongly required Org EHG / Soft Glass foundations.

## Authoritative rules (alwaysApply)

| Rule | Role |
| --- | --- |
| `exits-personal-modernization-contract.mdc` | Personal migrated UI contract + quality gate |
| `exits-shadcn-core.mdc` | Worktree core |
| `exits-shadcn-shared-ui.mdc` | Shared 2030 architecture + TopBar |
| `exits-personal-org-visual-isolation.mdc` | Personal ≠ Org visual systems |
| `exits-personal-org-admin-separation.mdc` | Surface ownership |
| Env / identity / English / workflow / MCP / reports | Unchanged |

## Archived

All Soft Glass / Org EHG / table / modal creation locks under `.cursor/rules/_legacy-ui-locks/` — `alwaysApply: false`, ARCHIVED descriptions, UI Standards / Docs globs only (or Org/POS feature globs for `pos-react-*`).

## Architecture checks

`src/.../features/personal/personal-modernization-architecture.guard.test.ts`
