# B7.1 Consumer database foundation runbook

Use this only for disposable PostgreSQL 18 rehearsal. Do **not** target Local Validation (`15533`/`15534`), fast-local `5434`, protected 2030, or production.

## Safety

- Platform API remains the Personal HTTP host.
- Do not drop or migrate Platform `personal_*` tables.
- Do not apply these migrations to `exits_platform` or `exits_pos`.
- Do not commit passwords. Use process environment variables.

## Rehearsal

```powershell
dotnet test tests/ExItS.Consumer.IntegrationTests/ExItS.Consumer.IntegrationTests.csproj -c Release
```

The tests start disposable `postgres:18` containers, provision least-privilege roles, apply the Consumer baseline, roll back, re-apply, seed feature definitions, and rehearse backup/restore.

## Credentials

| Role | Purpose |
|---|---|
| `exits_consumer_owner` | DDL and migrations |
| `exits_consumer_app` | `SELECT`/`INSERT`/`UPDATE`/`DELETE` only |

Environment placeholders:

```text
EXITS_CONSUMER_DATABASE
EXITS_CONSUMER_OWNER_PASSWORD
EXITS_CONSUMER_APP_PASSWORD
```

## Backup

```powershell
pwsh -File ops/backup/Backup-ExItsDatabase.ps1 -DatabaseKind Consumer -OutputDirectory ops/backup/local -EnvironmentClassification Testing
```

Restore requires an independent Consumer target. Platform and POS dumps stay separate.

## Pool budget

Single host: Platform 32 + POS 48 + Consumer 16 = 96. Multi-replica hosts must divide `DatabasePool:ConsumerMaxPoolSize` (R-221).
