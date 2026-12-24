# B7.1 Consumer database foundation runbook

Use this only for disposable PostgreSQL 18 rehearsal. Do **not** target Local Validation (`15533`/`15534`), fast-local `5434`, protected 2030, or production.

## Safety

- Platform API remains the Personal HTTP host.
- Do not drop or migrate Platform `personal_*` tables.
- Do not apply these migrations to `exits_platform` or `exits_pos`.
- Do not commit passwords. Use process environment variables.
- Apply migrations as `exits_consumer_owner`. Do not use the application, backup, or unrestricted admin role.

## Rehearsal

```powershell
dotnet test tests/ExItS.Consumer.IntegrationTests/ExItS.Consumer.IntegrationTests.csproj -c Release
```

The tests start disposable `postgres:18` containers, provision least-privilege owner/app/backup roles, apply the Consumer baseline as owner, assert the nine supporting indexes, roll back, re-apply, seed feature definitions, deny unauthorized operations, and rehearse backup/restore with automatic Consumer validation.

## Credentials

| Role | Purpose |
|---|---|
| `exits_consumer_owner` | DDL and migrations |
| `exits_consumer_app` | `SELECT`/`INSERT`/`UPDATE`/`DELETE` on Consumer tables; no migration-history DML |
| `exits_consumer_backup` | `CONNECT` and `SELECT` only |

Environment placeholders:

```text
EXITS_CONSUMER_DATABASE
EXITS_CONSUMER_OWNER_PASSWORD
EXITS_CONSUMER_APP_PASSWORD
EXITS_CONSUMER_BACKUP_PASSWORD
CONSUMER_DATABASE
```

Design-time `dotnet ef` requires `CONSUMER_DATABASE`. There is no default host or port.

## Provision

```powershell
pwsh -File ops/consumer/Initialize-ConsumerDatabase.ps1 -AdminConnectionString $env:EXITS_CONSUMER_ADMIN_DATABASE -ApplyMigrations
```

The script refuses reserved ports, calls `ExItS.ConsumerDatabase.Cli`, and applies migrations through the owner connection string.

## Backup

```powershell
pwsh -File ops/backup/Backup-ExItsDatabase.ps1 -DatabaseKind Consumer -OutputDirectory ops/backup/local -EnvironmentClassification Testing
```

Restore requires an independent Consumer target. `PostgreSqlBackupService.RestoreAsync` automatically runs `ValidateConsumerAsync` after a Consumer restore. Platform and POS dumps stay separate.

After rollback/re-apply, re-run clean initialization so the two feature-definition seed rows are restored. Migrations restore schema only.

## Pool budget

Single shared host, one replica of each API: Platform **24** + POS **32** + Consumer **12** = **68** of **97** usable connections. Headroom **29**. Reserve at least **10** usable connections for maintenance. Multi-replica hosts must divide pools, budget workers, or use PgBouncer / separate database hosts (R-221). Validate with `PortfolioConnectionPoolBudget`.
