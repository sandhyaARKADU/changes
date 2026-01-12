#!/bin/bash

# E-Commerce Application Quick Start Script
# This script starts both backend and frontend servers

echo "🚀 E-Commerce Application Quick Start"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Default ports
BACKEND_PORT=${1:-9000}
FRONTEND_PORT=${2:-3001}

echo -e "${YELLOW}Starting servers...${NC}"
echo ""

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo -e "${GREEN}Backend Configuration:${NC}"
echo "  Port: $BACKEND_PORT"
echo "  URL: http://localhost:$BACKEND_PORT"
echo ""

echo -e "${GREEN}Frontend Configuration:${NC}"
echo "  Port: $FRONTEND_PORT"
echo "  URL: http://localhost:$FRONTEND_PORT"
echo "  API URL: http://localhost:$BACKEND_PORT/api"
echo ""

# Start Backend
echo -e "${YELLOW}Starting Backend Server...${NC}"
cd "$SCRIPT_DIR/backend"

# Check if virtual environment exists
if [ ! -d "venv" ] && [ ! -d ".venv" ]; then
    echo -e "${RED}Virtual environment not found!${NC}"
    echo "Please run: cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt"
    exit 1
fi

# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
elif [ -d ".venv" ]; then
    source .venv/bin/activate
fi

# Start the backend server in background
python3 manage.py runserver $BACKEND_PORT > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
echo ""

# Wait a moment for backend to start
sleep 3

# Start Frontend
echo -e "${YELLOW}Starting Frontend Server...${NC}"
cd "$SCRIPT_DIR/frontend"

if [ ! -d "node_modules" ]; then
    echo -e "${RED}Node modules not found!${NC}"
    echo "Please run: cd frontend && npm install"
    exit 1
fi

# Start the frontend server in background
PORT=$FRONTEND_PORT REACT_APP_API_URL=http://localhost:$BACKEND_PORT/api npm start > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
echo ""

echo -e "${GREEN}======================================"
echo "✨ Both servers are running!${NC}"
echo ""
echo -e "${YELLOW}Access the application:${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:$FRONTEND_PORT${NC}"
echo -e "  Backend API: ${GREEN}http://localhost:$BACKEND_PORT/api/${NC}"
echo -e "  Admin Panel: ${GREEN}http://localhost:$BACKEND_PORT/admin/${NC}"
echo ""

echo -e "${YELLOW}Server Logs:${NC}"
echo "  Backend: tail -f /tmp/backend.log"
echo "  Frontend: tail -f /tmp/frontend.log"
echo ""

echo -e "${YELLOW}To stop servers:${NC}"
echo "  kill $BACKEND_PID  # Stop backend"
echo "  kill $FRONTEND_PID # Stop frontend"
echo ""

echo -e "${YELLOW}Note: Press Ctrl+C to stop this script, but servers will continue running in background${NC}"

# Keep script running to show it's active
wait
