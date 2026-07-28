@echo off
title Rallye du Pyla - localhost
cd /d "%~dp0"
echo.
echo  ===========================================
echo   Rallye du Pyla - http://localhost:8088
echo  ===========================================
echo.
start "" "http://localhost:8088"
php -S localhost:8088
pause
