#!/bin/bash

# Backend Server Startup Script
# Handles port conflicts automatically

PORT=${1:-8000}
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"

echo "🚀 Starting Django Backend Server..."
echo "Port: $PORT"

# Check if port is in use
if lsof -ti:$PORT > /dev/null 2>&1; then
    echo "⚠️  Port $PORT is already in use!"
    echo "Options:"
    echo "  1. Kill existing process: ./kill_port.sh $PORT"
    echo "  2. Use different port: ./start_backend.sh 8001"
    echo ""
    read -p "Kill existing process on port $PORT? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        ./kill_port.sh $PORT
        sleep 2
    else
        echo "❌ Exiting. Please free the port or use a different one."
        exit 1
    fi
fi

cd "$BACKEND_DIR"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    echo "Please run: ./setup_local.sh first"
    exit 1
fi

# Activate virtual environment
source venv/bin/activate

# Start server
echo "✅ Starting server on port $PORT..."
python manage.py runserver $PORT
