@echo off
cd /d "%~dp0"
echo Keep this window open while using the ARAS website.
node --env-file-if-exists=.env local-server.mjs --open
if errorlevel 1 pause
