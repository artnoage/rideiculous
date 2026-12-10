// Gondola Gran Premio (Italy, Venice): the twelve everyday power-ups, Italian style (see local.js). Same effects as the Greek ones; only the look, names and lines change.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { M, mesh, group, eye } from './rides.js';

const { sin, cos, PI, atan2, abs, floor, hypot } = Math;
// a blob is meshed once and then shared: every call returns a copy that uses the same geometry
const part = (f) => { let m; return () => (m ||= f()).clone(); };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
const C = (h) => rgb(h), hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5; return s - floor(s); };
const VERDE = C('#1f9a48'), BIANCO = C('#fbf7ee'), ROSSO = C('#d8262c'), flag = (x, z) => { const a = (atan2(z, x) / PI + 1) * 1.5; return [VERDE, BIANCO, ROSSO][floor(a * 2) % 3]; };
const puddle = (col, r = 1.7, seed = 0) => { const q = new THREE.CircleGeometry(r, 36), p = q.attributes.position; for (let i = 1; i < p.count; i++) { const a = atan2(p.getY(i), p.getX(i)), k = 1 + sin(a * 3 + seed) * .13 + sin(a * 5 + 1 + seed) * .09; p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  const m = new THREE.Mesh(q, new THREE.MeshPhysicalMaterial({ color: col, roughness: .2, clearcoat: .8, transparent: true, opacity: .93, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -PI / 2; m.position.y = .1; m.receiveShadow = true; return m; };
let BOLT = null; const boltGeo = () => BOLT ||= (() => { const s = new THREE.Shape(); [[.1, 1.4], [-.45, .55], [-.08, .55], [-.3, -.1], [.45, .8], [.08, .8], [.42, 1.4]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); return new THREE.ExtrudeGeometry(s, { depth: .16, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); })();
const bolt = (p, x, y, z, s, r) => { const b = mesh(boltGeo(), new THREE.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ff9a00', emissiveIntensity: .55, roughness: .3 }), p, x, y, z); b.scale.setScalar(s); b.rotation.z = r; return b; };

// ---- espresso: a little cup with a tricolore band, crema on top, on its saucer
const cupCol = (x, y, z) => (abs(y - .42) < .035 ? flag(x, z) : BIANCO);
const crema = (x, y, z) => (abs(hypot(x - .02, z + .02) - .12 - .04 * sin(atan2(z, x) * 2)) < .035 ? C('#f2d2a0') : C('#b8743a'));
const espresso = part(() => blob([ell([0, .04, 0], [.58, .045, .58], BIANCO), ell([0, .1, 0], [.5, .05, .5], BIANCO, { cut: true, k: .04 }), cap([0, .14, 0], [0, .48, 0], .22, .32, cupCol, { k: .05 }), cap([0, .44, 0], [0, .8, 0], .27, .27, BIANCO, { cut: true, k: .03 }), ell([0, .41, 0], [.28, .02, .28], crema, { k: .01 }),
  cap([.3, .42, 0], [.44, .34, 0], .045, .045, BIANCO, { k: .03 }), cap([.44, .34, 0], [.3, .22, 0], .045, .045, BIANCO, { k: .03 }), box([-.34, .12, .3], [.07, .06, .07], .015, '#ffffff', { k: .01, rot: [0, .4, 0] })], .022));

// ---- the polpetta: a meatball the size of a wheel, sauce, basil and parmesan on top
const meat = (x, y, z) => { if (y > .4 + .08 * sin(x * 7 + z * 5) && hash(floor(x * 16), floor(y * 16), floor(z * 16)) > .2) return hash(floor(x * 25), 2, floor(z * 25)) > .9 ? C('#fff0b8') : C('#c0281a'); const h = hash(floor(x * 18), floor(y * 18), floor(z * 18)); return h > .7 ? C('#5a2a16') : h > .35 ? C('#7a3e22') : C('#8f4f2c'); };
const lumpy = (r, amp, col) => { const c = sph([0, 0, 0], r, col), d = c.d; c.d = (x, y, z) => d(x, y, z) + amp * sin(x * 19 + 1) * sin(y * 17 + 2) * sin(z * 23); c.lo = c.lo.map((v) => v - amp); c.hi = c.hi.map((v) => v + amp); return c; };
const polpetta = part(() => blob([lumpy(.6, .035, meat), ell([.1, .58, .08], [.2, .04, .12], '#2f8a3a', { k: .02, rot: [.3, .5, .2] }), ell([-.08, .6, -.05], [.16, .035, .1], '#3a9a3a', { k: .02, rot: [-.2, -.6, 0] })], .026));

// ---- the winged lion of Saint Mark: a little golden lion with a mane, a halo, and wings that flap like the goose's (userData.w)
const LION = '#e3aa3e', MANE = '#a85a22';
const lion = part(() => blob([ell([0, 0, -.04], [.27, .26, .48], LION), ...[[.14, .26], [-.14, .26], [.14, -.3], [-.14, -.3]].map(([x, z]) => cap([x, -.05, z], [x, -.46, z + .04], .08, .07, LION, { k: .06 })), sph([0, .42, .4], .31, MANE, { k: .08 }), sph([0, .44, .64], .2, LION, { k: .06 }),
  ell([0, .36, .82], [.12, .09, .08], '#f2cf85', { k: .05 }), sph([0, .41, .9], .042, '#3a2018', { k: .01 }), cap([0, .05, -.5], [0, .3, -.82], .05, .04, LION, { k: .04 }), sph([0, .32, -.84], .09, MANE, { k: .04 })], .028));
const feather = (x, y, z) => { const f = abs(x) * 5 - floor(abs(x) * 5); return f < .2 ? C('#c88a2a') : C('#f2c25a'); };
const lionWing = [-1, 1].map((s) => part(() => blob([ell([s * .42, .06, -.06], [.46, .06, .26], feather, { rot: [0, 0, s * .2] }), ell([s * .62, .12, -.2], [.28, .05, .16], feather, { k: .06, rot: [0, .4 * s, s * .3] })], .028)));
let HALO = null;

// ---- melted gelato: the cone, knocked over, and a strawberry and pistachio puddle
const waffle = (x, y, z) => { const a = atan2(z, x) * 1.6; return abs(sin(a * 4 + y * 14)) < .2 || abs(sin(a * 4 - y * 14)) < .2 ? C('#a8682a') : C('#dca056'); };
const cone = part(() => blob([cap([0, -.12, 0], [0, .48, 0], .03, .21, waffle, { k: .03 }), sph([0, .6, 0], .25, '#f6a8c4', { k: .1 }), sph([.08, .62, .2], .12, '#f6a8c4', { k: .08 })], .024));
const twoScoops = part(() => blob([cap([0, -.12, 0], [0, .48, 0], .03, .21, waffle, { k: .03 }), sph([0, .62, 0], .25, '#f6a8c4', { k: .1 }), sph([.02, .92, .02], .22, '#b8d88a', { k: .08 }), cap([-.12, .95, -.05], [-.3, 1.3, -.1], .04, .03, '#c88a3a', { k: .01 }), ell([.1, .56, .2], [.06, .1, .05], '#f6a8c4', { k: .05 })], .022));
const gelatoPool = part(() => { const m = puddle('#f6a8c4', 1.5, 1), q = puddle('#b8d88a', .8, 3); q.rotation.x = 0; q.position.set(.75, .45, .005); m.add(q); return m; });

// ---- the cornicello: the red lucky horn, a gold cap and a ring
const hx = (t) => sin(t * 2.6) * .42 - .12, hy = (t) => 1 - sin(t * 1.4) / sin(1.4) * .88;
const hornCol = (x, y, z) => { const t = Math.max(0, Math.min(1, Math.asin(Math.min(1, (1 - y) / .88 * sin(1.4))) / 1.4)); return sin(t * 46 + atan2(z, x - hx(t)) * 2) > .25 ? C('#a8101c') : C('#e2262c'); };
const horn = part(() => { const e = []; for (let i = 0; i <= 18; i++) { const t = i / 18, r = .19 * (1 - t) ** .8 + .016; e.push(sph([hx(t), hy(t), 0], r, hornCol, { k: .07 })); } return blob(e, .018); });
let CROWN = null; const crown = (p) => { const g = group(p, -.12, .96, 0); CROWN ||= new THREE.LatheGeometry([[0, 0], [.2, 0], [.225, .05], [.2, .12], [.13, .18], [.06, .21], [.06, .26], [0, .26]].map((q) => new THREE.Vector2(...q)), 24); mesh(CROWN, M.gold, g); const r = mesh(new THREE.TorusGeometry(.09, .028, 8, 20), M.gold, g, 0, .36, 0); r.castShadow = false; return g; };

// ---- grissini: one long knobbly breadstick along z (three fly, like the souvlaki)
const bread = (x, y, z) => (hash(floor(x * 60), floor(y * 60), floor(z * 60)) > .93 ? C('#fff6de') : z > .9 || z < -.9 ? C('#b8742e') : C('#e0aa5a'));
const grissino = part(() => { const c = cap([0, 0, -1], [0, 0, 1.05], .075, .07, bread), d = c.d; c.d = (x, y, z) => d(x, y, z) + .008 * sin(z * 23); return blob([c], .018); });

// ---- lasagna: a slice on a plate, layer on layer, golden on top, a basil leaf
const layers = (x, y, z) => { if (y > .5) return hash(floor(x * 12), 0, floor(z * 12)) > .75 ? C('#b8641e') : C('#f0b84a'); const f = (y - .08) / .1, t = f - floor(f), n = floor(f); return t < .32 ? C('#f2d48a') : n % 2 ? C('#fff1d0') : C('#b8321e'); };
const lasagna = part(() => blob([ell([0, .04, 0], [.8, .04, .66], BIANCO), box([0, .32, 0], [.5, .26, .38], .04, layers, { k: .03 }), ell([0, .6, 0], [.48, .05, .36], layers, { k: .06 }), ...[[.5, .3, .1], [-.2, .28, .38], [.3, .2, .38]].map(([x, y, z]) => ell([x, y, z], [.05, .1, .05], '#b8321e', { k: .05 })), ell([.1, .66, .05], [.16, .025, .09], '#2f8a3a', { k: .02, rot: [0, .6, .1] })], .022));

// ---- the seagull of Venice, who will take anything: grey wings, yellow beak, a stolen slice of pizza
const gull = part(() => blob([ell([0, .55, 0], [.28, .28, .48], '#fbfbf8'), cap([0, .68, .3], [0, .9, .4], .17, .15, '#fbfbf8', { k: .1 }), sph([0, .98, .44], .17, '#fbfbf8', { k: .06 }), cap([0, .96, .58], [0, .92, .84], .06, .03, '#ffc53d', { k: .02 }), sph([0, .9, .78], .03, '#d8262c', { k: .01 }),
  ell([.24, .62, -.1], [.08, .17, .44], (x, y, z) => (z < -.38 ? C('#1a1a22') : C('#9aa4b4')), { k: .05, rot: [-.12, 0, 0] }), ell([-.24, .62, -.1], [.08, .17, .44], (x, y, z) => (z < -.38 ? C('#1a1a22') : C('#9aa4b4')), { k: .05, rot: [-.12, 0, 0] }), ell([0, .55, -.56], [.14, .05, .2], '#fbfbf8', { k: .06 }),
  cap([.08, .3, 0], [.08, .02, .05], .035, .03, '#f2a07a', { k: .02 }), cap([-.08, .3, 0], [-.08, .02, .05], .035, .03, '#f2a07a', { k: .02 })], .025));
let SLICE = null; const slice = (p) => { const [geo, mats] = SLICE ||= (() => { const s = new THREE.Shape(); s.moveTo(-.2, 0); s.lineTo(.2, 0); s.lineTo(0, .45); s.lineTo(-.2, 0); return [new THREE.ExtrudeGeometry(s, { depth: .04, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }), [std('#ffd25a'), std('#b8281e'), std('#d89a4a')]]; })();
  const g = group(p), m = mesh(geo, mats[0], g); m.castShadow = false; const cr = mesh(new THREE.CylinderGeometry(.035, .035, .42, 8), mats[2], g, 0, 0, .02); cr.rotation.z = PI / 2; for (const [x, y] of [[-.05, .12], [.07, .2], [0, .3]]) { const d = mesh(new THREE.CylinderGeometry(.05, .05, .02, 12), mats[1], g, x, y, .06); d.rotation.x = PI / 2; } return g; };

// ---- the gondola, on four wheels, with its gondolier singing at the back (userData.wh: its wheels)
const hull = (x, y, z) => (y > 1.2 && y < 1.3 ? C('#e8b440') : C('#15141c'));
const stripes = (x, y) => (floor(y * 14) % 2 ? C('#1a2a5a') : C('#fbf7ee'));
const gondola = part(() => blob([ell([0, 1.05, 0], [.98, .5, 2.6], hull), ell([0, 1.55, .1], [.82, .5, 2.25], '#7a4a26', { cut: true, k: .08 }), cap([0, 1.15, 2.1], [0, 1.95, 3.0], .22, .1, hull, { k: .2 }), cap([0, 1.15, -2.1], [0, 1.85, -2.85], .22, .12, hull, { k: .2 }),
  box([0, 1.25, -1.1], [.62, .14, .3], .08, '#b8202e', { k: .05 }), box([0, 1.6, -1.35], [.62, .3, .06], .06, '#b8202e', { k: .05 }),
  cap([0, 1.3, -2.15], [0, 2.1, -2.15], .17, .2, stripes, { k: .05 }), cap([.12, 1.3, -2.15], [.14, .7, -2.1], .08, .07, '#1a1a22', { k: .03 }), cap([-.12, 1.3, -2.15], [-.14, .7, -2.1], .08, .07, '#1a1a22', { k: .03 }),
  sph([0, 2.42, -2.12], .2, '#f2c49a', { k: .06 }), cap([-.1, 2.3, -1.95], [.1, 2.3, -1.95], .03, .03, '#3a2018', { k: .01 }), ell([0, 2.6, -2.14], [.3, .03, .3], '#f2d27a', { k: .02 }), cap([0, 2.6, -2.14], [0, 2.72, -2.14], .17, .16, '#f2d27a', { k: .02 }), cap([0, 2.62, -2.14], [0, 2.66, -2.14], .175, .17, '#c8202e', { k: .01 }),
  cap([.18, 2.05, -2.1], [.42, 1.9, -1.9], .06, .05, stripes, { k: .04 }), cap([-.18, 2.05, -2.1], [-.42, 1.9, -1.9], .06, .05, stripes, { k: .04 })], .08));
const ferro = () => { const g = group(), m = M.steel; mesh(new THREE.BoxGeometry(.06, .7, .14), m, g, 0, .35, 0); for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(.05, .07, .3), m, g, 0, .06 + i * .1, .18); const t = mesh(new THREE.BoxGeometry(.06, .16, .34), m, g, 0, .74, .12); t.rotation.x = -.3; return g; };

// ---- mamma mia: the hand, all five fingers pinched together, shirt cuff and jacket sleeve
const SKIN = '#f2c49a';
const hand = part(() => blob([cap([0, -.1, -.02], [0, .24, -.02], .2, .2, '#2a2a3a', { k: .03 }), cap([0, .24, -.02], [0, .33, -.02], .215, .215, BIANCO, { k: .02 }), ell([0, .54, 0], [.22, .22, .15], SKIN, { k: .05 }),
  ...[-.15, -.05, .05, .15].map((x, i) => cap([x, .68, -.01], [x * .22, 1.1 - abs(i - 1.5) * .05, .07], .068, .05, SKIN, { k: .022 })), cap([.2, .5, .1], [.05, 1.02, .15], .075, .055, SKIN, { k: .03 })], .018));
let ARC = null; const shake = (p) => { ARC ||= [new THREE.TorusGeometry(.5, .03, 6, 16, 1.1), std('#ffffff', { emissive: '#ffffff', emissiveIntensity: .4 })]; for (const [s, r] of [[1, .6], [-1, .45]]) { const m = mesh(ARC[0], ARC[1], p, 0, .75, 0); m.scale.setScalar(r * 1.6); m.rotation.z = s > 0 ? -.55 : PI - .55; m.castShadow = false; } };

// ---- pesto in a marble mortar, pine nuts and basil leaves, the pestle leaning in
const marble = (x, y, z) => (abs(sin(x * 6 + sin(y * 9 + z * 4) * 2)) < .08 ? C('#a8a4a0') : C('#eeebe4'));
const pestoCol = (x, y, z) => { const h = hash(floor(x * 14), floor(y * 14), floor(z * 14)); return h > .9 ? C('#f2e2a8') : h > .5 ? C('#4f8a1e') : C('#62a028'); };
const mortar = part(() => blob([ell([0, .38, 0], [.62, .36, .62], marble), cap([0, .02, 0], [0, .12, 0], .42, .42, marble, { k: .06 }), ell([0, .8, 0], [.52, .24, .52], '#eeebe4', { cut: true, k: .04 }), ell([0, .62, 0], [.52, .12, .52], pestoCol, { k: .05 }), sph([.12, .7, -.05], .2, pestoCol, { k: .12 }),
  ell([-.18, .74, .16], [.18, .03, .1], '#2f8a2a', { k: .02, rot: [.2, .7, .3] }), ell([.22, .76, .22], [.16, .03, .09], '#2a7a24', { k: .02, rot: [-.3, -.4, -.2] }), cap([-.05, .6, -.15], [-.4, 1.25, -.38], .08, .11, '#eeebe4', { k: .02 })], .022));

// ---- Giove: Jupiter, a marble bust in a golden laurel wreath, a thunderbolt beside him
const stoneW = '#ece8e2';
const toga = (x, y, z) => (abs(y - .44 + x * .5) < .03 ? C('#e8b440') : x < .02 - (y - .3) * .6 ? C('#b8202e') : C(stoneW));
const bust = part(() => { const e = [box([0, .08, 0], [.32, .08, .26], .03, '#d8d2c8'), ell([0, .36, 0], [.44, .24, .27], toga, { k: .08 }), cap([0, .5, 0], [0, .7, .02], .12, .12, stoneW, { k: .08 }), ell([0, .95, .02], [.25, .29, .25], stoneW, { k: .06 })];
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; e.push(sph([sin(a) * .2, .76 - cos(a) * .1 - (i % 2) * .03, .14 + cos(a) * .04], .09, stoneW, { k: .05 })); }
  for (let i = 0; i < 7; i++) { const a = -1.4 + i * .47; e.push(sph([sin(a) * .2, 1.14 + cos(a) * .04, cos(a) * .12 - .04], .08, stoneW, { k: .04 })); }
  for (let i = 0; i < 12; i++) { const a = -PI * .55 + i / 11 * PI * 1.1; e.push(ell([sin(a) * .25, 1.06, cos(a) * .25], [.07, .035, .04], '#d8b040', { k: .015, rot: [0, a, .5] })); }
  e.push(ell([0, .9, .24], [.04, .07, .04], stoneW, { k: .03 })); return blob(e, .022); });

export const LOCAL = {
  frappe: { name: 'Espresso', desc: 'Small cup, big boost', gift: 'It brought an espresso', mk: () => { const g = group(); g.add(espresso()); return g; }, iconMk: () => { const g = group(), b = group(g); b.rotation.x = .45; b.add(espresso()); return g; }, icon: [3.2, .3] },
  melon: { name: 'Polpetta', desc: 'A meatball the size of a wheel. Hold ↓ to throw it back', mk: () => { const g = group(); g.add(polpetta()); return g; }, icon: [4.4, .08] },
  goose: { name: 'Winged Lion', desc: "Saint Mark's lion. Chases whoever is in front", mk: () => { const g = group(), b = group(g, 0, .45, 0); b.add(lion()); g.userData.w = [-1, 1].map((s, i) => { const q = group(b, s * .22, .2, .02); q.add(lionWing[i]()); return q; });
    HALO ||= std('#ffc53d', { metalness: .7, roughness: .25, emissive: '#a86a00', emissiveIntensity: .3 }); const h = mesh(new THREE.TorusGeometry(.24, .025, 8, 28), HALO, b, 0, .76, .36); h.rotation.x = .3; h.castShadow = false;
    [-1, 1].forEach((s) => { eye(b, s * .09, .52, .8, .06, [s * .4, 0, 1]); const m = mesh(new THREE.BoxGeometry(.11, .025, .03), M.dark, b, s * .09, .6, .82); m.rotation.z = s * .5; }); return g; }, icon: [4.8, .8, -.75] },
  oil: { name: 'Gelato', desc: 'Melted in the sun. Extra slippery', mk: () => { const g = group(); g.add(gelatoPool()); const b = group(g, .3, .25, .2); b.rotation.z = 1.4; b.rotation.y = .7; b.add(cone()); return g; },
    iconMk: () => { const g = group(), b = group(g, 0, .05, 0); b.rotation.z = -.12; b.add(twoScoops()); return g; }, icon: [4.2, .62] },
  eye: { name: 'Cornicello', desc: 'The lucky horn. Blocks one attack', mk: () => { const g = group(); g.add(horn()); crown(g); return g; }, icon: [4, .68, 0] },
  souvlaki: { name: 'Grissini', desc: 'Three breadsticks, straight ahead', mk: () => { const g = group(); g.add(grissino()); return g; },
    iconMk: () => { const g = group(); [-1, 0, 1].forEach((i) => { const q = group(g, 0, -.2, 0); q.rotation.z = -i * .32; const m = grissino(); m.rotation.x = -PI / 2; m.position.y = .95; q.add(m); }); const n = mesh(new THREE.CylinderGeometry(.16, .16, .22, 18), std('#fbf7ee'), g, 0, .15, 0); mesh(new THREE.CylinderGeometry(.165, .165, .06, 18), std('#d8262c'), n); return g; }, icon: [6.2, .7, -.2] },
  moussaka: { name: 'Lasagna', desc: 'Eat it, grow huge, flatten people', mk: () => { const g = group(); g.add(lasagna()); return g; }, icon: [4.2, .36, -.5] },
  pigeon: { name: 'Seagull', desc: 'Steals a power-up from a rival', msg: 'A seagull took it!', mk: () => { const g = group(); g.add(gull()); [-1, 1].forEach((s) => { eye(g, s * .1, 1.02, .56, .05, [s * .3, 0, 1]); const m = mesh(new THREE.BoxGeometry(.1, .022, .03), M.dark, g, s * .1, 1.09, .58); m.rotation.z = s * .45; });
    const p = slice(g); p.position.set(.05, .84, .86); p.rotation.set(-PI / 2 + .3, 0, -2.2); return g; }, icon: [4, .7, -.7] },
  trojan: { name: 'Gondola', desc: 'Drives itself. The gondolier sings', mk: () => { const g = group(); g.add(gondola()); const f = ferro(); f.position.set(0, 1.85, 2.95); g.add(f); const oar = mesh(new THREE.CylinderGeometry(.05, .05, 3, 8), M.wood, g, .5, 1.25, -2.1); oar.rotation.set(.35, 0, -.4); const bl = mesh(new THREE.BoxGeometry(.06, .7, .2), M.wood, oar, 0, -1.6, 0);
    const hub = std('#e8b440', { metalness: .6, roughness: .3 }); for (const [x, z] of [[.8, 1.5], [-.8, 1.5], [.8, -1.5], [-.8, -1.5]]) { const m = mesh(new THREE.CylinderGeometry(.48, .48, .2, 20), M.dark, g, x, .48, z); m.rotation.z = PI / 2; mesh(new THREE.CylinderGeometry(.2, .2, .24, 12), hub, m); (g.userData.wh ||= []).push(m); }
    [-1, 1].forEach((s) => eye(g, s * .08, 2.46, -1.95, .05, [0, 0, 1])); const mo = mesh(new THREE.SphereGeometry(.06, 10, 8), M.dark, g, 0, 2.32, -1.93); mo.scale.set(1, 1.4, .6); return g; }, icon: [10.5, 1.6, -.95] },
  plates: { name: 'Mamma Mia!', desc: 'Smashes what is after you, shoves rivals away', msg: 'MAMMA MIA!', col: ['#ffffff', '#1f9a48', '#e2332e'], mk: () => { const g = group(), b = group(g); b.rotation.set(.15, .35, 0); b.scale.setScalar(1.2); b.add(hand()); shake(g); return g; }, icon: [4, .72, -.2] },
  tzatziki: { name: 'Pesto', desc: 'In the eyes of everyone ahead', msg: 'Pesto for everyone!', goo: ['#5a9a26', '#f2e2a8'], mk: () => { const g = group(); g.add(mortar()); return g; }, icon: [4.6, .55] },
  zeus: { name: 'Giove', desc: 'Jupiter himself. Shrinks everyone ahead', mk: () => { const g = group(); g.add(bust()); [-1, 1].forEach((s) => { eye(g, s * .095, .99, .22, .062, [0, 0, 1]); const m = mesh(new THREE.BoxGeometry(.12, .03, .03), M.dark, g, s * .095, 1.08, .25); m.rotation.z = s * .45; }); bolt(g, .32, .1, -.25, .62, -.3); return g; }, icon: [4, .72, -.2] },
};

// the host (tools/lines.py host-venice-<item>)
export const SAY = {
  frappe: ['Espresso! Tiny cup, enormous kick!', 'One espresso, and they are off like a scooter!'],
  melon: ['A meatball the size of a wheel! Rolling!', 'Polpetta on the loose! Nonna will be furious!'],
  goose: ['The winged lion of Venice, and it is hungry!', 'Here comes the lion, wings and all, after the leader!'],
  oil: ['Gelato on the road! Melted, and very slippery!', 'Strawberry and pistachio, all over the tarmac!'],
  eye: ['The lucky horn! Nothing touches them now!', 'A cornicello! Luck, Italian style!'],
  souvlaki: ['Breadsticks! Three of them, straight ahead!', 'Grissini, flying like arrows! Crunch!'],
  moussaka: ['Lasagna! They have gone absolutely enormous!', 'One slice of lasagna, and look at the size of them!'],
  pigeon: ['A seagull! Those birds steal everything in Venice!', 'The seagull has swiped it! Like a sandwich at the beach!'],
  trojan: ['A gondola on wheels! And the gondolier is singing!', 'Make way! The gondola drives itself!'],
  plates: ['Mamma mia! Everybody out of the way!', 'The fingers! The gesture! Look at them scatter!'],
  tzatziki: ['Pesto in the eyes! Very fresh, very green!', 'Basil, garlic and pine nuts, all over the screen!'],
  zeus: ['Jupiter, king of the gods, is in a mood!', 'A thunderbolt from Jupiter! Everyone in front, shrunk!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#7a3b22', '#7a3b22', '#d8322a', '#5fa84a'] }); Object.assign(LOCAL.trojan, { col: ['#f2ead8', '#1a1a1a'], snd: 'splash' });
