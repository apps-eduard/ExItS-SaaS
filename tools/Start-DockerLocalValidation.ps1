#Requires -Version 5.1
<#
.SYNOPSIS
  Starts the full Local Validation application stack in Docker.

.DESCRIPTION
  Stops host apps that occupy the Docker preview ports, preserves fast local dev,
  preserves Local Validation database volumes, starts infrastructure, and starts
  application services under the apps profile
  (React Platform Admin on 8095; React Personal, Organization, and POS on 5177).
  Fast local dev can stay running. Both use the same database volumes.
  Migrations remain application hosted services when the APIs start.
#>
[CmdletBinding()]
param(
    [int]$PortWaitSeconds = 180,
    [int]$DbHealthySeconds = 90,
    [ValidateSet('PlatformAdministratorsOnly', 'Full')]
    [string]$SeedScope = 'PlatformAdministratorsOnly',
    [switch]$PurgeTransactional,
    [string]$PublicHost = '',
    [switch]$Build,
    [switch]$CleanBuild
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'LocalValidation.stack.ps1')

function Write-Step([string]$Message) { Write-Host "[local-validation] $Message" -ForegroundColor Cyan }
function Write-Ok([string]$Message) { Write-Host "[local-validation] OK  $Message" -ForegroundColor Green }
function Write-Note([string]$Message) { Write-Host "[local-validation] NOTE $Message" -ForegroundColor Yellow }

function Test-TcpPortOpen {
    param([string]$HostName, [int]$Port, [int]$TimeoutMs = 800)
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $result = $client.BeginConnect($HostName, $Port, $null, $null)
        if (-not $result.AsyncWaitHandle.WaitOne($TimeoutMs)) {
            $client.Close()
            return $false
        }
        $client.EndConnect($result)
        $client.Close()
        return $true
    }
    catch {
        return $false
    }
}

function Wait-TcpPort {
    param([string]$Label, [int]$Port, [int]$TimeoutSeconds)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        if (Test-TcpPortOpen -HostName '127.0.0.1' -Port $Port) {
            Write-Ok "$Label is listening on 127.0.0.1:$Port"
            return
        }
        Start-Sleep -Milliseconds 750
    }
    throw "$Label did not listen on 127.0.0.1:$Port within ${TimeoutSeconds}s."
}

function Wait-ContainerHealthy {
    param([string]$Name, [int]$TimeoutSeconds)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        $status = (& docker inspect -f '{{.State.Health.Status}}' $Name 2>$null)
        if ($status -eq 'healthy') {
            Write-Ok "$Name is healthy"
            return
        }
        Start-Sleep -Seconds 2
    }
    throw "Container $Name did not become healthy within ${TimeoutSeconds}s."
}

function Wait-HttpEndpoint {
    param([string]$Label, [string]$Url, [int]$TimeoutSeconds)
    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    $lastError = ''
    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 10
            if ([int]$response.StatusCode -ge 200 -and [int]$response.StatusCode -lt 400) {
                Write-Ok ("{0} -> HTTP {1}" -f $Label, [int]$response.StatusCode)
                return
            }
        }
        catch {
            $lastError = $_.Exception.Message
        }
        Start-Sleep -Seconds 2
    }
    throw "$Label failed at $Url within ${TimeoutSeconds}s. Last error: $lastError"
}

function Set-ComposeEnvironment {
    param([string]$Name, [string]$Value)
    Set-Item -LiteralPath "Env:$Name" -Value $Value
}

function Get-FastLocalDevProcessIds {
    $protected = [System.Collections.Generic.HashSet[int]]::new()
    $statePath = Join-Path $env:LOCALAPPDATA 'ExItS\LocalDev\launcher-state.json'
    $roots = New-Object System.Collections.Generic.List[int]
    if (Test-Path -LiteralPath $statePath) {
        try {
            $state = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
            foreach ($windowPid in @($state.WindowPids)) {
                if ($windowPid) { $roots.Add([int]$windowPid) }
            }
        }
        catch { }
    }

    foreach ($port in @(5288, 5290, 5178, 2030, 5195, 5176)) {
        $owners = @(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
        foreach ($owner in $owners) {
            if ($owner.OwningProcess) { $roots.Add([int]$owner.OwningProcess) }
        }
    }

    $processes = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue)
    foreach ($root in $roots) {
        $cursor = [int]$root
        for ($depth = 0; $depth -lt 6 -and $cursor -gt 0; $depth++) {
            if (-not $protected.Add($cursor)) { break }
            $process = $processes | Where-Object { [int]$_.ProcessId -eq $cursor } | Select-Object -First 1
            if (-not $process) { break }
            $haystack = "{0} {1}" -f $process.Name, $process.CommandLine
            if ($haystack -notmatch 'LocalDev|ExItS\.(Platform|PinoyBusinessPOS|PinoyLoanManager)|dotnet(\.exe)?|node(\.exe)?') { break }
            $cursor = [int]$process.ParentProcessId
        }
    }

    $changed = $true
    while ($changed) {
        $changed = $false
        foreach ($process in $processes) {
            $processId = [int]$process.ProcessId
            $parentId = [int]$process.ParentProcessId
            if ($protected.Contains($parentId) -and $protected.Add($processId)) {
                $changed = $true
            }
        }
    }

    return @($protected)
}

$repoRoot = Get-LocalValidationRepoRoot
$dockerDir = Join-Path $repoRoot 'deploy\docker'
$envFile = Join-Path $dockerDir $LocalValidationStack.EnvFileName
$composeFile = Join-Path $dockerDir $LocalValidationStack.ComposeFileName
$stateDir = Join-Path $env:LOCALAPPDATA 'ExItS\LocalValidation'
$stateFile = Join-Path $stateDir 'launcher-state.json'

Write-Step "Repository: $repoRoot"
Test-LocalValidationDockerAvailable
Write-Ok 'Docker Desktop is available'

if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Missing $envFile. Copy deploy/docker/.env.local-validation.example and fill REPLACE_* values."
}
if (-not (Test-Path -LiteralPath $composeFile)) {
    throw "Missing $composeFile"
}

$envMap = Import-LocalValidationDotEnv -Path $envFile
foreach ($requiredKey in @(
    'LOCAL_VALIDATION_PLATFORM_DB_USER',
    'LOCAL_VALIDATION_PLATFORM_DB_PASSWORD',
    'LOCAL_VALIDATION_POS_DB_USER',
    'LOCAL_VALIDATION_POS_DB_PASSWORD',
    'LOCAL_VALIDATION_SHARED_PASSWORD'
)) {
    Require-LocalValidationEnvKey -Map $envMap -Key $requiredKey
}

$adminPort = if ($envMap['LOCAL_VALIDATION_ADMIN_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_ADMIN_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultAdminPort }
$platformApiPort = if ($envMap['LOCAL_VALIDATION_PLATFORM_API_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_PLATFORM_API_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultPlatformApiPort }
$posApiPort = if ($envMap['LOCAL_VALIDATION_POS_API_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_POS_API_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultPosApiPort }
$reactPosPort = if ($envMap['LOCAL_VALIDATION_REACT_POS_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_REACT_POS_HOST_PORT'] } else { [int]$LocalValidationStack.DefaultReactPosPort }
$adminWebReactPort = $adminPort
$mailpitUiPort = if ($envMap['LOCAL_VALIDATION_MAILPIT_UI_HOST_PORT']) { [int]$envMap['LOCAL_VALIDATION_MAILPIT_UI_HOST_PORT'] } else { 8025 }

New-Item -ItemType Directory -Force -Path $stateDir | Out-Null
$resolvedPublicHost = Resolve-LocalValidationEffectivePublicHost -ParamValue $PublicHost -EnvMap $envMap -StateFilePath $stateFile
$browserHost = if ($resolvedPublicHost) { $resolvedPublicHost } else { 'localhost' }
$adminOrigin = "http://${browserHost}:$adminPort"
$platformApiPublicUrl = "http://${browserHost}:$platformApiPort"
$posApiPublicUrl = "http://${browserHost}:$posApiPort"
$appOrigin = "http://127.0.0.1:$reactPosPort"
$reactPosLoopbackOrigin = "http://127.0.0.1:$reactPosPort"
$adminWebReactOrigin = "http://${browserHost}:$adminWebReactPort"
$allowedHosts = Get-LocalValidationAllowedHostsList -PublicHostValue $resolvedPublicHost -EnvMap $envMap

Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_ALLOWED_HOSTS' -Value $allowedHosts
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_ADMIN_ORIGIN' -Value $adminOrigin
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_APP_ORIGIN' -Value $appOrigin
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_REACT_POS_ORIGIN' -Value $reactPosLoopbackOrigin
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_REACT_POS_ORIGIN_LOCALHOST' -Value "http://localhost:$reactPosPort"
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_REACT_POS_ORIGIN_EMULATOR' -Value "http://10.0.2.2:$reactPosPort"
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_PLATFORM_API_PUBLIC_URL' -Value $platformApiPublicUrl
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_PLATFORM_API_INTERNAL_URL' -Value 'http://platform-api:8080'
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_POS_API_INTERNAL_URL' -Value 'http://pos-api:8080'
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_PLATFORM_API_SAME_ORIGIN' -Value 'true'
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_PLATFORM_API_PROXY_TARGET' -Value 'http://platform-api:8080'
Set-ComposeEnvironment -Name 'EXITS_GIT_SHA' -Value (Get-LocalValidationGitSha -RepoRoot $repoRoot)
Set-ComposeEnvironment -Name 'REACT_POS_PLATFORM_API_UPSTREAM' -Value 'http://platform-api:8080'
Set-ComposeEnvironment -Name 'REACT_POS_POS_API_UPSTREAM' -Value 'http://pos-api:8080'
Set-ComposeEnvironment -Name 'REACT_POS_PLATFORM_API_PROXY_HOST' -Value 'platform-api:8080'
Set-ComposeEnvironment -Name 'REACT_POS_POS_API_PROXY_HOST' -Value 'pos-api:8080'
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_SEED_SCOPE' -Value $SeedScope
Set-ComposeEnvironment -Name 'LOCAL_VALIDATION_PURGE_TRANSACTIONAL' -Value $(if ($PurgeTransactional) { 'true' } else { 'false' })

Write-Step 'Inspecting Local Validation port/runtime provenance (all ExItS worktrees)...'
$dockerAppPortLabels = @{
    $adminPort         = 'Platform Admin'
    $platformApiPort   = 'Platform API'
    $posApiPort        = 'POS API'
    $reactPosPort      = 'React POS'
}
Write-LocalValidationRuntimeProvenanceTable -PortLabels $dockerAppPortLabels -ExpectedRepoRoot $repoRoot

Write-Step 'Stopping host apps on preview ports. Fast local dev stays running...'
$keepLocalDev = Get-FastLocalDevProcessIds
if ($keepLocalDev.Count -gt 0) {
    Write-Note ("Keeping {0} fast local dev processes." -f $keepLocalDev.Count)
}
$null = Stop-LocalValidationCrossWorktreeHostApps -RepoRoot $repoRoot -ExcludeProcessIds $keepLocalDev
Write-Step 'Stopping any existing Docker app services before the port safety check...'
$null = Stop-LocalValidationDockerAppServices -ComposeFile $composeFile -EnvFile $envFile
$conflicts = @(Report-LocalValidationPortConflictsWithProvenance -PortLabels $dockerAppPortLabels -ExpectedRepoRoot $repoRoot)
if ($conflicts.Count -gt 0) {
    throw 'Local Validation app ports remain occupied by unknown processes. Free them and retry.'
}

Write-Step 'Starting PostgreSQL and Mailpit (volumes preserved)...'
Start-LocalValidationInfrastructure -ComposeFile $composeFile -EnvFile $envFile
Wait-ContainerHealthy -Name $LocalValidationStack.PlatformDbContainer -TimeoutSeconds $DbHealthySeconds
Wait-ContainerHealthy -Name $LocalValidationStack.PosDbContainer -TimeoutSeconds $DbHealthySeconds

$composeBaseArgs = @(
    'compose', '-p', $LocalValidationStack.ComposeProjectName,
    '-f', $composeFile, '--env-file', $envFile
)

if ($CleanBuild) {
    Write-Step 'Building application images without cache (volumes preserved)...'
    $buildExit = Invoke-LocalValidationDocker -DockerArgs ($composeBaseArgs + @('build', '--no-cache') + $LocalValidationStack.AppComposeServices)
    if ($buildExit -ne 0) { throw "Docker clean build failed ($buildExit)." }
}

$upArgs = $composeBaseArgs + @('--profile', 'apps', 'up', '-d')
if ($Build -or $CleanBuild) { $upArgs += '--build' }
Write-Step 'Starting full Docker application stack...'
$upExit = Invoke-LocalValidationDocker -DockerArgs $upArgs
if ($upExit -ne 0) { throw "Docker application startup failed ($upExit)." }

Wait-TcpPort -Label 'Platform API' -Port $platformApiPort -TimeoutSeconds $PortWaitSeconds
Wait-TcpPort -Label 'POS API' -Port $posApiPort -TimeoutSeconds $PortWaitSeconds
Wait-TcpPort -Label 'Platform Admin' -Port $adminPort -TimeoutSeconds $PortWaitSeconds
Wait-TcpPort -Label 'React POS' -Port $reactPosPort -TimeoutSeconds $PortWaitSeconds
Wait-TcpPort -Label 'React Platform Admin' -Port $adminWebReactPort -TimeoutSeconds $PortWaitSeconds

Wait-HttpEndpoint -Label 'Platform API /health' -Url "http://127.0.0.1:$platformApiPort/health" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'POS API /health' -Url "http://127.0.0.1:$posApiPort/health" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'Admin /admin/login' -Url "http://127.0.0.1:$adminPort/admin/login" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'React POS /' -Url "http://127.0.0.1:$reactPosPort/" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'React POS /sign-in' -Url "http://127.0.0.1:$reactPosPort/sign-in" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'React Admin /health' -Url "http://127.0.0.1:$adminWebReactPort/health" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'React Admin /admin' -Url "http://127.0.0.1:$adminWebReactPort/admin" -TimeoutSeconds $PortWaitSeconds
Wait-HttpEndpoint -Label 'React Admin SPA /admin/organizations' -Url "http://127.0.0.1:$adminWebReactPort/admin/organizations" -TimeoutSeconds $PortWaitSeconds

$state = @{
    Mode = 'DockerApps'
    RepoRoot = $repoRoot
    WindowPids = @()
    StartedAtUtc = (Get-Date).ToUniversalTime().ToString('o')
    PublicHost = $resolvedPublicHost
    SeedScope = $SeedScope
    PurgeTransactionalOnSeed = [bool]$PurgeTransactional
    ComposeProjectName = $LocalValidationStack.ComposeProjectName
    ComposeFile = $composeFile
    Ports = @{
        Admin = $adminPort
        PlatformApi = $platformApiPort
        PosApi = $posApiPort
        ReactPos = $reactPosPort
        AdminWebReact = $adminWebReactPort
    }
}
$state | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $stateFile -Encoding UTF8

Write-Host ''
Write-Host '======== Local Validation Docker ready ========' -ForegroundColor Green
Write-Host "  Admin:        $adminOrigin"
Write-Host "  Platform API: $platformApiPublicUrl"
Write-Host "  POS API:      $posApiPublicUrl"
Write-Host "  Personal / Organization / POS: $appOrigin  (React)"
Write-Host "  React client: $reactPosLoopbackOrigin  (also http://10.0.2.2:$reactPosPort / adb reverse)"
Write-Host "  React Admin:  $adminWebReactOrigin"
Write-LocalValidationReactAdminBanner -Port $adminWebReactPort -PublicHost $resolvedPublicHost -ApiDescription 'same-origin /api (proxy http://platform-api:8080)' -GitSha (Get-LocalValidationGitSha -RepoRoot $repoRoot)
Write-LocalValidationMailpitBanner -UiPort $mailpitUiPort -PublicHost $resolvedPublicHost -EmailLinkBaseUrl $adminWebReactOrigin
Write-Host '  Migrations:   API-hosted LocalValidation services'
Write-Host '  Volumes:      preserved'
Write-Host '  NOTE:         Stop npm run dev before Docker React POS (:5177 exclusive)'
Write-Host '================================================' -ForegroundColor Green
Write-Note 'Stop apps: .\tools\Stop-DockerLocalValidation.ps1'
Write-LocalValidationRuntimeSummary -PortLabels $dockerAppPortLabels -ExpectedRepoRoot $repoRoot -Mode 'DockerApps'
Assert-LocalValidationPortsOwnedByExpectedWorktree -PortLabels $dockerAppPortLabels -ExpectedRepoRoot $repoRoot
Write-Ok 'All Docker Local Validation health checks passed.'
