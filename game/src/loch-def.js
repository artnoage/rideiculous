// Loch Mess (Scotland): course data, the painted version, its two power-ups, the crossing animal and the light. PLACEHOLDER: a copy of Opa Island until the real course is built.
import { LEVELS } from './levels.js';

const isl = () => LEVELS[0];
export const LEVEL = { id: 'loch', name: 'Loch Mess', line: 'Bring a coat. Bring two', yell: 'OCH AYE!', song: 'Loch Mess', get pts() { return isl().pts; }, get gaps() { return isl().gaps; }, get rows() { return isl().rows; }, get pads() { return isl().pads; }, get field() { return isl().field; }, cross: { kind: 'sheep', n: 3, at: [-58, -42] }, splash: 'sea', drop: -.6, land: (x, z, q) => isl().land(x, z, q) };
export const ART = { id: 'mackintosh', name: 'The Rose Rally', line: 'By Charles Rennie Mackintoast', yell: 'BRAW!' };
// BOX: the thing you break for a power-up (see boxes.js; the painting may bring its own as `box`)
// [the big one, the hunter]: names, how they run (see CHARGE in race.js), what a hit does (HEX), their models (MK) and icon camera distance (ICON)
export const SPECIAL = ['wave', 'pelican'], ITEMS = {}, CHARGE = {}, HEX = {}, MK = {}, ICON = {};
export const LOOK = { loch: { exp: 1.08, env: .42, floor: '#b99a72' } };
