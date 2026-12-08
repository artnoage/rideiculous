# Rideiculous
A kart racer without karts. Eight silly rides, four courses, thirteen power-ups, one or two players.

`./play.sh`, then open http://127.0.0.1:8871/ . No build step and no internet needed.

**Gamepad:** A or RT go, B or LT brake, RB hop and drift, X or LB item, Y look back, Start pause.
**Phone or tablet (one player, held sideways):** slide the left thumb to steer; Drift, Brake and the item are buttons on the right; the ride accelerates by itself. Phones get lighter graphics (`src/quality.js`; `?low=1` or `?low=0` forces it).
**Keyboard, one player:** arrows or WASD, Space drift, E item, C look back, Esc pause, M mute.
**Keyboard, two players:** WASD + Space + E, and arrows + Right Shift + Enter. Any mix of gamepads and keyboard halves works.

## Code
- `src/levels.js` course data; `src/track.js` spline, height field, gaps; `src/kit.js` shared materials, roads, sky, crowd.
- `src/island.js`, `alps.js`, `kitchen.js`, `olympus.js` the scenery. Every model is code (`src/sdf.js`, `src/rides.js`).
- `src/race.js` driving, rivals, items. `src/input.js` gamepads and keys. `src/main.js` menus, cameras, split screen, post-processing.
- `audio/songs`, `audio/lines`: made by `tools/songs.py`, `tools/lines.py` and `tools/voices.py`. The raw takes are in `~/scratch/rideiculous/`.
- Checks: `node simtest.mjs 24 alps` (races without drawing), `node tools/geom.mjs`, `node shots.mjs` (screenshots), `tools/padtest.js` (two fake gamepads), `node tools/phonetest.mjs OUTDIR` (a full race on an emulated phone), `world.html?l=alps` (level viewer).

## Credits
Music generated with ACE-Step 1.5; lyrics are ours. Voices generated with Qwen3-TTS (Alibaba Qwen team, Apache-2.0), from text descriptions, not from real people. three.js (MIT).
