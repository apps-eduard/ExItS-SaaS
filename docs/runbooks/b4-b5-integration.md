# B4+B5 integration and rollback runbook

Pinoy One (B4, Consumer) and Pinoy Business POS Web (B5, Business) were integrated on
`integration/b4-b5` and merged into `main` on 2026-12-22. This runbook covers the disposable
verification stack, the real-browser acceptance suite and rollback. It does not authorize a
deployment, production cutover, B6 or B7.

## Branch model

| Branch | Content |
| --- | --- |
| `feat/b5-pos-web` | Business application package (B5) |
| `feat/b4-pinoy-one-web` | Consumer application package (B4) |
| `fix/b4-consumer-integration` | Consumer corrections found during integration |
| `integration/b4-b5` | Both packages, Business corrections, shared docs and test infrastructure |

`integration/b4-b5` was merged into `main` on 2026-12-22 by owner-authorized fast-forward to
`fae14864f` (previous `main` `52aaea41f`). The branches and their worktrees are kept unchanged.

## Disposable isolated stack

`tools/Start-IsolatedApplicationStack.ps1` starts one service per call, each in its own terminal.

| Service | Port | Notes |
| --- | --- | --- |
| `database` | 25571 | `postgres:18` container `exits-isolated-stack-pg` |
| `mail` | 25572 SMTP, 25573 UI | Mailpit container `exits-isolated-stack-mail` |
| `platform` | 6488 | Platform API, `Staging`, Local Validation seed |
| `pos` | 6490 | POS API, verified disposable database; Web/PWA device policy unless `-EnforceDeviceAuthorization` |
| `business-web` | 2031 | `http://pos.exits.localhost:2031` |

Pinoy One runs from its own package on 2130 with `EXITS_PLATFORM_API_PROXY_TARGET`,
`EXITS_POS_API_PROXY_TARGET`, `EXITS_ISOLATED_APP_HOSTS=one.exits.localhost` and
`VITE_PINOY_BUSINESS_ORIGIN=http://pos.exits.localhost:2031`.

Both APIs receive `ExItSApplicationHosts` for `one`, `pos` and `admin.exits.localhost`. The POS
API needs them too, otherwise POS→Platform forwarding loses the Business cookie (R-170).

The script refuses the protected ports (2030, 5177, 5178, 5195, 5288, 5290, 8025, 8090–8092,
8095, 15533, 15534). It never touches Local Validation containers or volumes. Generated passwords
and Data Protection keys stay in the ignored `.tmp-isolated-stack/` directory.

### Disposable database identity (R-176)

The POS API runs with `LocalValidation__Enabled=true`, whose guard pins every loopback spelling
(`127.0.0.1`, `localhost`, `127.1`, `::1`) to 15534. The isolated stack does not work around that
guard. It declares an explicit development-only disposable database instead:

- `database` starts the container with the label `exits.isolated-stack=<prefix>`, records its id
  in `.tmp-isolated-stack/database-container-id`, creates the POS database owned by the stack
  role, and comments it `exits-disposable-stack:v1;container=<id>;marker=<generated>`.
- `pos` confirms with `docker inspect` that the container id, label and single `127.0.0.1:25571`
  port binding match, then passes `DisposableDatabase__Enabled`, `ContainerId`, `Marker`, `Port`,
  `Database` and `Owner` with `Host=127.0.0.1`.
- At startup the POS API refuses the mode in Production or without Local Validation. It then refuses
  a reserved port (5432–5434, 15533, 15534), a shared database name, a `postgres` owner, any host
  other than one loopback, or a connection string that disagrees with the declared values. Finally
  it connects and refuses the database unless its owner and comment match the declared container and
  marker. An unreachable database is refused as well.

Without `DisposableDatabase__Enabled`, the Local Validation rule applies unchanged.

### Device authorization (R-174)

`pos` keeps the Web/PWA policy (`PosDeviceAuthorization__EnforcementEnabled=false`) by default.
`-EnforceDeviceAuthorization` turns enforcement on for the disposable stack only. The POS API
forwards the caller's own Platform session to Platform device authorization as
`Authorization: PlatformSession`; browser cookies are never forwarded.

## Fixtures

```powershell
node tools/isolated-stack/b45-fixtures.mjs
```

Start `platform` once per stack. Every Platform start runs the Local Validation `Full` seed, whose
single-scope reconcile revokes the seeded owner's membership in the fixture business; after a
restart the owner sees no business and a fixture rerun fails with a slug conflict. Restarting `pos`
or `business-web` is safe. To pick up Platform code changes, tear down and start a fresh stack.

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

Device authorization runs the R-174 spec instead of the acceptance suite:

```powershell
.\tools\isolated-stack\Invoke-B45Acceptance.ps1 -DeviceEnforcement enabled   # pos started with -EnforceDeviceAuthorization
.\tools\isolated-stack\Invoke-B45Acceptance.ps1 -DeviceEnforcement disabled  # default Web/PWA policy
```

With enforcement on, the registered device checks out; an unregistered and a revoked device
(revoked through the owner's password step-up) get a 403 device code from Platform. With it off, an
unregistered browser still checks out. In both modes Consumer and Platform Admin sessions are refused
on the Business host.

### B6 storage acceptance

```powershell
.\tools\isolated-stack\Invoke-B45Acceptance.ps1 -B6Storage                 # cross-app storage, sign-out, clear, upgrade
.\tools\isolated-stack\Invoke-B45Acceptance.ps1 -Grep "B6: a lost checkout" # lost checkout response, real POS API
```

`-B6Storage` needs both apps as production previews with service workers (POS on 2031 and 4231, Pinoy One on 2130; see [development environments](../development-environments.md) section 13). It rebuilds the served POS `dist` once to publish a real update. On this stack, confirm the Platform API connects only to the disposable container (R-179): its established connections must all go to 25571.

Login is limited to 200 per 15-minute fixed window per IP in Local Validation mode. An exhausted
budget returns 429 with `Retry-After` at once (R-177); agents sharing 127.0.0.1 share that budget.

## Teardown

Stop only the processes you started (6488, 6490, 2031 and any preview on 4231), then:

```powershell
.\tools\Start-IsolatedApplicationStack.ps1 -Service teardown
```

This removes the two disposable containers. Delete `.tmp-isolated-stack/` afterwards.

## Rollback

B4+B5 is on `main` (fast-forward `52aaea41f..fae14864f`); nothing has been deployed. To roll back
before any deployment:

1. Create revert commits on a branch for the commits to undo. Do not reset or rewrite history.
2. Choose the scope deliberately. The range also carries the R-173, R-174, R-176 and R-177 fixes
   and the ExItS Premium retirement. To remove only the applications, revert the B4 and B5 merge
   commits (`272868f97`, `572336ab4`, `e0ac7f0a5`) and the integration tooling. Keep the fixes
   unless they are the cause.
3. Run the Release build, `ExItS.ArchitectureTests` and the affected suites, then push through
   normal review.

There is no data rollback. Neither package owns a database or a migration. Records created
through them are ordinary Platform and POS API records. Port 2030 and the combined client on 5178
and 5177 keep working throughout, because neither stage replaced them.
