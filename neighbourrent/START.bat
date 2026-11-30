@echo off
title NeighbourRent - Hyperlocal Rental Marketplace
cd /d "%~dp0"

echo ======================================================================
echo           NEIGHBOURRENT - HYPERLOCAL EQUIPMENT RENTAL
echo           "Share What You Own. Rent What You Need."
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
        echo [*] Please download and install Node.js (LTS version) from:
        echo     https://nodejs.org/
        echo.
        pause
        exit /b 1
    )
)

echo [*] Node.js version:
node -v
echo [*] NPM version:
call npm -v
echo.

:: Check dependencies
if not exist "%~dp0node_modules" (
    echo [*] First time setup: Installing dependencies...
    echo [*] This will take approximately 1-2 minutes...
    call npm install
    if %errorlevel% neq 0 (
        echo [!] Dependency installation failed. Please check your internet connection.
        pause
        exit /b 1
    )
    echo [*] Dependencies installed successfully!
    echo.
)

:: Automatically launch browser after 2 seconds in a background thread
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

echo ======================================================================
echo  Starting NeighbourRent development server on http://localhost:3000
echo  Press Ctrl+C in this window anytime to stop the server.
echo ======================================================================
echo.

call npm run dev -- --port 3000 --host

if %errorlevel% neq 0 (
    echo.
    echo [!] Server stopped or encountered an error.
    pause
)
