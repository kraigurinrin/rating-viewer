@echo off
cd /d "%~dp0"
echo Starting AstroDX Rating Viewer LAN Sync Server...
start "" "http://localhost:8765/"
python sync_server.py
pause
