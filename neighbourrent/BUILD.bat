@echo off
title NeighbourRent - Production Build
cd /d "%~dp0"

echo ======================================================================
echo           NEIGHBOURRENT - PRODUCTION BUILD SCRIPT
echo ======================================================================
echo.

:: Detect Node.js environment
if exist "%~dp0tools\node-v20.18.1-win-x64\node.exe" (
    echo [*] Using bundled portable Node.js environment...
    set "PATH=%~dp0tools\node-v20.18.1-win-x64;%PATH%"
) else (
    echo [*] Checking system Node.js...
    where node >nul 2>nul
    if %errorlevel% neq 0 (
        echo [!] Error: Node.js was not found on your system.
        echo [*] Please install Node.js from https://nodejs.org/
        pause
        exit /b 1
    )
)

:: Check dependencies
if not exist "%~dp0node_modules" (
    echo [*] Installing dependencies before build...
    call npm install
)

echo [*] Compiling TypeScript and bundling with Vite...
call npm run build

if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo  [SUCCESS] Production build completed successfully!
    echo  Distribution files are in: %~dp0dist\
    echo ======================================================================
    echo.
) else (
    echo.
    echo [!] Build failed. Please inspect the errors above.
)

pause
