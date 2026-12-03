#!/bin/bash
# Double-click to open the board with its project helper (saves your work into this folder).
# If this board's helper is already running, it just opens the board. If another board (or another program) has the
# usual address, this board starts on the next free one, so two boards can be open at the same time.
cd "$(dirname "$0")"
HERE="$(python3 -c 'import os; print(os.path.realpath("."))')"
PORT=""
for P in 8765 8766 8767 8769 8770; do
  ROOT="$(curl -s -m 1 "http://127.0.0.1:$P/api/ping" 2>/dev/null | python3 -c 'import sys, json; print(json.load(sys.stdin).get("root", ""))' 2>/dev/null)"
  if [ "$ROOT" = "$HERE" ]; then
    echo "This board's helper is already running."
    open "http://localhost:$P/index.html?edit"
    exit 0
  fi
  if ! lsof -nP -iTCP:$P -sTCP:LISTEN >/dev/null 2>&1; then PORT=$P; break; fi
  echo "Address $P is in use by something else${ROOT:+ (the board in $ROOT)}; trying the next one."
done
if [ -z "$PORT" ]; then echo "No free address found (8765 to 8770). Close another board window and try again."; read -n 1; exit 1; fi
(sleep 1; open "http://localhost:$PORT/index.html?edit") &
python3 tools/board_server.py . "$PORT"
