@echo off
REM E-Commerce Application Quick Start Script for Windows

echo.
echo 🚀 E-Commerce Application Quick Start
echo ======================================
echo.

REM Default ports
set BACKEND_PORT=9000
set FRONTEND_PORT=3001

if not "%1"=="" set BACKEND_PORT=%1
if not "%2"=="" set FRONTEND_PORT=%2

echo Backend Configuration:
echo   Port: %BACKEND_PORT%
echo   URL: http://localhost:%BACKEND_PORT%
echo.

echo Frontend Configuration:
echo   Port: %FRONTEND_PORT%
echo   URL: http://localhost:%FRONTEND_PORT%
echo   API URL: http://localhost:%BACKEND_PORT%/api
echo.

REM Start Backend
echo Starting Backend Server...
cd backend

REM Check if virtual environment exists
if not exist "venv" if not exist ".venv" (
    echo Error: Virtual environment not found!
    echo Please run: python3 -m venv venv
    echo Then: venv\Scripts\activate
    echo Then: pip install -r requirements.txt
    pause
    exit /b 1
)

REM Activate virtual environment
if exist "venv" (
    call venv\Scripts\activate.bat
) else (
    call .venv\Scripts\activate.bat
)

REM Start backend in a new window
start "Backend Server" cmd /k "python manage.py runserver %BACKEND_PORT%"
timeout /t 3 /nobreak

REM Start Frontend
echo Starting Frontend Server...
cd ..\frontend

if not exist "node_modules" (
    echo Error: Node modules not found!
    echo Please run: npm install
    pause
    exit /b 1
)

REM Set environment variable and start frontend in a new window
start "Frontend Server" cmd /k "set PORT=%FRONTEND_PORT%&& set REACT_APP_API_URL=http://localhost:%BACKEND_PORT%/api&& npm start"

echo.
echo =======================================
echo ✨ Both servers are starting!
echo.
echo Access the application:
echo   Frontend: http://localhost:%FRONTEND_PORT%
echo   Backend API: http://localhost:%BACKEND_PORT%/api/
echo   Admin Panel: http://localhost:%BACKEND_PORT%/admin/
echo.
echo New windows will open for each server.
echo =======================================
echo.

pause
