// Pyramid Scheme (Egypt): course data, the painted version, its two power-ups, the crossing camels, the canopic-jar item box and the light.
import * as THREE from 'three';
import { fbm, noise, ss, bed, GAPS } from './track.js';
import { mesh, group, eye, M } from './rides.js';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';

const { sin, cos, PI, abs, min, max, hypot, exp, floor, atan2 } = Math;
// the Great Pyramid: centre, half base, step height, base level; the road runs straight through it along z = PZ, in a cut `cut` wide and `top` high, with a treasure room [x0, x1, half width, height]
export const PYR = { x: -40, z: -165, hb: 66, step: 2.2, base: 21.55, cut: 12.6, top: 10.2, room: [-62, -18, 23, 15.4] }, POND = [-96, 52, 19, 3.1], SPHX = [-266, -78, 2.2, 14.2]; // the Sphinx: x, z, facing, floor of its pit
export const bank = (x) => 117 + sin(x * .012) * 5 + sin(x * .041) * 1.5, far = (x) => 252 + sin(x * .009 + 2) * 16;

export const LEVEL = { id: 'pyramid', name: 'Pyramid Scheme', line: 'Get in early. Get out never', yell: 'YALLA!', song: 'Pyramid Scheme', field: [-330, -330, 330, 340, 2],
  pts: [[-70, 100, 2.4, 9, 2, 'corniche'], [-10, 102, 2.4, 9, 2, 'corniche'], [50, 100, 2.4, 9, 2, 'corniche'], [106, 88, 3, 8.5, 2, 'corniche'], [156, 64, 4.6, 8, 1.2, 'souk'], [178, 20, 6.6, 8, 1.2, 'souk'], [166, -26, 9, 8, 1.5, 'souk'], [120, -46, 12, 8.5, 4, 'sand'], [78, -70, 15, 8.5, 4, 'sand'], [100, -106, 18, 8.5, 4, 'sand'], [124, -134, 20.5, 9, 3, 'sand'], [104, -160, 21.8, 9, 3, 'sand'], [62, -165, 22, 9, 2, 'flag'],
    [26, -165, 22, 9, 2, 'tomb'], [-40, -165, 22, 9, 2, 'tomb'], [-76, -165, 22, 9, 2, 'tomb'], [-107, -165, 22, 9, 2, 'flag'], [-146, -160, 21, 8.5, 3, 'sand'], [-184, -134, 19, 8.5, 3, 'sand'], [-204, -90, 16.5, 9, 3, 'sand'], [-206, -44, 12.5, 9, 2.5, 'sand'], [-188, -4, 10, 8.5, 2, 'flag'], [-182, 36, 8, 8.5, 2, 'flag'], [-172, 74, 5.5, 8.5, 3, 'sand'], [-132, 100, 3.4, 9, 2, 'corniche']],
  gaps: [[-207, -58, 16, 2.4, 14]], rows: [30, 101], pads: [[-30, 102, 0], [175, 36, 0], [86, -88, 2.5], [44, -165, 0], [-203, -96, -2.5], [-185, 14, 0]], cross: { kind: 'camel', n: 3, at: [106, -52], r: .9, snd: 'roar' }, splash: 'dust', dropRel: 16,
  land(x, z, q) { const { d, s, hy } = q, n = fbm(x * .011 + 3, z * .011 + 7), bk = bank(x), fb = far(x);
    // the Nile, its far bank of fields and the hills beyond
    if (z > bk) { if (z < fb) return -5.6 + ss(fb - 34, fb, z) * 3 + noise(x * .05, z * .05) * .8; return 1.1 + fbm(x * .03, z * .03) * 1.4 + ss(fb + 40, fb + 150, z) * (14 + 36 * fbm(x * .009 + 4, z * .01)); }
    const inn = q.inn(), crest = sin((x * .78 + z * .62) * .05 + n * 7) * .5 + .5; let land = hy + ss(14, 70, d) * (n * 16 - 5 + crest * crest * 6) + (n - .5) * 2.4 * ss(9, 20, d);
    if (!inn) land += ss(45, 220, d) * (8 + 46 * fbm(x * .008 + 11, z * .008)) * (1 - ss(bk - 70, bk - 10, z));
    land = min(land, max(2.4, s.y + 1.5) + (bk - z) * .5); // nothing tall between the corniche and the water
    // the pyramid stands on a levelled plateau
    const e = ((x - PYR.x) ** 4 + (z - PYR.z) ** 4) ** .25; if (e < PYR.hb + 40) land += (PYR.base - .3 - land) * (1 - ss(PYR.hb + 6, PYR.hb + 40, e));
    // the Sphinx lies in its quarry pit
    { const dx = x - SPHX[0], dz = z - SPHX[1], u = abs(dx * sin(SPHX[2]) + dz * cos(SPHX[2])) / 40, v = abs(dx * cos(SPHX[2]) - dz * sin(SPHX[2])) / 22, e = max(u, v); if (e < 1.5) land += (SPHX[3] - land) * (1 - ss(1, 1.4, e)); }
    // the oasis pond
    const r = hypot(x - POND[0], z - POND[1]); if (r < POND[2] + 16) land += (POND[3] - 3 + 3.6 * ss(POND[2] * .3, POND[2] + 2, r) - land) * (1 - ss(POND[2] + 2, POND[2] + 16, r));
    // the collapsed tomb shaft under the jump
    const g = GAPS[0]; if (q.q > g.a - 1.5 && q.q < g.b + 1.5 && d < s.hw + 4) return s.y - 30;
    return bed(land, q, s.surf === 'corniche' ? 5 : s.surf === 'tomb' ? 3 : 10); } };
export const ART = { id: 'tomb', name: 'The Book of the Dead Heat', line: 'By an unpaid scribe, 1300 BC', yell: 'ETERNAL!' };

// ---- the two specials: [the big one, the hunter]
export const SPECIAL = ['scarab', 'mummy'];
export const ITEMS = { scarab: ['Sacred Scarab', 'Rolls a giant ball of sacred dung over everyone ahead'], mummy: ['Mummy', 'Chases the rival in front and gift-wraps them'] };
const sw = (s, hw) => s.l0 * exp(-s.t * 1.6) + sin(s.t * 1.7) * hw * .55 * min(1, s.t * 1.2), gr = (s) => 1 + min(.55, s.t * .14);
export const CHARGE = {
  scarab: { v: 42, life: 6.5, r: 2.2, z: 2.6, max: 9, snd: 'grow', warn: 'SCARAB!', size: 1.15, path: (s, hw) => sw(s, hw), grow: gr, fx: ['#c89a5a', 2.4], vy: 7,
    act(g, t, s) { const u = g.userData; u.dung.rotation.x = s.run / (u.R * 1.15 * gr(s)); u.legs.forEach((q, i) => { q.rotation.x = sin(t * 15 + i * 2.1) * .5; }); u.body.rotation.x = -.95 + sin(t * 15) * .05; u.flies.rotation.y = t * 7; } },
  mummy: { v: 50, life: 6.5, r: 1.8, z: 2, turn: 13, max: 1, snd: 'moo', warn: 'MUMMY!', size: 1.45, fx: ['#efe4c4', 1],
    act(g, t) { const u = g.userData; u.legs.forEach((q, i) => { q.rotation.x = sin(t * 11 + i * PI) * .55; }); u.arms.forEach((q, i) => { q.rotation.x = -1.45 + sin(t * 11 + i * PI) * .12; }); u.tail.rotation.x = sin(t * 9) * .3; u.body.position.y = abs(sin(t * 11)) * .1; } },
};
// a mummy hit: wrapped in bandages for a while (the 'roll' effect, with our own cocoon)
export const HEX = { mummy: ['roll', 2, 'bandage'] };

// ---- models (everything faces +z)
const leg = (g, x, y, z, parts, cell = .06) => { const q = group(g, x, y, z); q.add(blob(parts, cell)); return q; };
const linen = (x, y, z) => { const b = sin(y * 26 + x * 6 + z * 4) * .5 + .5, v = .86 + .14 * b - (b > .9 ? .2 : 0); return [.93 * v, .88 * v, .74 * v]; };
const strip = (w, l, bend) => { const g = new THREE.PlaneGeometry(w, l, 1, 6); g.translate(0, -l / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -sin(-p.getY(i) * 2.6) * bend); g.computeVertexNormals(); return g; }, cloth = () => new THREE.MeshStandardMaterial({ color: '#e8dcbc', roughness: .9, side: THREE.DoubleSide });
export const MK = {
  scarab: () => { const g = group(), R = 1.3, b = group(g, 0, 1.15, -.25), sh = (x) => { const a = sin(x * 9) * .5 + .5, k = abs(x) < .045 ? .5 : 1; return [(.05 + .25 * a) * k, (.42 + .2 * (1 - a)) * k, (.38 + .25 * a) * k]; };
    const dg = (x, y, z) => { const v = noise(x * 6 + 3, y * 6 + z * 6), k = noise(x * 21, z * 21 + y * 9); return rgb(k > .8 ? '#d9b45c' : v > .6 ? '#6a4024' : v < .35 ? '#4a2a16' : '#5a3520'); };
    const d = group(g, 0, R, R + .35); g.userData.dung = d; g.userData.R = R; d.add(blob([sph([0, 0, 0], R, dg), ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = 1 - (i + .5) / 7, r = Math.sqrt(max(0, 1 - y * y)); return sph([cos(a) * r * R * .95, y * R * .95, sin(a) * r * R * .95], .28 + (i % 3) * .06, dg, { k: .2 }); })], .07));
    // the beetle stands on its head with its back legs up on the ball
    b.add(blob([ell([0, 0, 0], [.75, .5, .95], sh), ell([0, -.05, -.92], [.42, .32, .3], '#14202a', { k: .08 }), ell([0, -.12, -1.2], [.5, .14, .22], '#14202a', { k: .05 }), ...[-1, 1].flatMap((s) => [cap([s * .2, -.05, -1.32], [s * .38, .05, -1.55], .06, .03, '#14202a', { k: .02 }), cap([s * .1, -.08, -1.38], [s * .14, .02, -1.62], .05, .02, '#14202a', { k: .02 })])], .06));
    [-1, 1].forEach((s) => eye(b, s * .22, .14, -1.12, .17, [s * .4, .3, -1]));
    g.userData.body = b; b.rotation.x = -.95; g.userData.legs = [];
    for (const [z, y, L, a] of [[-.7, -.2, .95, -.6], [0, -.25, .9, -.1], [.6, -.2, 1.1, .5]]) for (const s of [-1, 1]) { const q = group(b, s * .6, y, z); q.add(blob([cap([0, 0, 0], [s * .35, -L * .5, a * .4], .09, .07, '#14202a'), cap([s * .35, -L * .5, a * .4], [s * .4, -L, a], .07, .04, '#14202a', { k: .03 })], .05)); g.userData.legs.push(q); }
    const f = group(g, 0, R, R + .35); g.userData.flies = f; for (let i = 0; i < 4; i++) { const m = mesh(new THREE.SphereGeometry(.07, 6, 4), M.dark, f, cos(i * 1.6) * (R + .5), .3 + (i % 2) * .5 + R * .4, sin(i * 1.6) * (R + .5)); m.castShadow = false; }
    return g; },
  mummy: () => { const g = group(), b = group(g); g.userData.body = b;
    b.add(blob([ell([0, 1.12, 0], [.32, .42, .24], linen), ell([0, .78, 0], [.27, .2, .2], linen, { k: .1 }), cap([0, 1.5, 0], [0, 1.62, .02], .12, .12, linen, { k: .08 }), ell([0, 1.86, .02], [.24, .27, .24], linen, { k: .06 }), box([0, 1.86, .2], [.16, .05, .06], .03, '#1a120c', { k: .01 }), cap([.2, 1.7, -.18], [.42, 1.2, -.62], .06, .05, linen, { k: .05 })], .045));
    for (const s of [-1, 1]) { const q = mesh(new THREE.SphereGeometry(.045, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, .3) }), b, s * .08, 1.87, .25); q.castShadow = false; }
    g.userData.arms = [-1, 1].map((s) => leg(b, s * .36, 1.38, 0, [cap([0, 0, 0], [0, -.62, 0], .09, .08, linen), ell([0, -.7, .02], [.08, .1, .06], linen, { k: .04 }), cap([0, -.3, 0], [s * .12, -.55, -.35], .025, .02, linen, { k: .01 })], .04));
    g.userData.legs = [-1, 1].map((s) => leg(b, s * .14, .78, 0, [cap([0, 0, 0], [0, -.7, 0], .11, .09, linen), ell([0, -.75, .06], [.1, .06, .16], linen, { k: .04 })], .045));
    const t = group(b, -.1, 1.75, -.2); g.userData.tail = t; mesh(strip(.16, 1.3, .35), cloth(), t).rotation.x = .5;
    return g; },
  // the cocoon a mummy leaves you in: only your eyes still look out
  bandage: () => { const g = group(), w = (x, y, z) => { const b = sin(y * 22 + atan2(x, z) * 1.3) * .5 + .5; return b > .88 ? rgb('#b8a77e') : [.95 * (.9 + .1 * b), .9 * (.9 + .1 * b), .76 * (.9 + .1 * b)]; };
    g.add(blob([ell([0, -.05, 0], [.62, .92, .56], w), ell([0, .62, .04], [.42, .34, .4], w, { k: .2 }), box([0, .5, .38], [.3, .07, .08], .03, '#1a120c', { k: .02 })], .05)); [-1, 1].forEach((s) => eye(g, s * .13, .5, .43, .1, [s * .3, 0, 1]));
    const e = mesh(strip(.18, 1, .25), cloth(), g, .3, .7, -.3); e.rotation.set(.6, .4, 0); return g; },
  camel: () => { const g = group(), c = '#d6a464', dk = '#a87842', blanket = (x, y, z) => { const k = floor((z + 2) * 7) % 3; return rgb(y < 1.74 && y > 1.62 ? '#ffd23f' : ['#c8322a', '#1f5fb0', '#c8322a'][k]); };
    g.add(blob([ell([0, 1.55, -.1], [.48, .5, 1.02], c), ell([0, 1.98, -.15], [.36, .42, .5], c, { k: .35 }), ell([0, 1.86, -.15], [.53, .3, .6], blanket, { k: .04 }), cap([0, 1.62, .78], [0, 2.4, 1.2], .26, .16, c, { k: .2 }), ell([0, 2.52, 1.4], [.19, .19, .34], c, { k: .1 }), ell([0, 2.42, 1.72], [.16, .14, .15], '#c4955a', { k: .06 }), ell([0, 2.31, 1.74], [.14, .06, .12], '#8a5a3a', { k: .04 }), cap([.12, 2.68, 1.3], [.2, 2.8, 1.24], .05, .03, dk, { k: .03 }), cap([-.12, 2.68, 1.3], [-.2, 2.8, 1.24], .05, .03, dk, { k: .03 }), ell([0, 2.72, 1.36], [.12, .08, .14], dk, { k: .05 }), cap([0, 1.65, -1.08], [0, 1.1, -1.22], .06, .04, dk, { k: .04 }), ...[-1, 1].map((s) => sph([s * .52, 1.55, -.15], .07, '#ffd23f', { k: .01 }))], .065));
    [-1, 1].forEach((s) => eye(g, s * .14, 2.6, 1.6, .075, [s * .6, -.1, 1], '#c4955a'));
    g.userData.legs = [[.26, .72], [-.26, .72], [.26, -.82], [-.26, -.82]].map(([x, z]) => leg(g, x, 1.3, z, [cap([0, 0, 0], [0, -.55, 0], .15, .09, c), sph([0, -.6, 0], .1, c, { k: .04 }), cap([0, -.6, 0], [0, -1.2, 0], .08, .07, c), ell([0, -1.26, .06], [.14, .05, .18], '#8a6a4a', { k: .03 })]));
    return g; },
};
export const ICON = { scarab: 9, mummy: 6.4 };

// ---- the item box: a canopic jar with a jackal lid and ? among the hieroglyphs
export const BOX = { name: 'canopic jar', snd: 'jar', cols: ['#e8dcc0', '#2a8fa8', '#d9a23c', '#1a1a24'], make() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#efe2c2'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2a8fa8'; x.fillRect(0, 10, 256, 8); x.fillRect(0, 110, 256, 8); x.fillStyle = '#c8402a'; x.fillRect(0, 20, 256, 4); x.fillRect(0, 104, 256, 4);
  for (let i = 0; i < 4; i++) { const X = 32 + i * 64; x.fillStyle = '#1a1a24'; x.fillRect(X - 26, 28, 2, 72); x.font = '900 58px sans-serif'; x.textAlign = 'center'; x.fillStyle = i % 2 ? '#c8402a' : '#1f5fb0'; x.fillText('?', X, 88); x.fillStyle = '#d9a23c'; x.beginPath(); x.arc(X, 34, 4, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const g = group();
  mesh(new THREE.LatheGeometry([[0, 0], [.22, 0], [.27, .05], [.4, .35], [.44, .62], [.4, .9], [.3, 1.04], [.26, 1.06]].map((q) => new THREE.Vector2(...q)), 28), new THREE.MeshPhysicalMaterial({ map: t, roughness: .4, clearcoat: .6, emissive: '#d9a23c', emissiveIntensity: .15 }), g);
  const k = '#1a1a24', gd = '#d9a23c'; g.add(blob([ell([0, 1.12, 0], [.3, .1, .3], gd), ell([0, 1.32, 0], [.2, .2, .22], k, { k: .1 }), cap([0, 1.3, .1], [0, 1.24, .42], .11, .05, k, { k: .08 }), cap([.11, 1.45, -.02], [.16, 1.78, -.04], .07, .015, k, { k: .04 }), cap([-.11, 1.45, -.02], [-.16, 1.78, -.04], .07, .015, k, { k: .04 }), ell([0, 1.2, -.08], [.24, .14, .2], (X, Y) => rgb(sin(Y * 60) > 0 ? '#2a8fa8' : gd), { k: .06 })], .03));
  for (const s of [-1, 1]) { const m = mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd23f' }), g, s * .09, 1.38, .17); m.castShadow = false; } return g; } };

// the light: warm desert sun
export const LOOK = { pyramid: { exp: 1.06, env: .4, floor: '#d9b27a' } };
