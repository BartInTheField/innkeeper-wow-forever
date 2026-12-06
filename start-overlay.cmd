@echo off
rem Starts the Claude overlay for WoW. Ctrl+Alt+C shows/hides it.
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0overlay"
start "" "%~dp0overlay\node_modules\electron\dist\electron.exe" .
