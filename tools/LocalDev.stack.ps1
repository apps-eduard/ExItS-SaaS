#Requires -Version 5.1
# Fast local development ports. These must stay off the Docker/local-validation app ports.
# Dot-source after LocalValidation.stack.ps1. Not Production.

$script:LocalDevStack = [pscustomobject]@{
    # Existing Development launchSettings ports. They do not overlap 8091/8092.
    PlatformApiPort = 5288
    PosApiPort      = 5290
    # 5177 is Docker react-pos and Start-LocalValidation Vite. 5176 is Loan Manager.
    ReactPosPort    = 5178
    # ExItS-Shadcn Vite (same host API proxies as 5178).
    ShadcnReactPort = 2030
    # 8095 is Docker admin-web and the validation Admin Vite default.
    AdminPort       = 5195
    LoanPort        = 5176
    StateDirectory  = 'ExItS\LocalDev'
    StateFileName   = 'launcher-state.json'
    DataProtectionDirectory = 'ExItS\LocalDev\DataProtectionKeys'
}

function Get-LocalDevReservedValidationPorts {
    return @(
        [int]$LocalValidationStack.DefaultPlatformApiPort,
        [int]$LocalValidationStack.DefaultPosApiPort,
        [int]$LocalValidationStack.DefaultAdminPort,
        [int]$LocalValidationStack.DefaultReactPosPort,
        [int]$LocalValidationStack.DefaultPlatformDbPort,
        [int]$LocalValidationStack.DefaultPosDbPort
    )
}

function Get-LocalDevAppPorts {
    param([switch]$IncludeLoanManager)

    $ports = @(
        [int]$LocalDevStack.PlatformApiPort,
        [int]$LocalDevStack.PosApiPort,
        [int]$LocalDevStack.ReactPosPort,
        [int]$LocalDevStack.AdminPort
    )
    if ($IncludeLoanManager) {
        $ports += [int]$LocalDevStack.LoanPort
    }
    return $ports
}

function Get-LocalDevServicePort {
    param([Parameter(Mandatory)][string]$ServiceKey)

    switch ($ServiceKey.Trim().ToLowerInvariant()) {
        'platform-api' { return [int]$LocalDevStack.PlatformApiPort }
        'pos-api' { return [int]$LocalDevStack.PosApiPort }
        'react-pos' { return [int]$LocalDevStack.ReactPosPort }
        'platform-admin' { return [int]$LocalDevStack.AdminPort }
        'mailpit' { return 8025 }
        default { throw "Unknown fast-dev service '$ServiceKey'." }
    }
}

function Test-LocalDevPortsDoNotOverlapValidation {
    $reserved = @(Get-LocalDevReservedValidationPorts)
    $devPorts = @(Get-LocalDevAppPorts -IncludeLoanManager)
    $devPorts += [int]$LocalDevStack.ShadcnReactPort
    foreach ($port in $devPorts) {
        if ($reserved -contains $port) {
            throw "Fast-dev port $port overlaps a local-validation/Docker port."
        }
    }
}

function Get-LocalDevListeningOwner {
    param([Parameter(Mandatory)][int]$Port)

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

<#
.SYNOPSIS
  Refuse to proceed when a reserved ExItS port is held by another worktree.
  Does not stop or kill any process.
#>
function Assert-LocalDevReservedPortsNotForeign {
    param(
        [Parameter(Mandatory)][string]$ExpectedRepoRoot,
        [Parameter(Mandatory)][hashtable]$PortLabels
    )

    $expected = [System.IO.Path]::GetFullPath($ExpectedRepoRoot).TrimEnd('\')
    $blockers = @()
    foreach ($entry in ($PortLabels.GetEnumerator() | Sort-Object { [int]$_.Key })) {
        $owner = Get-LocalDevListeningOwner -Port ([int]$entry.Key)
        if ($null -eq $owner) { continue }
        $cmd = [string]$owner.CommandLine
        if ([string]::IsNullOrWhiteSpace($cmd)) { continue }
        # Foreign ExItS worktree path in the owner command line (sibling Desktop roots, etc.).
        if ($cmd -match '(?i)(ExItS[^\\/]*|exits[^\\/]*)') {
            $looksLikeThisRepo = $cmd.IndexOf($expected, [System.StringComparison]::OrdinalIgnoreCase) -ge 0
            $looksLikeOtherExIts = ($cmd -match '(?i)Desktop\\ExItS') -and -not $looksLikeThisRepo
            if ($looksLikeOtherExIts) {
                $blockers += ("Port {0} ({1}) is occupied by PID {2} from another ExItS worktree. Free it manually and retry. This launcher does not stop unrelated processes. Cmd: {3}" -f `
                    $entry.Key, $entry.Value, $owner.ProcessId, $(if ($cmd.Length -gt 160) { $cmd.Substring(0, 160) + '...' } else { $cmd }))
            }
        }
    }
    if ($blockers.Count -gt 0) {
        throw ($blockers -join [Environment]::NewLine)
    }
}
