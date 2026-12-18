@echo off
cd /d "E:\AI\Tanh"

powershell -NoProfile -Command "if (-not (Test-NetConnection -ComputerName 127.0.0.1 -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue)) { Start-Process -FilePath 'node' -ArgumentList 'E:\AI\Tanh\server.mjs' -WorkingDirectory 'E:\AI\Tanh' -WindowStyle Hidden; Start-Sleep -Milliseconds 800 }"

start "" "http://127.0.0.1:3000"
