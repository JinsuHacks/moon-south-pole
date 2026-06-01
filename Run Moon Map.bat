@echo off
cd /d "%~dp0"
echo Starting Moon South Pole 3D map...
start http://localhost:5173
npm run dev
