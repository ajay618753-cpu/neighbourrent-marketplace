@echo off
title NeighbourRent - Install Dependencies
cd /d "%~dp0"

echo ======================================================================
echo           NEIGHBOURRENT - DEPENDENCY INSTALLER
echo ======================================================================
echo.

if exist "%~dp0tools\node-v20.18.1-win-x64\node.exe" (
    echo [*] Using bundled portable Node.js...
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

echo [*] Installing all project dependencies via npm...
call npm install

if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo  [SUCCESS] All dependencies installed successfully!
    echo  You can now run START.bat to launch NeighbourRent.
    echo ======================================================================
    echo.
) else (
    echo.
    echo [!] Installation failed.
)

pause
