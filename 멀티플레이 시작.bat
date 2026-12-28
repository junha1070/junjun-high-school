@echo off
chcp 65001 >nul
title Junjun Server
cd /d "%~dp0"
where dotnet >nul 2>nul
if errorlevel 1 (
  echo .NET 5 ASP.NET Core Runtime is required.
  pause
  exit /b 1
)
dotnet "%~dp0server\app\Junjun.dll" --open
pause
