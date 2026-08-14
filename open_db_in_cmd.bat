@echo off
title Clarity Database Shell
cd /d "%~dp0backend"
node src/db_shell.js
pause
