param([string]$Id)
$ErrorActionPreference = 'Stop'
$tasks = Import-Csv "$PSScriptRoot/Studio/tasks.csv" -Encoding UTF8
if (!$Id) { $tasks | Format-Table -Wrap; return }
$t = @($tasks | Where-Object id -eq $Id)
if ($t.Count -ne 1) { throw "Unknown or duplicate task" }
$owner = $t[0].owner
Get-Content "$PSScriptRoot/Studio/$owner.md" -Raw -Encoding UTF8
"$Id [$($t[0].status)] $($t[0].task)"
