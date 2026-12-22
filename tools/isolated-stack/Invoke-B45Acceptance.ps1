#Requires -Version 5.1
<#
.SYNOPSIS
  Runs the B4+B5 real-browser acceptance suite against the disposable isolated stack.
.DESCRIPTION
  Reads fixture IDs and generated passwords from the ignored state directory written by
  tools/Start-IsolatedApplicationStack.ps1 and tools/isolated-stack/b45-fixtures.mjs.
  Secrets are passed through environment variables only and are never printed.
  -CrossApp also runs the Pinoy One tests; Pinoy One must already be serving on 2130.
  -DeviceEnforcement runs the R-174 device-authorization spec instead. Pass 'enabled' when the POS API
  was started with -EnforceDeviceAuthorization and 'disabled' for the default Web/PWA policy.
  -B6Storage runs the B6 cross-application storage spec. Both apps must be served as production
  previews with service workers (POS on 2031, Pinoy One on 2130).
#>
param(
  [string]$Grep = '',
  [switch]$CrossApp,
  [switch]$B6Storage,
  [ValidateSet('', 'enabled', 'disabled')]
  [string]$DeviceEnforcement = '',
  [string]$StateDirectory = ''
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
if (-not $StateDirectory) { $StateDirectory = Join-Path $repoRoot '.tmp-isolated-stack' }
$fixturesFile = Join-Path $StateDirectory 'fixtures.json'
if (-not (Test-Path $fixturesFile)) { throw "Run tools/isolated-stack/b45-fixtures.mjs first ($fixturesFile is missing)." }

$fx = Get-Content $fixturesFile -Raw | ConvertFrom-Json
$env:POS_WEB_E2E_BASE_URL = 'http://pos.exits.localhost:2031'
$env:B45_PLATFORM_API = 'http://127.0.0.1:6488'
$env:B45_POS_API = 'http://127.0.0.1:6490'
$env:B45_PASSWORD = (Get-Content (Join-Path $StateDirectory 'shared-test-password') -Raw).Trim()
$env:B45_OWNER = $fx.consumerOwner.username
$env:B45_CASHIER_LOGIN = $fx.cashier.staffLogin
$env:B45_CASHIER_PASSWORD = (Get-Content (Join-Path $StateDirectory 'cashier-password') -Raw).Trim()
$env:B45_ORG_ID = $fx.organizationId
$env:B45_BRANCH_ID = $fx.branch.id
$env:B45_PRODUCT_ID = $fx.product.id
$env:B45_TRANSFER_LOOKUP_ID = $fx.workplaceInvitation.targetPublicUserId
if ($CrossApp -or $B6Storage) {
  $env:B45_PINOY_ONE_ORIGIN = 'http://one.exits.localhost:2130'
} else {
  Remove-Item Env:B45_PINOY_ONE_ORIGIN -ErrorAction SilentlyContinue
}

$spec = 'e2e/b45-business-acceptance.spec.ts'
if ($B6Storage) {
  $spec = 'e2e/b6-cross-app-storage.spec.ts'
  $env:B6_UPGRADE_REBUILD = '1'
} elseif ($DeviceEnforcement) {
  $spec = 'e2e/b45-device-enforcement.spec.ts'
  $env:B45_DEVICE_ENFORCEMENT = $DeviceEnforcement
  $env:B45_INSTALLATION_DEVICE_ID = $fx.installationDeviceId
  $env:B45_ADMIN = 'olivia.mendoza'
}

Set-Location (Join-Path $repoRoot 'src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.Web')
$playwrightArgs = @('playwright', 'test', $spec, '--workers=1', '--reporter=list', '--output=e2e/artifacts/b45')
if ($Grep) { $playwrightArgs += @('--grep', $Grep) }
npx @playwrightArgs
exit $LASTEXITCODE
