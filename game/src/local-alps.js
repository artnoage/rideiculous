// Local everyday power-ups for Cowabunga Alps (see local.js): Bavaria, Austria and Switzerland in one valley.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { mesh, group, eye, M } from './rides.js';
import { cyl, mix, hash, puddle, wheels, pose, bolt } from './local-alps-kit.js';

const { sin, cos, PI, hypot, floor, abs } = Math;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });

// a mug of hot cocoa under a mountain of cream
const cocoa = () => {
  const g = group(); g.add(blob([cyl([0, .42, 0], .33, .36, .08, (x, y) => rgb(y > .6 && y < .68 ? '#fbf6ea' : '#c8322c')), cyl([0, .78, 0], .29, .02, .02, '#5a2e14', { k: .04 }), ell([0, .86, 0], [.3, .14, .3], '#fffaf0', { k: .06 }), sph([0, 1, 0], .19, '#fffaf0', { k: .08 }), sph([.03, 1.14, 0], .1, '#fffaf0', { k: .06 }),
    ...[0, 1, 2, 3, 4, 5].map((i) => sph([cos(i * 2.4) * .15, .98 + (i % 2) * .08, sin(i * 2.4) * .15], .03, '#6a3416', { k: .01 }))], .03));
  const h = mesh(new THREE.TorusGeometry(.17, .055, 8, 18, PI * 1.1), M.red, g, .33, .45, 0); h.rotation.z = -PI * .55;
  const c = mesh(new THREE.CylinderGeometry(.035, .035, .55, 8), std('#8a4a20'), g, -.12, 1.1, .05); c.rotation.z = .4; return g;
};

// a wheel of mountain cheese on its side (it rolls about x): rind, holes and a slice already eaten
const cheese = () => {
  const paste = (x, y, z) => (hypot(y, z) > .53 || abs(x) > .25 ? mix('#e8a830', '#ffd060', .4) : mix('#ffe48a', '#fff0b0', hash(x, y, z) * .4));
  const e = [cyl([0, 0, 0], .62, .3, .08, paste, {}, 'x')];
  for (const [y, z, r] of [[.25, .15, .09], [-.2, .3, .07], [-.05, -.3, .1], [.3, -.25, .06], [-.38, -.02, .07]]) for (const s of [-1, 1]) e.push(sph([s * .32, y * s, z], r, '#e0b040', { cut: true, k: .03 }));
  e.push(box([0, .48, .48], [.4, .32, .32], .01, '#fff0b0', { cut: true, k: .02, rot: [PI / 4, 0, 0] }), sph([.1, .27, .3], .06, '#e0b040', { cut: true, k: .02 }), sph([-.12, .33, .22], .05, '#e0b040', { cut: true, k: .02 }));
  const g = group(); g.add(blob(e, .035)); return g;
};

// an angry marmot hopping after the leader, shaking both fists (userData.w, like the goose's wings)
const marmot = () => {
  const g = group(), b = group(g, 0, -.1, 0), fur = '#9a6a3e', pale = '#d8b48a', dark = '#4a3424';
  b.add(blob([ell([0, .05, 0], [.36, .46, .34], fur), ell([0, .02, .16], [.26, .34, .2], pale, { k: .1 }), sph([0, .58, .1], .27, fur, { k: .12 }), ell([0, .5, .3], [.15, .11, .12], pale, { k: .06 }), sph([0, .54, .42], .055, dark, { k: .02 }),
    sph([.2, .8, 0], .07, dark, { k: .04 }), sph([-.2, .8, 0], .07, dark, { k: .04 }), ...[-1, 1].map((s) => ell([s * .17, -.4, .14], [.1, .08, .16], dark, { k: .06 })), cap([0, -.2, -.3], [0, -.35, -.55], .1, .06, dark, { k: .08 }),
    box([0, .41, .37], [.06, .05, .02], .01, '#fffbe8', { k: .01 })], .035));
  [-1, 1].forEach((s) => { eye(b, s * .1, .68, .3, .065, [s * .3, 0, 1]); const m = mesh(new THREE.BoxGeometry(.13, .03, .03), M.dark, b, s * .1, .77, .33); m.rotation.z = s * .55; });
  g.userData.w = [-1, 1].map((s) => { const q = group(b, s * .3, .18, .1); q.add(blob([cap([0, 0, 0], [s * .32, .05, .08], .075, .065, fur), sph([s * .38, .06, .1], .09, dark, { k: .05 })], .03)); return q; });
  return g;
};

// a block of Alpine butter in its paper, and the melted rest of it on the road
const butterBlock = () => {
  const g = group(), paper = (x, y, z) => (abs(y - .2) < .05 && abs(z) > .25 ? rgb('#2f6fd0') : mix('#fbf6ea', '#ece2cc', hash(x, y, z) * .5));
  g.add(blob([box([0, .2, 0], [.42, .2, .26], .05, '#ffe066'), box([-.16, .2, 0], [.28, .215, .275], .02, paper, { k: .01 }), ell([.42, .05, .1], [.16, .05, .2], '#ffe680', { k: .12 })], .03));
  return g;
};
const butter = () => { const g = group(); g.add(puddle('#ffe27a', 1.7, { seed: 2, opacity: .85 })); const b = butterBlock(); b.position.set(.35, .02, .25); b.rotation.set(0, .6, .25); g.add(b); return g; };

// a woolly edelweiss, facing +z like the Evil Eye
const edelweiss = () => {
  const g = group(), e = [], y0 = .6;
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .2, l = i % 2 ? .5 : .58; e.push(cap([cos(a) * .12, y0 + sin(a) * .12, 0], [cos(a) * l, y0 + sin(a) * l, -.04], .13, .05, (x, y) => mix('#fbfaf2', '#d8e4c8', hypot(x, y - y0) * .9), { k: .06 })); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .5; e.push(cap([cos(a) * .2, y0 + sin(a) * .2, -.06], [cos(a) * .72, y0 + sin(a) * .72 - .05, -.12], .07, .035, '#9fb48e', { k: .04 })); }
  e.push(ell([0, y0, .05], [.17, .17, .08], '#e8d36a', { k: .06 }));
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? .1 : 0; e.push(sph([cos(a) * r, y0 + sin(a) * r, .12], .055, '#d4b83a', { k: .03 })); }
  g.add(blob(e, .03)); return g;
};

// a grilled bratwurst with a stripe of sweet mustard, flying point first
const brat = () => {
  const skin = (x, y, z) => { const t = ((z * 3.2 + x * 2) % 1 + 1) % 1; return t < .14 && y > -.05 ? rgb('#4a2410') : mix('#b0602a', '#d88a44', (y + .17) * 2.4); };
  const g = group(); g.add(blob([cap([0, 0, -.85], [0, .04, 0], .17, .17, skin), cap([0, .04, 0], [0, 0, .85], .17, .17, skin, { k: .2 }), ...[0, 1, 2, 3, 4, 5].map((i) => sph([sin(i * 1.7) * .05, .17, -.6 + i * .24], .055, '#f2c12e', { k: .06 }))], .035)); return g;
};

// a schnitzel bigger than its plate, with lemon and parsley
const schnitzel = () => {
  const g = group(); mesh(new THREE.LatheGeometry([[0, 0], [.48, 0], [.55, .05], [.62, .1], [.6, .11], [.45, .05], [0, .05]].map((q) => new THREE.Vector2(...q)), 28), M.white, g, 0, .02, 0);
  const crumb = (x, y, z) => mix('#c47a26', '#f0b85a', hash(x * 3, y * 3, z * 3) * .7 + (y - .1) * 2);
  const e = [ell([0, .13, 0], [.95, .07, .66], crumb, { rot: [0, .3, 0] })];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .25 + (i % 4) * .15; e.push(sph([cos(a) * r * 1.2, .17, sin(a) * r * .8], .09, crumb, { k: .1 })); }
  e.push(ell([.75, .03, .5], [.12, .06, .12], crumb, { k: .1 }), ell([-.8, .05, -.35], [.14, .05, .1], crumb, { k: .1 }));
  g.add(blob(e, .04));
  g.add(blob([ell([.25, .3, .2], [.24, .13, .1], '#ffe000', { rot: [0, .4, 0] }), ell([.25, .3, .24], [.17, .08, .06], '#fff6b0', { k: .03, rot: [0, .4, 0] }), sph([-.15, .28, .25], .07, '#3f9a2a', { k: .06 }), sph([-.08, .3, .3], .06, '#4fb032', { k: .06 }), sph([-.22, .27, .32], .06, '#3f9a2a', { k: .06 })], .03));
  return g;
};

// a magpie with a stolen ring in its beak
const magpie = () => {
  const g = group(), b = group(g, 0, .55, 0), K = '#1c1e2a', W = '#fbfaf4';
  b.add(blob([ell([0, 0, 0], [.27, .29, .44], (x, y, z) => rgb(y < -.02 && z > -.2 ? W : K)), sph([0, .32, .34], .2, K, { k: .1 }), cap([0, .3, .5], [0, .27, .7], .05, .02, '#2a2a30'), cap([0, .05, -.4], [0, .2, -1.05], .1, .05, '#2a3f8a', { k: .08 })], .035));
  g.userData.w = [-1, 1].map((s) => { const q = group(b, s * .24, .1, 0); q.add(blob([ell([s * .3, 0, -.08], [.36, .05, .22], (x) => rgb(abs(x) < .3 ? W : '#20306e'))], .03)); return q; });
  [-1, 1].forEach((s) => eye(b, s * .1, .37, .45, .055, [s * .4, 0, 1]));
  const r = mesh(new THREE.TorusGeometry(.1, .03, 8, 20), M.gold, b, 0, .25, .74); r.rotation.y = PI / 2; mesh(new THREE.OctahedronGeometry(.06), new THREE.MeshPhysicalMaterial({ color: '#bfe8ff', roughness: 0, clearcoat: 1 }), b, 0, .36, .74);
  return g;
};

// a Black Forest cuckoo clock on wheels: the rider hides inside the clockwork
const cuckoo = () => {
  const g = group(), wood = (x, y) => mix('#5a3018', '#7a4424', .5 + .5 * sin(y * 30 + sin(x * 4) * 2)), d = '#3a1e0e';
  g.add(blob([box([0, 2.2, 0], [.86, 1.15, 1.05], .08, wood), box([0, 1.08, 0], [.95, .1, 1.15], .04, d, { k: .04 }),
    box([.62, 3.6, 0], [.75, .08, 1.35], .04, '#4a2a14', { rot: [0, 0, -.62], k: .03 }), box([-.62, 3.6, 0], [.75, .08, 1.35], .04, '#4a2a14', { rot: [0, 0, .62], k: .03 }),
    ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4, 5, 6].flatMap((i) => [1.32, -1.32].map((z) => ell([s * (.22 + i * .19), 4.05 - i * .14, z], [.09, .13, .05], '#3f6a26', { k: .03 })))),
    ...[-1, 1].map((s) => sph([s * .14, 2.95, -1.03], .17, '#c8322c', { k: .03 })), cap([.14, 2.9, -1.04], [0, 2.62, -1.04], .16, .03, '#c8322c', { k: .03 }), cap([-.14, 2.9, -1.04], [0, 2.62, -1.04], .16, .03, '#c8322c', { k: .03 }),
    box([0, 3.55, 1.08], [.36, .36, .08], .05, d, { k: .03 }), box([0, 3.45, 1.12], [.24, .22, .06], .02, '#1a0e06', { cut: true, k: .02 })], .07));
  const face = mesh(new THREE.CircleGeometry(.62, 32), new THREE.MeshPhysicalMaterial({ color: '#fbf3dc', roughness: .4, clearcoat: .6 }), g, 0, 2.4, 1.07);
  for (let i = 0; i < 12; i++) mesh(new THREE.BoxGeometry(.05, i % 3 ? .08 : .16, .02), M.dark, face, sin(i * PI / 6) * .5, cos(i * PI / 6) * .5, .01).rotation.z = -i * PI / 6;
  mesh(new THREE.BoxGeometry(.05, .4, .02), M.dark, face, .1, .16, .03).rotation.z = -.6; mesh(new THREE.BoxGeometry(.04, .55, .02), M.dark, face, -.18, -.1, .04).rotation.z = 2.1;
  mesh(new THREE.TorusGeometry(.64, .06, 8, 32), M.gold, face, 0, 0, .01);
  // the cuckoo, out and shouting
  const c = group(g, 0, 3.42, 1.25); c.add(blob([ell([0, 0, 0], [.2, .17, .24], '#c88a3a'), sph([0, .14, .2], .14, '#d89a48', { k: .08 }), cap([0, .16, .33], [0, .14, .52], .06, .02, '#ffb020'), cap([0, .1, .33], [0, .06, .48], .05, .02, '#ff9010'), ell([0, -.03, .1], [.13, .1, .14], '#f2d6a0', { k: .06 })], .03));
  [-1, 1].forEach((s) => eye(c, s * .08, .22, .29, .045, [s * .3, .2, 1]));
  // pendulum and pine-cone weights
  const pend = group(g, 0, 1.05, 1.1); mesh(new THREE.BoxGeometry(.04, .5, .03), M.gold, pend, 0, -.25, 0); mesh(new THREE.CylinderGeometry(.16, .16, .04, 18), M.gold, pend, 0, -.5, 0).rotation.x = PI / 2;
  const cone = blob([ell([0, 0, 0], [.1, .2, .1], (X, Y, Z) => mix('#5a3a1a', '#8a5a2a', hash(floor(Y * 18), 0, floor(Math.atan2(X, Z) * 3)))), cap([0, .18, 0], [0, .24, 0], .03, .02, '#5a3a1a')], .03);
  for (const x of [-.42, .42]) { mesh(new THREE.CylinderGeometry(.012, .012, .6, 4), M.dark, g, x, .78, 1.05); const m = cone.clone(); m.position.set(x, .38, 1.05); g.add(m); }
  wheels(g, [[.75, .95], [-.75, .95], [.75, -.95], [-.75, -.95]]);
  // a brass wind-up key in its back: it spins with the wheels (race.js turns every userData.wh about its own y)
  const key = group(g, 0, 2.05, -1.08); key.rotation.x = -PI / 2; mesh(new THREE.CylinderGeometry(.07, .07, .5, 10), M.gold, key, 0, .25, 0);
  for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(.2, .07, 8, 20), M.gold, key, s * .22, .62, 0); l.scale.y = .8; }
  g.userData.wh.push(key);
  return g;
};

// a cowbell on an embroidered strap: the yodel
const cowbell = () => {
  const g = group(), b = mesh(new THREE.LatheGeometry([[.001, .86], [.2, .86], [.3, .78], [.34, .5], [.4, .18], [.47, .04], [.48, 0], [.44, .01], [.4, .12]].map((q) => new THREE.Vector2(...q)), 28), new THREE.MeshStandardMaterial({ color: '#e8b040', roughness: .28, metalness: .8, side: THREE.DoubleSide }), g, 0, .05, 0);
  b.scale.z = .68; mesh(new THREE.SphereGeometry(.12, 12, 8), M.dark, g, 0, .14, 0);
  mesh(new THREE.TorusGeometry(.13, .035, 6, 16), M.dark, g, 0, .95, 0);
  const s = mesh(new THREE.TorusGeometry(.5, .1, 6, 28, PI * 1.1), std('#c8322c'), g, 0, 1.0, 0); s.rotation.z = -.05 * PI; s.scale.set(1, 1.15, .35); s.position.y = .55;
  for (let i = 0; i < 6; i++) { const a = .25 + i * .52, f = mesh(new THREE.CircleGeometry(.06, 6), std('#ffffff'), g, cos(a) * .5, .55 + sin(a) * .575, .05); f.rotation.z = a; mesh(new THREE.CircleGeometry(.025, 6), std('#ffd23f'), f, 0, 0, .005); }
  return g;
};

// a red fondue pot with a Swiss cross, molten cheese and a fork with bread
const fondue = () => {
  const g = group(); g.add(blob([cyl([0, .38, 0], .55, .34, .12, '#d8262c'), cyl([0, .7, 0], .47, .06, .04, '#ffd65a', { k: .06 }), ell([.42, .55, .25], [.07, .2, .07], '#ffd65a', { k: .06 }), ell([-.3, .5, .4], [.07, .26, .06], '#ffd65a', { k: .06 }), cap([.5, .45, -.2], [.95, .5, -.4], .07, .05, '#3a2414', { k: .06 })], .035));
  mesh(new THREE.BoxGeometry(.3, .09, .02), M.white, g, 0, .4, .56); mesh(new THREE.BoxGeometry(.09, .3, .02), M.white, g, 0, .4, .56);
  const f = group(g, -.1, .7, 0); f.rotation.set(-.35, 0, .3); mesh(new THREE.CylinderGeometry(.02, .02, 1.1, 6), M.steel, f, 0, .5, 0); mesh(new THREE.CylinderGeometry(.045, .045, .3, 8), M.red, f, 0, 1, 0);
  f.add(blob([box([0, .12, 0], [.13, .12, .13], .04, '#e8b060'), ell([0, .03, 0], [.15, .1, .15], '#ffd65a', { k: .06 }), cap([.05, -.02, .08], [.06, -.2, .08], .035, .02, '#ffd65a', { k: .04 })], .025));
  return g;
};

// Donar's hammer, sparking
const hammer = () => {
  const g = group(), h = group(g, 0, .55, 0); h.rotation.z = -.5;
  h.add(blob([box([0, .45, 0], [.42, .22, .24], .06, (x) => rgb(abs(x) > .3 && abs(x) < .36 ? '#e0a83a' : '#a0acba')), cap([0, .4, 0], [0, -.55, 0], .07, .07, (x, y) => rgb(((y * 9) % 1 + 1) % 1 > .5 ? '#5a3018' : '#8a5028')), sph([0, -.6, 0], .09, '#e0a83a', { k: .04 })], .03));
  bolt(g, .32, .55, 0, .38, -.3); bolt(g, -.55, .05, 0, .3, .4);
  return g;
};

export const LOCAL = {
  frappe: { name: 'Hot Cocoa', desc: 'Whipped cream, full throttle', gift: 'It brought cocoa', mk: cocoa, icon: [4.4, .62, -.35] },
  melon: { name: 'Cheese Wheel', desc: 'Rolls straight ahead. Hold ↓ to drop it', mk: cheese, iconMk: pose(cheese, [0, -.5, 0]) },
  goose: { name: 'Angry Marmot', desc: 'Whistles, then chases the one in front', mk: marmot, icon: [4.6, .35, -.55] },
  oil: { name: 'Alpine Butter', desc: 'From happy cows. Extra slippery', mk: butter, iconMk: () => { const g = group(), b = butterBlock(); b.rotation.y = -.25; g.add(b); mesh(new THREE.CylinderGeometry(.75, .75, .08, 28), std('#c88a4a'), g, 0, -.04, 0); g.add(blob([ell([.5, .03, .25], [.3, .03, .2], '#ffe27a')], .02)); return g; }, icon: [3.6, .2, -.35] },
  eye: { name: 'Edelweiss', desc: 'Blocks one attack. Picked with care', mk: edelweiss },
  souvlaki: { name: 'Bratwurst', desc: 'Three sausages, straight ahead', mk: brat, iconMk: pose(brat, [-.5, 0, 0]), icon: [4.6, 0, -1.1] },
  moussaka: { name: 'Mega Schnitzel', desc: 'Bigger than the plate. Soon, so are you', mk: schnitzel, iconMk: pose(schnitzel, [.55, 0, 0]), icon: [4.4, .2, -.35] },
  pigeon: { name: 'Thieving Magpie', desc: 'Steals a power-up. Loves shiny things', mk: magpie, msg: 'A magpie took it!', icon: [5, .5, -1.25] },
  trojan: { name: 'Cuckoo Clock', desc: 'Drives itself. Cuckoo!', mk: cuckoo, icon: [13, 2.1, -.7] },
  plates: { name: 'Yodel!', desc: 'Cowbells and lungs. Shoves rivals away', mk: cowbell, msg: 'YODEL-AY-EE-OO!', col: ['#ffd23f', '#d8262c', '#ffffff'], icon: [4.2, .55, -.35] },
  tzatziki: { name: 'Fondue Fling', desc: 'Hot cheese in the eyes of everyone ahead', mk: fondue, msg: 'Fondue for everyone!', goo: ['#ffd65a', '#c98a3a'], icon: [4.6, .6, -.35] },
  zeus: { name: "Donar's Hammer", desc: 'The thunder god shrinks everyone ahead', mk: hammer, icon: [4.6, .55, -.2] },
};

// host lines (tools/lines.py: host-alps-<item>)
export const SAY = {
  frappe: ['Hot cocoa! Cream on top, rocket underneath!', 'One cocoa, and off like an avalanche!'],
  melon: ['Cheese wheel! Rolling down the mountain!', 'Mind the cheese! Forty kilos of it!'],
  goose: ['An angry marmot! He whistled first, so that is fair!', 'The marmot is out of his burrow, and furious!'],
  oil: ['Butter on the road! Lovely on toast, terrible on corners!', 'Alpine butter! Somebody is going to slide!'],
  eye: ['Edelweiss! Small, white, and very protective!', 'A lucky edelweiss! Nothing gets through that!'],
  souvlaki: ['Three bratwursts! Hot, fast, and coming your way!', 'Sausages away! Mustard optional!'],
  moussaka: ['A giant schnitzel! Bigger than the plate!', 'Schnitzel power! Make way for the very big one!'],
  pigeon: ['A magpie! Anything shiny is now his!', 'The magpie strikes! Check your pockets!'],
  trojan: ['A cuckoo clock on wheels! It is driving itself!', 'Cuckoo! Cuckoo! Get out of the way!'],
  plates: ['Yodel ay ee oo! The whole valley heard that!', 'Cowbells and yodelling! Everybody back off!'],
  tzatziki: ['Fondue in the face! Hot cheese everywhere!', 'Melted cheese on every screen! Delicious and blinding!'],
  zeus: ['The thunder god! Everyone ahead, a bit smaller now!', 'Thunder in the Alps! Donar is not amused!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#ffd34d', '#ffd34d', '#f2b632', '#fff3c4'] }); Object.assign(LOCAL.trojan, { col: ['#f4f9ff', '#8a5a34'], snd: 'tick' });
