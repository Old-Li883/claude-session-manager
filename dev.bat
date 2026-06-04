@echo off
chcp 65001 >nul
title Claude Session Manager - Dev
cd /d "%~dp0"

where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm not found, please install Node.js first
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed
        pause
        exit /b 1
    )
)

echo ============================================
echo   Claude Session Manager - Starting...
echo ============================================
echo.
npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Failed to start
    pause
)
