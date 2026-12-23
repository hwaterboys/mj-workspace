#!/usr/bin/env bash
# Restart the SubScope production server on :3340 only (leaves other servers on the box alone).
cd "$(dirname "$0")"
PID=$(ss -ltnp 'sport = :3340' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
[ -n "$PID" ] && kill "$PID" && sleep 1
nohup npm start > /workspace/subscope-server.log 2>&1 &
