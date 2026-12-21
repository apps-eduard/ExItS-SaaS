<#
.SYNOPSIS
  Disposable isolated-host stack for Pinoy One (Consumer) and Pinoy Business (Business) development.

.DESCRIPTION
  Starts one service per call so each can run in its own terminal:
    database      disposable PostgreSQL container (synthetic data only)
    mail          disposable Mailpit container
    platform      Platform API (Local Validation synthetic seed)
    pos           POS API
    business-web  Pinoy Business Web dev server on pos.exits.localhost
    teardown      removes the two containers created by this script

  Both APIs register the same ExItSApplicationHosts (Consumer, Business, Admin). The POS API needs
  the Business host too: without it the Business session cookie is not mapped for POS -> Platform
  calls and Sell reports "Branch unavailable" (R-170).

  The POS API runs in Local Validation mode against an explicitly declared disposable database
  (DisposableDatabase__*): the container's ID, label and 127.0.0.1 binding are checked here, and the
  API verifies the ownership marker written onto the database at creation (R-176).

  Passwords are generated into -StateDirectory (default .tmp-isolated-stack, git-ignored) and are
  never printed. The script refuses protected and Local Validation ports and never touches
  existing databases. Run `dotnet build` for both APIs first.
#>
param(
  [Parameter(Mandatory = $true)]
  [ValidateSet('database', 'mail', 'platform', 'pos', 'business-web', 'teardown')]
  [string]$Service,
  [string]$StateDirectory = '',
  [int]$DatabasePort = 25571,
  [int]$SmtpPort = 25572,
  [int]$MailUiPort = 25573,
  [int]$PlatformPort = 6488,
  [int]$PosPort = 6490,
  [int]$BusinessWebPort = 2031,
  [int]$ConsumerWebPort = 2130,
  [string]$ConsumerHost = 'one.exits.localhost',
  [string]$BusinessHost = 'pos.exits.localhost',
  [string]$AdminHost = 'admin.exits.localhost',
  [string]$ContainerPrefix = 'exits-isolated-stack',
  # Opt-in for device-authorization verification only; the default keeps the Web/PWA policy (off).
  [switch]$EnforceDeviceAuthorization
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not $StateDirectory) { $StateDirectory = Join-Path $repoRoot '.tmp-isolated-stack' }

$protectedPorts = @(2030, 5177, 5178, 5195, 5288, 5290, 8025, 8090, 8091, 8092, 8095, 15533, 15534)
foreach ($port in @($DatabasePort, $SmtpPort, $MailUiPort, $PlatformPort, $PosPort, $BusinessWebPort)) {
  if ($protectedPorts -contains $port) {
    throw "Port $port is protected or belongs to Local Validation. Choose an unused loopback port."
  }
}

New-Item -ItemType Directory -Force -Path $StateDirectory | Out-Null

function Get-StateSecret([string]$Name, [int]$Length = 24) {
  $path = Join-Path $StateDirectory $Name
  if (-not (Test-Path $path)) {
    $chars = (48..57) + (65..90) + (97..122)
    $value = -join (1..$Length | ForEach-Object { [char]($chars | Get-Random) })
    [IO.File]::WriteAllText($path, $value)
  }
  return (Get-Content $path -Raw).Trim()
}

# The POS API accepts the disposable database only when its declared container ID, owner and marker match the
# marker stored on the database itself (PosDisposableDatabaseGuard). This checks the container side first.
function Assert-DisposableDatabaseContainer {
  $idPath = Join-Path $StateDirectory 'database-container-id'
  if (-not (Test-Path $idPath)) { throw "No disposable database recorded in $StateDirectory. Run -Service database first." }
  $expectedId = (Get-Content $idPath -Raw).Trim()
  $inspect = docker inspect $dbContainer 2>$null | ConvertFrom-Json
  if (-not $inspect) { throw "Disposable database container $dbContainer is not running." }
  if ($inspect[0].Id -ne $expectedId) { throw "Container $dbContainer is not the disposable database this stack created." }
  if ($inspect[0].Config.Labels.'exits.isolated-stack' -ne $ContainerPrefix) { throw "Container $dbContainer lacks the isolated-stack label." }
  $binding = @($inspect[0].HostConfig.PortBindings.'5432/tcp')
  if ($binding.Count -ne 1 -or $binding[0].HostIp -ne '127.0.0.1' -or $binding[0].HostPort -ne "$DatabasePort") {
    throw "Container $dbContainer must publish PostgreSQL only on 127.0.0.1:$DatabasePort."
  }
  return $expectedId
}

$dbContainer = "$ContainerPrefix-pg"
$mailContainer = "$ContainerPrefix-mail"
$dbUser = 'exits_isolated'
$platformDb = 'exits_platform_isolated'
$posDb = 'exits_pos_isolated'
$allowedHosts = "127.0.0.1;localhost;$ConsumerHost;$BusinessHost;$AdminHost"
$consumerOrigin = "http://${ConsumerHost}:$ConsumerWebPort"
$businessOrigin = "http://${BusinessHost}:$BusinessWebPort"

function Set-ApplicationHosts {
  $env:ExItSApplicationHosts__Consumer__0 = $ConsumerHost
  $env:ExItSApplicationHosts__Business__0 = $BusinessHost
  $env:ExItSApplicationHosts__Admin__0 = $AdminHost
  $env:AllowedHosts = $allowedHosts
  $env:Security__EnforceHttps = 'false'
  $env:ASPNETCORE_ENVIRONMENT = 'Staging'
}

switch ($Service) {
  'database' {
    $password = Get-StateSecret 'database-password'
    $containerId = docker run -d --name $dbContainer --label "exits.isolated-stack=$ContainerPrefix" `
      -e POSTGRES_USER=$dbUser -e "POSTGRES_PASSWORD=$password" `
      -e POSTGRES_DB=$platformDb -p "127.0.0.1:${DatabasePort}:5432" postgres:18
    if ($LASTEXITCODE -ne 0) { throw "Could not start $dbContainer." }
    [IO.File]::WriteAllText((Join-Path $StateDirectory 'database-container-id'), $containerId.Trim())
    for ($i = 0; $i -lt 60; $i++) {
      docker exec $dbContainer pg_isready -U $dbUser -d $platformDb 2>$null | Out-Null
      if ($LASTEXITCODE -eq 0) { break }
      Start-Sleep -Seconds 1
    }
    $marker = Get-StateSecret 'database-marker' 40
    docker exec $dbContainer psql -U $dbUser -d $platformDb -c "CREATE DATABASE $posDb OWNER $dbUser;" | Out-Null
    docker exec $dbContainer psql -U $dbUser -d $platformDb -c `
      "COMMENT ON DATABASE $posDb IS 'exits-disposable-stack:v1;container=$($containerId.Trim());marker=$marker';" | Out-Null
    Write-Host "PostgreSQL ready on 127.0.0.1:$DatabasePort ($platformDb, $posDb) with ownership marker."
  }
  'mail' {
    docker run -d --name $mailContainer -p "127.0.0.1:${SmtpPort}:1025" -p "127.0.0.1:${MailUiPort}:8025" `
      axllent/mailpit:v1.21 | Out-Null
    Write-Host "Mailpit SMTP 127.0.0.1:$SmtpPort, UI http://127.0.0.1:$MailUiPort"
  }
  'platform' {
    Set-ApplicationHosts
    $password = Get-StateSecret 'database-password'
    $env:ASPNETCORE_URLS = "http://127.0.0.1:$PlatformPort"
    $env:ConnectionStrings__PlatformDatabase = "Host=127.0.0.1;Port=$DatabasePort;Database=$platformDb;Username=$dbUser;Password=$password"
    $env:LocalValidation__Enabled = 'true'
    $env:LocalValidation__SeedScope = 'Full'
    $env:LocalValidation__PurgeTransactionalOnSeed = 'false'
    $env:LocalValidation__SharedPassword = Get-StateSecret 'shared-test-password'
    $env:PlatformEmail__SmtpHost = '127.0.0.1'
    $env:PlatformEmail__SmtpPort = "$SmtpPort"
    $env:PlatformEmail__UseSsl = 'false'
    $env:PlatformEmail__FromAddress = 'noreply@isolated.exits.localhost'
    $env:PlatformEmail__FromDisplayName = 'ExItS isolated stack'
    $env:PlatformEmail__AdminPublicBaseUrl = "http://${AdminHost}:5195"
    $env:PlatformEmail__PinoyLoanManagerPublicBaseUrl = $businessOrigin
    $env:PlatformEmail__PinoyBusinessPosPublicBaseUrl = $businessOrigin
    $env:PlatformEmail__AllowHttpLoopbackPublicUrls = 'true'
    $env:DataProtection__KeysPath = Join-Path $StateDirectory 'dpkeys'
    $env:Cors__AllowedOrigins__0 = $businessOrigin
    $env:Cors__AllowedOrigins__1 = $consumerOrigin
    Set-Location $repoRoot
    dotnet run --no-build --no-launch-profile --project src\Platform\ExItS.Platform.Api\ExItS.Platform.Api.csproj
  }
  'pos' {
    Set-ApplicationHosts
    $password = Get-StateSecret 'database-password'
    $containerId = Assert-DisposableDatabaseContainer
    $env:ASPNETCORE_URLS = "http://127.0.0.1:$PosPort"
    $env:ConnectionStrings__PosDatabase = "Host=127.0.0.1;Port=$DatabasePort;Database=$posDb;Username=$dbUser;Password=$password"
    $env:DisposableDatabase__Enabled = 'true'
    $env:DisposableDatabase__ContainerId = $containerId
    $env:DisposableDatabase__Marker = Get-StateSecret 'database-marker' 40
    $env:DisposableDatabase__Port = "$DatabasePort"
    $env:DisposableDatabase__Database = $posDb
    $env:DisposableDatabase__Owner = $dbUser
    $env:LocalValidation__Enabled = 'true'
    $env:LocalValidation__PlatformApiBaseUrl = "http://127.0.0.1:$PlatformPort"
    $env:PlatformAuth__BaseUrl = "http://127.0.0.1:$PlatformPort"
    # Web/PWA policy (POS-PWA-OPTIONAL-DEVICE-REGISTRATION-01), same as Start-LocalValidation.ps1.
    $env:PosDeviceAuthorization__EnforcementEnabled = if ($EnforceDeviceAuthorization) { 'true' } else { 'false' }
    $env:Cors__AllowedOrigins__0 = $businessOrigin
    Set-Location $repoRoot
    dotnet run --no-build --no-launch-profile --project src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.Api\ExItS.PinoyBusinessPOS.Api.csproj
  }
  'business-web' {
    $env:EXITS_PLATFORM_API_PROXY_TARGET = "http://127.0.0.1:$PlatformPort"
    $env:EXITS_POS_API_PROXY_TARGET = "http://127.0.0.1:$PosPort"
    $env:EXITS_ISOLATED_APP_HOSTS = $BusinessHost
    $env:VITE_PINOY_ONE_ORIGIN = $consumerOrigin
    $env:POS_DEV_PORT = "$BusinessWebPort"
    Set-Location (Join-Path $repoRoot 'src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.Web')
    npm run dev
  }
  'teardown' {
    foreach ($name in @($dbContainer, $mailContainer)) {
      docker rm -f $name 2>$null | Out-Null
    }
    Write-Host "Removed $dbContainer and $mailContainer. Stop the API and Vite processes in their terminals."
  }
}
