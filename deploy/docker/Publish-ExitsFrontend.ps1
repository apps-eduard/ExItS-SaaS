<#
.SYNOPSIS
  Fast production frontend publish for ExItS react-pos (public :5177).

.DESCRIPTION
  Default: host production Vite build + lightweight nginx image (Dockerfile.pos-react.prebuilt),
  validate in an isolated temp container, then stop (no live cutover unless -Apply).

  -FullBuild  Use the original multi-stage Dockerfile.pos-react (npm ci + vite inside Docker).
  -Rollback   Recreate live react-pos from the last backed-up image tag.
  -Apply      Replace the live :5177 container after successful validation (opt-in).

  Preserves backends, databases, Cloudflare tunnel, host :2030 / :5178.
  Never prints env-file secrets.

.EXAMPLE
  # Build + validate only (safe; does not touch live 5177)
  .\Publish-ExitsFrontend.ps1

.EXAMPLE
  # Fast publish to live after approval
  .\Publish-ExitsFrontend.ps1 -Apply

.EXAMPLE
  # Classic full Docker rebuild to live
  .\Publish-ExitsFrontend.ps1 -FullBuild -Apply

.EXAMPLE
  # Restore previous image
  .\Publish-ExitsFrontend.ps1 -Rollback -Apply
#>
[CmdletBinding(DefaultParameterSetName = "Publish")]
param(
  [Parameter(ParameterSetName = "Publish")]
  [switch]$FullBuild,

  [Parameter(ParameterSetName = "Rollback", Mandatory = $true)]
  [switch]$Rollback,

  [Parameter(ParameterSetName = "Publish")]
  [Parameter(ParameterSetName = "Rollback")]
  [switch]$Apply,

  [string]$RepoRoot = "",
  [string]$EnvFile = "",
  [string]$ComposeProject = "exits-local-validation",
  [string]$ComposeFileName = "compose.local-validation.yaml",
  [string]$ImageRepo = "exits/react-pos",
  [string]$ValidateHostPort = "15177",
  [string]$LiveContainerName = "exits-local-validation-react-pos",
  [string]$ValidateContainerName = "exits-react-pos-validate"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Write-Step([string]$Message) {
  Write-Host ("[{0}] {1}" -f (Get-Date -Format "HH:mm:ss"), $Message)
}

function Write-Duration([string]$Label, [TimeSpan]$Elapsed) {
  Write-Host ("[{0}] {1}: {2:N1}s" -f (Get-Date -Format "HH:mm:ss"), $Label, $Elapsed.TotalSeconds)
}

function Resolve-RepoRoot([string]$Hint) {
  if ($Hint -and (Test-Path -LiteralPath $Hint)) {
    return (Resolve-Path -LiteralPath $Hint).Path
  }
  $here = $PSScriptRoot
  if (-not $here) { $here = Split-Path -Parent $MyInvocation.MyCommand.Path }
  $candidate = (Resolve-Path -LiteralPath (Join-Path $here "../..")).Path
  $reactPkg = Join-Path $candidate "src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React/package.json"
  if (-not (Test-Path -LiteralPath $reactPkg)) {
    throw "Repo root not found from $here (missing React package.json)."
  }
  return $candidate
}

function Get-ImageTagFromEnv([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) {
    throw "Env file not found: $Path"
  }
  $tag = "live-preview"
  foreach ($line in Get-Content -LiteralPath $Path) {
    if ($line -match '^\s*LOCAL_VALIDATION_IMAGE_TAG\s*=\s*(.+)\s*$') {
      $tag = $Matches[1].Trim().Trim('"').Trim("'")
      break
    }
  }
  if ([string]::IsNullOrWhiteSpace($tag)) { $tag = "live-preview" }
  return $tag
}

function Get-FileSha256([string]$Path) {
  return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Test-NodeModulesUsable([string]$ReactDir) {
  $viteJs = Join-Path $ReactDir "node_modules/vite/package.json"
  $viteBin = Join-Path $ReactDir "node_modules/.bin/vite.cmd"
  $viteBinUnix = Join-Path $ReactDir "node_modules/.bin/vite"
  return (Test-Path -LiteralPath $viteJs) -and (
    (Test-Path -LiteralPath $viteBin) -or (Test-Path -LiteralPath $viteBinUnix)
  )
}

function Write-LockStamp([string]$ReactDir, [string]$LockHash) {
  $stamp = Join-Path $ReactDir "node_modules/.exits-lock-sha256"
  Set-Content -LiteralPath $stamp -Value $LockHash -NoNewline -Encoding ascii
}

function Test-NodeModulesMatchesLock([string]$ReactDir, [string]$LockHash) {
  $stamp = Join-Path $ReactDir "node_modules/.exits-lock-sha256"
  if (-not (Test-NodeModulesUsable -ReactDir $ReactDir)) { return $false }
  if (-not (Test-Path -LiteralPath $stamp)) { return $false }
  $existing = (Get-Content -LiteralPath $stamp -Raw).Trim().ToLowerInvariant()
  return ($existing -eq $LockHash)
}

function Ensure-HostDependencies([string]$ReactDir) {
  $lockPath = Join-Path $ReactDir "package-lock.json"
  if (-not (Test-Path -LiteralPath $lockPath)) {
    throw "Missing package-lock.json at $lockPath"
  }
  $lockHash = Get-FileSha256 $lockPath

  if (Test-NodeModulesMatchesLock -ReactDir $ReactDir -LockHash $lockHash) {
    Write-Step "Host node_modules matches package-lock.json (reuse)."
    return
  }

  # Prefer reuse when Vite/dev may hold native bindings — never force npm ci on a live install.
  if (Test-NodeModulesUsable -ReactDir $ReactDir) {
    Write-Step "Host node_modules present and usable — skipping npm ci (avoids EPERM while DEV locks files)."
    Write-LockStamp -ReactDir $ReactDir -LockHash $lockHash
    return
  }

  Write-Step "Host node_modules missing/unusable — caller should use containerized build (no host npm ci)."
}

# Public verification key (NOT a secret) — same default as Dockerfile.pos-react.
$script:OfflineGrantPublicKey = @"
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEkld6WGOTRLooj2ArP2UV2S+nTVtA
yfFYSN1+JNozH4BKAVf5/c1MwCGTLCel38wB0fnM9/1cYKEGKrh9xldC7Q==
-----END PUBLIC KEY-----
"@

function Invoke-HostProductionBuild([string]$ReactDir) {
  Write-Step "Host production build (tsc + vite)…"
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  Push-Location $ReactDir
  try {
    $env:NODE_ENV = "production"
    $env:VITE_OFFLINE_OPERATING_GRANT_PUBLIC_KEY_PEM = $script:OfflineGrantPublicKey
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed (exit $LASTEXITCODE)." }
  }
  finally {
    Pop-Location
  }
  $sw.Stop()
  Write-Duration "Host production build" $sw.Elapsed
  return $sw.Elapsed
}

function Reset-StagingHtml([string]$StagingHtml) {
  if (Test-Path -LiteralPath $StagingHtml) {
    Remove-Item -LiteralPath $StagingHtml -Recurse -Force
  }
  New-Item -ItemType Directory -Path $StagingHtml | Out-Null
}

function Invoke-ContainerizedProductionBuild([string]$ReactDir, [string]$StagingHtml) {
  # Builds inside node:22 without mutating host node_modules (safe while Vite DEV locks native bindings).
  Write-Step "Containerized production build (node:22; host node_modules untouched)…"
  Reset-StagingHtml -StagingHtml $StagingHtml
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $keyEscaped = $script:OfflineGrantPublicKey -replace "'", "'\''"
  # Keep LF line endings — CRLF breaks bash (`head -20\r`).
  $bash = @(
    "set -euo pipefail"
    "mkdir -p /work"
    "cd /work"
    "tar -C /src --exclude=node_modules --exclude=dist --exclude=e2e --exclude=playwright-report --exclude=test-results -cf - . | tar -xf -"
    "# Install ALL deps (including dev) — NODE_ENV=production would omit typescript/vite."
    "export VITE_OFFLINE_OPERATING_GRANT_PUBLIC_KEY_PEM='$keyEscaped'"
    "npm ci"
    "export NODE_ENV=production"
    "npm run build"
    "test -f dist/index.html"
    "test -f dist/sw.js"
    "cp -a dist/. /out/"
    "test -f /out/index.html"
    "test -f /out/sw.js"
    "test -f /out/manifest.webmanifest"
  ) -join "`n"
  $bashPath = Join-Path $env:TEMP "exits-frontend-prebuild.sh"
  [System.IO.File]::WriteAllText($bashPath, $bash + "`n")

  docker run --rm `
    -v "${ReactDir}:/src:ro" `
    -v "${StagingHtml}:/out" `
    -v "${bashPath}:/exits-build.sh:ro" `
    node:22-bookworm-slim `
    bash /exits-build.sh
  if ($LASTEXITCODE -ne 0) { throw "Containerized production build failed (exit $LASTEXITCODE)." }

  $sw.Stop()
  Write-Duration "Containerized production build" $sw.Elapsed
  Remove-Item -LiteralPath $bashPath -Force -ErrorAction SilentlyContinue
  return $sw.Elapsed
}

function Invoke-ProductionAssetBuild([string]$ReactDir, [string]$StagingHtml) {
  if (Test-NodeModulesUsable -ReactDir $ReactDir) {
    try {
      $elapsed = Invoke-HostProductionBuild -ReactDir $ReactDir
      $hostDist = Join-Path $ReactDir "dist"
      Assert-DistReady -DistDir $hostDist
      Reset-StagingHtml -StagingHtml $StagingHtml
      Copy-Item -Path (Join-Path $hostDist "*") -Destination $StagingHtml -Recurse -Force
      return $elapsed
    }
    catch {
      Write-Step ("Host build failed ({0}) — falling back to containerized build." -f $_.Exception.Message)
    }
  }
  else {
    Write-Step "Host node_modules not usable — using containerized build."
  }
  return Invoke-ContainerizedProductionBuild -ReactDir $ReactDir -StagingHtml $StagingHtml
}

function Assert-DistReady([string]$DistDir) {
  $required = @(
    "index.html",
    "sw.js",
    "manifest.webmanifest",
    "manifest-personal.webmanifest"
  )
  foreach ($name in $required) {
    $path = Join-Path $DistDir $name
    if (-not (Test-Path -LiteralPath $path)) {
      throw "Production dist missing required file: $name"
    }
  }
  $assets = Join-Path $DistDir "assets"
  if (-not (Test-Path -LiteralPath $assets)) {
    throw "Production dist missing assets/ directory."
  }
  $assetCount = @(Get-ChildItem -LiteralPath $assets -File).Count
  if ($assetCount -lt 1) {
    throw "Production dist assets/ is empty."
  }
  Write-Step ("Dist OK (assets={0})." -f $assetCount)
}

function Get-ComposeArgs([string]$DockerDir, [string]$EnvPath) {
  return @(
    "-p", $ComposeProject,
    "-f", (Join-Path $DockerDir $ComposeFileName),
    "--env-file", $EnvPath,
    "--profile", "react-pos"
  )
}

function Backup-LiveImage([string]$ImageRef) {
  $prevTag = "${ImageRepo}:live-preview-prev"
  $exists = docker image inspect $ImageRef 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Step "No existing image $ImageRef to backup (first publish)."
    return $null
  }
  Write-Step "Backing up $ImageRef → $prevTag"
  docker tag $ImageRef $prevTag
  if ($LASTEXITCODE -ne 0) { throw "Failed to tag rollback image." }
  return $prevTag
}

function Build-PrebuiltImage([string]$RepoRootPath, [string]$ImageRef) {
  Write-Step "Docker build (prebuilt Dockerfile) → $ImageRef"
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $dockerfile = Join-Path $RepoRootPath "deploy/docker/Dockerfile.pos-react.prebuilt"
  $env:DOCKER_BUILDKIT = "1"
  docker build `
    -f $dockerfile `
    -t $ImageRef `
    $RepoRootPath
  if ($LASTEXITCODE -ne 0) { throw "docker build (prebuilt) failed (exit $LASTEXITCODE)." }
  $sw.Stop()
  Write-Duration "Docker prebuilt image" $sw.Elapsed
  return $sw.Elapsed
}

function Build-FullImage([string]$DockerDir, [string]$EnvPath, [string]$ImageRef) {
  Write-Step "Docker compose full build (Dockerfile.pos-react) → $ImageRef"
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $env:DOCKER_BUILDKIT = "1"
  $args = (Get-ComposeArgs -DockerDir $DockerDir -EnvPath $EnvPath) + @(
    "build", "react-pos"
  )
  & docker compose @args
  if ($LASTEXITCODE -ne 0) { throw "docker compose build failed (exit $LASTEXITCODE)." }
  $sw.Stop()
  Write-Duration "Docker full build" $sw.Elapsed
  return $sw.Elapsed
}

function Stop-ValidateContainer {
  # Avoid PowerShell treating docker stderr as terminating under $ErrorActionPreference Stop.
  cmd /c "docker rm -f $ValidateContainerName >nul 2>nul"
}

function Start-ValidateContainer([string]$ImageRef, [string]$HostPort) {
  Stop-ValidateContainer
  Write-Step "Starting isolated validate container on :$HostPort"
  # Same security posture as Compose react-pos; not attached to live network (file/routing checks only).
  docker run -d `
    --name $ValidateContainerName `
    --read-only `
    --tmpfs /var/cache/nginx `
    --tmpfs /var/run `
    --tmpfs /tmp `
    --tmpfs /etc/nginx/conf.d `
    -e PLATFORM_API_UPSTREAM=http://platform-api:8080 `
    -e POS_API_UPSTREAM=http://pos-api:8080 `
    -e PLATFORM_API_PROXY_HOST=platform-api:8080 `
    -e POS_API_PROXY_HOST=pos-api:8080 `
    -p "${HostPort}:80" `
    $ImageRef | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "Failed to start validate container." }

  $deadline = (Get-Date).AddSeconds(45)
  do {
    Start-Sleep -Milliseconds 500
    $status = docker inspect -f "{{.State.Health.Status}}" $ValidateContainerName 2>$null
    if ($status -eq "healthy") { break }
    $running = docker inspect -f "{{.State.Running}}" $ValidateContainerName 2>$null
    if ($running -ne "true") { throw "Validate container exited unexpectedly." }
  } while ((Get-Date) -lt $deadline)

  $final = docker inspect -f "{{.State.Health.Status}}" $ValidateContainerName 2>$null
  if ($final -ne "healthy") {
    throw "Validate container health timeout (status=$final)."
  }
  Write-Step "Validate container healthy."
}

function Get-HttpErrorBody([System.Exception]$Exception) {
  try {
    $resp = $Exception.Response
    if (-not $resp) { return "" }
    $stream = $resp.GetResponseStream()
    if (-not $stream) { return "" }
    $reader = New-Object System.IO.StreamReader($stream)
    try { return [string]$reader.ReadToEnd() } finally { $reader.Dispose() }
  }
  catch {
    return ""
  }
}

function Assert-HttpOk([string]$Url, [string]$ExpectCache = $null, [string]$ExpectSubstring = $null) {
  try {
    $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 10
  }
  catch {
    $body = Get-HttpErrorBody -Exception $_.Exception
    $code = $null
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      $code = [int]$_.Exception.Response.StatusCode
    }
    $snippet = if ($body) { (" body={0}" -f $body.Trim().Substring(0, [Math]::Min(180, $body.Trim().Length))) } else { "" }
    if ($code) {
      throw "HTTP $code for $Url$snippet"
    }
    throw ("HTTP request failed for {0}: {1}{2}" -f $Url, $_.Exception.Message, $snippet)
  }
  if ($response.StatusCode -ne 200) {
    throw "HTTP $($response.StatusCode) for $Url"
  }
  if ($ExpectCache) {
    $cc = [string]$response.Headers["Cache-Control"]
    if ($cc -notlike "*$ExpectCache*") {
      throw "Cache-Control mismatch for $Url (got '$cc', expected contains '$ExpectCache')."
    }
  }
  if ($ExpectSubstring) {
    if ($response.Content -notlike "*$ExpectSubstring*") {
      throw "Body missing expected content for $Url"
    }
  }
}

function Assert-LiveLoopbackPortClear([int]$Port = 5177) {
  # Docker publishes 0.0.0.0:5177, but a host Vite on 127.0.0.1 OR 0.0.0.0:5177 wins for
  # http://127.0.0.1:5177 and makes cutover verify hit Vite (SW blocked / 404) instead of nginx.
  # Check every listen address — binding 0.0.0.0 was previously missed (only 127.0.0.1).
  $listeners = @(
    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  )
  foreach ($hijack in $listeners) {
    $ownerPid = [int]$hijack.OwningProcess
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$ownerPid" -ErrorAction SilentlyContinue
    $name = if ($proc) { [string]$proc.Name } else { "unknown" }
    $cmd = if ($proc -and $proc.CommandLine) { [string]$proc.CommandLine } else { "" }
    $isDocker =
      ($name -match '(?i)docker|com\.docker|wslrelay') -or
      ($cmd -match '(?i)docker')
    if ($isDocker) { continue }

    $addr = [string]$hijack.LocalAddress
    $cmdSnippet = if ($cmd) { (" cmd={0}" -f $cmd.Substring(0, [Math]::Min(160, $cmd.Length))) } else { "" }
    throw ("Host process owns {0}:{1} (pid={2} name={3}{4}). Stop host Vite/npm on :{1} before -Apply so live Docker nginx is reachable at http://127.0.0.1:{1} (ExItS-Shadcn Vite uses :2030; SaaS LV Vite must not bind :5177 during publish)." -f $addr, $Port, $ownerPid, $name, $cmdSnippet)
  }
}

function Invoke-ValidateChecks([string]$HostPort, [string]$ImageRef) {
  Write-Step "Verifying production assets / nginx routing on :$HostPort"
  $base = "http://127.0.0.1:$HostPort"
  Assert-HttpOk -Url "$base/" -ExpectCache "no-cache" -ExpectSubstring "<!doctype html>"
  Assert-HttpOk -Url "$base/sw.js" -ExpectCache "no-store"
  Assert-HttpOk -Url "$base/manifest.webmanifest" -ExpectCache "no-cache"
  Assert-HttpOk -Url "$base/index.html" -ExpectCache "no-cache"

  # Join docker exec output — PowerShell -match on arrays filters rows, it does not boolean-test.
  $conf = @(docker exec $ValidateContainerName sh -c "cat /etc/nginx/conf.d/default.conf") -join "`n"
  if ($conf -notmatch [regex]::Escape("location /platform-api/")) {
    throw "nginx conf missing /platform-api/ location."
  }
  if ($conf -notmatch [regex]::Escape("location /pos-api/")) {
    throw "nginx conf missing /pos-api/ location."
  }
  if ($conf -notmatch "manifest-personal\.webmanifest") {
    throw "nginx conf missing personal PWA manifest map."
  }
  if ($conf -notmatch "max-age=31536000") {
    throw "nginx conf missing immutable asset cache."
  }

  $listing = @(docker exec $ValidateContainerName sh -c "ls /usr/share/nginx/html; ls /usr/share/nginx/html/assets") -join "`n"
  if ($listing -notmatch "(?m)^sw\.js$") { throw "Image missing sw.js" }
  if ($listing -notmatch "manifest-personal\.webmanifest") { throw "Image missing personal manifest" }

  # Sample hashed asset cache header
  $assetName = docker exec $ValidateContainerName sh -c "ls /usr/share/nginx/html/assets | grep '\\.js\$' | head -1"
  if ($assetName) {
    Assert-HttpOk -Url "$base/assets/$assetName" -ExpectCache "immutable"
  }

  Write-Step ("Validation passed for image {0}" -f $ImageRef)
}

function Invoke-LiveCutover([string]$DockerDir, [string]$EnvPath, [string]$ImageRef) {
  if (-not $Apply) {
    Write-Step "Skipping live cutover (pass -Apply to replace :5177)."
    return
  }

  Assert-LiveLoopbackPortClear -Port 5177
  Write-Step "Applying live cutover for $LiveContainerName → $ImageRef"
  # Caller must Backup-LiveImage BEFORE retagging $ImageRef to the new digest.

  $args = (Get-ComposeArgs -DockerDir $DockerDir -EnvPath $EnvPath) + @(
    "up", "-d", "--no-deps", "--no-build", "react-pos"
  )
  & docker compose @args
  if ($LASTEXITCODE -ne 0) {
    throw "Live compose up failed (exit $LASTEXITCODE)."
  }

  $deadline = (Get-Date).AddSeconds(60)
  do {
    Start-Sleep -Seconds 1
    $health = docker inspect -f "{{.State.Health.Status}}" $LiveContainerName 2>$null
    if ($health -eq "healthy") { break }
  } while ((Get-Date) -lt $deadline)

  $health = docker inspect -f "{{.State.Health.Status}}" $LiveContainerName 2>$null
  if ($health -ne "healthy") {
    Write-Step "Live health failed ($health) — attempting automatic rollback…"
    Invoke-RollbackCutover -DockerDir $DockerDir -EnvPath $EnvPath -Force
    throw "Live deployment failed health check; rolled back."
  }

  try {
    Assert-HttpOk -Url "http://127.0.0.1:5177/" -ExpectCache "no-cache" -ExpectSubstring "<!doctype html>"
    Assert-HttpOk -Url "http://127.0.0.1:5177/sw.js" -ExpectCache "no-store"
  }
  catch {
    Write-Step "Live HTTP verification failed — attempting automatic rollback…"
    Invoke-RollbackCutover -DockerDir $DockerDir -EnvPath $EnvPath -Force
    throw
  }

  Write-Step "Live :5177 healthy after cutover."
}

function Invoke-RollbackCutover([string]$DockerDir, [string]$EnvPath, [switch]$Force) {
  if (-not $Apply -and -not $Force) {
    Write-Step "Rollback dry-run: would restore ${ImageRepo}:live-preview-prev (pass -Apply to cut over)."
    $prev = docker image inspect "${ImageRepo}:live-preview-prev" 2>$null
    if ($LASTEXITCODE -ne 0) { throw "No rollback image ${ImageRepo}:live-preview-prev found." }
    Write-Step "Rollback image present."
    return
  }

  $prevTag = "${ImageRepo}:live-preview-prev"
  docker image inspect $prevTag 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "No rollback image $prevTag found." }

  Assert-LiveLoopbackPortClear -Port 5177

  $tag = Get-ImageTagFromEnv -Path $EnvPath
  $liveRef = "${ImageRepo}:$tag"
  Write-Step "Restoring $prevTag → $liveRef and recreating live container"
  docker tag $prevTag $liveRef
  if ($LASTEXITCODE -ne 0) { throw "Failed to retag rollback image." }

  $args = (Get-ComposeArgs -DockerDir $DockerDir -EnvPath $EnvPath) + @(
    "up", "-d", "--no-deps", "--no-build", "react-pos"
  )
  & docker compose @args
  if ($LASTEXITCODE -ne 0) { throw "Rollback compose up failed." }

  $deadline = (Get-Date).AddSeconds(60)
  do {
    Start-Sleep -Seconds 1
    $health = docker inspect -f "{{.State.Health.Status}}" $LiveContainerName 2>$null
    if ($health -eq "healthy") { break }
  } while ((Get-Date) -lt $deadline)

  $health = docker inspect -f "{{.State.Health.Status}}" $LiveContainerName 2>$null
  if ($health -ne "healthy") { throw "Rollback container unhealthy ($health)." }
  Assert-HttpOk -Url "http://127.0.0.1:5177/" -ExpectCache "no-cache"
  Write-Step "Rollback complete; live :5177 healthy."
}

function Enter-PublishLock([string]$DockerDir) {
  $lockPath = Join-Path $DockerDir ".publish-exits-frontend.lock"
  if (Test-Path -LiteralPath $lockPath) {
    $raw = Get-Content -LiteralPath $lockPath -Raw
    if ($raw -match 'pid=(\d+)') {
      $lockPid = [int]$Matches[1]
      $proc = Get-Process -Id $lockPid -ErrorAction SilentlyContinue
      if ($proc) {
        throw "Another publish is running (pid=$lockPid). Lock: $lockPath"
      }
    }
    Remove-Item -LiteralPath $lockPath -Force -ErrorAction SilentlyContinue
  }
  $payload = @(
    ("pid={0}" -f $PID)
    ("started={0}" -f (Get-Date -Format o))
    ("host={0}" -f $env:COMPUTERNAME)
  ) -join "`n"
  Set-Content -LiteralPath $lockPath -Value $payload -Encoding ascii
  return $lockPath
}

function Exit-PublishLock([string]$LockPath) {
  if ($LockPath -and (Test-Path -LiteralPath $LockPath)) {
    Remove-Item -LiteralPath $LockPath -Force -ErrorAction SilentlyContinue
  }
}

# --- main ---
$total = [System.Diagnostics.Stopwatch]::StartNew()
$repo = Resolve-RepoRoot -Hint $RepoRoot
$dockerDir = Join-Path $repo "deploy/docker"
$reactDir = Join-Path $repo "src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React"
$stagingHtml = Join-Path $dockerDir ".publish-staging/html"

if (-not $EnvFile) {
  $EnvFile = "C:\Users\speed\Desktop\ExItS-SaaS\deploy\docker\.env.local-validation"
}
if (-not (Test-Path -LiteralPath $EnvFile)) {
  throw "Env file not found: $EnvFile"
}

$imageTag = Get-ImageTagFromEnv -Path $EnvFile
$imageRef = "${ImageRepo}:$imageTag"
$candidateRef = "${ImageRepo}:${imageTag}-candidate"

Write-Step "Repo=$repo"
Write-Step "ImageTag=$imageTag (from env file; secrets not printed)"
Write-Step ("Mode={0} Apply={1}" -f $(if ($Rollback) { "Rollback" } elseif ($FullBuild) { "FullBuild" } else { "FastPrebuilt" }), [bool]$Apply)

$lockPath = Enter-PublishLock -DockerDir $dockerDir
$hostBuildElapsed = [TimeSpan]::Zero
$imageBuildElapsed = [TimeSpan]::Zero

try {
  if ($Rollback) {
    Invoke-RollbackCutover -DockerDir $dockerDir -EnvPath $EnvFile
  }
  elseif ($FullBuild) {
    $prevTag = Backup-LiveImage -ImageRef $imageRef
    $imageBuildElapsed = Build-FullImage -DockerDir $dockerDir -EnvPath $EnvFile -ImageRef $imageRef
    # Compose build retags the live tag; park it on candidate and restore live tag unless -Apply.
    docker tag $imageRef $candidateRef
    if ($LASTEXITCODE -ne 0) { throw "Failed to tag full-build candidate." }
    if (-not $Apply -and $prevTag) {
      docker tag $prevTag $imageRef
      if ($LASTEXITCODE -ne 0) { throw "Failed to restore live image tag after full build validate." }
      Write-Step "Restored $imageRef to pre-build digest (validate-only)."
    }
    Start-ValidateContainer -ImageRef $candidateRef -HostPort $ValidateHostPort
    try {
      Invoke-ValidateChecks -HostPort $ValidateHostPort -ImageRef $candidateRef
      if ($Apply) {
        docker tag $candidateRef $imageRef
        if ($LASTEXITCODE -ne 0) { throw "Failed to promote full-build candidate → $imageRef" }
        Invoke-LiveCutover -DockerDir $dockerDir -EnvPath $EnvFile -ImageRef $imageRef
      }
      else {
        Write-Step "Full-build candidate ready: $candidateRef (live untouched)."
      }
    }
    finally {
      Stop-ValidateContainer
    }
  }
  else {
    # Prefer host node_modules when usable; otherwise containerized build (no host nm mutation).
    if (Test-NodeModulesUsable -ReactDir $reactDir) {
      Ensure-HostDependencies -ReactDir $reactDir
    }
    else {
      Write-Step "Skipping host npm ci (node_modules missing/unusable; containerized build will npm ci inside Docker)."
    }
    $hostBuildElapsed = Invoke-ProductionAssetBuild -ReactDir $reactDir -StagingHtml $stagingHtml
    Assert-DistReady -DistDir $stagingHtml

    # Backup current live image before any retag of the live tag.
    $null = Backup-LiveImage -ImageRef $imageRef
    $imageBuildElapsed = Build-PrebuiltImage -RepoRootPath $repo -ImageRef $candidateRef
    Start-ValidateContainer -ImageRef $candidateRef -HostPort $ValidateHostPort
    try {
      Invoke-ValidateChecks -HostPort $ValidateHostPort -ImageRef $candidateRef
      if ($Apply) {
        docker tag $candidateRef $imageRef
        if ($LASTEXITCODE -ne 0) { throw "Failed to promote candidate → $imageRef" }
        Invoke-LiveCutover -DockerDir $dockerDir -EnvPath $EnvFile -ImageRef $imageRef
      }
      else {
        Write-Step "Candidate image ready: $candidateRef (live untouched)."
      }
    }
    finally {
      Stop-ValidateContainer
    }
  }
}
catch {
  Write-Host ("ERROR: {0}" -f $_.Exception.Message) -ForegroundColor Red
  throw
}
finally {
  Exit-PublishLock -LockPath $lockPath
  Stop-ValidateContainer
}

$total.Stop()

function ConvertTo-TimeSpanSeconds($Value) {
  if ($null -eq $Value) { return 0.0 }
  if ($Value -is [TimeSpan]) { return [double]$Value.TotalSeconds }
  if ($Value -is [System.Collections.IEnumerable] -and -not ($Value -is [string])) {
    $last = @($Value) | Select-Object -Last 1
    if ($last -is [TimeSpan]) { return [double]$last.TotalSeconds }
  }
  return 0.0
}

Write-Host ""
Write-Host "=== Publish-ExitsFrontend summary ==="
Write-Host ("MODE={0}" -f $(if ($Rollback) { "Rollback" } elseif ($FullBuild) { "FullBuild" } else { "FastPrebuilt" }))
Write-Host ("APPLY={0}" -f [bool]$Apply)
Write-Host ("IMAGE_TAG={0}" -f $imageTag)
Write-Host ("CANDIDATE={0}" -f $candidateRef)
Write-Host ("HOST_BUILD_SECONDS={0:N1}" -f (ConvertTo-TimeSpanSeconds $hostBuildElapsed))
Write-Host ("IMAGE_BUILD_SECONDS={0:N1}" -f (ConvertTo-TimeSpanSeconds $imageBuildElapsed))
Write-Host ("TOTAL_SECONDS={0:N1}" -f $total.Elapsed.TotalSeconds)
Write-Host ("LIVE_CUTOVER={0}" -f $(if ($Apply) { "YES" } else { "NO (validate only)" }))
Write-Host "ORIGINAL_DOCKERFILE=deploy/docker/Dockerfile.pos-react (fallback -FullBuild)"
Write-Host "PREBUILT_DOCKERFILE=deploy/docker/Dockerfile.pos-react.prebuilt"
Write-Host "OK"
