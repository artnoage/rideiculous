#!/usr/bin/env bash
# Publish the committed game: deploy/publish.sh [WEBROOT]. Each commit gets its own folder; index.html switches last.
set -euo pipefail
cd "$(dirname "$0")/.."; root=${1:-/srv/www/rideiculous}; id=$(git rev-parse --short=10 HEAD)
[[ -z $(git status --porcelain game) ]] || { echo "Commit the changes in game/ first."; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git archive HEAD game/{audio,img,models,src,vendor,manifest.json,style.css,index.html} | tar -x -C "$tmp"
python3 - "$tmp/game" "$id" <<'P'
import base64, hashlib, json, pathlib, re, sys
d = pathlib.Path(sys.argv[1]); s = (d / "index.html").read_text(); (d / "index.html").unlink()
h = base64.b64encode(hashlib.sha256(re.search(r'<script type="importmap">(.*?)</script>', s, re.S)[1].encode()).digest()).decode()
csp = f"default-src 'none'; script-src 'self' 'sha256-{h}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: wss://metaskepsis.com; manifest-src 'self'; base-uri 'self'; form-action 'none'"
assert s.count('<meta charset="utf-8">') == 1
(d.parent / "index.html").write_text(s.replace('<meta charset="utf-8">', f'<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{csp}"><base href="/rideiculous/r/{sys.argv[2]}/">'))
m = json.loads((d / "manifest.json").read_text()); m["start_url"] = m["scope"] = m["id"] = "/rideiculous/"; (d / "manifest.json").write_text(json.dumps(m))
P
mkdir -p "$root/r"; [[ -d $root/r/$id ]] || { chmod -R a+rX "$tmp/game"; cp -r "$tmp/game" "$root/r/.$id"; mv -T "$root/r/.$id" "$root/r/$id"; }
install -m 644 "$tmp/index.html" "$root/.index.new"; mv -f "$root/.index.new" "$root/index.html"; echo "published $id"
