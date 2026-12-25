# ExItS SaaS

Multi-product SaaS platform for shared identity, subscriptions, and entitlements, with PinoyBusinessPOS as the first retail product.

**Session entry point:** [`PROJECT_STATE.md`](PROJECT_STATE.md). Read that file first, then only the documents required by the current task.

## Overview

ExItS is an independent multi-product portfolio. Shared commercial and identity capabilities live on the **Platform**. Product-specific operations and data stay inside each product.

| Surface | Responsibility |
|---|---|
| **ExItS Platform** | Identity, organizations, plans, subscriptions, entitlements, Platform Admin, audit |
| **PinoyBusinessPOS** | Retail POS operations (catalog, sales, inventory, credit/utang, offline, mobile/web) |
| **PinoyLoanManager** | Independent lending product (separate subscription) |
| **PinoyPawnManager** | Independent pawn/custody product — **PPM-01 scaffold only** (no operational pawn domain yet) |
| **Pinoy One Web** | Independent Consumer application (`src/Consumer/PinoyOne/ExItS.PinoyOne.Web`, temporary development port 2130). Personal Finance is a Consumer domain. |
| **Pinoy Business POS Web** | Independent Business-only POS application (`src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`, port 2031) |
| **Legacy combined React client** | Combined Personal, Organization and POS (`ExItS.PinoyBusinessPOS.React`, 5178 fast-local, 5177 Local Validation). Kept as the rollback path until Stage B8. See [`PROJECT_STATE.md`](PROJECT_STATE.md). |

Platform and product databases are separate authorities. There are no cross-database foreign keys or joins. Authorization and entitlements are explicit; product operational data never becomes Platform data.

## Current Status

| Area | Status |
|---|---|
| Development | Active |
| Current delivery focus | Historical Phase 29 remains Open / Partial Closeout. Current architecture workstream: Stage B. B0–B6 are complete: B3 session isolation, independent Consumer and Business apps merged into `main` on 2026-12-22, and B6 storage/PWA isolation formally closed on 2026-12-23. Dedicated Consumer database separation is mandatory before production; B7.1.1 foundation is on `main`, B7.5 combined Consumer architecture is on `integration/b75-consumer-combined`, and runtime cutover is not authorized. Production cutover is pending. See [`PROJECT_STATE.md`](PROJECT_STATE.md). |
| Current Personal | Port **2030** (`ExItS-Shadcn`) is the protected legacy Consumer. 5178 legacy Personal must not replace it. Pinoy One on 2130 is the independent successor package. |
| Local Validation (host apps) | Available |
| Full Docker Local Validation | Available |
| Development PostgreSQL backup/restore | Proven |
| Production payment provider | Not enabled |
| Production Backup/Restore Proven | No |
| Production Ready | No |

Detailed status: [docs/portfolio-progress.md](docs/portfolio-progress.md)

## Architecture at a Glance

- **Boundaries:** Platform owns commercial/identity contracts; each product owns its operational domain and database.
- **Data:** Separate Platform and POS PostgreSQL authorities; tenant isolation enforced in application services.
- **Layering:** Domain → Application → Infrastructure → API/UI (no Infrastructure references from UI).
- **Clients:** React/TypeScript Web/PWA across Platform Admin (`ExItS.Platform.Admin.Web`), Consumer (`ExItS.PinoyOne.Web`), and Business POS (`ExItS.PinoyBusinessPOS.Web`, plus legacy rollback client `ExItS.PinoyBusinessPOS.React`). `.NET MAUI` and Blazor UI hosts are permanently decommissioned per Owner Architecture Decision ([ADR-024](docs/decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md), [MAUI Decommission Report](docs/reports/MAUI_DECOMMISSION_REPORT.md)).

Details: [Approved architecture](docs/engineering/approved-architecture-summary.md) · [Architecture](docs/engineering/architecture.md) · [Repository boundaries](docs/engineering/repository-boundaries.md)

## Technology

Verified from repository configuration:

| Area | Stack |
|---|---|
| Runtime | .NET SDK **10.0.302** (`global.json`) |
| Backend | ASP.NET Core, Entity Framework Core, Npgsql / PostgreSQL |
| Web UI | React + TypeScript Web/PWA ([ADR-024](docs/decisions/ADR-024-react-only-client-standard-and-legacy-ui-retirement.md)). |
| Mobile | React PWA (Capacitor reserved only if native packaging is separately authorized). `.NET MAUI` and `LocalStore` SQLite are permanently decommissioned. |
| Containers | Docker / Docker Compose |
| Tests | xUnit, Testcontainers (PostgreSQL) |

Solution entry point: [`ExItS.slnx`](ExItS.slnx)

## Repository Structure

```text
ExItS-SaaS/
├── ExItS.slnx
├── src/
│   ├── Platform/          # Platform domain, API, React Admin
│   ├── Consumer/          # Pinoy One Web (Consumer React/PWA)
│   ├── Products/          # PinoyBusinessPOS (API, Business Web, rollback React client, …)
│   └── Shared/            # BackupRestore, Deployment helpers
├── tests/
├── tools/                 # Local Validation launchers
├── deploy/docker/         # Compose, Dockerfiles, Local Validation docs
├── ops/                   # Backup and deploy operator scripts
└── docs/                  # Architecture, phases, reports, runbooks
```

## Local Development

**Preferred daily workflow** — Docker for PostgreSQL + Mailpit; application hosts under `dotnet watch`:

```powershell
.\tools\Start-LocalValidation.ps1 -PublicHost 100.120.79.81
```

Replace the host with your Tailscale or LAN address as needed. Omit `-PublicHost` for localhost-only.

Operator cheat sheets (Local Validation only, not Production):

- [Start / stop](Start-LocalValidation.md)
- [Reset users](Reset-LocalValidation.md)
- [Reset products / templates](Reset-Products-And-Business-Templates.md)
- [Workflow details](deploy/docker/README.local-validation-workflow.md)

## Full Docker Validation

Deployment-like validation with application containers (slower than host `dotnet watch`). Database volumes are preserved.

```powershell
# Reuse existing images
.\tools\Start-DockerLocalValidation.ps1 -PublicHost 100.120.79.81

# Rebuild application images
.\tools\Start-DockerLocalValidation.ps1 -PublicHost 100.120.79.81 -Build

# Rebuild without cache, then start
.\tools\Start-DockerLocalValidation.ps1 -PublicHost 100.120.79.81 -CleanBuild
```

Stop apps (keep infrastructure):

```powershell
.\tools\Stop-DockerLocalValidation.ps1
```

Do **not** use `docker compose down -v` for normal operation — that destroys database volumes.

## Build and Test

From the repository root:

```powershell
dotnet restore ExItS.slnx
dotnet build ExItS.slnx -c Release
dotnet test ExItS.slnx -c Release
```

## Documentation

| Topic | Link |
|---|---|
| Project state | [PROJECT_STATE.md](PROJECT_STATE.md) |
| Documentation home | [docs/index.md](docs/index.md) |
| Development environments | [docs/development-environments.md](docs/development-environments.md) |
| Portfolio progress | [docs/portfolio-progress.md](docs/portfolio-progress.md) |
| Phase roadmap | [docs/phases/README.md](docs/phases/README.md) |
| Work-package reports | [docs/reports/README.md](docs/reports/README.md) |
| Architecture | [docs/engineering/architecture.md](docs/engineering/architecture.md) |
| Security | [docs/engineering/security.md](docs/engineering/security.md) |
| Testing strategy | [docs/engineering/testing-strategy.md](docs/engineering/testing-strategy.md) |
| Local Validation | [deploy/docker/README.local-validation-workflow.md](deploy/docker/README.local-validation-workflow.md) |
| Production readiness | [docs/engineering/production-readiness-audit.md](docs/engineering/production-readiness-audit.md) |
| Contributing | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Security policy | [SECURITY.md](SECURITY.md) |

## Production Readiness

ExItS is **not** claimed as Production-ready. Production payment providers are not enabled, and Production backup/restore is not proven.

Authoritative assessment: [Production readiness audit](docs/engineering/production-readiness-audit.md)
