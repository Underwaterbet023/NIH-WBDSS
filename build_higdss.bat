@echo off
title HIGDSS - Standalone Executable Build Pipeline
echo ===============================================================================
echo          HIGDSS - Ground Water Decision Support System Packager
echo                National Institute of Hydrology (NIH)
echo ===============================================================================
echo.

cd /d "%~dp0"

echo [1/4] Building Next.js Static Web Frontend...
cd frontend
call npm run build
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Frontend build failed.
    pause
    exit /b %ERRORLEVEL%
)
cd ..

echo.
echo [2/4] Freezing Python FastAPI Backend with PyInstaller...
call "backend\venv\Scripts\python.exe" backend\packager.py
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Backend packaging failed.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [3/4] Syncing Assets to Desktop Bundle...
if exist "desktop\out" rmdir /s /q "desktop\out"
xcopy /e /i /y "frontend\out" "desktop\out"
copy /y "logo.png" "desktop\logo.png"
copy /y "logo.ico" "desktop\logo.ico"

echo.
echo [4/4] Packaging Standalone Executables (Installer & Portable)...
cd desktop
call npm run build:win
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Electron packaging failed.
    pause
    exit /b %ERRORLEVEL%
)
cd ..

echo.
echo ===============================================================================
echo [SUCCESS] HIGDSS Desktop Packaging Complete!
echo Outputs located in: "%~dp0desktop\dist\"
echo   - HIGDSS Setup 1.0.0.exe  (Windows Installer with Desktop Shortcut)
echo   - HIGDSS-Portable.exe     (Single Portable Executable)
echo   - win-unpacked\HIGDSS.exe (Ready-to-run Unpacked Executable)
echo ===============================================================================
pause
