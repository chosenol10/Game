@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Can cai Node.js 22+ & pause & exit /b 1)
where codex.exe >nul 2>&1 || for /d %%G in ("%LOCALAPPDATA%\OpenAI\Codex\bin\*") do if exist "%%G\codex.exe" set "PATH=%%G;%PATH%"
node Studio/server.mjs --open
pause
