#Requires -Version 5.1
<#
.SYNOPSIS
  Start ExItS-Shadcn active UI development (Vite :2030 + host APIs :5288/:5290).

.DESCRIPTION
  Ensures Local Validation PostgreSQL (+ Mailpit) are up, starts Platform API :5288 and
  POS API :5290 when not already healthy, then starts React via npm run dev:shadcn on :2030.

  Does NOT start reference Vite :5178, Docker react-pos :5177, or Platform Admin.
  Does NOT stop unrelated services. Reuses healthy listeners. Reports port conflicts clearly.

.EXAMPLE
  cd C:\Users\speed\Desktop\ExItS-Shadcn
  .\tools\Start-ShadcnDev.ps1
#>
[CmdletBinding()]
param(
    [int]$PortWaitSeconds = 180
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'LocalValidation.stack.ps1')
. (Join-Path $PSScriptRoot 'LocalValidation.host-apps.ps1')
. (Join-Path $PSScriptRoot 'LocalDev.stack.ps1')

function Write-Step([string]$Message) { Write-Host "[shadcn-dev] $Message" -ForegroundColor Cyan }
function Write-Ok([string]$Message) { Write-Host "[shadcn-dev] OK  $Message" -ForegroundColor Green }
function Write-Note([string]$Message) { Write-Host "[shadcn-dev] NOTE $Message" -ForegroundColor Yellow }
function Write-Fail([string]$Message) { Write-Host "[shadcn-dev] FAIL $Message" -ForegroundColor Red }

function Import-DotEnv([string]$Path) {
    $map = @{}
    Get-Content -LiteralPath $Path | ForEach-Object {
        $line = $_.Trim()
        if ($line.Length -eq 0 -or $line.StartsWith('#')) { return }
        $idx = $line.IndexOf('=')
        if ($idx -lt 1) { return }
        $key = $line.Substring(0, $idx).Trim()
        $value = $line.Substring($idx + 1).Trim()
        if (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'"))) {
            $value = $value.Substring(1, $value.Length - 2)
        }
        $map[$key] = $value
    }
    return $map
}

function Require-EnvKey($Map, [string]$Key) {
    if (-not $Map.ContainsKey($Key) -or [string]::IsNullOrWhiteSpace([string]$Map[$Key]) -or ([string]$Map[$Key]).StartsWith('REPLACE_')) {
        throw "Set a real value for $Key in deploy/docker/.env.local-validation (not REPLACE_*)."
    }
}

function Get-ListeningOwner([int]$Port) {
    $conns = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
    if ($conns.Count -eq 0) { return $null }
    $procId = [int]$conns[0].OwningProcess
    $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
    $cmd = $null
    try {
        $cmd = (Get-CimInstance Win32_Process -Filter "ProcessId = $procId" -ErrorAction SilentlyContinue).CommandLine
    } catch { }
    return [pscustomobject]@{
        Port = $Port
        ProcessId = $procId
        ProcessName = if ($proc) { $proc.ProcessName } else { '?' }
        CommandLine = [string]$cmd
    }
}

function Test-HttpOk([string]$Uri) {
    try {
        $resp = Invoke-WebRequest -Uri $Uri -UseBasicParsing -TimeoutSec 5
        return ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 500)
    } catch {
        return $false
    }
}

function Assert-DockerAvailable {
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        throw 'Docker CLI not found. Install/start Docker Desktop.'
    }
    & docker info 1>$null 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Desktop is not available (docker info failed). Start Docker Desktop and retry.'
    }
}

function Add-CorsOrigin([System.Collections.Generic.List[string]]$Origins, [string]$Origin) {
    if ([string]::IsNullOrWhiteSpace($Origin)) { return }
    if ($Origin.Trim() -eq '*') { throw 'Shadcn dev refuses wildcard CORS.' }
    if (-not $Origins.Contains($Origin)) { $Origins.Add($Origin) }
}

function Resolve-ServiceReuseOrConflict {
    param(
        [Parameter(Mandatory)][int]$Port,
        [Parameter(Mandatory)][string]$Label,
        [Parameter(Mandatory)][string]$HealthUri
    )

    $owner = Get-ListeningOwner -Port $Port
    if ($null -eq $owner) {
        return [pscustomobject]@{ Action = 'start'; Owner = $null }
    }

    if (Test-HttpOk -Uri $HealthUri) {
        Write-Ok ("Reusing healthy {0} on :{1} (PID {2} {3})" -f $Label, $Port, $owner.ProcessId, $owner.ProcessName)
        return [pscustomobject]@{ Action = 'reuse'; Owner = $owner }
    }

    Write-Fail ("{0} port {1} is occupied but not healthy at {2}." -f $Label, $Port, $HealthUri)
    Write-Fail ("Process: {0} (PID {1})" -f $owner.ProcessName, $owner.ProcessId)
    if (-not [string]::IsNullOrWhiteSpace([string]$owner.CommandLine)) {
        Write-Fail ("Command: {0}" -f $owner.CommandLine)
    }
    throw ("Free port {0} or fix the existing {1}, then retry. This launcher does not stop unrelated processes and does not change ports." -f $Port, $Label)
}

Test-LocalDevPortsDoNotOverlapValidation

$repoRoot = Get-LocalValidationRepoRoot
$dockerDir = Join-Path $repoRoot 'deploy\docker'
$envFile = Join-Path $dockerDir $LocalValidationStack.EnvFileName
$composeFile = Join-Path $dockerDir $LocalValidationStack.ComposeFileName
if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Missing $envFile. Copy deploy/docker/.env.local-validation.example and fill REPLACE_* values. Do not commit that file."
}
$envMap = Import-DotEnv -Path $envFile
Require-EnvKey $envMap 'LOCAL_VALIDATION_PLATFORM_DB_USER'
Require-EnvKey $envMap 'LOCAL_VALIDATION_PLATFORM_DB_PASSWORD'
Require-EnvKey $envMap 'LOCAL_VALIDATION_POS_DB_USER'
Require-EnvKey $envMap 'LOCAL_VALIDATION_POS_DB_PASSWORD'
Require-EnvKey $envMap 'LOCAL_VALIDATION_SHARED_PASSWORD'

$platformDbPort = if ($envMap['LOCAL_VALIDATION_PLATFORM_DB_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_PLATFORM_DB_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultPlatformDbPort }
$posDbPort = if ($envMap['LOCAL_VALIDATION_POS_DB_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_POS_DB_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultPosDbPort }
$mailpitSmtpPort = if ($envMap['LOCAL_VALIDATION_MAILPIT_SMTP_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_MAILPIT_SMTP_HOST_PORT'] } else { 1025 }

$platformApiPort = [int]$LocalDevStack.PlatformApiPort
$posApiPort = [int]$LocalDevStack.PosApiPort
$shadcnReactPort = [int]$LocalDevStack.ShadcnReactPort
$referenceReactPort = [int]$LocalDevStack.ReactPosPort

Write-Step "Repository: $repoRoot"
Write-Step "Target: Vite :$shadcnReactPort + Platform API :$platformApiPort + POS API :$posApiPort"
Write-Note "Does not start reference :$referenceReactPort or Docker validation :5177."

Assert-DockerAvailable

Assert-LocalDevReservedPortsNotForeign -ExpectedRepoRoot $repoRoot -PortLabels @{
    $platformApiPort = 'ShadcnDev Platform API'
    $posApiPort      = 'ShadcnDev POS API'
    $shadcnReactPort = 'Shadcn React'
    ([int]$LocalValidationStack.DefaultPlatformApiPort) = 'Docker Platform API'
    ([int]$LocalValidationStack.DefaultPosApiPort) = 'Docker POS API'
    ([int]$LocalValidationStack.DefaultReactPosPort) = 'Docker React POS'
}

$platformDecision = Resolve-ServiceReuseOrConflict -Port $platformApiPort -Label 'Platform API' -HealthUri "http://127.0.0.1:$platformApiPort/health"
$posDecision = Resolve-ServiceReuseOrConflict -Port $posApiPort -Label 'POS API' -HealthUri "http://127.0.0.1:$posApiPort/health"
$reactDecision = Resolve-ServiceReuseOrConflict -Port $shadcnReactPort -Label 'Shadcn React' -HealthUri "http://127.0.0.1:$shadcnReactPort/"

# Preserve existing 5177 / 5178 listeners; only report status.
# Warn if host Vite (not Docker) owns 5177 — breaks public Docker preview / publish SW checks.
foreach ($pair in @(
    @{ Port = 5177; Label = 'Docker/validation React' },
    @{ Port = $referenceReactPort; Label = 'Reference React' }
)) {
    $owner = Get-ListeningOwner -Port ([int]$pair.Port)
    if ($null -ne $owner) {
        Write-Note ("Leaving {0} :{1} running (PID {2} {3})." -f $pair.Label, $pair.Port, $owner.ProcessId, $owner.ProcessName)
        if ([int]$pair.Port -eq 5177) {
            $cmd = ''
            try {
                $proc = Get-CimInstance Win32_Process -Filter ("ProcessId={0}" -f [int]$owner.ProcessId) -ErrorAction SilentlyContinue
                if ($proc -and $proc.CommandLine) { $cmd = [string]$proc.CommandLine }
            } catch { }
            if ($cmd -match '(?i)vite\.js' -and $cmd -notmatch '(?i)docker') {
                Write-Note 'WARNING: host Vite owns :5177. Docker public preview / Publish-ExitsFrontend -Apply will fail SW verify until that Vite is stopped. Active UI is :2030.'
            }
        }
    }
}

Write-Step 'Ensuring shared PostgreSQL and Mailpit (volumes unchanged)...'
$composeExit = Invoke-LocalValidationDocker -DockerArgs @(
    'compose', '-p', $LocalValidationStack.ComposeProjectName,
    '-f', $composeFile, '--env-file', $envFile,
    'up', '-d', '--no-build', 'platform-db', 'pos-db', 'mailpit'
)
if ($composeExit -ne 0) {
    throw 'Failed to start platform-db, pos-db, and mailpit.'
}

$deadline = (Get-Date).AddSeconds(90)
while ((Get-Date) -lt $deadline) {
    $platformUp = Test-LocalValidationTcpOpen -Port $platformDbPort
    $posUp = Test-LocalValidationTcpOpen -Port $posDbPort
    if ($platformUp -and $posUp) { break }
    Start-Sleep -Seconds 2
}
if (-not (Test-LocalValidationTcpOpen -Port $platformDbPort) -or -not (Test-LocalValidationTcpOpen -Port $posDbPort)) {
    throw "Shared databases did not accept connections on 127.0.0.1:${platformDbPort} and 127.0.0.1:${posDbPort}."
}
Write-Ok "Shared databases ready on 127.0.0.1:${platformDbPort} (platform) and 127.0.0.1:${posDbPort} (pos)"

$platformCs = "Host=127.0.0.1;Port=$platformDbPort;Database=$($LocalValidationStack.PlatformDbName);Username=$($envMap['LOCAL_VALIDATION_PLATFORM_DB_USER']);Password=$($envMap['LOCAL_VALIDATION_PLATFORM_DB_PASSWORD'])"
$posCs = "Host=127.0.0.1;Port=$posDbPort;Database=$($LocalValidationStack.PosDbName);Username=$($envMap['LOCAL_VALIDATION_POS_DB_USER']);Password=$($envMap['LOCAL_VALIDATION_POS_DB_PASSWORD'])"

$origins = [System.Collections.Generic.List[string]]::new()
foreach ($origin in @(
    "http://127.0.0.1:$shadcnReactPort",
    "http://localhost:$shadcnReactPort",
    "http://10.0.2.2:$shadcnReactPort"
)) {
    Add-CorsOrigin -Origins $origins -Origin $origin
}

$dpKeys = Join-Path $env:LOCALAPPDATA $LocalDevStack.DataProtectionDirectory
New-Item -ItemType Directory -Force -Path $dpKeys | Out-Null
$stateDir = Join-Path $env:LOCALAPPDATA 'ExItS\ShadcnDev'
New-Item -ItemType Directory -Force -Path $stateDir | Out-Null

$platformProject = Join-Path $repoRoot 'src\Platform\ExItS.Platform.Api\ExItS.Platform.Api.csproj'
$posProject = Join-Path $repoRoot 'src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.Api\ExItS.PinoyBusinessPOS.Api.csproj'
$reactDir = Join-Path $repoRoot 'src\Products\PinoyBusinessPOS\ExItS.PinoyBusinessPOS.React'
$pkgJson = Join-Path $reactDir 'package.json'
if (-not (Test-Path -LiteralPath $pkgJson)) {
    throw "Missing React package.json at $pkgJson"
}
$pkgText = Get-Content -LiteralPath $pkgJson -Raw
if ($pkgText -notmatch '"dev:shadcn"') {
    throw "package.json at $pkgJson does not define npm script dev:shadcn."
}

$windowPids = @()

if ($platformDecision.Action -eq 'start') {
    $platformEnv = @{
        ASPNETCORE_ENVIRONMENT = 'Development'
        ASPNETCORE_URLS = "http://127.0.0.1:$platformApiPort"
        ConnectionStrings__PlatformDatabase = $platformCs
        AllowedHosts = 'localhost;127.0.0.1;10.0.2.2'
        Security__EnforceHttps = 'false'
        LocalValidation__Enabled = 'true'
        LocalValidation__SeedScope = [string]$LocalValidationStack.DefaultSeedScope
        LocalValidation__PurgeTransactionalOnSeed = 'false'
        LocalValidation__SharedPassword = [string]$envMap['LOCAL_VALIDATION_SHARED_PASSWORD']
        PlatformAuthentication__Password__MinimumLength = '1'
        PlatformAuthentication__Password__RequireUppercase = 'false'
        PlatformAuthentication__Password__RequireLowercase = 'false'
        PlatformAuthentication__Password__RequireDigit = 'false'
        PlatformAuthentication__Password__RequireNonAlphanumeric = 'false'
        PlatformEmail__SmtpHost = '127.0.0.1'
        PlatformEmail__SmtpPort = "$mailpitSmtpPort"
        PlatformEmail__UseSsl = 'false'
        PlatformEmail__FromAddress = 'noreply@exits.local'
        PlatformEmail__FromDisplayName = 'ExItS Shadcn Dev'
        PlatformEmail__AdminPublicBaseUrl = 'http://127.0.0.1:8095'
        PlatformEmail__PinoyBusinessPosPublicBaseUrl = "http://127.0.0.1:$shadcnReactPort"
        PlatformEmail__AllowHttpLoopbackPublicUrls = 'true'
        DataProtection__KeysPath = $dpKeys
        PosProductApi__BaseUrl = "http://127.0.0.1:$posApiPort"
    }
    if ($envMap.ContainsKey('LOCAL_VALIDATION_GOOGLE_CLIENT_ID') -and -not ([string]$envMap['LOCAL_VALIDATION_GOOGLE_CLIENT_ID']).StartsWith('REPLACE_')) {
        $platformEnv['PlatformAuthentication__External__Google__Enabled'] = 'true'
        $platformEnv['PlatformAuthentication__External__Google__ClientId'] = [string]$envMap['LOCAL_VALIDATION_GOOGLE_CLIENT_ID']
        $platformEnv['PlatformAuthentication__External__Google__ClientSecret'] = [string]$envMap['LOCAL_VALIDATION_GOOGLE_CLIENT_SECRET']
        $platformEnv['PlatformAuthentication__External__PublicBrowserOrigin'] = "http://127.0.0.1:$shadcnReactPort"
        $platformEnv['PlatformAuthentication__External__TrustedProxyHost'] = '127.0.0.1'
    }
    for ($i = 0; $i -lt $origins.Count; $i++) {
        $platformEnv["Cors__AllowedOrigins__$i"] = $origins[$i]
    }

    Write-Step "Starting Platform API with dotnet watch on $platformApiPort..."
    $platformLaunch = Start-LocalValidationAppWindow `
        -Title 'ExItS ShadcnDev - Platform API' `
        -RepoRoot $repoRoot `
        -Project $platformProject `
        -EnvMap $platformEnv `
        -Mode Watch `
        -ServiceKey 'shadcn-platform-api'
    $windowPids += $platformLaunch.WindowProcessId
    $platformReady = Wait-LocalServiceReady `
        -ServiceName 'Platform API' `
        -HealthUri "http://127.0.0.1:$platformApiPort/health" `
        -TimeoutSeconds $PortWaitSeconds `
        -WindowProcessId $platformLaunch.WindowProcessId `
        -ExitMarkerPath $platformLaunch.ExitMarkerPath
    Write-Ok ("Platform API ready ({0}s) http://127.0.0.1:{1}/health" -f $platformReady.ReadyInSeconds, $platformApiPort)
}

if ($posDecision.Action -eq 'start') {
    $posEnv = @{
        ASPNETCORE_ENVIRONMENT = 'Development'
        ASPNETCORE_URLS = "http://127.0.0.1:$posApiPort"
        ConnectionStrings__PosDatabase = $posCs
        AllowedHosts = 'localhost;127.0.0.1;10.0.2.2'
        Security__EnforceHttps = 'false'
        LocalValidation__Enabled = 'true'
        LocalValidation__PlatformApiBaseUrl = "http://127.0.0.1:$platformApiPort"
        PlatformAuth__BaseUrl = "http://127.0.0.1:$platformApiPort"
        PosDeviceAuthorization__EnforcementEnabled = 'false'
        DataProtection__KeysPath = $dpKeys
    }
    for ($i = 0; $i -lt $origins.Count; $i++) {
        $posEnv["Cors__AllowedOrigins__$i"] = $origins[$i]
    }

    Write-Step "Starting POS API with dotnet watch on $posApiPort..."
    $posLaunch = Start-LocalValidationAppWindow `
        -Title 'ExItS ShadcnDev - POS API' `
        -RepoRoot $repoRoot `
        -Project $posProject `
        -EnvMap $posEnv `
        -Mode Watch `
        -ServiceKey 'shadcn-pos-api'
    $windowPids += $posLaunch.WindowProcessId
    $posReady = Wait-LocalServiceReady `
        -ServiceName 'POS API' `
        -HealthUri "http://127.0.0.1:$posApiPort/health" `
        -TimeoutSeconds $PortWaitSeconds `
        -WindowProcessId $posLaunch.WindowProcessId `
        -ExitMarkerPath $posLaunch.ExitMarkerPath
    Write-Ok ("POS API ready ({0}s) http://127.0.0.1:{1}/health" -f $posReady.ReadyInSeconds, $posApiPort)
}

if ($reactDecision.Action -eq 'start') {
    $reactEnv = @{
        POS_DEV_PORT = "$shadcnReactPort"
        EXITS_PLATFORM_API_PROXY_TARGET = "http://127.0.0.1:$platformApiPort"
        EXITS_POS_API_PROXY_TARGET = "http://127.0.0.1:$posApiPort"
    }
    Write-Step "Starting Shadcn React (npm run dev:shadcn) on $shadcnReactPort..."
    Write-Step "WorkingDirectory: $reactDir"
    $windowPids += Start-LocalValidationNpmDevWindow `
        -Title 'ExItS ShadcnDev - React 2030' `
        -WorkingDirectory $reactDir `
        -EnvMap $reactEnv `
        -NpmScript 'dev:shadcn'

    $frontDeadline = (Get-Date).AddSeconds($PortWaitSeconds)
    $ready = $false
    while ((Get-Date) -lt $frontDeadline) {
        if (Test-HttpOk -Uri "http://127.0.0.1:$shadcnReactPort/") { $ready = $true; break }
        Start-Sleep -Seconds 1
    }
    if (-not $ready) {
        throw "Shadcn Vite did not become ready on http://127.0.0.1:$shadcnReactPort/. Check the ShadcnDev React window."
    }
    Write-Ok "Shadcn React ready on http://127.0.0.1:$shadcnReactPort/"
}

# Connectivity / auth probes (non-destructive)
$proxyPlatform = "http://127.0.0.1:$shadcnReactPort/platform-api/health"
$proxyPos = "http://127.0.0.1:$shadcnReactPort/pos-api/health"
$authProbe = "http://127.0.0.1:$shadcnReactPort/platform-api/api/v1/platform/auth/login"

Write-Step 'Verifying API health and Vite proxies...'
if (-not (Test-HttpOk -Uri "http://127.0.0.1:$platformApiPort/health")) {
    throw "Platform API health failed at http://127.0.0.1:$platformApiPort/health"
}
Write-Ok "Platform API health OK (:$platformApiPort)"
if (-not (Test-HttpOk -Uri "http://127.0.0.1:$posApiPort/health")) {
    throw "POS API health failed at http://127.0.0.1:$posApiPort/health"
}
Write-Ok "POS API health OK (:$posApiPort)"
if (-not (Test-HttpOk -Uri $proxyPlatform)) {
    throw "Vite Platform proxy failed at $proxyPlatform (expected target http://127.0.0.1:$platformApiPort)"
}
Write-Ok "Vite → Platform proxy OK ($proxyPlatform)"
if (-not (Test-HttpOk -Uri $proxyPos)) {
    throw "Vite POS proxy failed at $proxyPos (expected target http://127.0.0.1:$posApiPort)"
}
Write-Ok "Vite → POS proxy OK ($proxyPos)"

try {
    $authResp = Invoke-WebRequest -Uri $authProbe -Method OPTIONS -UseBasicParsing -TimeoutSec 5
    Write-Ok ("Auth endpoint reachable via Vite proxy (OPTIONS {0} → {1})" -f $authProbe, $authResp.StatusCode)
} catch {
    # POST without body may 400/415; any HTTP response from the API path means routing works.
    $msg = [string]$_.Exception.Message
    if ($msg -match '400|401|403|404|405|415|422') {
        Write-Ok "Auth route reachable via Vite proxy ($authProbe) — server responded."
    } else {
        try {
            $null = Invoke-WebRequest -Uri $authProbe -Method POST -Body '{}' -ContentType 'application/json' -UseBasicParsing -TimeoutSec 5
            Write-Ok "Auth route reachable via Vite proxy ($authProbe)"
        } catch {
            $inner = [string]$_.Exception.Message
            if ($inner -match '400|401|403|404|405|415|422') {
                Write-Ok "Auth route reachable via Vite proxy ($authProbe) — server responded."
            } else {
                Write-Fail "Auth probe failed: $inner"
                throw "Authentication endpoint not reachable at $authProbe"
            }
        }
    }
}

$state = [pscustomobject]@{
    Mode = 'ShadcnDev'
    StartedAtUtc = (Get-Date).ToUniversalTime().ToString('o')
    WindowPids = @($windowPids)
    PlatformApiPort = $platformApiPort
    PosApiPort = $posApiPort
    ShadcnReactPort = $shadcnReactPort
    PlatformDbPort = $platformDbPort
    PosDbPort = $posDbPort
    RepoRoot = $repoRoot
}
$state | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $stateDir 'launcher-state.json') -Encoding utf8

Write-Host ''
Write-Ok 'Shadcn active UI development is running.'
Write-Host ("  React (2030)     http://127.0.0.1:{0}" -f $shadcnReactPort)
Write-Host ("  Platform API     http://127.0.0.1:{0}/health" -f $platformApiPort)
Write-Host ("  POS API          http://127.0.0.1:{0}/health" -f $posApiPort)
Write-Host ("  Proxy Platform   {0}" -f $proxyPlatform)
Write-Host ("  Proxy POS        {0}" -f $proxyPos)
Write-Host ("  Mailpit          http://127.0.0.1:8025")
Write-Host ("  Platform DB      127.0.0.1:{0}" -f $platformDbPort)
Write-Host ("  POS DB           127.0.0.1:{0}" -f $posDbPort)
Write-Host '  Startup command: cd C:\Users\speed\Desktop\ExItS-Shadcn; .\tools\Start-ShadcnDev.ps1'
Write-Note 'Leave Docker :5177 and reference :5178 alone unless you intentionally stop them.'
