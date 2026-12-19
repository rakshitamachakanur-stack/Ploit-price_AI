Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "Starting PricePilot AI Fullstack Architecture" -ForegroundColor Green
Write-Host "==============================================================================" -ForegroundColor Cyan

$root = Split-Path -Parent $PSScriptRoot

Write-Host "[1/3] Launching Python FastAPI ML Service on http://localhost:8000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\ml-service'; python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

Start-Sleep -Seconds 3

Write-Host "[2/3] Launching Node.js Backend API Gateway on http://localhost:5000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; npm start"

Start-Sleep -Seconds 2

Write-Host "[3/3] Launching React Vite Frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; npm run dev"

Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "[READY] PricePilot AI is running!" -ForegroundColor Green
Write-Host "Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host "Backend API: http://localhost:5000" -ForegroundColor White
Write-Host "ML Service:  http://localhost:8000" -ForegroundColor White
Write-Host "==============================================================================" -ForegroundColor Cyan
