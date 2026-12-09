#!/usr/bin/env bash
# Put the committed room server (net/) into ~/sites/rideiculous-net and restart it. Running races lose their connection.
set -euo pipefail
cd "$(dirname "$0")/.."; to=$HOME/sites/rideiculous-net
[[ -z $(git status --porcelain net deploy) ]] || { echo "Commit the changes in net/ and deploy/ first."; exit 1; }
mkdir -p "$to"; git archive HEAD:net | tar -x -C "$to"; git rev-parse HEAD >| "$to/RELEASE"; (cd "$to" && npm ci --omit=dev --ignore-scripts --silent)
sudo install -m 644 deploy/rideiculous-net.service /etc/systemd/system/; sudo systemctl daemon-reload; sudo systemctl enable --quiet rideiculous-net; sudo systemctl restart rideiculous-net
sleep 1; curl -fsS http://127.0.0.1:8801/health; echo " rideiculous-net $(git rev-parse --short=10 HEAD)"
