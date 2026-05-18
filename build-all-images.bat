@echo off
title DealWear - Build All Docker Images
echo ==================================================
echo Starting build automation script...
echo ==================================================
powershell -ExecutionPolicy Bypass -File "%~dp0build-all-images.ps1"
echo ==================================================
echo Press any key to exit...
pause > nul
