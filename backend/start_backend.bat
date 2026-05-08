@echo off
title FDD Backend Server
color 0A
echo ============================================
echo   AI Fabric Defect Detection - Backend
echo ============================================
echo.
echo Starting Flask Backend on http://localhost:5000
echo Please wait while models are loading...
echo.
cd /d "%~dp0"
call venv\Scripts\activate.bat
python app.py
echo.
echo Backend stopped. Press any key to close...
pause >nul
