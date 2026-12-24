#Requires -Version 7.0
<#
.SYNOPSIS
  Provision an isolated Consumer PostgreSQL database. Refuses Local Validation and fast-local ports.
.NOTES
  Passwords come from environment variables. Never commit credentials.
  Forbidden ports: 15533, 15534, 5434.
  Migrations run as the owner role, not the admin or application role.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $AdminConnectionString,
    [string] $DatabaseName = 'exits_consumer',
    [string] $OwnerPassword = $env:EXITS_CONSUMER_OWNER_PASSWORD,
    [string] $AppPassword = $env:EXITS_CONSUMER_APP_PASSWORD,
    [string] $BackupPassword = $env:EXITS_CONSUMER_BACKUP_PASSWORD,
    [switch] $ApplyMigrations
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if ([string]::IsNullOrWhiteSpace($OwnerPassword) -or [string]::IsNullOrWhiteSpace($AppPassword) -or [string]::IsNullOrWhiteSpace($BackupPassword)) {
    throw 'Set EXITS_CONSUMER_OWNER_PASSWORD, EXITS_CONSUMER_APP_PASSWORD, and EXITS_CONSUMER_BACKUP_PASSWORD. Do not commit them.'
}

$builder = [System.Data.Common.DbConnectionStringBuilder]::new()
$builder.ConnectionString = $AdminConnectionString
$portText = if ($builder.ContainsKey('Port')) { [string]$builder['Port'] } else { '5432' }
$port = [int]$portText
if (@(15533, 15534, 5434) -contains $port) {
    throw "Consumer provisioning must not target reserved port $port."
}
$database = if ($builder.ContainsKey('Database')) { [string]$builder['Database'] } else { '' }
if ($database -match 'exits_platform|exits_pos|ExItS_Platform|ExItS_PinoyBusinessPOS') {
    throw 'Consumer provisioning must not target Platform or POS databases.'
}

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$cli = Join-Path $repoRoot 'tools\ExItS.ConsumerDatabase.Cli\ExItS.ConsumerDatabase.Cli.csproj'

$env:EXITS_CONSUMER_ADMIN_DATABASE = $AdminConnectionString
$env:EXITS_CONSUMER_DATABASE_NAME = $DatabaseName
$env:EXITS_CONSUMER_OWNER_PASSWORD = $OwnerPassword
$env:EXITS_CONSUMER_APP_PASSWORD = $AppPassword
$env:EXITS_CONSUMER_BACKUP_PASSWORD = $BackupPassword

Write-Host "Provisioning isolated Consumer database '$DatabaseName' on port $port."
Write-Host 'B7.1 does not wire Platform runtime to this database. Personal HTTP stays on Platform until a later cutover authorization.'

& dotnet run --project $cli -c Release -- provision
if ($LASTEXITCODE -ne 0) { throw 'Consumer provisioning failed.' }

if ($ApplyMigrations) {
    $ownerBuilder = [System.Data.Common.DbConnectionStringBuilder]::new()
    $ownerBuilder.ConnectionString = $AdminConnectionString
    $ownerHost = if ($ownerBuilder.ContainsKey('Host')) { [string]$ownerBuilder['Host'] } else { '127.0.0.1' }
    $ownerCs = "Host=$ownerHost;Port=$port;Database=$DatabaseName;Username=exits_consumer_owner;Password=$OwnerPassword"
    $env:EXITS_CONSUMER_OWNER_DATABASE = $ownerCs
    $env:CONSUMER_DATABASE = $ownerCs
    & dotnet run --project $cli -c Release -- migrate
    if ($LASTEXITCODE -ne 0) { throw 'Consumer migration apply failed.' }
}

Write-Host 'Owner role applies migrations. App role receives DML without migration-history writes. Backup role is read-only.'
Write-Host 'Pool budget: Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable connections.'
