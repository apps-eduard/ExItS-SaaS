# Stage B7.3 — Dedicated Consumer API

| Field | Value |
|---|---|
| Status | Implemented on `feat/b73-consumer-api`. Stop for independent acceptance. Do not merge to `main`. |
| Date | 2026-12-24 |
| Foundation baseline | `580e33db7e06ed6050884667e68d17d41584280a` |
| Feature commit | `b173978d6ec12479f6748f8fc6ac8c4c590d967e` |
| Docs commit | `2b383e8b59f4918da3f4e402fb250c12b3ecf020` |
| Runtime cutover | Not authorized. Platform Personal runtime remains. |

## Delivered capability

- Owner-authorized foundation merge of B7.1.1 into `main`.
- Shared identity, authorization, financial, idempotency, and recovery contracts frozen for Agent 2.
- Dedicated Consumer API host using `ConsumerDbContext` and `ExItS_Consumer`.
- Consumer-owned Personal operational routes with Platform introspection and fail-closed authorization.
- Reminder/todo workers with durable leases and duplicate-delivery protection.
- Dashboard composition from Consumer aggregates. Orders remain unavailable until a later POS composition package.
- Account lifecycle reports Platform login authority, retained Consumer rows, and no cascade delete.

## Explicit exclusions

Runtime cutover, Pinoy One base-URL switch, Platform `personal_*` map removal, Agent 2 saga/outbox work, Local Validation mutation, protected 2030 changes, Design System integration, Capacitor, and offline checkout.

## Persistence

Migration `20261224132237_AddConsumerWorkerLeases` adds reminder/todo lease columns, todo reminder attempt count, and unique `delivery_key`. Production APIs must not migrate on startup. Migrations still run as the owner role.

## Verification

- `dotnet restore ExItS.slnx`: PASS.
- `dotnet build ExItS.slnx -c Release --no-incremental`: **0 errors, 110 warnings**.
- Solution Release tests: LocalValidation.Supervisor **3/3**, Deployment **41/41**, PinoyPawnManager.Unit **5/5**, PinoyLoanManager.Unit **13/13**, ApiClient **67/67**, Platform.Unit **1,490/1,490**, PinoyBusinessPOS.Unit **2,354/2,354**, ArchitectureTests **238/238**, PinoyBuyNowPayLater.Unit **70/70**, BackupRestore **14/14**, Consumer.IntegrationTests **16/16** (`postgres:18`), Platform.IntegrationTests **460/460**, PinoyBusinessPOS.IntegrationTests **569/570** under parallel host load; isolated rerun of `Fifty_simultaneous_same_sku_checkouts_with_reduced_pos_pool_conserve_stock_and_receipts` **1/1** and `AddPosCashierShiftsMigrationTests` **1/1**.
- Live disposable PostgreSQL **18.4**: owner provision, migrate, rollback to `20261224082046_AddConsumerSupportingIndexes`, and reapply `20261224132237_AddConsumerWorkerLeases` PASS; 21 personal tables; 0 cross-owner FKs.
- Portfolio independence: `SourceTreeStructureArchitectureTests` and `ConsumerApiArchitectureTests` PASS; no foreign nested product tree.

## Security limitations

Development-stage Consumer API is not production-secure. Platform remains the session authority. A published organization-existence route is not frozen; block writes fail closed when Platform lookup is unavailable and otherwise store an opaque organization id. Worker delivery skips missing Consumer profiles; Platform disable confirmation for workers still needs a later authorized identity lookup.

## Next

Independent acceptance of B7.3. Do not merge B7.3 into `main`. Do not cut over runtime.
