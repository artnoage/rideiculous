// Local everyday power-ups for Loch Mess (see local.js): Scotland. Nessie, the haggis and the coo are the course's own; these are the everyday twelve.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { mesh, group, eye, M } from './rides.js';
import { cyl, mix, hash, puddle, wheels, pose, bolt } from './local-alps-kit.js';

const { sin, cos, PI, abs, floor } = Math;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
const fr = (v) => v - floor(v);
// a red tartan: green and navy bands crossing, a thin yellow line
const tartan = (u, v) => { const a = fr(u * 3.2), b = fr(v * 3.2), A = a < .3, B = b < .3; if (abs(a - .65) < .03 || abs(b - .65) < .03) return rgb('#f2c84a'); return rgb(A && B ? '#1c2a5a' : A || B ? '#1f5a32' : '#b8222a'); };

// a mug of builder's tea with a biscuit going in
const tea = () => {
  const g = group(); g.add(blob([cyl([0, .42, 0], .33, .38, .07, (x, y) => (y > .45 && y < .62 ? tartan(x + .5, y * 2) : rgb('#f6f1e6'))), cyl([0, .8, 0], .29, .02, .02, '#a8703a', { k: .04 })], .03));
  mesh(new THREE.TorusGeometry(.17, .055, 8, 18, PI * 1.1), M.white, g, .33, .45, 0).rotation.z = -PI * .55;
  const b = group(g, -.06, 1.0, .02); b.rotation.set(1.25, 0, .35); b.add(blob([cyl([0, 0, 0], .3, .045, .025, (x, y, z) => rgb(hash(floor(x * 16), 0, floor(z * 16)) > .8 ? '#a8682a' : '#d8a050'), {}, 'y')], .02));
  return g;
};

// a curling stone, rolled like a wheel instead of slid (it turns about x, so its handle points along the axle)
const stone = () => {
  const granite = (x, y, z) => (x > .14 ? rgb('#d8262c') : mix('#6a6e78', '#b4b6be', hash(floor(x * 25), floor(y * 25), floor(z * 25))));
  const g = group(); g.add(blob([cyl([0, 0, 0], .58, .27, .16, granite, {}, 'x'), cyl([.3, 0, 0], .16, .04, .02, '#2a2a30', { k: .03 }, 'x'), cap([.33, 0, 0], [.48, 0, 0], .05, .05, '#ffd23f', { k: .03 }), cap([.48, 0, -.06], [.48, 0, .34], .06, .06, '#ffd23f', { k: .05 })], .035));
  return g;
};

// an angry puffin, flapping after the leader (userData.w like the goose)
const puffin = () => {
  const g = group(), b = group(g, 0, .45, 0), K = '#1c1c24', W = '#fbfaf4';
  b.add(blob([ell([0, 0, 0], [.32, .36, .42], (x, y, z) => rgb(z > .08 && y < .25 ? W : K)), sph([0, .38, .24], .22, (x, y, z) => rgb(abs(x) > .07 && y < .46 && y > .26 && z > .14 ? W : K), { k: .1 }),
    ell([0, .36, .46], [.07, .13, .1], (x, y, z) => rgb(z > .5 ? '#ff5a1e' : z > .47 ? '#ffd23f' : '#4a4a58'), { k: .02 }), ...[-1, 1].map((s) => ell([s * .12, -.38, .1], [.08, .04, .14], '#ff7a1e', { k: .04 })), cap([0, -.05, -.38], [0, .02, -.55], .1, .04, K, { k: .06 })], .03));
  [-1, 1].forEach((s) => { eye(b, s * .13, .44, .38, .05, [s * .5, 0, 1]); const m = mesh(new THREE.BoxGeometry(.12, .025, .03), M.dark, b, s * .13, .51, .4); m.rotation.z = s * .55; m.rotation.y = s * .4; });
  g.userData.w = [-1, 1].map((s) => { const q = group(b, s * .28, .1, 0); q.add(blob([ell([s * .32, 0, -.06], [.38, .05, .22], K)], .03)); return q; });
  return g;
};

// a gravy boat, capsized
const boat = (full = true) => {
  const g = group(), por = (x, y) => rgb(y > .2 && y < .25 ? '#2f5ab8' : '#fbf7ee');
  const e = [ell([0, .28, 0], [.26, .22, .44], por), ell([0, .42, .38], [.1, .08, .3], por, { k: .14, rot: [-.5, 0, 0] }), ell([0, .5, 0], [.21, .2, .4], por, { cut: true, k: .04 }), ell([0, .52, .4], [.05, .06, .3], por, { cut: true, k: .03, rot: [-.5, 0, 0] }), cyl([0, .06, 0], .15, .06, .02, por, { k: .06 })];
  if (full) e.push(ell([0, .4, 0], [.2, .025, .36], '#6a3418', { k: .02 }));
  g.add(blob(e, .025)); mesh(new THREE.TorusGeometry(.13, .04, 8, 16, PI * 1.2), M.white, g, 0, .4, -.44).rotation.set(0, PI / 2, PI * .35);
  return g;
};
const gravy = () => { const g = group(); g.add(puddle('#6a3418', 1.7, { seed: 4, opacity: .93 })); const b = boat(false); b.position.set(.3, .27, .2); b.rotation.set(.2, .8, 1.45); g.add(b); return g; };

// lucky white heather with a little tartan bow, facing +z like the Evil Eye
const heather = () => {
  const g = group(), e = [], bell = (X, Y, Z) => mix('#ffffff', '#efe2ee', hash(X * 9, Y * 9, Z));
  for (let n = 0; n < 5; n++) { const a = (n - 2) * .3, L = n % 2 ? .95 : 1.05, tx = sin(a) * L, ty = .08 + cos(a) * L;
    e.push(cap([0, .08, 0], [tx, ty, 0], .028, .02, '#6a5a2a', { k: .03 }));
    for (let i = 0; i < 8; i++) { const t = .5 + i * .07, s = i % 2 ? 1 : -1; e.push(sph([tx * t + s * cos(a) * .055, .08 + (ty - .08) * t - s * sin(a) * .055, .03], .058, bell, { k: .02 })); }
    for (let i = 0; i < 4; i++) { const t = .2 + i * .08, s = i % 2 ? 1 : -1; e.push(cap([tx * t, .08 + (ty - .08) * t, 0], [tx * t + s * .11, .08 + (ty - .08) * t + .06, -.01], .022, .012, '#3f6a2a', { k: .02 })); } }
  e.push(ell([-.13, .17, .05], [.12, .06, .04], (x, y) => tartan(x, y), { k: .03, rot: [0, 0, -.4] }), ell([.13, .17, .05], [.12, .06, .04], (x, y) => tartan(x, y), { k: .03, rot: [0, 0, .4] }), sph([0, .15, .07], .05, '#b8222a', { k: .02 }),
    cap([0, .12, .05], [-.08, -.05, .05], .03, .025, (x, y) => tartan(x, y), { k: .02 }), cap([0, .12, .05], [.07, -.06, .05], .03, .025, (x, y) => tartan(x, y), { k: .02 }));
  g.add(blob(e, .024)); return g;
};

// a finger of shortbread: pricked with a fork, sugared, and fired point first
const shortbread = () => {
  const e = [box([0, 0, 0], [.24, .1, .6], .04, (x, y) => mix('#e0a850', '#f8dca0', y > .07 ? .9 : .3))];
  for (let i = 0; i < 4; i++) for (const x of [-.1, .1]) e.push(sph([x, .1, -.42 + i * .28], .035, '#c89040', { cut: true, k: .01 }));
  for (let i = 0; i < 14; i++) e.push(sph([sin(i * 2.1) * .17, .1, -.55 + i * .085], .02, '#ffffff', { k: .005 }));
  const g = group(); g.add(blob(e, .022)); return g;
};

// a deep-fried pizza on chip paper, with chips
const pizza = () => {
  const g = group(); const p = mesh(new THREE.BoxGeometry(1.5, .02, 1.2), std('#f4efe2', { roughness: .8 }), g, 0, .01, 0); p.rotation.y = .2;
  const bat = (x, y, z) => mix('#b8701e', '#f0b04a', hash(floor(x * 10), floor(y * 10), floor(z * 10)) * .6 + .2);
  const e = [cyl([0, .12, 0], .58, .08, .07, bat)];
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .1 + (i % 5) * .1; e.push(sph([cos(a) * r, .2, sin(a) * r], .08, bat, { k: .08 })); }
  e.push(sph([.42, .15, .35], .2, '#ffe070', { cut: true, k: .04 }), sph([.36, .14, .3], .08, '#d83a1e', { k: .04 }), sph([.47, .14, .22], .06, '#ffe070', { k: .04 }));
  g.add(blob(e, .035));
  const chip = new THREE.BoxGeometry(.07, .07, .42), cm = std('#ffd86a');
  for (let i = 0; i < 9; i++) { const c = mesh(chip, cm, g, -.55 + (i % 3) * .1 + sin(i) * .05, .06 + floor(i / 3) * .06, -.35 + (i % 4) * .05); c.rotation.set(.1 * sin(i * 3), i * .7, .2); }
  return g;
};

// a cheeky seagull with a stolen chip
const gull = () => {
  const g = group(), b = group(g, 0, .55, 0), W = '#fbfbf8', G = '#a8b0bc';
  b.add(blob([ell([0, 0, 0], [.27, .28, .46], (x, y) => rgb(y > .12 ? G : W)), sph([0, .3, .34], .21, W, { k: .1 }), cap([0, .27, .5], [0, .24, .74], .055, .03, (x, y, z) => rgb(z > .64 && y < .25 ? '#e8322a' : '#ffcf2a')), cap([0, .05, -.4], [0, .12, -.66], .12, .05, '#2a2a30', { k: .08 }),
    ...[-1, 1].map((s) => cap([s * .1, -.2, .05], [s * .12, -.5, .08], .035, .03, '#f2a0a0', { k: .03 }))], .03));
  g.userData.w = [-1, 1].map((s) => { const q = group(b, s * .24, .12, 0); q.add(blob([ell([s * .34, 0, -.08], [.4, .05, .22], (x) => rgb(abs(x) > .58 ? '#2a2a30' : G))], .03)); return q; });
  [-1, 1].forEach((s) => { eye(b, s * .11, .38, .44, .05, [s * .5, 0, 1]); const m = mesh(new THREE.BoxGeometry(.11, .025, .03), M.dark, b, s * .11, .44, .46); m.rotation.z = s * .5; });
  const c = mesh(new THREE.BoxGeometry(.06, .06, .34), std('#ffd86a'), b, .1, .23, .7); c.rotation.y = 1.2;
  return g;
};

// a steam engine on the loose: the rider hides in the cab
const engine = () => {
  const g = group(), green = '#1f6a3a', blk = '#1e1e22', red = '#c8322c', brass = '#e0a83a';
  const boiler = (x, y, z) => rgb(abs(fr(z * 1.4) - .5) < .04 ? brass : green);
  g.add(blob([cyl([0, 1.72, .35], .7, 1.05, .06, boiler, {}, 'z'), cyl([0, 1.72, 1.45], .72, .12, .05, blk, { k: .03 }, 'z'), cyl([0, 2.75, 1.2], .2, .42, .04, blk, { k: .1 }), cyl([0, 3.2, 1.2], .28, .06, .03, blk, { k: .04 }), sph([0, 2.42, .35], .26, brass, { k: .12 }),
    box([0, 2.35, -1.15], [.88, 1.2, .5], .06, green), box([0, 3.58, -1.15], [.98, .07, .7], .04, blk, { k: .03 }), ...[-1, 1].map((s) => box([s * .88, 2.75, -1.1], [.06, .32, .28], .04, '#ffe9a0', { cut: true, k: .02 })), ...[-1, 1].map((s) => box([s * .45, 2.85, -.66], [.2, .22, .06], .04, '#ffe9a0', { cut: true, k: .02 })),
    box([0, 1.0, .25], [.88, .1, 1.75], .03, red, { k: .03 }), box([0, 1.05, 1.95], [.9, .2, .08], .03, red, { k: .03 }), ...[-1, 1].map((s) => cyl([s * .55, 1.05, 2.12], .11, .12, .03, blk, { k: .02 }, 'z')),
    box([0, 1.6, -1.95], [.84, .5, .36], .05, green, { k: .04 }), ...[0, 1, 2, 3, 4, 5, 6].map((i) => sph([sin(i * 2.3) * .5, 2.1 + (i % 2) * .05, -1.95 + cos(i * 1.7) * .18], .17, '#2a2a2e', { k: .1 })),
    ...[-1, 1].map((s) => ell([s * .74, 2.4, -1.2], [.03, .2, .2], '#6a3fa8', { k: .02 })), cyl([0, 3.7, -.6], .06, .14, .02, brass, { k: .03 })], .06));
  wheels(g, [[.8, 1.25], [-.8, 1.25], [.8, .2, .56], [-.8, .2, .56], [.8, -.85, .56], [-.8, -.85, .56]], .5, M.red, .16);
  const rim = new THREE.TorusGeometry(.5, .06, 6, 20); for (const w of g.userData.wh) { const r = mesh(rim, M.dark, w); r.rotation.x = PI / 2; }
  const lamp = mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff6d0', emissive: '#ffd070', emissiveIntensity: .8 }), g, 0, 2.3, 1.6);
  return g;
};

// bagpipes in the clan tartan
const pipes = () => {
  const g = group(); g.add(blob([ell([0, .45, 0], [.5, .38, .34], (x, y) => tartan(x + .5, y), { rot: [0, 0, -.3] })], .03));
  const D = std('#1e1a1a', { roughness: .35 }), I = std('#f4ecd8'), drone = (a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r * .8, r, A.distanceTo(B), 10), D, g); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); for (const t of [.35, .7, 1]) { const q = mesh(new THREE.CylinderGeometry(r * 1.35, r * 1.35, .05, 10), I, g); q.position.copy(A).lerp(B, t); q.quaternion.copy(m.quaternion); } return m; };
  drone([-.15, .75, -.05], [-.55, 1.6, -.2], .055); drone([0, .78, -.05], [-.25, 1.45, -.25], .05); drone([.15, .78, -.05], [.05, 1.35, -.3], .05);
  drone([.25, .3, .15], [.42, -.25, .3], .045); drone([.3, .7, .1], [.65, .95, .3], .035);
  const tas = std('#b8222a'); for (const [x, y] of [[-.45, 1.4], [-.18, 1.3]]) mesh(new THREE.SphereGeometry(.06, 8, 6), tas, g, x, y, -.15);
  return g;
};

// a bowl of porridge with a spurtle, the Scottish porridge stick
const porridge = () => {
  const g = group(), w = (x, y, z) => mix('#7a4a24', '#a86a38', .5 + .5 * sin(y * 40 + x * 3));
  g.add(blob([cyl([0, .32, 0], .55, .26, .14, w), ell([0, .55, 0], [.48, .1, .48], (x, y, z) => mix('#e8dcc0', '#d0bc90', hash(floor(x * 12), 0, floor(z * 12)) * .7), { k: .05 }), sph([.1, .62, .05], .16, '#ece0c4', { k: .1 }), ...[0, 1, 2, 3, 4].map((i) => sph([cos(i * 1.3) * .28, .63, sin(i * 1.3) * .25], .02, '#ffffff', { k: .005 }))], .03));
  const s = group(g, -.1, .55, -.05); s.rotation.set(-.2, 0, .35); s.add(blob([cap([0, 0, 0], [0, 1, 0], .04, .035, '#c8945a'), sph([0, .85, 0], .055, '#b8844a', { k: .03 }), sph([0, .95, 0], .06, '#b8844a', { k: .03 })], .02));
  return g;
};

// the Scottish weather: a cloud with rain and a bolt
const weather = () => {
  const g = group(), e = [];
  for (const [x, y, z, r] of [[0, 1.05, 0, .38], [-.4, .95, .05, .3], [.42, .95, 0, .32], [-.18, 1.3, -.05, .3], [.2, 1.28, .02, .32], [-.7, .88, 0, .2], [.72, .9, 0, .2]]) e.push(sph([x, y, z], r, (X, Y) => mix('#4a505c', '#9aa2ae', (Y - .7) * 1.4), { k: .12 }));
  g.add(blob(e, .035));
  const dm = new THREE.MeshPhysicalMaterial({ color: '#5aa8f0', roughness: .1, clearcoat: 1 }), dg = new THREE.SphereGeometry(.05, 8, 6);
  for (let i = 0; i < 12; i++) { const d = mesh(dg, dm, g, -.65 + (i % 6) * .26 + (i > 5 ? .1 : 0), .5 - (i > 5 ? .3 : 0) - (i % 3) * .08, .1); d.scale.set(.8, 1.9, .8); d.rotation.z = -.3; }
  bolt(g, -.05, -.25, .05, .5, -.15);
  return g;
};

export const LOCAL = {
  frappe: { name: 'Cup of Tea', desc: 'Milk, two sugars, full throttle', gift: 'It brought tea', mk: tea, icon: [4.6, .68, -.35] },
  melon: { name: 'Curling Stone', desc: 'Curling, done wrong. Hold ↓ to drop it', mk: stone, iconMk: pose(stone, [0, 0, PI / 2]), icon: [4.4, .15, -.5] },
  goose: { name: 'Angry Puffin', desc: 'Chases whoever is in front', mk: puffin, icon: [4.6, .75, -.7] },
  oil: { name: 'Gravy Boat', desc: 'Capsized. Very slippery', mk: gravy, iconMk: pose(boat, [.5, 0, 0], [0, -.05, 0]), icon: [4.1, .3, -1.25] },
  eye: { name: 'Lucky Heather', desc: 'White heather blocks one attack', mk: heather, icon: [4.4, .58, 0] },
  souvlaki: { name: 'Shortbread', desc: 'Three fingers, straight ahead', mk: shortbread, iconMk: () => { const g = group(); for (let i = 0; i < 3; i++) { const m = shortbread(); m.position.set((i - 1) * .44, i === 1 ? .1 : 0, (i - 1) * -.1); m.rotation.set(.35, .3, (i - 1) * .15); g.add(m); } return g; }, icon: [4.4, .1, -.4] },
  moussaka: { name: 'Deep-Fried Pizza', desc: 'Battered, fried, enormous. Like you', mk: pizza, iconMk: pose(pizza, [.45, 0, 0]), icon: [4.2, .1, -.35] },
  pigeon: { name: 'Cheeky Seagull', desc: 'Steals a power-up. And your chips', mk: gull, msg: 'A seagull took it!', icon: [4.8, .55, -1.0] },
  trojan: { name: 'Steam Engine', desc: 'Drives itself. Next stop: you', mk: engine, icon: [13, 2.1, -.9] },
  plates: { name: 'Bagpipe Blast', desc: 'Deafens what is after you, shoves rivals away', mk: pipes, msg: 'OCH AYE!', col: ['#c8322c', '#1f5a32', '#1c2a5a', '#f2c84a'], icon: [4.6, .75, -.35] },
  tzatziki: { name: 'Porridge', desc: 'In the eyes of everyone ahead. Salted', mk: porridge, msg: 'Porridge for everyone!', goo: ['#ece0c2', '#a8885a'], icon: [4.4, .65, -.35] },
  zeus: { name: 'Scottish Weather', desc: 'Shrinks everyone ahead. Bring a coat', mk: weather, icon: [5, .6, -.2] },
};

// host lines (tools/lines.py: host-loch-<item>)
export const SAY = {
  frappe: ['A cup of tea! Milk, two sugars, and warp speed!', 'Tea break! A very, very fast tea break!'],
  melon: ['A curling stone! That is not how curling works!', 'Curling stone away! Nobody is sweeping that!'],
  goose: ['An angry puffin! Small, round, and absolutely furious!', 'The puffin has picked a target! Run!'],
  oil: ['Gravy on the road! Somebody is going to slide!', 'The gravy boat has capsized! Abandon ship!'],
  eye: ['Lucky white heather! Nothing gets through that!', 'A sprig of heather! Luck is on their side!'],
  souvlaki: ['Shortbread! Three buttery fingers, coming through!', 'Biscuits away! Crumbs everywhere!'],
  moussaka: ['A deep fried pizza! That is a lot of pizza!', 'Deep fried and enormous! Make way!'],
  pigeon: ['A seagull! Nothing is safe, especially not chips!', 'The seagull strikes again! Hold on to your lunch!'],
  trojan: ['A steam engine! Full steam ahead, no driver!', 'All aboard! Next stop, everybody in the way!'],
  plates: ['Bagpipes! The whole loch heard that!', 'Och aye! The pipes are calling, and shoving!'],
  tzatziki: ['Porridge in the face! Hot, thick, and salted!', 'Porridge on every screen! A hearty breakfast of blindness!'],
  zeus: ['Scottish weather! Rain, wind, and lightning, all at once!', 'Here comes the weather! Everyone ahead, smaller now!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#9aa0a8', '#c9ccd1', '#c9ccd1', '#e2463a'] }); Object.assign(LOCAL.trojan, { col: ['#e6e9ee', '#2f6b3a'], snd: 'whoosh' });
