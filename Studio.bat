@echo off
rem Opens the Mythology Video Studio website. Keep this window open while you work.
title Mythology Video Studio
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Ask for help, or see docs\PC_SETUP.md.
  pause
  exit /b 1
)
python studio\server.py
pause
