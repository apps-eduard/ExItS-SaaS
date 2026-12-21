# Pinoy One rollback runbook

B4 adds a new, self-contained frontend package. It does not modify the combined React package,
the protected 2030 implementation, any API, any migration or any database. Rollback is therefore
removal of the new package and its documents.

## Before merge

The work lives only on `feat/b4-pinoy-one-web` and the B4+B5 corrections branch
`fix/b4-consumer-integration`. To abandon it, do not merge either branch. Nothing on `main` depends
on them. To keep B4 but drop only the corrections, merge `feat/b4-pinoy-one-web` without the fix
branch; the corrections touch only the Pinoy One package and its documents.

## After merge, before any deployment

1. Create a revert commit on a branch. Do not rewrite history.

   ```powershell
   git revert --no-edit <B4 docs hash record> <B4 docs> <B4 tests> <B4 application>
   ```

2. Confirm the revert removes only:
   - `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`
   - `docs/architecture/stage-b4-pinoy-one-*.md`
   - `docs/runbooks/pinoy-one-launch.md`, `docs/runbooks/pinoy-one-rollback.md`
   - `docs/reports/STAGE-B4-pinoy-one-consumer-application.md`
3. Run the solution architecture tests and push the revert through the normal review flow.

Consumers keep using the protected 2030 implementation throughout, because B4 did not replace it.

## Local cleanup

- Stop any Vite process on 2130 or 4130.
- Remove `node_modules`, `dist`, `dev-dist`, `test-results` and `playwright-report` inside the
  package. All are ignored by Git.
- Remove any disposable verification container and evidence folders you created. Never remove the
  Local Validation containers or volumes.

## Data

There is no data rollback. Pinoy One has no database and writes no Personal data to the device;
the service worker caches only static assets. Records
created through it are ordinary Platform and POS API records, identical to those created from 2030.
