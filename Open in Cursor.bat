@echo off
set "CURSOR=%LOCALAPPDATA%\Programs\cursor\Cursor.exe"
set "FOLDER=%~dp0"
if exist "%CURSOR%" (
  start "" "%CURSOR%" "%FOLDER%moon-south-pole.code-workspace"
) else (
  start "" cursor "%FOLDER%"
)
echo Opening moon-south-pole in Cursor...
timeout /t 3
