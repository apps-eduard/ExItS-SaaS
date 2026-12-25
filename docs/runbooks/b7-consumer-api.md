# B7.3 dedicated Consumer API runbook

Use disposable PostgreSQL 18 only. Do **not** target Local Validation (`15533`/`15534`), fast-local `5434`, protected 2030, 5178, or production.

## Safety

- Platform API remains the live Personal HTTP host.
- Do not point Pinoy One at the Consumer API.
- Do not apply Consumer migrations on API startup.
- Do not commit connection strings or passwords.
- `6491` is a disposable B7.3 verification port. It is not a reserved environment port.

## Configure

Required settings:

```text
ConnectionStrings:ConsumerDatabase
PlatformAuth:BaseUrl
Consumer:MigrateOnStartup=false
DatabasePool:ConsumerMaxPoolSize=12
ConsumerWorkers:Enabled=true
ConsumerWorkflows:BaseUrl   # Platform only; enables the authenticated Consumer workflow bridge
PlatformAuth:InternalServiceToken
PlatformAuth:InternalServiceTokenPrevious
```

Apply migrations first with `ExItS.ConsumerDatabase.Cli` as the owner role. See [B7.1 foundation runbook](b7-consumer-database-foundation.md).

## Verify

```powershell
dotnet test tests/ExItS.Consumer.IntegrationTests/ExItS.Consumer.IntegrationTests.csproj -c Release
dotnet test tests/ExItS.ArchitectureTests/ExItS.ArchitectureTests.csproj -c Release --filter "FullyQualifiedName~Consumer"
```

Health: `GET /health` and `GET /health/ready`. Ready checks `exits_consumer`.

## Secrets and backup

Keep Platform and Consumer secrets separate. Backup kind remains `Consumer` / `EXITS_CONSUMER_DATABASE`. Restore still auto-validates Consumer tables and supporting indexes.
