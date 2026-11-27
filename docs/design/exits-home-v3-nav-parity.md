# Personal Home V3 — Navigation parity matrix

Authoritative parity for `/personal/home-v3` (DEV preview).  
Source of destinations: `personal-nav-config.ts` (`PERSONAL_PRIMARY_NAV_ITEMS` + `buildPersonalSidebarGroups`).

| Id | Label key | Route / action | Desktop | Mobile | Submenu | Visibility | Active | Badge |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | personal.nav.home | `/personal/home-v3` (V3 remap; production home unchanged) | Sidebar primary | Bottom bar | — | All personal session | Exact / prefix | — |
| utang | personal.nav.utang | `/personal/utang` | Sidebar primary | Bottom bar | — | All | Prefix `/personal/utang` | — |
| todo | personal.nav.todo | `/personal/todo` | Sidebar primary | Bottom bar | — | All | Prefix | — |
| orders | personal.nav.orders | `/personal/orders` | Sidebar primary | Bottom bar | — | All | Prefix | — |
| more | personal.nav.more | Opens V3 More sheet (parity with mobile More → full sidebar groups) | Sidebar groups | Bottom bar | Opens sheet | All | — | Unread notifications (sheet bell item) |
| stores | personal.more.stores | `/personal/linked-merchants` | Commerce group | More sheet | Commerce | All | Prefix | — |
| customerLinks | personal.customerLinks.title | `/personal/customer-links` | Commerce | More | Commerce | All | Prefix (+ blocked) | — |
| people | personal.home.people | `/personal/people` | Social | More | Social | All | Prefix | — |
| notifications | personal.social.notificationsTitle | `/personal/notifications` (+ overlay click) | Social | More | Social | All | Prefix | Unread count |
| invitations | personal.social.invitationsTitle | `/personal/invitations` | Social | More | Social | All | Prefix (+ utang invites) | — |
| qr | personal.social.qrTitle | `/personal/my-qr` | Social | More | Social | All | Prefix | — |
| workplaces | personal.workplaces.moreTile | `/personal/workplaces` | Social | More | Social | All | Prefix (+ staff invites) | — |
| ownership | personal.ownershipTransfers.moreTile | `/personal/ownership-transfers` | Social | More | Social | All | Prefix | Pending count when >0 |
| guide | personal.guide.title | `/personal/guide` | Business | More | Business | All | Prefix | — |
| profile | personal.profile.edit | `/personal/profile` | Business | More | Business | All | Prefix | — |
| subscriptions | personal.subscriptions.title | `/personal/subscriptions` | Business | More | Business | All | Prefix | — |
| startBusiness | personal.more.startBusiness | `/personal/businesses` | Business | More | Business | All | Prefix (+ explore/start) | — |
| preferences | preferences.title | `/settings/preferences` (+ overlay) | Business | More | Business | All | Prefix | — |
| switchBusiness | personal.more.switchToBusiness | Action (workspace switch) | Sidebar footer | More sheet | — | When `canSwitch` | — | — |

Permission model: same as production Personal shell — no invented gates; switch-to-business uses existing `useSwitchToBusiness`.
