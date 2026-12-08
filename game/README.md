# Rideiculous
A kart racer without karts. Nine silly rides, six courses, twenty-four power-ups (two belong to each course), one or two players (split screen). Rows of red attacks and blue helps alternate along the road, and you can carry one of each. Races have 1, 3, 5 or 7 laps. Every course has its own thing to break open, from amphorae to piñatas. Two courses also exist as paintings, outside the Grand Prix: Starry Cheese (the moon as a Van Gogh) and Sushi No. 8 (the sushi bar as a Kandinsky, moving to the song).

Play it at https://metaskepsis.com/rideiculous/ , or run `./play.sh` and open http://127.0.0.1:8871/ . No build step and no internet needed.

**Gamepad:** A or RT go, B or LT brake, RB hop and drift, X attack, Y or LB help, Start pause.
**Phone or tablet (one player, held sideways):** slide the left thumb to steer; Drift, Brake and the two power-ups are buttons on the right; the ride accelerates by itself. Phones get lighter graphics (`src/quality.js`; `?low=1` or `?low=0` forces it).
**Keyboard, one player:** arrows or WASD, Space drift, E attack, Q help, Esc pause, M mute.
**Rear-view mirror:** top right, one for each player.
**Keyboard, two players:** WASD + Space + E and Q, and arrows + Right Shift + Enter and Backspace. Any mix of gamepads and keyboard halves works.

## Code
- `src/levels.js` course data; `src/track.js` spline, height field, gaps; `src/kit.js` shared materials, roads, sky, crowd.
- `src/island.js`, `canyon.js`, `alps.js`, `sushi.js`, `jungle.js`, `moon.js` the scenery; `starry.js`, `compo.js` the painted versions and `paint.js` their brush strokes; `src/boxes.js` the things to break; `src/beasts.js` course power-ups and crossing animals. Nearly every model is code (`src/sdf.js`, `src/rides.js`); `models/` holds the ones made in Blender, placed with `model()` in `src/kit.js`.
- `src/opening.js` the title screen. `src/race.js` driving, rivals, items. `src/input.js` gamepads and keys. `src/main.js` menus, cameras, split screen, post-processing.
- `audio/songs`, `audio/lines`: made by `tools/songs.py`, `tools/lines.py` and `tools/voices.py`.
- Checks: `node simtest.mjs 24 alps` (races without drawing), `node tools/geom.mjs`, `node shots.mjs` (screenshots), `tools/padtest.js` (two fake gamepads), `node tools/phonetest.mjs OUTDIR` (a full race on an emulated phone), `world.html?l=alps` (level viewer). The browser tests need `playwright-core` (or `PW=/path/to/a/file/next/to/node_modules`).
- `../deploy/publish.sh` puts the committed version online (static files; nginx config beside it).

## Credits
Music generated with ACE-Step 1.5; lyrics are ours. Voices generated with Qwen3-TTS (Alibaba Qwen team, Apache-2.0), from text descriptions, not from real people. three.js (MIT).
