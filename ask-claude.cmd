@echo off
title Ask Claude helper
cd /d "%~dp0"
node tools\ask-server.mjs
pause
