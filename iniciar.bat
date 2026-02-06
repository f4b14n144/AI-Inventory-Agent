@echo off
chcp 65001 >nul
title Inventario IA - Servidor
color 0A

:: Obtener IP local automáticamente
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do set LOCAL_IP=%%b
)
if "%LOCAL_IP%"=="" set LOCAL_IP=localhost

echo ============================================
echo    INVENTARIO IA - INICIO RAPIDO
echo    Tu IP: %LOCAL_IP%
echo ============================================
echo.

:: ---- VERIFICAR PYTHON ----
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python no esta instalado o no esta en PATH
    echo Descarga Python de https://python.org
    pause
    exit /b 1
)
echo [OK] Python encontrado

:: ---- VERIFICAR NODE ----
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado o no esta en PATH
    echo Descarga Node de https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js encontrado

:: ---- INSTALAR DEPENDENCIAS BACKEND ----
echo.
echo [1/3] Instalando dependencias del backend...
cd /d "%~dp0"
pip install -r requirements.txt --quiet 2>nul
echo [OK] Dependencias backend instaladas

:: ---- INSTALAR DEPENDENCIAS FRONTEND ----
echo.
echo [2/3] Instalando dependencias del frontend...
cd /d "%~dp0frontend"
if not exist node_modules (
    call npm install 2>nul
) else (
    echo      node_modules ya existe, saltando...
)
echo [OK] Dependencias frontend listas

:: ---- INICIAR SERVIDORES ----
echo.
echo [3/3] Iniciando servidores...
echo.
echo ============================================
echo.
echo    BACKEND:  http://%LOCAL_IP%:9000
echo    FRONTEND: http://%LOCAL_IP%:5173
echo    DOCS:     http://%LOCAL_IP%:9000/docs
echo.
echo    Desde tu celular o otro PC en la red:
echo    http://%LOCAL_IP%:5173
echo.
echo    Base de datos: SQLite (automatica, sin config)
echo    Archivo: business_backend\data\inventario.db
echo.
echo ============================================
echo.

:: Iniciar backend en nueva ventana
cd /d "%~dp0"
start "BACKEND" cmd /k "cd /d "%~dp0" && python -m business_backend.main --port 9000 --host 0.0.0.0"

:: Esperar a que el backend arranque
echo Esperando que el backend inicie...
timeout /t 4 /nobreak >nul

:: Iniciar frontend en nueva ventana
cd /d "%~dp0frontend"
start "FRONTEND" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --host 0.0.0.0 --port 5173"

:: Esperar y abrir navegador
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo [LISTO] Todo corriendo!
echo.
echo Se abrieron 2 ventanas extra:
echo   - BACKEND (Python/FastAPI en puerto 9000)
echo   - FRONTEND (React/Vite en puerto 5173)
echo.
echo Para detener todo, cierra esas 2 ventanas.
echo.
pause
