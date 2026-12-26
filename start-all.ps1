# Starts Backend CMS API (5000), Admin Studio (5173), and Portfolio Frontend (3000)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Backend CMS API on http://localhost:5000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; npm run dev"

Write-Host "Starting CMS Admin Studio on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\admin'; npm run dev"

Write-Host "Starting Portfolio Frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host "`nAll 3 services launched! Login to Admin Studio with admin@portfolio.dev / Admin123!" -ForegroundColor White
