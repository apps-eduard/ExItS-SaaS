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
  [string]$ContainerPrefix = 'exits-isolated-stack'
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

function Get-StateSecret([string]$Name) {
  $path = Join-Path $StateDirectory $Name
  if (-not (Test-Path $path)) {
    $chars = (48..57) + (65..90) + (97..122)
    $value = -join ($chars | Get-Random -Count 24 | ForEach-Object { [char]$_ })
    [IO.File]::WriteAllText($path, $value)
  }
  return (Get-Content $path -Raw).Trim()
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
    docker run -d --name $dbContainer -e POSTGRES_USER=$dbUser -e "POSTGRES_PASSWORD=$password" `
      -e POSTGRES_DB=$platformDb -p "127.0.0.1:${DatabasePort}:5432" postgres:18 | Out-Null
    for ($i = 0; $i -lt 60; $i++) {
      docker exec $dbContainer pg_isready -U $dbUser -d $platformDb 2>$null | Out-Null
      if ($LASTEXITCODE -eq 0) { break }
      Start-Sleep -Seconds 1
    }
    docker exec $dbContainer psql -U $dbUser -d $platformDb -c "CREATE DATABASE $posDb;" | Out-Null
    Write-Host "PostgreSQL ready on 127.0.0.1:$DatabasePort ($platformDb, $posDb)."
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
    $env:ASPNETCORE_URLS = "http://127.0.0.1:$PosPort"
    # PosDevelopmentEnvironment pins Host=127.0.0.1/localhost to the Local Validation DB (15534) in this mode.
    # 127.1 is the same loopback written differently so the disposable DB is used instead; it never reaches 15534.
    $env:ConnectionStrings__PosDatabase = "Host=127.1;Port=$DatabasePort;Database=$posDb;Username=$dbUser;Password=$password"
    $env:LocalValidation__Enabled = 'true'
    $env:LocalValidation__PlatformApiBaseUrl = "http://127.0.0.1:$PlatformPort"
    $env:PlatformAuth__BaseUrl = "http://127.0.0.1:$PlatformPort"
    # Web/PWA policy (POS-PWA-OPTIONAL-DEVICE-REGISTRATION-01), same as Start-LocalValidation.ps1.
    $env:PosDeviceAuthorization__EnforcementEnabled = 'false'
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
