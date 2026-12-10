// Local everyday power-ups for Pyramid Scheme (see local.js): Egypt. The scarab, the mummy and the camel are the course's own; these are the everyday twelve.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { mesh, group, eye, M } from './rides.js';
import { cyl, mix, hash, puddle, wheels } from './local-alps-kit.js';

const { sin, cos, PI, abs, floor, sqrt } = Math;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
const fr = (v) => v - floor(v);
const GOLD = '#e8b83a', LAPIS = '#1f3fa8', SAND = (x, y, z) => mix('#c8945a', '#e8c88a', hash(floor(x * 7), floor(y * 7), floor(z * 7)) * .45 + .3);

// a tall glass of iced hibiscus tea with a flower on the rim
const karkade = () => {
  const g = group(); g.add(blob([cyl([0, .44, 0], .27, .38, .05, (x, y) => mix('#4a0212', '#a00824', y * 1.1)), ...[[.08, .84, .05], [-.1, .82, -.06], [.02, .86, -.1]].map(([x, y, z]) => box([x, y, z], [.07, .07, .07], .02, '#f2e4ec', { k: .02 }))], .025));
  mesh(new THREE.LatheGeometry([[.29, .02], [.31, .02], [.31, .98], [.3, .98], [.29, .04]].map((q) => new THREE.Vector2(...q)), 28), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .18, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), g);
  const f = group(g, .24, 1, .14); f.rotation.set(-.4, 0, -.5); f.scale.setScalar(1.4); const p = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; p.push(ell([cos(a) * .15, 0, sin(a) * .15], [.13, .03, .1], '#e8285a', { k: .05, rot: [0, -a, 0] })); }
  f.add(blob([...p, sph([0, .02, 0], .06, '#6a0a2a', { k: .04 }), cap([0, .02, 0], [0, .2, .02], .015, .012, '#ffd23f', { k: .01 })], .022));
  const s = mesh(new THREE.CylinderGeometry(.035, .035, 1.1, 8), std('#f4f4f4'), g, -.12, .95, 0); s.rotation.z = .3;
  return g;
};

// a giant ta'ameya, the Egyptian falafel: green inside, as one bite shows
const falafel = () => {
  const crust = (x, y, z) => mix('#6a3410', '#b8702e', hash(floor(x * 9), floor(y * 9), floor(z * 9)) * .7);
  const e = [sph([0, 0, 0], .56, crust)];
  for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, r = sqrt(1 - y * y), a = i * 2.4; e.push(sph([cos(a) * r * .55, y * .55, sin(a) * r * .55], .1, crust, { k: .1 })); }
  e.push(sph([.5, .34, .32], .24, '#5a9a2a', { cut: true, k: .04 }));
  for (let i = 0; i < 30; i++) { const y = 1 - (i + .5) / 15, r = sqrt(1 - y * y), a = i * 2.4 + 1; if (y < .2 || cos(a) < .3) e.push(ell([cos(a) * r * .63, y * .63, sin(a) * r * .63], [.035, .02, .035], '#f6ecc8', { k: .01 })); }
  const g = group(); g.add(blob(e, .035)); return g;
};

// an angry cobra: the two halves of its hood flare like the goose's wings (userData.w)
const cobra = () => {
  const g = group(), b = group(g, 0, 0, 0), skin = (x, y, z) => rgb(fr(z * 4 + y * 3) < .2 ? '#5a4214' : '#c8a040');
  b.add(blob([cap([0, -.42, -.75], [.28, -.42, -.45], .07, .11, skin), cap([.28, -.42, -.45], [-.12, -.42, -.12], .11, .12, skin, { k: .12 }), cap([-.12, -.42, -.12], [0, -.3, .12], .12, .12, skin, { k: .12 }), cap([0, -.3, .12], [0, .3, .2], .12, .1, skin, { k: .12 }), cap([0, .3, .2], [0, .5, .28], .1, .09, skin, { k: .1 }),
    ell([0, .56, .36], [.14, .1, .2], '#c8a040', { k: .08 }), ell([0, .45, .29], [.08, .12, .08], '#f2dc8a', { k: .06 }), cap([0, .52, .5], [0, .52, .62], .012, .012, '#d8262c', { k: .005 }), cap([0, .52, .62], [.03, .52, .68], .01, .008, '#d8262c', { k: .005 }), cap([0, .52, .62], [-.03, .52, .68], .01, .008, '#d8262c', { k: .005 })], .028));
  [-1, 1].forEach((s) => { eye(b, s * .08, .62, .44, .04, [s * .3, 0, 1]); const m = mesh(new THREE.BoxGeometry(.09, .02, .02), M.dark, b, s * .08, .67, .46); m.rotation.z = s * .55; });
  g.userData.w = [-1, 1].map((s) => { const q = group(b, s * .04, .4, .2); q.add(blob([ell([s * .13, 0, 0], [.16, .3, .045], (x, y) => rgb(abs(x) > .09 && abs(x) < .15 && abs(y) < .09 ? '#2a1a08' : '#e8c870'), { rot: [-.25, 0, 0] })], .025)); return q; });
  return g;
};

// a brass oil lamp with no genie in it
const lamp = () => {
  const g = group(), br = (x, y) => mix('#b8781e', '#f0c050', .5 + .5 * sin(y * 30));
  g.add(blob([ell([0, .22, 0], [.3, .17, .42], br), cap([0, .25, .3], [0, .45, .82], .1, .035, br, { k: .12 }), sph([0, .4, -.02], .16, br, { k: .1 }), cap([0, .5, -.02], [0, .62, -.02], .03, .02, br, { k: .02 }), sph([0, .64, -.02], .05, '#f0c050', { k: .02 }), cyl([0, .04, 0], .14, .05, .02, br, { k: .08 })], .025));
  mesh(new THREE.TorusGeometry(.14, .035, 8, 16, PI * 1.25), M.gold, g, 0, .3, -.46).rotation.set(0, PI / 2, PI * .3);
  return g;
};
const lampOil = () => { const g = group(); g.add(puddle('#a8560c', 1.7, { seed: 1, opacity: .93 })); const l = lamp(); l.position.set(-.3, .3, .2); l.rotation.set(0, -.7, 1.4); g.add(l); return g; };

// the Eye of Horus on a gold amulet, facing +z like the Evil Eye
const horus = () => {
  const y = .6, L = LAPIS, e = [ell([0, y, -.06], [.62, .52, .06], GOLD), ell([0, y + .04, .01], [.3, .13, .05], '#fbf6ea', { k: .04 }), sph([.02, y + .05, .05], .1, '#14205a', { k: .02 })];
  const line = (pts, r0, r1) => { for (let i = 0; i < pts.length - 1; i++) { const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1); e.push(cap([pts[i][0], y + pts[i][1], .05], [pts[i + 1][0], y + pts[i + 1][1], .05], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, L, { k: .03 })); } };
  line([[-.34, .05], [-.15, .17], [.1, .18], [.34, .08], [.55, .07]], .04, .035);
  line([[-.34, .05], [-.1, -.08], [.15, -.07], [.34, .08]], .03, .03);
  line([[-.36, .33], [-.1, .36], [.2, .35], [.42, .29]], .05, .04);
  line([[-.04, -.1], [-.06, -.28], [-.1, -.42]], .045, .025);
  line([[.12, -.08], [.24, -.3], [.38, -.38], [.48, -.3], [.44, -.22], [.37, -.26]], .04, .022);
  const g = group(); g.add(blob(e, .025)); return g;
};

// obelisks, pointy end first; a hieroglyph texture made once
let OB = null;
const obelisk = () => {
  if (!OB) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    if (x.fillRect) { x.fillStyle = '#dcb878'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#6a4a2a'; x.strokeStyle = '#6a4a2a'; x.lineWidth = 3;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const X = i * 16 + 8, Y = 20 + j * 26, k = (i * 7 + j * 3) % 5; x.beginPath(); if (k === 0) x.arc(X, Y, 4, 0, 7); else if (k === 1) { x.moveTo(X - 5, Y + 4); x.lineTo(X, Y - 5); x.lineTo(X + 5, Y + 4); } else if (k === 2) { x.moveTo(X - 5, Y); x.lineTo(X + 5, Y); x.moveTo(X, Y - 5); x.lineTo(X, Y + 5); } else if (k === 3) x.ellipse(X, Y, 5, 3, 0, 0, 7); else { x.moveTo(X - 4, Y - 5); x.quadraticCurveTo(X + 6, Y, X - 4, Y + 5); } k === 0 ? x.fill() : x.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.CylinderGeometry(.12, .19, 1.5, 4, 1, true); s.rotateY(PI / 4); s.rotateX(PI / 2); s.translate(0, 0, -.1);
    const p = new THREE.ConeGeometry(.12, .3, 4); p.rotateY(PI / 4); p.rotateX(PI / 2); p.translate(0, 0, .8);
    const b = new THREE.PlaneGeometry(.27, .27); b.rotateY(PI); b.translate(0, 0, -.85);
    OB = { s, p, b, m: new THREE.MeshStandardMaterial({ map: t, roughness: .7, flatShading: true }), g: new THREE.MeshStandardMaterial({ color: '#ffc838', roughness: .25, metalness: .85, flatShading: true }), e: std('#c8a060', { side: THREE.DoubleSide }) };
  }
  const g = group(); mesh(OB.s, OB.m, g); mesh(OB.p, OB.g, g); mesh(OB.b, OB.e, g); return g;
};
const obelisks = () => { const g = group(); for (const [x, s, r] of [[-.5, .7, .1], [0, 1, 0], [.5, .8, -.1]]) { const o = obelisk(); o.rotation.set(-PI / 2, 0, 0); o.scale.setScalar(s); o.position.set(x, .85 * s, 0); o.rotation.z = r * .3; g.add(o); } return g; };

// a bowl of koshari: rice, lentils, macaroni, chickpeas, tomato sauce and crispy onions
const koshari = () => {
  const g = group(); mesh(new THREE.LatheGeometry([[0, 0], [.32, 0], [.5, .1], [.62, .32], [.6, .34], [.48, .14], [0, .06]].map((q) => new THREE.Vector2(...q)), 28), new THREE.MeshStandardMaterial({ color: '#d0d4dc', roughness: .25, metalness: .8, side: THREE.DoubleSide }), g);
  const rice = (x, y, z) => (hash(floor(x * 22), floor(y * 22), floor(z * 22)) > .78 ? rgb('#6a3a18') : mix('#d8bc84', '#f2e4c0', hash(x * 5, y * 5, z * 5)));
  const e = [ell([0, .36, 0], [.55, .3, .55], rice)], top = (r, a) => [cos(a) * r, .36 + .3 * sqrt(Math.max(0, 1 - (r / .55) ** 2)), sin(a) * r];
  for (let i = 0; i < 14; i++) { const [x, y, z] = top(.18 + (i % 4) * .09, i * 2.4); e.push(cap([x - .05, y, z], [x + .05, y + .01, z + .02], .028, .028, '#f0c860', { k: .02 })); }
  for (let i = 0; i < 8; i++) { const [x, y, z] = top(.32 + (i % 2) * .08, i * 2.4 + 1); e.push(sph([x, y, z], .045, '#e8c880', { k: .02 })); }
  e.push(ell([0, .66, 0], [.26, .07, .26], '#c8281e', { k: .06 }));
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = (i % 4) * .05; e.push(cap([cos(a) * r, .74, sin(a) * r], [cos(a) * r + .07, .73, sin(a) * r + .03], .022, .015, '#6a3410', { k: .02 })); }
  g.add(blob(e, .025)); return g;
};

// a black temple cat with a gold collar and earring: worship her, she still steals
const cat = () => {
  const g = group(), K = '#1c1c24';
  g.add(blob([ell([0, .42, -.08], [.26, .4, .28], K), ell([0, .66, .1], [.17, .3, .15], K, { k: .12 }), ...[-1, 1].map((s) => cap([s * .08, .5, .18], [s * .08, .04, .24], .06, .055, K, { k: .06 })), ...[-1, 1].map((s) => ell([s * .17, .22, -.1], [.12, .22, .24], K, { k: .1 })),
    sph([0, 1.05, .14], .19, K, { k: .12 }), ell([0, .99, .29], [.09, .07, .07], K, { k: .06 }), ...[-1, 1].map((s) => cap([s * .09, 1.15, .12], [s * .14, 1.42, .1], .07, .015, K, { k: .05 })),
    cap([.2, .05, -.25], [.3, .05, .12], .05, .045, K, { k: .05 }), cap([.3, .05, .12], [.08, .06, .34], .045, .035, K, { k: .05 })], .025));
  const c = mesh(new THREE.TorusGeometry(.14, .035, 8, 24), M.gold, g, 0, .86, .1); c.rotation.x = PI / 2 - .4;
  mesh(new THREE.TorusGeometry(.04, .012, 6, 12), M.gold, g, .13, 1.22, .13).rotation.y = PI / 2;
  const em = new THREE.MeshStandardMaterial({ color: '#9af04a', emissive: '#4ac020', emissiveIntensity: .6, roughness: .2 });
  [-1, 1].forEach((s) => { const e = mesh(new THREE.SphereGeometry(.045, 12, 8), em, g, s * .075, 1.08, .3); e.scale.z = .5; const p = mesh(new THREE.BoxGeometry(.012, .06, .01), M.dark, e, 0, 0, .04); });
  return g;
};

// a sphinx on a wheeled cart: the rider hides inside the lion
const sphinx = () => {
  const g = group(), nem = (x, y) => rgb(fr(y * 6) < .5 ? LAPIS : GOLD);
  g.add(blob([box([0, .98, -.1], [.92, .12, 1.85], .04, '#8a5a2a'), ell([0, 1.75, -.45], [.78, .7, 1.25], SAND), ell([0, 1.6, -1.3], [.82, .6, .55], SAND, { k: .3 }),
    ...[-1, 1].map((s) => cap([s * .42, 1.35, .4], [s * .42, 1.28, 1.6], .26, .22, SAND, { k: .15 })), ...[-1, 1].map((s) => ell([s * .42, 1.22, 1.7], [.24, .14, .24], SAND, { k: .08 })),
    ell([0, 2.3, .72], [.6, .75, .55], SAND, { k: .25 }), ell([0, 3.0, .85], [.56, .48, .46], nem, { k: .1 }), ...[-1, 1].map((s) => ell([s * .44, 2.55, 1.0], [.16, .5, .24], nem, { k: .12 })),
    ell([0, 2.98, 1.15], [.36, .42, .32], SAND, { k: .08 }), sph([0, 2.96, 1.46], .08, SAND, { k: .05 }), cap([0, 2.6, 1.36], [0, 2.22, 1.42], .09, .07, (x, y) => rgb(fr(y * 8) < .5 ? LAPIS : GOLD), { k: .05 }),
    cap([0, 3.42, 1.22], [0, 3.62, 1.36], .07, .04, GOLD, { k: .05 }), cap([0, 1.5, -1.8], [.3, 1.2, -2.0], .08, .06, SAND, { k: .1 }), cap([.3, 1.2, -2.0], [.5, 1.55, -1.95], .06, .1, '#6a4a24', { k: .1 })], .08));
  [-1, 1].forEach((s) => { eye(g, s * .15, 3.1, 1.36, .1, [s * .2, 0, 1]); mesh(new THREE.BoxGeometry(.18, .04, .04), M.dark, g, s * .16, 3.24, 1.4).rotation.z = s * .3; });
  wheels(g, [[.98, 1.1], [-.98, 1.1], [.98, -1.2], [-.98, -1.2]]);
  return g;
};

// a sistrum, the temple rattle: yalla!
const sistrum = () => {
  const g = group(), G = new THREE.MeshStandardMaterial({ color: '#ffc838', roughness: .25, metalness: .85 });
  mesh(new THREE.CylinderGeometry(.06, .07, .55, 10), G, g, 0, .28, 0); mesh(new THREE.SphereGeometry(.1, 12, 8), std('#30c0c8', { roughness: .2 }), g, 0, .58, 0);
  const f = mesh(new THREE.TorusGeometry(.34, .045, 8, 28, PI * 1.3), G, g, 0, .98, 0); f.rotation.z = -PI * .15;
  for (const y of [.86, 1.0, 1.14]) { const w = sqrt(Math.max(0, .34 ** 2 - (y - .98) ** 2)), r = mesh(new THREE.CylinderGeometry(.016, .016, w * 2 + .12, 6), G, g, 0, y, 0); r.rotation.z = PI / 2; for (const x of [-.15, .15]) { const d = mesh(new THREE.CylinderGeometry(.07, .07, .025, 12), G, g, x, y, 0); d.rotation.z = PI / 2; } }
  return g;
};

// a bowl of molokhia with a round of aish baladi
const molokhia = () => {
  const g = group(), clay = (x, y) => rgb(abs(y - .48) < .04 ? '#f2e6c8' : abs(y - .34) < .02 ? '#2a5a8a' : '#b8642e');
  g.add(blob([cyl([0, .32, 0], .55, .26, .14, clay), cyl([0, .56, 0], .47, .03, .02, (x, y, z) => mix('#2f6a14', '#5a9a2a', .5 + .5 * sin(x * 14 + sin(z * 9) * 2)), { k: .04 }), ell([-.25, .63, .15], [.12, .03, .1], '#4a8a22', { k: .05 })], .03));
  const b = group(g, .5, .55, -.15); b.rotation.set(.1, 0, -.7); b.add(blob([cyl([0, 0, 0], .36, .04, .03, (x, y, z) => (hash(floor(x * 12), 0, floor(z * 12)) > .75 ? rgb('#8a5a24') : mix('#d8a868', '#e8c48a', hash(x, y, z))))], .02));
  return g;
};

// the wrath of Ra: a winged sun disc throwing rays
const ra = () => {
  const g = group(), y = .75, e = [cyl([0, y, .02], .32, .05, .03, '#e8401a', {}, 'z'), cyl([0, y, -.02], .37, .04, .02, GOLD, { k: .02 }, 'z')];
  for (const s of [-1, 1]) {
    e.push(ell([s * .62, y + .12, 0], [.34, .09, .04], LAPIS, { rot: [0, 0, s * .2], k: .05 }), ell([s * .7, y - .02, 0], [.42, .08, .04], '#2a9a7a', { rot: [0, 0, s * .1], k: .05 }));
    for (let i = 0; i < 6; i++) e.push(cap([s * (.36 + i * .13), y - .08, 0], [s * (.42 + i * .16), y - .32 + i * .03, 0], .055, .04, (X, Y) => rgb(Y < y - .25 + i * .03 ? '#c8781e' : GOLD), { k: .02 }));
  }
  for (const s of [-1, 1]) e.push(cap([s * .2, y - .3, .05], [s * .22, y - .45, .08], .05, .04, GOLD, { k: .05 }), sph([s * .22, y - .5, .1], .06, GOLD, { k: .05 }));
  g.add(blob(e, .025));
  const rm = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ff9a00', emissiveIntensity: .7, roughness: .3 }), rg = new THREE.ConeGeometry(.05, .55, 6);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .32, r = mesh(rg, rm, g, sin(a) * .62, y - .62 * cos(a) - .05, 0); r.rotation.z = a + PI; }
  return g;
};

export const LOCAL = {
  frappe: { name: 'Hibiscus Tea', desc: 'Ruby red, ice cold, rocket fast', gift: 'It brought hibiscus tea', mk: karkade, icon: [4.6, .62, -.35] },
  melon: { name: 'Giant Falafel', desc: 'Rolls straight ahead. Hold ↓ to drop it', mk: falafel, icon: [4.4, 0, -.35] },
  goose: { name: 'Angry Cobra', desc: 'Hisses after whoever is in front', mk: cobra, icon: [4.2, .2, -.3] },
  oil: { name: 'Lamp Oil', desc: 'No genie. Just very slippery', mk: lampOil, iconMk: () => { const g = group(), l = lamp(); l.position.z = -.18; g.add(l); const f = mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, .55, .08) }), l, 0, .53, .84); f.scale.y = 1.9; return g; }, icon: [4.2, .32, -1.15] },
  eye: { name: 'Eye of Horus', desc: 'Watches your back. Blocks one attack', mk: horus },
  souvlaki: { name: 'Obelisks', desc: 'Three obelisks, pointy end first', mk: obelisk, iconMk: obelisks, icon: [4.6, .75, -.45] },
  moussaka: { name: 'Koshari', desc: 'Carbs on carbs. Grow huge, flatten people', mk: koshari, icon: [4.2, .38, -.35] },
  pigeon: { name: 'Sacred Cat', desc: 'Steals a power-up. Worship her anyway', mk: cat, msg: 'The sacred cat took it!', icon: [4.6, .72, -.5] },
  trojan: { name: 'Sphinx on Wheels', desc: 'Drives itself. Answers no riddles', mk: sphinx, icon: [13, 2.1, -.85] },
  plates: { name: 'Yalla!', desc: 'Rattles what is after you, shoves rivals away', mk: sistrum, msg: 'YALLA YALLA!', col: ['#ffd23f', '#30c0c8', '#1f3fa8', '#ffffff'], icon: [3.7, .72, -.35] },
  tzatziki: { name: 'Molokhia', desc: 'Green and gooey, in the eyes of everyone ahead', mk: molokhia, msg: 'Molokhia for everyone!', goo: ['#3f7a1e', '#c8d890'], icon: [4.6, .55, -.35] },
  zeus: { name: 'Wrath of Ra', desc: 'The sun god shrinks everyone ahead', mk: ra, icon: [5.6, .5, -.1] },
};

// host lines (tools/lines.py: host-pyramid-<item>)
export const SAY = {
  frappe: ['Hibiscus tea! Ruby red and rocket fast!', 'One glass of hibiscus tea, and they are gone!'],
  melon: ['A giant falafel! Crispy outside, deadly inside!', 'Falafel on the loose! Rolling, rolling, rolling!'],
  goose: ['An angry cobra! Hood up, and hunting!', 'The cobra has picked a target! Do not look back!'],
  oil: ['Lamp oil on the road! No genie, just trouble!', 'Somebody rubbed the lamp, and spilled it!'],
  eye: ['The Eye of Horus! It sees everything coming!', 'Protected by the Eye of Horus! Nothing gets through!'],
  souvlaki: ['Obelisks! Three of them, pointy end first!', 'Flying obelisks! The pharaoh would be proud!'],
  moussaka: ['Koshari! Rice, lentils, pasta, and a lot of rider!', 'A whole bowl of koshari! Make way for the big one!'],
  pigeon: ['The sacred cat! She takes what she likes!', 'A temple cat! You cannot even be cross with her!'],
  trojan: ['A sphinx on wheels! Driving itself, of course!', 'The sphinx is coming through! No riddles, just squashing!'],
  plates: ['Yalla yalla! Everybody out of the way!', 'The temple rattle! Yalla! Move it!'],
  tzatziki: ['Molokhia in the face! Green, gooey, and delicious!', 'Green soup on every screen! Nobody can see a thing!'],
  zeus: ['The wrath of Ra! The sun god is not happy!', 'Ra strikes! Everyone ahead, a bit smaller now!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#8a5a2b', '#8a5a2b', '#6fae3f', '#c98b4a'] }); Object.assign(LOCAL.trojan, { col: ['#e8c89a', '#d9b26a'], snd: 'roar' });
