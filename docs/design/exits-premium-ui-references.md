# ExItS premium UI — design reference catalog

References only. Do **not** auto-install third-party registry components.
Before adopting anything: check license, a11y, dependency cost, maintenance, and mobile responsiveness.

## Sources reviewed

| Source | Role |
| --- | --- |
| [21st.dev](https://21st.dev) | Pattern discovery for cards, dashboards, motion |
| [Mobbin](https://mobbin.com) | Mobile flows: nav, sheets, finance apps |
| [Motion Primitives](https://motion-primitives.com) | Motion ideas (prefer `motion/react` in-repo) |
| [shadcn directory](https://ui.shadcn.com/docs/directory) | Component discovery — evaluate before copy |
| [Animate UI](https://animate-ui.com) | Radix-compatible primitive motion (pilot Dialog/Tabs) |

## Patterns to prefer for ExItS Personal

### Financial dashboards
- Clear KPI hierarchy: primary balance larger; secondary metrics quieter
- Tabular numbers for money; avoid decorative noise on amounts
- Semantic color for lent / owe / warning — never invent balances as “live”

### Mobile navigation
- Bottom bar for 3–5 primary destinations
- Icon + short label; active state via color + weight, not heavy fill
- Safe-area padding on the bar

### Action sheets
- Bottom sheet for compact decisions (Animate UI Dialog/`data-side` or Sheet)
- One primary action; Cancel quieter
- Dismissible via backdrop + Escape; restore focus

### Recent activity
- Timeline or dense list: icon · title · detail · relative/absolute time
- Cap visible rows; link to full history
- Empty state with one clear next action

### To-do / needs attention
- Checkbox / status chip + due hint
- Group “Needs attention” above optional later items
- Do not fake overdue counts

### Premium cards
- Restrained 1px border; soft elevation; no glass blur stacks
- Generous padding on editorial layouts; denser on fintech
- Hover: color/shadow only — no large scale

### Inputs and forms
- Visible label; focus ring from `--ring`
- Comfortable touch height (md ≥ 44px)
- Error adjacent to field

### Empty / loading
- Skeleton pulses that respect reduced motion (static opacity when reduced)
- Empty: short copy + one CTA; Soft Glass or premium card shell as scoped

### Motion
- Fast 120 / Normal 180 / Expressive 280 ms
- Transform + opacity; springs with high damping
- Animate UI for overlay primitives; `motion/react` for page micro-interactions
- Never “animate all” by default

## Adoption gate

1. Matches an ExItS job (Personal / Org / Admin) without cross-product bleed  
2. License OK for proprietary SaaS  
3. No new heavy UI framework  
4. Keyboard + screen reader still work  
5. Works at 375–1440 without horizontal overflow  
