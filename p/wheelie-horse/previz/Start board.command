#!/bin/bash
# Double-click to open the board with its project helper (saves your work into this folder).
cd "$(dirname "$0")"
if lsof -nP -iTCP:8765 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "The board helper is already running."
  open "http://localhost:8765/index.html?edit"
  exit 0
fi
(sleep 1; open "http://localhost:8765/index.html?edit") &
python3 tools/board_server.py
