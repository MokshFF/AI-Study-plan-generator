@echo off
title PrepFlow 3D Study Plan Generator
echo ==========================================================
echo Starting PrepFlow 3D - AI Personalized Study Plan Generator
echo Bennett University SCSE4041 Prompt Engineering Mini-Project
echo ==========================================================

REM Start FastAPI Backend
echo Starting FastAPI Backend on http://127.0.0.1:8000...
start "PrepFlow 3D Backend" cmd /k "python -m uvicorn backend_api:app --host 127.0.0.1 --port 8000"

REM Wait 2 seconds
timeout /t 2 /nobreak >nul

REM Start Vite React Frontend
echo Starting 3D Web Application on http://127.0.0.1:3000...
start "PrepFlow 3D Frontend" cmd /k "cd frontend && npm run dev -- --host 127.0.0.1 --port 3000"

REM Open Browser
timeout /t 2 /nobreak >nul
start http://127.0.0.1:3000

echo App launched successfully!
