#!/usr/bin/env bash
# Publish the committed game: deploy/publish.sh [WEBROOT]. Each commit gets its own small folder r/<commit>/ (code, page data);
# index.html switches last. Songs, voice lines and models are stored once under r/f/<hash of their content> and three.js
# under r/v-<hash>/, so a returning player only downloads what changed (nginx keeps all of r/ cached for a year).
set -euo pipefail
cd "$(dirname "$0")/.."; root=${1:-/srv/www/rideiculous}; id=$(git rev-parse --short=10 HEAD)
[[ -z $(git status --porcelain game) ]] || { echo "Commit the changes in game/ first."; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git archive HEAD game/{audio,img,models,src,vendor,manifest.json,style.css,index.html} | tar -x -C "$tmp"
mkdir -p "$root/r/f"
python3 - "$tmp/game" "$id" "$root/r" <<'P'
import base64, hashlib, json, os, pathlib, re, shutil, sys
d = pathlib.Path(sys.argv[1]); s = (d / "index.html").read_text(); (d / "index.html").unlink(); R = pathlib.Path(sys.argv[3]); U = "/rideiculous/r/"
def put(src, dst):  # write once, atomically, readable by nginx
    if dst.exists(): return
    tmp = dst.with_name("." + dst.name); (shutil.copytree if src.is_dir() else shutil.copyfile)(src, tmp)
    for q in [tmp, *tmp.rglob("*")] if tmp.is_dir() else [tmp]: os.chmod(q, 0o755 if q.is_dir() else 0o644)
    os.replace(tmp, dst)
files = {}
for f in sorted([*d.glob("audio/**/*.mp3"), *d.glob("models/*.glb")]):
    h = hashlib.sha256(f.read_bytes()).hexdigest()[:20]; put(f, R / "f" / f"{h}{f.suffix}"); files[f.relative_to(d).as_posix()] = f"{U}f/{h}{f.suffix}"; f.unlink()
vh = hashlib.sha256(b"".join(q.relative_to(d).as_posix().encode() + q.read_bytes() for q in sorted((d / "vendor").rglob("*")) if q.is_file())).hexdigest()[:12]
put(d / "vendor", R / f"v-{vh}"); shutil.rmtree(d / "vendor")
assert s.count('"./vendor/three/') == 2; s = s.replace('"./vendor/three/', f'"{U}v-{vh}/three/')
js = d / "src" / "files.js"; t = js.read_text(); assert t.count("export const FILES = {};") == 1; js.write_text(t.replace("export const FILES = {};", "export const FILES = " + json.dumps(files, separators=(",", ":")) + ";"))
print(f"{len(files)} hashed files, three.js in v-{vh}")
h = base64.b64encode(hashlib.sha256(re.search(r'<script type="importmap">(.*?)</script>', s, re.S)[1].encode()).digest()).decode()
csp = f"default-src 'none'; script-src 'self' 'sha256-{h}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: wss://metaskepsis.com; manifest-src 'self'; base-uri 'self'; form-action 'none'"
assert s.count('<meta charset="utf-8">') == 1
(d.parent / "index.html").write_text(s.replace('<meta charset="utf-8">', f'<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="{csp}"><base href="/rideiculous/r/{sys.argv[2]}/">'))
m = json.loads((d / "manifest.json").read_text()); m["start_url"] = m["scope"] = m["id"] = "/rideiculous/"; (d / "manifest.json").write_text(json.dumps(m))
P
mkdir -p "$root/r"; [[ -d $root/r/$id ]] || { chmod -R a+rX "$tmp/game"; cp -r "$tmp/game" "$root/r/.$id"; mv -T "$root/r/.$id" "$root/r/$id"; }
install -m 644 "$tmp/index.html" "$root/.index.new"; mv -f "$root/.index.new" "$root/index.html"; echo "published $id"
# Keep the newest 3 release folders (a player with an open tab still finds their files), the hashed files they use,
# and the three.js folders of the live page plus the 2 newest.
python3 - "$root/r" "$id" "$root/index.html" <<'P'
import pathlib, re, shutil, sys
R, cur, page = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3]).read_text(); new = lambda ds: sorted(ds, key=lambda q: q.stat().st_mtime, reverse=True)
rel = new(q for q in R.iterdir() if q.is_dir() and re.fullmatch(r"[0-9a-f]{10}", q.name)); keep = {cur, *(q.name for q in rel[:3])}
for q in rel:
    if q.name not in keep: shutil.rmtree(q); print("removed release", q.name)
used = {m for k in keep for m in re.findall(r"/f/([0-9a-f]{20}\.\w+)", (R / k / "src" / "files.js").read_text() if (R / k / "src" / "files.js").exists() else "")}
gone = [q for q in (R / "f").iterdir() if q.is_file() and q.name not in used]
for q in gone: q.unlink()
vs = new(q for q in R.iterdir() if q.is_dir() and q.name.startswith("v-")); vkeep = {q.name for q in vs[:2]} | set(re.findall(r"/r/(v-[0-9a-f]{12})/", page))
for q in vs:
    if q.name not in vkeep: shutil.rmtree(q); print("removed", q.name)
print(f"kept releases {sorted(keep)}; removed {len(gone)} unused hashed files")
P
