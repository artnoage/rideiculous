#!/usr/bin/env bash
# Rideiculous on http://127.0.0.1:8871/
cd "$(dirname "$0")" && exec python3 serve.py "${1:-8871}"
