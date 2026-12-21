@echo off
rem Windows: dubbelklik om de goedgekeurde beelden uit artwork\inbox naar een pull request te sturen.
cd /d "%~dp0\.."
node artwork\beelden-naar-pr.mjs %*
echo.
pause
