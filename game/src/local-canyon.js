// Piñata Canyon (Mexico): the twelve everyday power-ups, Mexican style (see local.js). Same effects as the Greek ones; only the look, names and lines change.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { M, mesh, group, eye } from './rides.js';

const { sin, cos, PI, atan2, abs, floor, hypot } = Math;
// a blob is meshed once and then shared: every call returns a copy that uses the same geometry
const part = (f) => { let m; return () => (m ||= f()).clone(); };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
const C = (h) => rgb(h);
const PINK = C('#ff3f8f'), YEL = C('#ffc53d'), TURQ = C('#19c3e6'), LIME = C('#7ddc3f'), ORA = C('#ff7a2e'), PURP = C('#8a4fd8'), INK = C('#24183a'), FIESTA = [PINK, YEL, TURQ, LIME, ORA, PURP];
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5; return s - floor(s); };

// a sauce puddle like the olive oil's (race.js MK.oil), in any colour
const puddle = (col, seed = 0) => { const q = new THREE.CircleGeometry(1.7, 36), p = q.attributes.position; for (let i = 1; i < p.count; i++) { const a = atan2(p.getY(i), p.getX(i)), k = 1 + sin(a * 3 + seed) * .13 + sin(a * 5 + 1 + seed) * .09; p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  const m = new THREE.Mesh(q, new THREE.MeshPhysicalMaterial({ color: col, roughness: .08, clearcoat: 1, transparent: true, opacity: .9, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -PI / 2; m.position.y = .1; m.receiveShadow = true; return m; };

// ---- café de olla: a clay jarrito with painted dots, coffee and a cinnamon stick
const clay = (x, y, z) => { const a = atan2(z, x), b = y - .42; if (abs(b) < .075 && sin(a * 9) > .45) return C('#f6ead0'); if (abs(b - .17) < .022 || abs(b + .14) < .02) return C('#2f7a3a'); return C('#b4552a'); };
const jarrito = part(() => blob([ell([0, .42, 0], [.4, .38, .4], clay), cap([0, .58, 0], [0, .86, 0], .29, .34, clay, { k: .1 }), cap([0, .82, 0], [0, 1.1, 0], .27, .27, '#b4552a', { cut: true, k: .03 }), ell([0, .76, 0], [.3, .03, .3], '#3a1c0e', { k: .02 }),
  cap([.36, .74, 0], [.55, .56, 0], .055, .055, '#b4552a', { k: .04 }), cap([.55, .56, 0], [.38, .3, 0], .055, .055, '#b4552a', { k: .04 }), cap([.06, .7, -.06], [.24, 1.22, .04], .05, .045, '#7a3c18', { k: .01 }), cap([-.02, .7, -.04], [.16, 1.18, .08], .045, .04, '#8a4a24', { k: .01 })], .03));

// ---- the sombrero, rolling on its brim like a wheel (it turns about x, round the origin)
const straw = (x, y, z) => { const r = hypot(y, z), a = atan2(z, y), w = .9 + .1 * sin(r * 70 + x * 40); if (x > .03 && x < .15 && r < .3) return sin(a * 8) > .6 ? YEL : C('#c8202e'); if (r > .3 && abs(r - .44 - .035 * sin(a * 14)) < .03) return C('#1f8a3a'); if (r > .56) return C('#c8202e'); const s = C('#e9c46a'); return [s[0] * w, s[1] * w, s[2] * w]; };
const sombrero = part(() => { const e = [ell([0, 0, 0], [.05, .62, .62], straw), cap([.02, 0, 0], [.44, 0, 0], .25, .16, straw, { k: .1 }), sph([.42, 0, 0], .17, straw, { k: .12 })]; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; e.push(sph([.07, cos(a) * .6, sin(a) * .6], .07, straw, { k: .06 })); } return blob(e, .028); });

// ---- the chihuahua: the goose's job, its ears flap like the goose's wings (userData.w)
const TAN = '#d9a067', CREAM = '#f4d8b0', tanCol = (x, y, z) => (z > .05 && y < .02 && abs(x) < .14 ? C(CREAM) : C(TAN));
const dogBody = part(() => blob([ell([0, 0, -.04], [.24, .24, .36], tanCol), ...[[.12, .2], [-.12, .2], [.12, -.24], [-.12, -.24]].map(([x, z]) => cap([x, -.06, z], [x, -.46, z + .03], .065, .05, TAN, { k: .06 })), cap([0, .1, .22], [0, .3, .34], .15, .13, TAN, { k: .1 }), sph([0, .44, .42], .25, TAN, { k: .08 }),
  cap([0, .36, .6], [0, .33, .74], .1, .07, CREAM, { k: .06 }), sph([0, .36, .8], .045, '#1a1416', { k: .01 }), cap([0, .06, -.36], [0, .3, -.48], .055, .04, TAN, { k: .04 }), cap([0, .3, -.48], [0, .38, -.38], .04, .03, TAN, { k: .03 }), box([0, .2, .32], [.2, .04, .08], .03, '#c8202e', { k: .04, rot: [-.5, 0, 0] })], .03));
const dogEar = [-1, 1].map((s) => part(() => blob([ell([s * .1, .15, 0], [.07, .21, .14], TAN, { rot: [0, 0, -s * .45] }), ell([s * .1, .15, .035], [.04, .16, .1], '#f2a69a', { k: .02, rot: [0, 0, -s * .45] })], .025)));

// ---- hot salsa: a bottle of it, knocked over, and the puddle
const salsaCol = (x, y, z) => (y > .02 && y < .24 ? (hypot(x, z - .2) < .1 && abs(y - .13) < .08 ? C('#d8202c') : C('#fff3cf')) : C('#c41e14'));
const salsa = part(() => blob([cap([0, -.1, 0], [0, .3, 0], .2, .2, salsaCol), cap([0, .4, 0], [0, .66, 0], .13, .07, '#c41e14', { k: .12 }), cap([0, .68, 0], [0, .8, 0], .085, .085, '#2f8a3a', { k: .01 })], .03));
const salsaPool = part(() => { const m = puddle('#d0300f', 2), q = new THREE.BoxGeometry(.11, .04, .09), mats = ['#2f8a3a', '#f6f0e0', '#8a1a0a'].map((c) => std(c)); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .3 + (i * 7 % 11) * .11, b = mesh(q, mats[i % 3], m, cos(a) * r, sin(a) * r, .01); b.rotation.z = i; b.castShadow = false; } return m; });
const chili = part(() => blob([cap([0, .1, 0], [.25, .14, .1], .1, .08, '#d8202c', { k: .1 }), cap([.25, .14, .1], [.48, .28, .12], .08, .02, '#d8202c', { k: .1 }), cap([-.02, .1, 0], [-.14, .2, -.04], .03, .025, '#2f8a3a', { k: .04 })], .025));

// ---- ojo de Dios: yarn wound in diamonds on a cross of two sticks
const yarn = (x, y) => FIESTA[floor((abs(x) + abs(y - .62)) * 11) % 6];
const ojo = part(() => blob([box([0, .62, 0], [.4, .4, .045], .03, yarn, { rot: [0, 0, PI / 4] }), cap([0, .02, -.02], [0, 1.22, -.02], .03, .03, '#8a5a2c', { k: .01 }), cap([-.6, .62, -.02], [.6, .62, -.02], .03, .03, '#8a5a2c', { k: .01 }),
  ...[[0, -.02], [0, 1.26], [-.64, .62], [.64, .62]].map(([x, y], i) => sph([x, y, 0], .07, FIESTA[i + 1], { k: .03 }))], .022));

// ---- churros: a ridged golden stick along z (three of them fly, like the souvlaki)
let CHG = null; const churroGeo = () => CHG ||= (() => { const s = new THREE.Shape(); for (let i = 0; i <= 16; i++) { const a = i / 16 * PI * 2, r = i % 2 ? .085 : .12; i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); }
  const q = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: .03, bevelThickness: .08, bevelSegments: 2 }); q.translate(0, 0, -.95); q.computeVertexNormals(); return q; })();
let CHM = null; const churroMat = () => CHM ||= std('#d08a3a', { roughness: .85, emissive: '#3a1800', emissiveIntensity: .15 });
const churro = (p) => mesh(churroGeo(), churroMat(), p);

// ---- the giant burrito: half in foil, the open end full of rice, beans, tomato and lettuce
const tort = (x, y, z) => (hash(floor(x * 9), floor(y * 9), floor(z * 9)) > .86 ? C('#b8823e') : C('#f0d49a'));
const fill = (x, y, z) => { const h = hash(floor(x * 30), floor(y * 30), floor(z * 30)); return h < .35 ? C('#f6eedc') : h < .6 ? C('#4a2416') : h < .78 ? C('#e2332e') : h < .9 ? C('#5fae3a') : C('#ffd25a'); };
const crinkle = (a, b, r, amp, col) => { const c = cap(a, b, r, r, col), d = c.d; c.d = (x, y, z) => d(x, y, z) + amp * sin(x * 31 + y * 7) * sin(y * 23 + z * 29); c.lo = c.lo.map((v) => v - amp); c.hi = c.hi.map((v) => v + amp); return c; };
const burrito = part(() => blob([cap([-.1, .34, 0], [.56, .34, 0], .32, .32, tort), box([.95, .34, 0], [.22, .4, .4], .02, fill, { cut: true, k: .06 })], .028));
const foil = part(() => blob([crinkle([-.72, .34, 0], [-.06, .34, 0], .35, .022, '#dfe3ea'), crinkle([-.98, .34, 0], [-.8, .34, 0], .12, .03, '#dfe3ea')], .028, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .85, roughness: .32 })));

// ---- the grackle (zanate): a glossy black bird with yellow eyes and a long keel tail, a stolen coin in its beak
const gloss = (x, y, z) => { const t = .5 + .5 * sin(y * 9 + z * 6); return [.015 + .03 * t, .015 + .01 * t, .04 + .07 * (1 - t)]; };
const grackle = part(() => blob([ell([0, .55, 0], [.26, .28, .44], gloss), cap([0, .66, .3], [0, .86, .42], .16, .13, gloss, { k: .1 }), sph([0, .94, .46], .16, gloss, { k: .06 }), cap([0, .93, .6], [0, .89, .84], .05, .015, '#1a1416', { k: .02 }),
  ell([0, .54, -.62], [.05, .18, .36], gloss, { k: .06, rot: [.35, 0, 0] }), ell([.22, .58, -.05], [.06, .18, .38], gloss, { k: .05, rot: [-.15, 0, 0] }), ell([-.22, .58, -.05], [.06, .18, .38], gloss, { k: .05, rot: [-.15, 0, 0] }),
  cap([.08, .3, 0], [.08, .02, .04], .03, .025, '#2a2422', { k: .02 }), cap([-.08, .3, 0], [-.08, .02, .04], .03, .025, '#2a2422', { k: .02 })], .025));
let GOLD = null, YEYE = null;

// ---- the alebrije: a painted dream of a beast on four wheels, the size of the Trojan horse (userData.wh: its wheels)
const dot = (x, y, z, n, r) => { const u = x * n, v = y * n + .5, w = z * n; return hypot(u - Math.round(u), v - Math.round(v), w - Math.round(w)) < r; };
const pat = (x, y, z) => { if (dot(x, y, z, 2.2, .2)) return YEL; const f = y * 1.6 + abs(((z * 2.2) % 1 + 1) % 1 - .5) * .7, t = f - floor(f); return t < .16 ? TURQ : t < .22 ? INK : t < .8 ? PINK : t < .86 ? INK : TURQ; };
const wing = (x, y, z) => { const t = abs(x) * 2.2, f = t - floor(t); return f < .3 ? TURQ : f < .38 ? INK : f < .7 ? YEL : ORA; };
const beast = part(() => blob([ell([0, 1.9, 0], [.85, .85, 1.45], pat), cap([0, 2.3, 1], [0, 3.45, 1.6], .55, .38, pat, { k: .15 }), cap([0, 3.6, 1.6], [0, 3.3, 2.45], .44, .3, pat, { k: .1 }), cap([0, 3.15, 1.95], [0, 3.05, 2.4], .3, .22, '#ff7a2e', { k: .08 }),
  ...[[.5, .95], [-.5, .95], [.5, -.95], [-.5, -.95]].map(([x, z]) => cap([x, 1.5, z], [x, .45, z], .26, .2, pat, { k: .1 })),
  ...[-1, 1].flatMap((s) => [cap([s * .2, 3.9, 1.5], [s * .42, 4.35, 1.3], .1, .07, '#ffc53d', { k: .05 }), cap([s * .42, 4.35, 1.3], [s * .3, 4.65, 1.05], .07, .03, '#ffc53d', { k: .04 }), ell([s * 1.3, 3.05, .1], [1, .08, .62], wing, { k: .12, rot: [0, -s * .2, s * .55] }), ell([s * 1.15, 2.85, -.35], [.8, .07, .4], wing, { k: .1, rot: [0, s * .3, s * .4] })]),
  ...[0, 1, 2, 3, 4, 5].map((i) => { const y = 2.6 + i * .2 - (i > 3 ? (i - 3) * .32 : 0), z = -1 + i * .5; return cap([0, y, z], [0, y + .38, z - .12], .14, .02, FIESTA[i], { k: .05 }); }),
  cap([0, 2.1, -1.35], [0, 2.4, -2.05], .2, .13, pat, { k: .06 }), cap([0, 2.4, -2.05], [0, 3.05, -2.15], .13, .09, pat, { k: .05 }), sph([0, 3.15, -2.1], .2, '#ffc53d', { k: .08 }),
  ...[-1, 1].map((s) => cap([s * .14, 2.98, 2.5], [s * .1, 2.78, 2.48], .05, .015, '#fffbe8', { k: .01 }))], .08));

// ---- cascarones: painted eggs full of confetti, one already cracked
const eggCol = (c) => (x, y, z) => (sin(x * 22) * sin(y * 22) * sin(z * 22) > .5 ? C('#ffffff') : C(c));
const eggs = part(() => blob([ell([-.25, .32, -.1], [.22, .3, .22], eggCol('#ff7ab0')), ell([.27, .32, -.05], [.22, .3, .22], eggCol('#5fd0ef')), ell([0, .3, .3], [.22, .3, .22], eggCol('#ffd24a')), ell([0, .62, .3], [.3, .12, .3], '#ffd24a', { cut: true, k: .03 })], .025));
let BITS = null; const confetti = () => { const g = group(), q = BITS ||= [new THREE.BoxGeometry(.09, .014, .06), FIESTA.map((c) => std(new THREE.Color(...c)))]; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .05 + (i % 7) * .045, m = mesh(q[0], q[1][i % 6], g, cos(a) * r, .52 + (i % 5) * .09 + r * .5, .3 + sin(a) * r); m.rotation.set(i, i * 1.7, i * .3); m.castShadow = false; } return g; };

// ---- guacamole in a molcajete (the stone bowl on three legs), tomato, onion and a tortilla chip
const stone = (x, y, z) => (hash(floor(x * 20), floor(y * 20), floor(z * 20)) > .8 ? C('#6e6862') : C('#4a4542'));
const guac = (x, y, z) => { const h = hash(floor(x * 14), floor(y * 14), floor(z * 14)); return h > .9 ? C('#e2332e') : h > .82 ? C('#f8f4e8') : h > .5 ? C('#7fb43a') : C('#93c24a'); };
const molcajete = part(() => blob([ell([0, .4, 0], [.64, .32, .64], stone), ...[0, 1, 2].map((i) => cap([cos(i * 2.1) * .38, .2, sin(i * 2.1) * .38], [cos(i * 2.1) * .46, 0, sin(i * 2.1) * .46], .1, .09, stone, { k: .08 })), ell([0, .78, 0], [.55, .2, .55], '#4a4542', { cut: true, k: .04 }),
  ell([0, .62, 0], [.54, .14, .54], guac, { k: .05 }), sph([.1, .72, .05], .22, guac, { k: .12 }), sph([-.22, .7, -.12], .16, guac, { k: .1 })], .025));
let CHIP = null; const chipGeo = () => CHIP ||= (() => { const s = new THREE.Shape(); s.moveTo(-.26, 0); s.quadraticCurveTo(0, -.04, .26, 0); s.quadraticCurveTo(.06, .22, 0, .5); s.quadraticCurveTo(-.06, .22, -.26, 0); return new THREE.ExtrudeGeometry(s, { depth: .025, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }); })();

// ---- Tláloc, the rain god: turquoise mask, goggle eyes, fangs and a feather crown, a bolt behind
const mask = part(() => blob([ell([0, .62, 0], [.46, .54, .2], (x, y) => (abs(y - .12) < .05 ? C('#c8202e') : C('#1fa8a8'))), cap([-.32, .42, .16], [.32, .42, .16], .08, .08, '#1f4fa8', { k: .04 }), sph([-.36, .46, .14], .09, '#1f4fa8', { k: .05 }), sph([.36, .46, .14], .09, '#1f4fa8', { k: .05 }),
  ...[-.17, -.06, .06, .17].map((x) => cap([x, .38, .2], [x * 1.05, .18, .2], .045, .008, '#fffbe8', { k: .01 })), ...[-2, -1, 0, 1, 2].map((i) => ell([i * .2, 1.2 - abs(i) * .06, -.08], [.08, .26, .04], i % 2 ? '#ffc53d' : '#2f9a48', { k: .04, rot: [0, 0, -i * .28] })), box([0, 1.06, 0], [.46, .07, .12], .03, '#c8202e', { k: .05 })], .025));
let BOLT = null; const boltGeo = () => BOLT ||= (() => { const s = new THREE.Shape(); [[.1, 1.4], [-.45, .55], [-.08, .55], [-.3, -.1], [.45, .8], [.08, .8], [.42, 1.4]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); return new THREE.ExtrudeGeometry(s, { depth: .16, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); })();

export const LOCAL = {
  frappe: { name: 'Café de Olla', desc: 'Cinnamon coffee from a clay pot. Rocket fuel', gift: 'It brought café de olla', mk: () => { const g = group(); g.add(jarrito()); return g; }, icon: [4.1, .62] },
  melon: { name: 'Sombrero', desc: 'Rolls ahead on its brim. Hold ↓ to throw it back', mk: () => { const g = group(); g.add(sombrero()); return g; },
    iconMk: () => { const g = group(), b = group(g); b.rotation.set(.5, 0, 1.25); b.add(sombrero()); return g; }, icon: [4.2, .05] },
  goose: { name: 'Chihuahua', desc: 'Tiny, furious, chases whoever is in front', mk: () => { const g = group(), b = group(g, 0, .45, 0); b.add(dogBody()); g.userData.w = [-1, 1].map((s, i) => { const q = group(b, s * .13, .6, .4); q.add(dogEar[i]()); return q; });
    [-1, 1].forEach((s) => { eye(b, s * .12, .5, .6, .085, [s * .5, .1, 1]); const m = mesh(new THREE.BoxGeometry(.12, .025, .03), M.dark, b, s * .12, .6, .64); m.rotation.z = s * .5; }); return g; }, icon: [4.4, .8, -.7] },
  oil: { name: 'Hot Salsa', desc: 'Extra hot, extra slippery', mk: () => { const g = group(); g.add(salsaPool()); const b = group(g, .3, .28, .2); b.rotation.z = 1.35; b.rotation.y = .7; b.add(salsa()); return g; },
    iconMk: () => { const g = group(), b = group(g, -.1, .02, 0); b.rotation.z = -.18; b.add(salsa()); const c = group(g, .22, 0, .3); c.rotation.y = -.6; c.add(chili()); return g; }, icon: [4.2, .38] },
  eye: { name: 'Ojo de Dios', desc: "God's eye. Blocks one attack", mk: () => { const g = group(); g.add(ojo()); return g; }, icon: [4.4, .62, 0] },
  souvlaki: { name: 'Churros', desc: 'Three churros, straight ahead', mk: () => { const g = group(); churro(g); const t = mesh(new THREE.SphereGeometry(1, 14, 10), std('#4a2412', { roughness: .35 }), g, 0, 0, .82); t.scale.set(.15, .15, .3); return g; },
    iconMk: () => { const g = group(); [-1, 0, 1].forEach((i) => { const q = group(g); q.rotation.z = -i * .28; const m = churro(q); m.rotation.x = -PI / 2; m.position.y = .78 + (i ? 0 : .12); m.scale.setScalar(.75); });
      const c = mesh(new THREE.CylinderGeometry(.42, .2, .7, 20, 1, true), std('#fff4e0', { side: THREE.DoubleSide }), g, 0, .05, 0); [.2, -.1].forEach((y) => mesh(new THREE.CylinderGeometry(.325 + (y + .05) * .314, .325 + (y - .05) * .314, .1, 20, 1, true), std('#c8202e', { side: THREE.DoubleSide }), c, 0, y, 0)); return g; }, icon: [6, .65, -.35] },
  moussaka: { name: 'Mega Burrito', desc: 'Eat it, grow huge, flatten people', mk: () => { const g = group(); g.add(burrito(), foil()); return g; }, icon: [4.4, .4, -.55] },
  pigeon: { name: 'Grackle', desc: 'Steals a power-up from a rival', msg: 'A grackle took it!', mk: () => { const g = group(); g.add(grackle()); YEYE ||= std('#ffe14a', { roughness: .2 }); GOLD ||= std('#ffc53d', { metalness: .8, roughness: .25 });
    [-1, 1].forEach((s) => { const e = mesh(new THREE.SphereGeometry(.055, 14, 10), YEYE, g, s * .1, .98, .58); mesh(new THREE.SphereGeometry(.026, 10, 8), M.pup, e, s * .006, 0, .04); });
    const c = mesh(new THREE.CylinderGeometry(.13, .13, .03, 20), GOLD, g, 0, .86, .86); c.rotation.x = PI / 2 - .2; return g; }, icon: [4, .62, -.7] },
  trojan: { name: 'Alebrije', desc: 'Drives itself. Painted in a fever dream', mk: () => { const g = group(); g.add(beast()); const hub = std('#ffc53d', { roughness: .3 }), tyre = std('#ff3f8f', { roughness: .5 });
    for (const [x, z] of [[.75, .95], [-.75, .95], [.75, -.95], [-.75, -.95]]) { const m = mesh(new THREE.CylinderGeometry(.48, .48, .2, 20), tyre, g, x, .48, z); m.rotation.z = PI / 2; mesh(new THREE.CylinderGeometry(.2, .2, .24, 12), hub, m); (g.userData.wh ||= []).push(m); }
    [-1, 1].forEach((s) => eye(g, s * .3, 3.78, 1.95, .15, [s * .6, 0, 1])); return g; } },
  plates: { name: 'Cascarones', desc: 'Confetti eggs smash what is after you, shove rivals away', msg: '¡ÁNDALE!', col: ['#ff3f8f', '#ffc53d', '#19c3e6', '#7ddc3f', '#ffffff'], mk: () => { const g = group(); g.add(eggs(), confetti()); return g; }, icon: [3.5, .45] },
  tzatziki: { name: 'Guacamole', desc: 'In the eyes of everyone ahead', msg: 'Holy guacamole!', goo: ['#86b83e', '#e2332e'], mk: () => { const g = group(); g.add(molcajete()); const c = mesh(chipGeo(), std('#e8b444', { roughness: .7 }), g, .22, .66, .12); c.rotation.set(-.35, -.4, -.35); return g; }, icon: [4.4, .5] },
  zeus: { name: 'Tláloc', desc: 'The rain god. Shrinks everyone ahead', mk: () => { const g = group(); g.add(mask()); [-1, 1].forEach((s) => { const r = mesh(new THREE.TorusGeometry(.15, .055, 10, 24), std('#1f4fa8', { roughness: .4 }), g, s * .19, .76, .18); r.castShadow = false; eye(g, s * .19, .76, .16, .11, [0, 0, 1]); });
    const b = mesh(boltGeo(), new THREE.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ff9a00', emissiveIntensity: .55, roughness: .3 }), g, .5, .1, -.3); b.scale.setScalar(.7); b.rotation.z = -.35; return g; }, icon: [5, .7, -.2] },
};

// the host (tools/lines.py host-canyon-<item>)
export const SAY = {
  frappe: ['Cafe de olla! Cinnamon, sugar and pure rocket fuel!', 'One sip from the clay pot and off they go!'],
  melon: ['A sombrero, rolling down the road like a wheel!', 'Hats off! Literally! Mind the sombrero!'],
  goose: ['The chihuahua is loose, and he is furious!', 'Tiny dog, enormous temper, coming for the leader!'],
  oil: ['Hot salsa on the road! Spicy and slippery!', 'Careful! That salsa is hotter than the tarmac!'],
  eye: ['The eye of God! Nothing gets through that!', 'Woven by grandma, blessed by the canyon. Protected!'],
  souvlaki: ['Churros! Three of them, sugar and all!', 'Incoming churros! Duck, or get a sweet surprise!'],
  moussaka: ['A giant burrito! Oh, they have gone enormous!', 'One burrito, and look at the size of them now!'],
  pigeon: ['A grackle! Cheeky little thief!', 'The grackle has nicked it! Shameless bird!'],
  trojan: ['An alebrije! A painted dream on wheels!', 'Look at the colours! And it drives itself!'],
  plates: ['Cascarones! Confetti eggs everywhere!', 'Crack! Confetti in the hair, and off they fly!'],
  tzatziki: ['Holy guacamole! Right in the eyes!', 'Guacamole on every screen! They cannot see a thing!'],
  zeus: ['Tlaloc, the rain god, is not amused!', 'Thunder from Tlaloc! Everyone in front, shrunk!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#e9c46a', '#e9c46a', '#d8322a', '#2a9d8f'] }); Object.assign(LOCAL.trojan, { col: ['#f0c890', '#ff4fd8'], snd: 'roar' });
