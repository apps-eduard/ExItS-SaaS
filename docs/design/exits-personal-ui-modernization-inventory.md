# Personal UI modernization inventory (ExItS-Shadcn · 2030)

Branch: `feat/exits-shadcn-ui`  
Design target: Premium Balanced · shell chrome via `PersonalShell` / `PersonalTopBar`  
Statuses: **MODERNIZED** · **IMPLEMENTED — VISUAL APPROVAL PENDING** · **PARTIAL** · **LEGACY**

**Instruction authority (2026-04):** Soft Glass / Org EHG Cursor locks are ARCHIVED. Use `exits-personal-modernization-contract.mdc`. Architecture guards: `personal-modernization-architecture.guard.test.ts`.

Do not redesign already-approved Home / People / Todo / Notifications / Commerce surfaces without authorization.

## TopBar visibility (LOCKED)

See `personal-top-bar-contract.ts` and `.cursor/rules/exits-shadcn-shared-ui.mdc`.

| Surface | Conn/Sync | Notifications | Preferences | Avatar | Home |
| --- | --- | --- | --- | --- | --- |
| Home (greeting) | yes | yes | yes | yes | no |
| Standard module | no | yes | no | no | no* |
| Record detail + BottomNav | no | no | no | no | no |
| Focused (no BottomNav) | no | no | no | no | yes |
| Authentication | — no PersonalTopBar — | | | | |

\*Home also when `navigationMode=focused` on standard (centralized).

## Routes

| Path | Status | Notes |
| --- | --- | --- |
| `/personal/home` | MODERNIZED | Home V3 |
| `/personal/people` (+ detail, deleted, add redirects) | MODERNIZED | |
| `/personal/people/new` | PARTIAL→improved | Full-page Org EHG fields; embedded dialog still outline |
| `/personal/todo` (+ detail) | MODERNIZED | |
| `/personal/notifications` (+ archived) | MODERNIZED | |
| `/personal/invitations` | MODERNIZED | Connections |
| `/personal/my-qr` | IMPLEMENTED — VISUAL APPROVAL PENDING | Focused contextual TopBar (Back · My QR · Home · Info); Premium card r24/p20; Soft Glass removed |
| `/personal/more` | MODERNIZED | |
| `/personal/profile` | MODERNIZED | Org EHG fields; address geography search still Outline |
| `/personal/utang` (+ lent/owe/relationship) | PARTIAL→improved | Sheets/buttons Org EHG; desktop table / some entry modals remain |
| `/personal/utang/invitations` | MODERNIZED | Clean list |
| `/personal/workplaces` | MODERNIZED | Premium step cards; Org EHG actions |
| `/personal/staff-invitations` | MODERNIZED | Clean list + Org EHG |
| `/personal/ownership-transfers` | PARTIAL→improved | Buttons Org EHG |
| `/personal/businesses` / explore / subscriptions / start-business | PARTIAL→improved | Org EHG buttons; wizard fields incomplete |
| `/personal/guide` | PARTIAL→improved | Org EHG CTA |
| `/personal/rewards` | PARTIAL | Placeholder stub |
| Commerce (stores/orders/links/shop/cart/checkout/receipts) | MODERNIZED | |
| `/settings/preferences` | LEGACY (outside shell) | Prefer in-shell Appearance sheet |
| `/connect/:id` | PARTIAL | Public connect; no PersonalShell |

## Overlays

| Overlay | Status |
| --- | --- |
| Connection & Sync popover | MODERNIZED (single surface; double-card fixed) |
| Notifications overlay | MODERNIZED |
| Appearance sheet | MODERNIZED |
| Home More sheet | MODERNIZED |
| Todo / People form sheets | MODERNIZED |
| Utang record/settle/update sheets | PARTIAL→improved (Org EHG controls) |
| Workplace sign-in / profile address modals | PARTIAL |
| Confirm dialogs | MODERNIZED |

## Cleanup verified

| Removed / relocated | Evidence |
| --- | --- |
| Soft Glass My QR styles in `globals.css` | Replaced by `features/personal/social/personal-my-qr.css` |
| Soft Glass My QR page shell | `data-shell="premium"` |
| Connection DropdownMenu double surface | `menuClassName` neutralizes outer chrome; panel owns border/elevation |

## Preserved (Org / POS / Admin)

- `AppTopBar` Connection / Notification consumers
- Shared `ShellConnectionButton` / `ShellNotificationButton` / `ShellHomeButton`
- Soft Glass locks used by approved Personal cards / POS sell floor

## Quality gate

See `.cursor/rules/exits-shadcn-shared-ui.mdc` — Personal modernization quality gate.  
Tests alone do not mark MODERNIZED; visual verification required.

## Remaining visual gaps (prior batch — do not bulk-modernize until gate met)

1. My QR authenticated Light/Dark × viewport visual approval  
2. WorkplaceSignInDialog outline fields + glossy ui/button footer  
3. Staff invite password still `ui/input`  
4. Ownership transfer rows / confirm panels missing premium shell  
5. Social Soft Glass reminder panel + legacy ui/button on unused social notification/accept pages  
6. Utang SharedUtangSettingPanel glossy buttons; sheet footers `appearance="standard"` vs modal lock  
7. Address nested bordered cards; geography selects still Outline  
8. Guide local card chrome; Start-business nested field tiles  
9. PersonFormPage local kind tiles  

