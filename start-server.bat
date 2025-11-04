@echo off
echo ========================================
echo AgriGenius Smart Agriculture Platform
echo Starting Server...
echo ========================================
echo.

echo Checking Python installation...
python --version

echo.
echo Starting AgriGenius server...
python run.py

echo.
echo Server stopped.
pause