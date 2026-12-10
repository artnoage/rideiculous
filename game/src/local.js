// Local versions of the twelve everyday power-ups. They work exactly the same everywhere (same ids, same effects, online too);
// each country only changes how they look and sound. Opa Island keeps the Greek originals; a painting uses its country's set.
// LOCAL[course][item] = { name, desc, mk: () => group (faces +z, like the originals in race.js MK), icon: [camera distance, look-at height, yaw],
//   msg: the pop-up text (plates: when you smash them; tzatziki: when you throw it; pigeon: shown to the one robbed), gift: frappe only, the pop-up when the thief
//   finds nothing and brings this instead; col: plates: [colours] of the burst; melon: [colours] of the splatter when it breaks;
//   trojan: [dust, the burst when it falls apart]; snd: trojan only, the sound when it appears (a name from audio.js sfx, default 'neigh'); goo: tzatziki only, [splat colour, bits colour] of what covers the screen }
// Host lines for a local item live under host-<course>-<item> in tools/lines.py.
import * as canyon from './local-canyon.js';
import * as alps from './local-alps.js';
import * as sushi from './local-sushi.js';
import * as jungle from './local-jungle.js';
import * as moon from './local-moon.js';
import * as venice from './local-venice.js';
import * as pyramid from './local-pyramid.js';
import * as loch from './local-loch.js';
import * as rio from './local-rio.js';

export const LOCAL = { canyon: canyon.LOCAL, alps: alps.LOCAL, sushi: sushi.LOCAL, jungle: jungle.LOCAL, moon: moon.LOCAL, venice: venice.LOCAL, pyramid: pyramid.LOCAL, loch: loch.LOCAL, rio: rio.LOCAL };
// the country of a course (a painting belongs to its course's country)
export const home = (def) => def?.base || def?.id;
export const localOf = (def, it) => LOCAL[home(def)]?.[it];
