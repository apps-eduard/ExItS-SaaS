#Requires -Version 7.0
<#
.SYNOPSIS
  Provision an isolated Consumer PostgreSQL database. Refuses Local Validation and fast-local ports.
.NOTES
  Passwords come from environment variables. Never commit credentials.
  Forbidden ports: 15533, 15534, 5434.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string] $AdminConnectionString,
    [string] $DatabaseName = 'exits_consumer',
    [string] $OwnerRole = 'exits_consumer_owner',
    [string] $AppRole = 'exits_consumer_app',
    [string] $OwnerPassword = $env:EXITS_CONSUMER_OWNER_PASSWORD,
    [string] $AppPassword = $env:EXITS_CONSUMER_APP_PASSWORD,
    [switch] $ApplyMigrations
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

if ([string]::IsNullOrWhiteSpace($OwnerPassword) -or [string]::IsNullOrWhiteSpace($AppPassword)) {
    throw 'Set EXITS_CONSUMER_OWNER_PASSWORD and EXITS_CONSUMER_APP_PASSWORD (or -OwnerPassword / -AppPassword). Do not commit them.'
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
$project = Join-Path $repoRoot 'src\Consumer\ExItS.Consumer.Infrastructure\ExItS.Consumer.Infrastructure.csproj'

Write-Host "Provisioning isolated Consumer database '$DatabaseName' on port $port."
Write-Host 'B7.1 does not wire Platform runtime to this database. Personal HTTP stays on Platform until a later cutover authorization.'

if ($ApplyMigrations) {
    $env:CONSUMER_DATABASE = $AdminConnectionString
    & dotnet ef database update --project $project --context ConsumerDbContext -- $AdminConnectionString
    if ($LASTEXITCODE -ne 0) { throw 'Consumer migration apply failed.' }
}

Write-Host 'Provisioning SQL is implemented in ConsumerDatabaseProvisioning. Use the Consumer integration rehearsal on disposable PostgreSQL 18 for apply/rollback/re-apply evidence.'
Write-Host "Owner role: $OwnerRole. App role: $AppRole. Pool budget: 16."
