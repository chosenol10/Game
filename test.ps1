$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    $compiler = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    New-Item -ItemType Directory -Force build | Out-Null
    & $compiler /nologo /codepage:65001 /out:build/Check.exe Game\Assets\Core\*.cs Tests\Smoke.cs
    if ($LASTEXITCODE) { throw "Compile failed" }
    & ./build/Check.exe
    if ($LASTEXITCODE) { throw "Simulation failed" }
} finally { Pop-Location }
