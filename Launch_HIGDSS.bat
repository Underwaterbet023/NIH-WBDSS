@echo off
title HIGDSS - Hydrological Intelligence & Groundwater Decision Support System
cd /d "%~dp0"

echo ===============================================================================
echo          HIGDSS - Groundwater Decision Support System Launcher
echo                National Institute of Hydrology (NIH)
echo ===============================================================================
echo.

set "INSTALLED_EXE=%LOCALAPPDATA%\Programs\HIGDSS\HIGDSS.exe"
set "INSTALLER_EXE=%~dp0desktop\dist\HIGDSS Setup 1.0.0.exe"
set "PORTABLE_EXE=%~dp0desktop\dist\HIGDSS-Portable.exe"
set "UNPACKED_EXE=%~dp0desktop\dist\win-unpacked\HIGDSS.exe"

:: 1. If already installed in Windows Programs, launch installed HIGDSS
if exist "%INSTALLED_EXE%" (
    echo [OK] Launching installed HIGDSS application...
    start "" "%INSTALLED_EXE%"
    exit /b 0
)

:: 2. If Installer exists, execute one-click installer (registers in Start Menu and Windows Search)
if exist "%INSTALLER_EXE%" (
    echo [INFO] Installing HIGDSS into your Windows System...
    echo [INFO] This will create Desktop and Start Menu shortcuts so you can search 'HIGDSS' in Windows!
    start "" "%INSTALLER_EXE%"
    exit /b 0
)

:: 3. Fallback to unpacked or portable
if exist "%UNPACKED_EXE%" (
    echo [OK] Launching HIGDSS standalone...
    start "" "%UNPACKED_EXE%"
    exit /b 0
)

if exist "%PORTABLE_EXE%" (
    echo [OK] Launching HIGDSS Portable...
    start "" "%PORTABLE_EXE%"
    exit /b 0
)

echo [ERROR] No executable found. Running build pipeline...
call "%~dp0build_higdss.bat"
