# language: PowerShell 5.1+, file: forge-vault/scripts/register-watch.ps1
# Registers the durable logon + daily watch task. MUST run elevated (right-click Install-Watch.bat -> Run as administrator).
$ErrorActionPreference = 'Stop'
$vp = Join-Path $PSScriptRoot 'vault.ps1'
if (-not (Test-Path -LiteralPath $vp)) { throw "vault.ps1 missing next to this script: $vp" }
$argLine = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $vp + '" -Command watch -Auto -Silent'
$a = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $argLine
$t1 = New-ScheduledTaskTrigger -AtLogOn
$t2 = New-ScheduledTaskTrigger -Daily -At '03:00'
Register-ScheduledTask -TaskName 'ForgeVaultWatch' -Action $a -Trigger @($t1, $t2) -Description 'forge-vault auto-attach on update damage' -Force | Out-Null
Write-Host '[ok] ForgeVaultWatch registered (at logon + 03:00 daily)'
Get-ScheduledTask -TaskName 'ForgeVaultWatch' | Select-Object TaskName, State | Format-Table -AutoSize
