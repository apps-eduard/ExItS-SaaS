# ExItS development environments (canonical)

**Authoritative map of local worktrees, ports, and launchers.**
Not Production. For SDK/build baseline see also [engineering/development-environment.md](engineering/development-environment.md).
Cursor agents: read [`PROJECT_STATE.md`](../PROJECT_STATE.md) first, then this document, before any environment, port, worktree, or Local Validation work (rule `exits-development-environments.mdc`).

---

## Quick map

| Environment | Worktree path | Typical branch | UI port | Platform API | POS API |
|---|---|---|---|---|---|
| **Current Personal (protected)** | `C:\Users\speed\Desktop\ExItS-Shadcn` | `feat/exits-shadcn-ui` | **2030** | **5288** | **5290** |
| **Existing POS + legacy Personal** | Same git repo (any linked worktree) | often `main` or feature | **5178** | **5288** | **5290** |
| **Docker / host Local Validation** | `C:\Users\speed\Desktop\ExItS-SaaS` | `main` | **5177** | **8091** | **8092** |

All three share Local Validation PostgreSQL volumes (**15533** / **15534**) and Mailpit (**8025**) when those containers are up. They do **not** share UI processes or automatic code sync across ports.

Verify with `git worktree list` and `git branch --show-current` in the folder you are editing. Do not assume the Cursor workspace root matches the environment you intend.

---

## 1. Current Personal implementation (port 2030)

**2030 is the current Personal implementation. It is protected. It is not an obsolete experimental workspace. Never replace it with legacy Personal from 5178.** Proposed later role: Consumer destination. The current runtime still co-hosts Organization and POS.

| Item | Verified value |
|---|---|
| Worktree | `C:\Users\speed\Desktop\ExItS-Shadcn` (git worktree of ExItS-SaaS) |
| Branch (verified at doc time) | `feat/exits-shadcn-ui` |
| React / Vite | `http://127.0.0.1:2030` |
| Script | `npm run dev:shadcn` → `scripts/start-dev-shadcn.mjs` sets `POS_DEV_PORT=2030` |
| Package | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` |
| API proxies | Platform `http://127.0.0.1:5288`, POS `http://127.0.0.1:5290` (`FAST_LOCAL_DEV_PORTS` includes `2030` and `5178`) |
| Stack constant | `tools/LocalDev.stack.ps1` → `ShadcnReactPort = 2030` (present in the Shadcn worktree) |
| Dedicated launcher | `tools/Start-ShadcnDev.ps1` (DBs + 5288/5290 + 2030 only; does not start 5178/5177) |
| Purpose | Current Personal implementation. Proposed Consumer destination after an authorized split. |

**Port 2030 is not started by `.\tools\Start-LocalValidation.ps1`.** That launcher targets validation ports (8091 / 8092 / 8095 / 5177).

### Start (verified command)

```powershell
cd C:\Users\speed\Desktop\ExItS-Shadcn
.\tools\Start-ShadcnDev.ps1
```

This starts shared DBs/Mailpit if needed, Platform API **5288**, POS API **5290**, and Vite **2030** via `npm run dev:shadcn`. It reuses healthy listeners, reports port conflicts instead of changing ports, and does **not** start reference **5178** or Docker **5177**.

Manual equivalent (only when you intentionally manage pieces separately):

```powershell
cd C:\Users\speed\Desktop\ExItS-Shadcn\src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.React
npm run dev:shadcn
```

### Stop

```powershell
# Close the "ExItS ShadcnDev - *" PowerShell windows, or stop those PIDs manually.
# Do not use Stop-LocalDev.ps1 unless you also intend to stop a full LocalDev session (may include 5178).
```

### Important

- Edits on **2030** do **not** automatically appear on Docker / validation **5177**.
- `vite.config.ts` default `server.port` remains **5177**; runtime port comes from `--port` / `POS_DEV_PORT` via the start scripts.
- Do not bind a second Vite to **5177** while Docker `react-pos` owns that port.

---

## 2. Existing POS and legacy Personal source (port 5178)

| Item | Verified value |
|---|---|
| Role | Existing POS and **legacy Personal** migration source / fast-local reference |
| Port | **5178** (`LocalDev.stack.ps1` → `ReactPosPort`) |
| APIs | Same as 2030: **5288** / **5290** |
| Admin (fast local) | **5195** |
| Start | `.\tools\Start-LocalDev.ps1` (from repo/worktree root) |
| Stop | `.\tools\Stop-LocalDev.ps1` |
| Policy | **Preserve.** Do not modify this reference environment without explicit approval. |

`Start-LocalDev` uses the same Local Validation DB volumes as the public preview stack. Preview containers and fast local can run together; UI ports must not collide.

---

## 3. Docker Local Validation (ports 5177 / 809x)

| Item | Verified value |
|---|---|
| Repository / worktree | `C:\Users\speed\Desktop\ExItS-SaaS` |
| Branch (verified at doc time) | `main` |
| Compose project | `exits-local-validation` (`deploy/docker/compose.local-validation.yaml`) |
| Start | `.\tools\Start-LocalValidation.ps1` (optional `-PublicHost <tailscale-or-lan-ip>`) |
| Stop apps | `.\tools\Stop-LocalValidation.ps1` |
| Stop apps + DB containers | `.\tools\Stop-LocalValidation.ps1 -StopDatabases` (volumes preserved unless Reset) |

### Ports (authoritative from `LocalValidation.stack.ps1` / Start script)

| Port | Service |
|---|---|
| **5177** | React Personal, Organization, and POS — **exclusive** (host Vite **or** Docker `react-pos`, never both) |
| **8091** | Platform API |
| **8092** | POS API |
| **8095** | Platform Admin (React; Docker `admin-web` in default host workflow) |
| **15533** | Platform PostgreSQL (loopback; do not expose) |
| **15534** | POS PostgreSQL (loopback; do not expose) |
| **8025** | Mailpit UI |
| **1025** | Mailpit SMTP (internal) |
| **8099** | Local Validation supervisor (control plane) |

**Not part of current Start-LocalValidation:** host port **8094** (legacy Personal Web). Personal UX is the React client on **5177**. Older cheat sheets that list a Personal Web window on 8094 are obsolete.

Docker Desktop must be running (`docker info`) before Start.

```powershell
cd C:\Users\speed\Desktop\ExItS-SaaS
.\tools\Start-LocalValidation.ps1
# Tailscale / LAN:
.\tools\Start-LocalValidation.ps1 -PublicHost 100.x.x.x
```

Destructive DB wipe/reseed: only via explicit Reset flow (`Reset-LocalValidation.md` / `.\tools\Reset-LocalValidation.ps1`) — never as a side effect of ordinary Start.

---

## 4. Database sharing and compatibility

| Fact | Detail |
|---|---|
| Shared volumes | `exits_local_validation_platform_db_data`, `exits_local_validation_pos_db_data` |
| Shared by | Fast local (5178 / 2030 + 5288/5290) and Local Validation / Docker preview (5177 + 8091/8092) |
| Compatibility | Schema must remain compatible across environments that share those volumes |
| Forbidden without approval | Volume deletes, production DB targeting, silent migrate-at-start on production paths |

---

## 5. Development vs Docker validation workflow

| Goal | Use |
|---|---|
| Current Personal | **2030** in `ExItS-Shadcn` + APIs **5288/5290** (protected) |
| Existing POS + legacy Personal reference | **5178** via `Start-LocalDev.ps1` (do not casually change) |
| Validation / preview parity, Admin on 8095, Tailscale | `Start-LocalValidation.ps1` → **5177** + **8091/8092/8095** |
| Outside-network preview hostnames | Opt-in Cloudflare tunnel overlay only (`deploy/docker/README.cloudflare-local-preview.md`) — Access required; not daily workflow; not Production |

IndexedDB, localStorage, service workers, and SignalR origins on **5178** / **2030** do not automatically apply to **5177**. Session cookies are **not** isolated by port: host-only cookies for the same host are shared across ports. See [Stage A2 design](architecture/stage-a2-enterprise-architecture-and-migration-design.md).

---

## 6. Source synchronization and frontend publish

| Path | Meaning |
|---|---|
| Edit on 2030 | Source in the **ExItS-Shadcn** worktree / branch only until merged or published |
| Appear on 5177 | Requires merge/deploy into the tree that feeds Local Validation **or** an explicit frontend publish — not automatic HMR across ports |
| Publish script (Shadcn worktree) | `deploy/docker/Publish-ExitsFrontend.ps1` — builds react-pos for public **:5177**; default is validate-only; **`-Apply`** replaces live 5177 after approval |
| Preserved by publish | Backends, databases, Cloudflare tunnel, host **:2030** / **:5178** |

```powershell
# From ExItS-Shadcn (example) — validate only (safe)
cd C:\Users\speed\Desktop\ExItS-Shadcn\deploy\docker
.\Publish-ExitsFrontend.ps1

# Live cutover only with explicit approval
.\Publish-ExitsFrontend.ps1 -Apply
```

`Publish-ExitsFrontend.ps1` was verified under the Shadcn worktree; do not invent a publish path on another checkout without checking the file exists.

### Port 5177 exclusivity (required)

Docker `react-pos` and host Vite **must not** share **5177**.

| Mode | Who owns 5177 | How to update UI |
|---|---|---|
| Docker / public preview (`app` / `my`.exitsapps.com) | Docker nginx `react-pos` | `Publish-ExitsFrontend.ps1 -Apply` from ExItS-Shadcn |
| Host Local Validation HMR | Host Vite (`Start-LocalValidation.ps1`) | Edit in the LV worktree; full start **stops** Docker app services first |

**Before publish `-Apply`:** stop any host `node`/`vite` on **5177** (including `0.0.0.0:5177`). Otherwise cutover verify hits Vite’s dev SW 404 and rolls back. Active UI work stays on **2030**.

---

## 7. Public domain routing and deployment restrictions

| Rule | Detail |
|---|---|
| Production public entry | HTTPS **:443** via reverse proxy — local ports are not production ports |
| Cloudflare Local Validation preview | Optional; hosts such as `app` / `my` / `pos` / `admin`.exitsapps.com → Docker `react-pos` / `admin-web` |
| Do not publish | Raw API containers, PostgreSQL **15533/15534**, Mailpit, Docker daemon, unapproved product hostnames |
| Access | Cloudflare Access required before outside use of preview hostnames |
| Approval required | Public deployment, destructive database reset, production config/secrets changes |

See [deploy/docker/README.cloudflare-local-preview.md](../deploy/docker/README.cloudflare-local-preview.md) and [operations/pilot-and-deployment/environment-matrix.md](operations/pilot-and-deployment/environment-matrix.md).

---

## 8. Related documents (non-canonical / specialized)

| Document | Role |
|---|---|
| [Start-LocalValidation.md](../Start-LocalValidation.md) | Root cheat sheet for LV start/stop |
| [deploy/docker/README.local-validation.md](../deploy/docker/README.local-validation.md) | LV overview (includes fast-local 5178 table) |
| [deploy/docker/README.local-validation-workflow.md](../deploy/docker/README.local-validation-workflow.md) | Host vs Docker LV workflows |
| [engineering/development-environment.md](engineering/development-environment.md) | SDK / build baseline; points here for ports |
| [architecture/exits-realtime-signalr-architecture.md](architecture/exits-realtime-signalr-architecture.md) | 5178 vs 5177 SignalR notes |

If another doc disagrees with this file on ports or worktrees, **this file wins** after re-verification against scripts.

---

## 9. Current versus proposed port registry

Current verified ports above remain in force. Proposed ports below are **planning allocations only**. Stage A1 did not start, bind, or change them. On 2026-12-20, listeners were present for **2030**, **5177**, **5178**, **5195**, **5288**, **5290**, **8091**, **8092**, **15533**, **15534**, and **8025**. Ports **2031–2035** were not listening. Compose and `LocalValidation.stack.ps1` still declare Local Validation Admin default **8095**; the running `exits-local-validation-admin-web` container was published on host port **8090** in that snapshot. Stage A1 did not change that mapping.

| Port | Class | Assignment |
|---|---|---|
| **2030** | Current, protected | Protected legacy Consumer (current Personal implementation, `ExItS-Shadcn` worktree). Never modified by B4/B5 |
| **2031** | Implemented on `main` | Independent Pinoy Business POS Web, `http://pos.exits.localhost:2031` (section 11) |
| **2130** | Implemented on `main`, temporary development port | Independent Pinoy One Web, `http://one.exits.localhost:2130` (section 12). Does not replace 2030 |
| **2032** | Proposed | Pinoy Buy Now Pay Later |
| **2033** | Proposed | Pinoy Loan Manager |
| **2034** | Proposed | Pinoy Pawn Manager |
| **2035** | Proposed | Pinoy Service Pro |
| **5195** | Current | Fast-local Platform Admin |
| **5178** | Current, legacy combined client | Existing POS and legacy Personal (`ExItS.PinoyBusinessPOS.React`, fast-local); rollback path until B8 |
| **5177** | Current, legacy combined client | Local Validation / preview combined React client (Docker `react-pos`) |
| 5180 | Retired | Former ExItS Premium design playground (`src/ExItS.Premium`), removed with B4+B5 (on `main` since 2026-12-22). No assignment |

Production cutover has not occurred. No production host serves 2130 or 2031 content, and the
Platform and POS databases are still shared by all clients (database separation pending).

Do not start planned product UIs on 2032–2035 merely because a port is reserved. Do not change 2030 or 5178 without explicit authorization.

---

## 10. Isolated application hosts (Stage B3, opt-in)

Ports do not isolate sessions. Application isolation needs distinct **host names** (A2-D10, [B3 design](architecture/stage-b3-session-and-authentication-isolation.md)).

| Setting | Where | Value |
|---|---|---|
| `ExItSApplicationHosts:Consumer:0` / `Business:0` / `Admin:0` | Platform API and POS API configuration (env `ExItSApplicationHosts__Consumer__0`, …) | Exact host names, no port or wildcard |
| `EXITS_ISOLATED_APP_HOSTS` | POS React and Admin Web Vite process | Comma-separated `*.localhost` names matching the API list |

- Leave both unset for **2030**, **5178**, **5177**, **5195** and Local Validation. Every host then stays legacy and keeps `.ExItS.Platform.Auth`. Only the disposable `tools/Start-IsolatedApplicationStack.ps1` sets them (section 13); Local Validation and fast-local launchers do not.
- `*.localhost` resolves to loopback in Chromium-based browsers, so `consumer.<name>.localhost:<port>`, `business.<name>.localhost:<port>` and `admin.<name>.localhost:<port>` give three cookie jars on one machine.
- B3 browser verification used temporary spare ports (UI **6230**, Platform API **6288**) and a disposable PostgreSQL container on **25541**, all stopped afterwards. These are not reserved ports.

---

## 11. Pinoy Business POS Web on 2031 (Stage B5, on `main`)

Package: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`. Design: [B5](architecture/stage-b5-pinoy-business-pos-application.md).

```powershell
cd src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web
npm ci
npm run dev   # http://pos.exits.localhost:2031
```

| Setting | Default | Purpose |
|---|---|---|
| `EXITS_PLATFORM_API_PROXY_TARGET` / `EXITS_POS_API_PROXY_TARGET` | `http://127.0.0.1:5288` / `:5290` | Vite proxy targets (loopback only) |
| `EXITS_ISOLATED_APP_HOSTS` | `pos.exits.localhost` always included | Extra isolated hosts |
| `VITE_PINOY_ONE_ORIGIN` | unset (hides Open Pinoy One) | Pinoy One origin for the web handoff, e.g. `http://one.exits.localhost:2130` |

- Against fast-local 5288/5290 the Business host stays legacy, because those APIs do not configure `ExItSApplicationHosts`.
- Isolated Business sessions need `ExItSApplicationHosts__Business__0=pos.exits.localhost` on **both** the Platform API and the POS API (R-170).
- Mocked Playwright preview uses **4231**. B5 authenticated E2E used temporary ports (PostgreSQL **25561**, Platform **6388**, POS **6390**), all torn down. These are not reserved ports.
- 2031 does not replace 5178 or 2030 and is not part of `Start-LocalValidation.ps1`.
- Sign-in accepts `?login=<generated staff login>` (for example from a staff invitation) and only prefills the field. It never signs in by itself.

---

## 12. Pinoy One Web on 2130 (Stage B4, on `main`, temporary development port)

Package: `src/Consumer/PinoyOne/ExItS.PinoyOne.Web`. Design: [B4](architecture/stage-b4-pinoy-one-consumer-application.md). Launch: [Pinoy One launch runbook](runbooks/pinoy-one-launch.md).

- Development `http://one.exits.localhost:2130`, preview **4130**. The Vite proxy uses `/platform-api` and `/pos-api` prefixes and the same `EXITS_PLATFORM_API_PROXY_TARGET`, `EXITS_POS_API_PROXY_TARGET` and `EXITS_ISOLATED_APP_HOSTS` settings as section 11.
- `VITE_PINOY_BUSINESS_ORIGIN` (for example `http://pos.exits.localhost:2031`) enables Switch to Business.
- 2130 is a separate package. It never replaces the protected 2030 worktree and is not part of `Start-LocalValidation.ps1`.

---

## 13. Disposable isolated stack for B4+B5 (temporary ports)

`tools/Start-IsolatedApplicationStack.ps1` starts a throwaway PostgreSQL (**25571**), Mailpit (**25572** SMTP, **25573** UI), Platform API (**6488**) and POS API (**6490**) with `ExItSApplicationHosts` for `one`, `pos` and `admin.exits.localhost` on **both** APIs, plus Business Web on 2031. Pinoy One runs from its own package on 2130 against the same APIs. Fixtures and the real-browser acceptance suite are in `tools/isolated-stack/`. Procedure, limits and teardown: [B4+B5 integration runbook](runbooks/b4-b5-integration.md).

- The script refuses protected ports and never touches Local Validation containers, volumes or databases.
- The POS API connects only to a declared, development-only `DisposableDatabase`. The API checks the stack's labelled container id, a generated ownership marker in the database comment, the port, database and owner before it starts. It refuses Local Validation, reserved or shared targets (R-176).
- POS device enforcement stays off (Web/PWA policy) unless `pos` is started with `-EnforceDeviceAuthorization`.
- Start Platform once per stack. A restart re-runs the Local Validation `Full` seed, which revokes the fixture owner's membership.
- These ports are temporary, not reserved. Remove the two `exits-isolated-stack-*` containers and `.tmp-isolated-stack/` after verification.
- B6 storage acceptance (`Invoke-B45Acceptance.ps1 -B6Storage`) needs production previews with service workers instead of dev servers: POS `npx vite preview --host 127.0.0.1 --port 2031 --strictPort` and Pinoy One `npx vite preview --host 127.0.0.1 --port 2130 --strictPort`, each with the proxy variables of sections 11 and 12, plus a POS preview on 4231 so Playwright reuses it. Build with `VITE_PINOY_ONE_ORIGIN` / `VITE_PINOY_BUSINESS_ORIGIN` set when the handoff tests run too. The upgrade test rebuilds the served POS `dist`.

### Browser storage isolation (B6, `integration/b6-storage`)

Each app owns only its named service worker, caches, IndexedDB databases and storage keys ([ownership table](architecture/application-ownership-and-dependency-boundaries.md#browser-storage-ownership-b6-integrationb6-storage)). Clearing site data, signing out or upgrading one app does not touch the other. Browsers may still evict storage under pressure; persistence is requested only when justified and is never guaranteed.

---

## Verification snapshot (documentation pass)

| Check | Result |
|---|---|
| `ExItS-SaaS` branch | `main` |
| `ExItS-Shadcn` branch | `feat/exits-shadcn-ui` |
| Worktree linkage | Both listed under `git worktree list` for ExItS-SaaS |
| `Start-LocalValidation` starts 2030? | **No** |
| `npm run dev:shadcn` → 2030? | **Yes** |
| Fast-local APIs | **5288** / **5290** |
| Current Personal UI | **2030** (protected) |
| Existing POS + legacy Personal UI | **5178** |
| Proposed 2032–2035 | Not verified as running |
| 2031 | B5 Web package dev server on `main`; runs only when started |
| 2130 | B4 Pinoy One dev server on `main` (temporary development port); runs only when started |
| LV React UI | **5177** |
| LV Personal Web 8094 | **Not in current stack catalog** (docs that still list it are outdated) |
