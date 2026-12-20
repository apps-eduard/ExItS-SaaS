# Consumer and legacy Personal feature parity

[Project state](../../PROJECT_STATE.md) | [Consumer architecture](consumer-architecture.md)

**Assessment type:** read-only source comparison on 2026-12-20.
**2030 tree:** `C:\Users\speed\Desktop\ExItS-Shadcn` at HEAD `aef2d3b69`, worktree dirty. Findings include the files present in that worktree.
**5178 tree:** `C:\Users\speed\Desktop\ExItS-SaaS` `main`.
**Not done:** authenticated browser walkthrough of every Personal screen.

**Stage A2 update:** Agent 2 re-inspected 2030 at the same HEAD `aef2d3b69` on 2026-12-20T13:49:34+03:00. Agent 1 validated that HEAD, the `/personal/home` redirect, deleted-contacts and cart routes, absence of `data-exits-experience` on 2030, Personal Web online-only policy, and the uncommitted reminder-sheet file. The A1 matrix below remains the baseline; Agent 2 added Home V3, dirty-tree, buyer/seller split, and extraction-coupling detail. 2030 remains the Consumer source of truth.

2030 is the current Personal implementation. 5178 is the legacy Personal / existing POS source. Parity work must move 2030 forward or preserve 2030 features. It must not replace 2030 with 5178.

## Dependency matrix

| Area | 2030 | 5178 `main` |
|---|---|---|
| Framework | React 19, TypeScript, Vite 7, Tailwind 4 | Same family |
| Router / data | React Router 7, TanStack Query | Same |
| PWA | `vite-plugin-pwa` | Same |
| Offline | `idb` IndexedDB | Same |
| Extra 2030 UI libraries | `@base-ui/react`, `radix-ui`, `@animate-ui/react`, TanStack Table/Virtual, Inter, `tw-animate-css`, newer `motion` | Not present |
| Dev scripts | `dev` and `dev:shadcn` (port 2030) | `dev` (default 5177; LocalDev uses 5178) |
| Stage 1.2 style folders `styles/personal`, `styles/business`, `styles/shared` | Not present | Present |
| Stage 2A.1 playground IA | Not the 5178 Stage 2A.1 tree | Present on `main` after Stage A1 checkpoint |

## Personal route matrix

| Feature | 2030 | 5178 | Notes |
|---|---|---|---|
| Personal home | `/personal/home`; `/personal` redirects | `/personal` index `PersonalHomePage` | 2030 also redirects `/personal/home-v2`, `home-v3`, `home-fintech` to `/personal/home` |
| Utang hub, lent, owe, relationship, invitations | Present | Present | Source present on both |
| People list, add, detail | Present | Present |  |
| Deleted contacts `/personal/people/deleted` | Present | Missing | 2030 has `DeletedContactsPage` |
| Invitations, notifications, archived | Present | Present |  |
| My QR, todo, more, guide | Present | Present |  |
| Workplaces, staff invitations, ownership transfers | Present | Present | Staff invites do not attach Personal identities |
| Profile, businesses, explore POS, subscriptions, start business | Present | Present |  |
| Customer links, blocked businesses | Present | Present |  |
| Linked merchants, statements, receipts, shop, checkout | Present | Present |  |
| Dedicated shop cart `/linked-merchants/:organizationId/shop/cart` | Present | Missing as a route | 5178 shop page has no `/shop/cart` route |
| Orders and order detail | Present | Present |  |
| Rewards | Present | Present |  |
| Personal commerce layout wrapping merchants/orders/links | Present | Missing | 2030 `PersonalCommerceLayout` |

## Personal source folders unique to 2030

Present under `features/personal` on 2030 and not as folders on 5178: `appearance`, `home-v2`, `home-v3`, `home-fintech`, `more`, `dev`.

## 5178 capabilities missing or weaker on 2030 HEAD

| Capability | 5178 | 2030 |
|---|---|---|
| Stage 1 / 1.1 / 1.2 visual architecture and CSS isolation guards | Present | Not present as the `main` Stage 1.2 tree |
| Stage 2A.1 `/ui-standards` playground modernization | Present after A1 checkpoint | Not synchronized |
| Legacy Personal Home as 5178 currently ships it | Present | Different current Personal Home |

## Shared Personal capabilities verified on both routers

Utang, people, todo, QR, notifications, workplaces, start business, linked merchants, orders, rewards, and Personal session gating exist on both. Organization and POS routes also remain in both SPAs. Exact visual parity was not browser-verified in Stage A1.

## Migration implication

A Consumer split that starts from 5178 would drop current 2030 Personal routes and UI. Stage B must treat 2030 as the Personal/Consumer source of truth and 5178 as the POS / legacy source, then reconcile isolation, playground, and POS behavior deliberately.
