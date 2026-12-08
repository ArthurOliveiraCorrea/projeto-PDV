
@echo off

echo ==================================
echo       INICIANDO O SISTEMA PDV
echo ==================================

cd /d "%~dp0"

echo.
echo Iniciando o servidor Node.js...

start "Servidor PDV" cmd /k "cd /d ""%~dp0"" && npm start"

timeout /t 3 /nobreak >nul

echo.
echo Iniciando o Cloudflare Tunnel...

start "Cloudflare Tunnel" cmd /k "cd /d ""%~dp0"" && ""%~dp0cloudflared.exe"" tunnel --url http://localhost:3000"

echo.
echo As duas janelas foram abertas!
