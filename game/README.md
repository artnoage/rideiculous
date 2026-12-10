# Rideiculous
A kart racer without karts. Ten silly rides (nine race at a time), ten courses, thirty-two power-ups (two belong to each course), one to four players (split screen; with three, the fourth corner watches a rival), or up to nine online. Rows of red attacks and blue helps alternate along the road, and you can carry one of each. Races have 1, 3, 5 or 7 laps. Every course has its own thing to break open, from amphorae to piñatas. Every course also comes as a painting: pick Normal or Psychedelic before the race (the cups too). Two cups: the Grand Prix (the first six) and the World Tour (Italy, Egypt, Scotland, Brazil). Opa Island by de Chirico, Piñata Canyon by Frida Kahlo, Cowabunga Alps by Klimt, Sushi Express by Kandinsky (moving to the song), Jurassic Parking by Rousseau, Cheesy Moon by Van Gogh, Gondola Gran Premio (Venice) by Botticelli, Pyramid Scheme (Egypt) as a tomb painting, Loch Mess (Scotland) by Mackintosh and Carnival Rush (Rio) by Tarsila do Amaral: same tracks and power-ups, painted scenery. Tapsaki, a real little girl's teddy bear, rides a tapsi (Yiayia's round baking tray); he was made from a photo with Tripo and cut down in Blender (`models/tapsaki.glb`).

Play it at https://metaskepsis.com/rideiculous/ , or run `./play.sh` and open http://127.0.0.1:8871/ . No build step and no internet needed.

**Tutorial:** on the home page; every control in turn on the island, first shown, then tried (`src/tutorial.js`).

**Gamepad:** A go, B brake, RB hop and drift, RT attack, LT help (X and Y do the same), Start pause.
**Phone or tablet (one player, held sideways):** slide the left thumb to steer; Drift, Brake and the two power-ups are buttons on the right; the ride accelerates by itself. Phones get lighter graphics (`src/quality.js`; `?low=1` or `?low=0` forces it).
**Keyboard, one player:** arrows or WASD, Space drift, E attack, Q help, Esc pause, M mute.
**Rear-view mirror:** top right, one for each player.
**Keyboard, two players:** WASD + Space + E and Q, and arrows + Right Shift + Enter and Backspace. Any mix of gamepads and keyboard halves works. Three or four players: the others join with gamepads (press A on the ride screen).

**Online:** Play online, make a room and send the link or the four-letter code. Up to nine people, one or two on each device; computer rivals fill the empty places. The first person in the room picks the course. If someone drops out, the computer drives for them until they are back. Once the first person is home, the others have 45 seconds.

## Code
- `src/levels.js` course data (the world tour keeps each country's course, power-ups, animal, box and light in `src/<id>-def.js`); `src/track.js` spline, height field, gaps; `src/kit.js` shared materials, roads, sky, crowd.
- `src/island.js`, `canyon.js`, `alps.js`, `sushi.js`, `jungle.js`, `moon.js`, `venice.js`, `pyramid.js`, `loch.js`, `rio.js` the scenery; `chirico.js`, `frida.js`, `klimt.js`, `compo.js`, `rousseau.js`, `starry.js`, `botticelli.js`, `tomb.js`, `mackintosh.js`, `tarsila.js` the painted versions and `paint.js` their brush strokes (a course can bring its own repaint: `post`); `src/boxes.js` the things to break; `src/beasts.js` course power-ups and crossing animals. Nearly every model is code (`src/sdf.js`, `src/rides.js`); `models/` holds the ones made in Blender, placed with `model()` in `src/kit.js`.
- `src/opening.js` the title screen. `src/race.js` driving, rivals, items. `src/input.js` gamepads and keys. `src/main.js` menus, cameras, split screen, post-processing.
- Online: `src/online.js` the connection, `src/ghost.js` riders driven on other devices, `../net/server.js` the rooms (`npm ci`, then `node server.js --dev` for a local one on port 8873). Every device drives its own riders and decides what hits them.
- `audio/songs`, `audio/lines`: made by `tools/songs.py`, `tools/lines.py` and `tools/voices.py`.
- Checks: `node simtest.mjs 24 alps` (races without drawing), `node tools/geom.mjs`, `node shots.mjs` (screenshots), `tools/padtest.js` (two fake gamepads), `node tools/phonetest.mjs OUTDIR` (a full race on an emulated phone), `node tools/nettest.mjs island 90 4` (an online race over a slow pretend network, without drawing), `node tools/onlinetest.mjs OUTDIR` (three browsers online), `npm test` in `../net`, `world.html?l=alps` (level viewer). The browser tests need `playwright-core` (or `PW=/path/to/a/file/next/to/node_modules`).
- `../deploy/publish.sh` puts the committed version online (static files; nginx config beside it); `../deploy/net.sh` does the same for the room server.

## Credits
Music generated with ACE-Step 1.5; lyrics are ours. Voices generated with Qwen3-TTS (Alibaba Qwen team, Apache-2.0), from text descriptions, not from real people. three.js (MIT).
