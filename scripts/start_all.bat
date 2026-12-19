@echo off
echo ==============================================================================
echo Starting PricePilot AI Fullstack Architecture
echo ==============================================================================

echo [1/3] Launching Python FastAPI ML Service on http://localhost:8000 ...
start "PricePilot - ML Service" cmd /k "cd ml-service && python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo [2/3] Launching Node.js Backend API Gateway on http://localhost:5000 ...
start "PricePilot - Backend API" cmd /k "cd backend && npm start"

timeout /t 2 /nobreak >nul

echo [3/3] Launching React Vite Frontend on http://localhost:3000 ...
start "PricePilot - React Frontend" cmd /k "cd frontend && npm run dev"

echo ==============================================================================
echo [READY] PricePilot AI is now running!
echo Frontend:    http://localhost:3000
echo Backend API: http://localhost:5000
echo ML Service:  http://localhost:8000
echo ==============================================================================
