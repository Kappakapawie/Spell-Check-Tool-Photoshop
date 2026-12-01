@echo off
rem Updates this folder to the newest version from GitHub. Works with or without git.
setlocal EnableExtensions

rem A batch file that is overwritten while it runs breaks, so run from a temp copy.
if /i "%~1"=="/run" goto run
set "TMPBAT=%TEMP%\SpellCheckTool-Update.bat"
copy /y "%~f0" "%TMPBAT%" >nul
if errorlevel 1 goto nocopy
"%TMPBAT%" /run "%~dp0."
exit /b

:nocopy
echo Could not copy the updater to %TEMP%. Nothing was changed.
pause
exit /b 1

:run
set "ROOT=%~f2"
set "REPO=Kappakapawie/Spell-Check-Tool-Photoshop"
echo Updating %ROOT%
echo from https://github.com/%REPO%
echo.

if not exist "%ROOT%\.git" goto usezip
where git >nul 2>nul
if errorlevel 1 goto usezip

rem ---- This folder is a git clone: pull.
pushd "%ROOT%"
git pull --ff-only
set "RC=%errorlevel%"
git log -1 --format="Now at version %%h: %%s"
popd
if not "%RC%"=="0" goto gitfailed
goto panels

rem ---- Not a git clone: download the newest ZIP and copy it over this folder.
:usezip
set "WORK=%TEMP%\SpellCheckTool-Update"
if exist "%WORK%" rmdir /s /q "%WORK%"
mkdir "%WORK%"
echo Downloading the newest version...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/%REPO%/archive/HEAD.zip' -OutFile '%WORK%\repo.zip'; Expand-Archive -LiteralPath '%WORK%\repo.zip' -DestinationPath '%WORK%\x' -Force"
if errorlevel 1 goto downloadfailed
set "SRC="
for /d %%d in ("%WORK%\x\*") do set "SRC=%%d"
if not defined SRC goto downloadfailed

rem Copy everything except git data and test logs. Files you added are kept.
robocopy "%SRC%" "%ROOT%" /E /XD .git out /R:2 /W:1 /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 goto copyfailed
for %%d in ("%SRC%") do set "VER=%%~nxd"
set "VER=%VER:Spell-Check-Tool-Photoshop-=%"
>"%ROOT%\.version" echo %VER%
rmdir /s /q "%WORK%"
echo Now at version %VER:~0,7%

rem ---- Installed panels keep their own copy: offer to reinstall them.
:panels
if not exist "%APPDATA%\Adobe\CEP\extensions\SpellCheckSpike" goto done
if not exist "%ROOT%\spike\Install.bat" goto done
echo.
echo The Spell Check Spike panel is installed and has its own copy, so it needs
echo reinstalling to get the new version. Close Photoshop first.
choice /c YN /n /m "Reinstall the panel now? [Y/N] "
if errorlevel 2 goto done
call "%ROOT%\spike\Install.bat"
exit /b 0

:done
echo.
echo Up to date. Restart Photoshop, or run the scripts again, to use the new version.
pause
exit /b 0

:gitfailed
echo.
echo git could not update this folder, probably because files here were changed.
echo Nothing was overwritten. Ask Claude what to do, or delete the changed files
echo and run Update.bat again.
pause
exit /b 1

:downloadfailed
echo.
echo Downloading failed. Check the internet connection and run Update.bat again.
echo Nothing was changed.
pause
exit /b 1

:copyfailed
echo.
echo Copying the new files failed, maybe because a file is open in another program.
echo Close Photoshop and other programs using these files, then run Update.bat again.
pause
exit /b 1
