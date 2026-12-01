@echo off
rem THROWAWAY SPIKE for ticket 01: removes the test panel.
rem It leaves PlayerDebugMode on, because the Diagram tool panel needs it.
setlocal
set "DEST=%APPDATA%\Adobe\CEP\extensions\SpellCheckSpike"

tasklist /fi "imagename eq Photoshop.exe" 2>nul | find /i "Photoshop.exe" >nul
if not errorlevel 1 goto running

if exist "%DEST%" rmdir /s /q "%DEST%"
echo.
echo Spell Check Spike removed.
echo.
pause
exit /b 0

:running
echo.
echo Photoshop is running. Close it first, then run Uninstall.bat again.
echo.
pause
exit /b 1
