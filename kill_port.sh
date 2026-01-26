#!/bin/bash

# Script to kill process on a specific port

PORT=${1:-8000}

echo "🔍 Checking for processes on port $PORT..."

# Find process IDs using the port
PIDS=$(lsof -ti:$PORT)

if [ -z "$PIDS" ]; then
    echo "✅ No processes found on port $PORT"
    exit 0
fi

echo "📋 Found processes: $PIDS"

# Kill the processes
for PID in $PIDS; do
    echo "🛑 Killing process $PID..."
    kill $PID 2>/dev/null || kill -9 $PID 2>/dev/null
done

sleep 1

# Verify
REMAINING=$(lsof -ti:$PORT)
if [ -z "$REMAINING" ]; then
    echo "✅ Port $PORT is now free!"
else
    echo "⚠️  Some processes may still be running. Try: kill -9 $REMAINING"
fi
