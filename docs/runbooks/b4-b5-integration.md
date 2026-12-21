# B4+B5 integration and rollback runbook

Pinoy One (B4, Consumer) and Pinoy Business POS Web (B5, Business) are integrated on
`integration/b4-b5`. This runbook covers the disposable verification stack, the real-browser
acceptance suite and rollback. It does not authorize a merge to `main`, a deployment, B6 or B7.

## Branch model

| Branch | Content |
| --- | --- |
| `feat/b5-pos-web` | Business application package (B5) |
| `feat/b4-pinoy-one-web` | Consumer application package (B4) |
| `fix/b4-consumer-integration` | Consumer corrections found during integration |
| `integration/b4-b5` | Both packages, Business corrections, shared docs and test infrastructure |

Nothing on `main` depends on these branches. Merge to `main` needs owner approval.

## Disposable isolated stack

`tools/Start-IsolatedApplicationStack.ps1` starts one service per call, each in its own terminal.

| Service | Port | Notes |
| --- | --- | --- |
| `database` | 25571 | `postgres:18` container `exits-isolated-stack-pg` |
| `mail` | 25572 SMTP, 25573 UI | Mailpit container `exits-isolated-stack-mail` |
| `platform` | 6488 | Platform API, `Staging`, Local Validation seed |
| `pos` | 6490 | POS API, Web/PWA device policy (enforcement off) |
| `business-web` | 2031 | `http://pos.exits.localhost:2031` |

Pinoy One runs from its own package on 2130 with `EXITS_PLATFORM_API_PROXY_TARGET`,
`EXITS_POS_API_PROXY_TARGET`, `EXITS_ISOLATED_APP_HOSTS=one.exits.localhost` and
`VITE_PINOY_BUSINESS_ORIGIN=http://pos.exits.localhost:2031`.

Both APIs receive `ExItSApplicationHosts` for `one`, `pos` and `admin.exits.localhost`. The POS
API needs them too, otherwise POS→Platform forwarding loses the Business cookie (R-170).

The script refuses the protected ports (2030, 5177, 5178, 5195, 5288, 5290, 8025, 8090–8092,
8095, 15533, 15534). It never touches Local Validation containers or volumes. Generated passwords
and Data Protection keys stay in the ignored `.tmp-isolated-stack/` directory.

The POS API runs with `LocalValidation__Enabled=true`. Its database guard pins
`Host=127.0.0.1`/`localhost` to 15534 in that mode, so the script writes the loopback as `127.1`
to reach the disposable database on 25571 instead (R-176).

## Fixtures

```powershell
node tools/isolated-stack/b45-fixtures.mjs
```

The script is idempotent and uses supported APIs only. A Local Validation owner starts a Growth
trial business through Start a Business, completes the primary branch for pickup ordering,
registers a browser device, creates a register and a tracked product, invites a cashier by email
(accepted through the Mailpit token), links a Personal customer on Platform and in POS, and
creates one workplace invitation by ExItS ID. IDs go to `fixtures.json`; passwords stay in files.

## Acceptance

```powershell
.\tools\isolated-stack\Invoke-B45Acceptance.ps1              # Business only
.\tools\isolated-stack\Invoke-B45Acceptance.ps1 -CrossApp    # plus real Pinoy One on 2130
```

The suite has no route mocks. It skips unless the environment points at the disposable stack.

Login is limited to 200 per 15-minute fixed window per IP in Local Validation mode, and further
requests queue instead of failing (R-177). Agents sharing 127.0.0.1 share that budget. A sign-in
that hangs for 20–30 seconds means the window is exhausted; wait for it to reset.

## Teardown

Stop only the processes you started (6488, 6490, 2031 and any preview on 4231), then:

```powershell
.\tools\Start-IsolatedApplicationStack.ps1 -Service teardown
```

This removes the two disposable containers. Delete `.tmp-isolated-stack/` afterwards.

## Rollback

Before a merge to `main`, rollback means not merging `integration/b4-b5`. The B4 and B5
feature branches remain available unchanged.

After a merge to `main` and before any deployment:

1. Create revert commits on a branch for the integration merge commits. Do not rewrite history.
2. Confirm the revert removes only the two packages, the integration tooling under `tools/`,
   the B4/B5 documents and the three architecture-test adjustments.
3. Run `ExItS.ArchitectureTests` and push through normal review.

There is no data rollback. Neither package owns a database or a migration. Records created
through them are ordinary Platform and POS API records. Port 2030 and the combined client on 5178
keep working throughout, because neither stage replaced them.
