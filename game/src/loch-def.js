// Loch Mess (Scotland): course data, the painted version, its two power-ups, the crossing animal and the light.
import { fbm, noise, ss, bed, GAPS } from './track.js';
import { BEASTS, BOX as TIN } from './loch-beasts.js';

const { min, max, abs, hypot, sin, cos } = Math;
// the river: from the falls in the hills down a gorge, under the broken bridge, into the loch
export const RIVER = [[-96, -86], [-118, -70], [-146, -66], [-178, -64], [-214, -60]];
const segD = (x, z, P) => { let b = 1e9, t = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, u = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / l)), d = hypot(x - ax - dx * u, z - az - dz * u); if (d < b) { b = d; t = i + u; } } return [b, t / (P.length - 1)]; };
export const riverD = (x, z) => segD(x, z, RIVER);
// > 0 on the loch: the bay below the village, the long water to the west, the round inlet that holds the castle
export const lochE = (x, z) => { const a = -196 - x, b = z - 128; return [a > 0 && b > 0 ? hypot(a, b) : max(a, b), 104 + fbm(x * .006, z * .006) * 60]; };
export const wet = (x, z) => { const w = (noise(x * .03 + 3, z * .03) - .5) * 9, [e, band] = lochE(x, z); return max(min(e, band - e) + w, (1 - hypot((x + 136) / 58, (z - 104) / 40)) * 30 + w * .5); };
// the castle island
export const ISLE = [-132, 100, 34, 24];
// the viaduct: a curve of stone arches across the glen, the steam train on top
export const VIA = { c: [-40, -168], r: 70, a0: 1.95, a1: 3.55, y: 44 }, FALLS = [-86, -96];

export const LEVEL = { id: 'loch', name: 'Loch Mess', line: 'Bring a coat. Bring two', yell: 'OCH AYE!', song: 'Loch Mess', field: [-380, -300, 330, 320, 2],
  pts: [[30, 112, 3, 9.5, 2, 'cobble'], [-22, 114, 3, 9.5, 2, 'cobble'], [-72, 110, 3.2, 9, .5, 'bridge'], [-100, 110, 3.6, 9, .6, 'castle'], [-148, 98, 3.6, 9, .5, 'bridge'], [-174, 68, 3.2, 9, 2, 'wet'], [-184, 28, 2.6, 9.5, 2, 'wet'], [-184, -8, 2.8, 9.5, 2, 'wet'],
    [-180, -34, 5.5, 9, .5, 'bridge'], [-168, -92, 7.5, 8.5, 3, 'heath'], [-128, -130, 12, 8.5, 3, 'heath'], [-72, -142, 18, 8.5, 3, 'heath'], [-16, -124, 24, 8.5, 3, 'heath'], [36, -158, 29, 9, 3, 'peat'], [100, -166, 32, 9, 3, 'peat'],
    [166, -132, 31, 8.5, 3, 'heath'], [180, -70, 27, 8.5, 3, 'heath'], [134, -30, 21, 8.5, 3, 'heath'], [96, 10, 16, 8.5, 3, 'heath'], [130, 50, 10, 8.5, 3, 'heath'], [118, 92, 4.5, 9, 2, 'cobble'], [80, 110, 3.2, 9.5, 2, 'cobble']],
  gaps: [[-178, -56, 16, 2.4, 14]], rows: [-182, 20], pads: [[-160, 92, 0], [-182, 0, 0], [-100, -132, 2.5], [68, -164, -2], [176, -96, 2], [122, 30, -2.5]], cross: { kind: 'coo', n: 3, at: [100, -166], r: 1.1, snd: 'moo' }, splash: 'sea', drop: -.6, ice: ['wet'],
  land(x, z, q) { const { d, s, hy } = q, n = fbm(x * .017 + 2, z * .017 + 7), inn = q.inn(); let land = hy + ss(12, 70, d) * (n * 30 - 7) + (n - .5) * 2.5 * ss(9, 20, d);
    if (!inn) land += ss(40, 170, d) * (10 + 55 * fbm(x * .009 + 5, z * .009));
    for (const e of [VIA.a0 - .25, VIA.a1 + .25]) { const ex = VIA.c[0] + cos(e) * VIA.r, ez = VIA.c[1] + sin(e) * VIA.r; land = max(land, VIA.y + 2 - ss(7, 30, hypot(x - ex, z - ez)) * 40); }
    { const [e, band] = lochE(x, z); if (e > band) land = 1.4 + ss(0, 170, e - band) * (16 + 80 * fbm(x * .009 + 5, z * .009)) + (n - .5) * 4; }
    land = max(land, 32 - ss(8, 45, hypot(x - FALLS[0], z - FALLS[1])) * 28);
    const w = wet(x, z), isle = hypot((x - ISLE[0]) / ISLE[2], (z - ISLE[1]) / ISLE[3]) < 1 + (noise(x * .15, z * .15) - .5) * .2, ww = isle ? -1 : w;
    if (ww > -14) { const shore = 1.2 + n * 1.5; land = ww > 0 ? min(land, shore - ss(0, 16, ww) * 9) : land + (shore - land) * ss(-14, 0, ww) * (land > shore ? .85 : 1); }
    if (isle) land = max(land, 1.6 + (1 - ss(10, 26, d)) * 1.6);
    const [rd, rt] = riverD(x, z), rw = 6 + rt * 2; if (rd < rw + 26) land = min(land, -3.5 + ss(rw - 2, rw + 1, rd) * (land + 3.5) * (.35 + .65 * ss(rw + 1, rw + 26, rd)) + ss(rw, rw + 3, rd) * 3.5);
    if (s.surf === 'bridge' && !isle && (w > 0 || rd < rw + 1)) return min(land, -3.5);
    const g = GAPS[0]; if (q.q > g.a - 2 && q.q < g.b + 2 && rd < rw + 6) return land;
    return bed(land, q, s.surf === 'cobble' ? 6 : 10); } };
export const ART = { id: 'mackintosh', name: 'The Rose Rally', line: 'By Charles Rennie Mackintoast', yell: 'BRAW!' };
// the box you break for a power-up: a tartan tin of shortbread
export const BOX = TIN;
// [the big one, the hunter]: Nessie swims through the tarmac and tosses everyone in her way; the wild haggis bounds after the rival in front and sits on their head
export const SPECIAL = ['nessie', 'haggis'];
export const ITEMS = { nessie: ['Nessie', 'Surfaces from the road. Nobody will believe you'], haggis: ['Wild Haggis', 'Three legs, one target: the rival in front'] };
export const CHARGE = {
  nessie: { v: 44, life: 6, r: 4.2, z: 2.4, max: 9, vy: 10, size: 1.2, snd: 'splash', warn: 'NESSIE!', fx: ['#e8f6ff', 3.5], path: (s, hw) => sin(s.t * 1.7) * hw * .45, lift: (s) => -4.5 * (1 - min(1, s.t * 1.8)) - 4.5 * max(0, 1 - (6 - s.t) * 1.8),
    act(g, t) { const u = g.userData; u.humps.forEach((h, i) => { h.position.y = sin(t * 7 - i * 1.3) * .3 - .05; }); u.neck.rotation.set(sin(t * 3.1) * .07, sin(t * 1.7) * .28, 0); u.neck.userData.hat.position.y = 4.2 + abs(sin(t * 7)) * .12; } },
  haggis: { v: 50, life: 7, r: 1.7, z: 2, turn: 14, max: 1, size: 1.6, snd: 'squeak', warn: 'HAGGIS!', fx: ['#8a5428', 1], hop: (s) => abs(sin(s.t * 9)) * 1.3,
    act(g, t) { const u = g.userData; u.legs.forEach((q, i) => { q.rotation.x = sin(t * 18 + i * 2.1) * .9; }); u.body.scale.set(1, 1 - abs(cos(t * 9)) * .12, 1); } },
};
export const HEX = { haggis: ['clamp', 1.6, 'haggisHug'] };
export const MK = { nessie: BEASTS.nessie, haggis: BEASTS.haggis, haggisHug: BEASTS.haggisHug, coo: BEASTS.coo }, ICON = { nessie: 14, haggis: 4.8 };
export const LOOK = { loch: { exp: 1.06, env: .38, floor: '#4f5a3a', cool: .5 } };
