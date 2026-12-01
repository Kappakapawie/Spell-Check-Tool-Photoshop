@echo off
rem THROWAWAY SPIKE for ticket 01: installs the test panel for the current user.
setlocal
set "SRC=%~dp0panel"
set "DEST=%APPDATA%\Adobe\CEP\extensions\SpellCheckSpike"

tasklist /fi "imagename eq Photoshop.exe" 2>nul | find /i "Photoshop.exe" >nul
if not errorlevel 1 goto running

rem Allow unsigned panels for the current user, CEP 9 to 13. The Diagram tool needs this too.
for %%v in (9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul

if exist "%DEST%" rmdir /s /q "%DEST%"
rem Clear the panel's CEP cache so Photoshop cannot keep an old copy.
for /d %%c in ("%TEMP%\cep_cache\*spellchecktool.spike*") do rmdir /s /q "%%c"
xcopy "%SRC%" "%DEST%" /E /I /Y /Q >nul
if errorlevel 1 goto failed

echo.
echo Installed to %DEST%
echo Start Photoshop, then open: Window, Extensions [Legacy], Spell Check Spike
echo.
pause
exit /b 0

:running
echo.
echo Photoshop is running. Close it first, then run Install.bat again.
echo.
pause
exit /b 1

:failed
echo.
echo Copying the panel failed. Nothing else was changed except the PlayerDebugMode setting.
echo.
pause
exit /b 1
