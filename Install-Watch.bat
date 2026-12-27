@echo off
title Safety Kit - install watch task (elevated)
setlocal
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting elevation for one-time task registration...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\register-watch.ps1"
echo.
pause
endlocal
