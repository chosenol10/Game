@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1 || (echo Can cai Node.js 22+ & pause & exit /b 1)
node Play/host.cjs --open
pause
