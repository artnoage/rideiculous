// Carnival Rush (Brazil, Rio): the twelve everyday power-ups, carioca style (see local.js). Same effects as the Greek ones; only the look, names and lines change.
import * as THREE from 'three';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { M, mesh, group, eye } from './rides.js';

const { sin, cos, PI, atan2, abs, floor, hypot, sqrt } = Math;
// a blob is meshed once and then shared: every call returns a copy that uses the same geometry
const part = (f) => { let m; return () => (m ||= f()).clone(); };
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
const C = (h) => rgb(h), hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5; return s - floor(s); };
const VERDE = '#139a48', OURO = '#ffd21f', AZUL = '#1f3fa8';
const puddle = (col, seed = 0) => { const q = new THREE.CircleGeometry(1.7, 36), p = q.attributes.position; for (let i = 1; i < p.count; i++) { const a = atan2(p.getY(i), p.getX(i)), k = 1 + sin(a * 3 + seed) * .13 + sin(a * 5 + 1 + seed) * .09; p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  const m = new THREE.Mesh(q, new THREE.MeshPhysicalMaterial({ color: col, roughness: .15, clearcoat: 1, transparent: true, opacity: .94, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -PI / 2; m.position.y = .1; m.receiveShadow = true; return m; };
let BOLT = null; const boltGeo = () => BOLT ||= (() => { const s = new THREE.Shape(); [[.1, 1.4], [-.45, .55], [-.08, .55], [-.3, -.1], [.45, .8], [.08, .8], [.42, 1.4]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); return new THREE.ExtrudeGeometry(s, { depth: .16, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); })();

// ---- água de coco: a green coconut, opened, a striped straw and a paper umbrella
const coco = (x, y, z) => (abs(sin(atan2(z, x) * 5)) < .12 ? C('#7cc24a') : C('#4f9a2e'));
const coconut = part(() => blob([ell([0, .45, 0], [.42, .47, .42], coco), box([0, 1.05, 0], [.5, .2, .5], .02, '#f4f0d8', { cut: true, k: .05 }), sph([0, .86, 0], .09, '#e8e0c0', { cut: true, k: .03 }), cap([.02, .78, 0], [.26, 1.38, .06], .035, .035, (x, y) => (floor(y * 12) % 2 ? C('#ff5f9f') : C('#ffffff')), { k: .01 }), cap([.26, 1.38, .06], [.4, 1.44, .08], .035, .035, '#ff5f9f', { k: .01 })], .022));
let BROLLY = null;

// ---- the brigadeiro: a chocolate truffle the size of a tyre, covered in sprinkles (it rolls about x round the origin)
const choc = part(() => { const c = sph([0, 0, 0], .58, '#4a2416'), d = c.d; c.d = (x, y, z) => d(x, y, z) + .015 * sin(x * 21) * sin(y * 19 + 1) * sin(z * 17); return blob([c], .03); });
const sprinkles = part(() => { const N = 150, m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.024, .07, 2, 6), std('#ffffff', { roughness: .4 }), N), o = new THREE.Object3D(), cols = ['#ffd21f', '#139a48', '#ff3f8f', '#19c3e6', '#ffffff', '#ff7a1e'].map((c) => new THREE.Color(c));
  for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, r = sqrt(1 - y * y), a = i * 2.39996; o.position.set(cos(a) * r * .6, y * .6, sin(a) * r * .6); o.lookAt(0, 0, 0); o.rotateZ(i * 1.3); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, cols[i % 6]); } m.castShadow = true; return m; });

// ---- the angry toucan: black, a white bib, the enormous orange beak; its wings flap like the goose's (userData.w)
const BLK = '#17161c', bodyCol = (x, y, z) => (z > .14 && y > -.08 ? C('#fff1b8') : z < -.32 && y < -.02 ? C('#d8202c') : C(BLK));
const beakCol = (x, y, z) => (z > .96 ? C('#17161c') : y > .5 - (z - .5) * .32 ? C('#b8d830') : abs(y - .38 + (z - .5) * .2) < .025 ? C('#d8202c') : C('#ff8a1e'));
const toucan = part(() => blob([ell([0, 0, 0], [.27, .3, .44], bodyCol), cap([0, .2, .22], [0, .38, .34], .19, .17, bodyCol, { k: .1 }), sph([0, .44, .38], .2, (x, y, z) => (y < .4 && z > .42 ? C('#fff1b8') : C(BLK)), { k: .06 }), cap([0, .46, .52], [0, .32, 1.06], .15, .04, beakCol, { k: .03 }),
  ...[-1, 1].map((s) => sph([s * .15, .5, .44], .085, '#3a8ad8', { k: .02 })), cap([0, -.02, -.42], [0, .06, -.78], .12, .06, BLK, { k: .05 })], .026));
const touWing = [-1, 1].map((s) => part(() => blob([ell([s * .42, 0, -.08], [.46, .06, .26], BLK, { rot: [0, 0, s * .1] })], .028)));

// ---- sun cream: an orange bottle with a sun on it, squeezed out on the road
const creamCol = (x, y, z) => (z > .04 && hypot(x, y - .3) < .1 ? C(OURO) : z > .04 && abs(hypot(x, y - .3) - .15) < .025 ? C('#ff3f1e') : abs(y - .55) < .03 ? C('#ffffff') : C('#ff7a1e'));
const bottle = part(() => blob([box([0, .28, 0], [.21, .34, .1], .09, creamCol), cap([0, .6, 0], [0, .82, 0], .075, .055, OURO, { k: .04 })], .022));
const creamPool = part(() => { const m = puddle('#ffe2b0', 4); m.material.opacity = 1; return m; });

// ---- the figa: the lucky fist, a gold cuff and the ribbons of Bonfim
const RED = '#d8202c';
const figa = part(() => blob([cap([0, .02, 0], [0, .42, 0], .14, .16, RED, { k: .04 }), cap([0, .42, 0], [0, .5, 0], .185, .185, OURO, { k: .015 }), box([0, .74, -.02], [.25, .21, .17], .1, RED, { k: .05 }),
  ...[-.165, -.055, .055, .165].map((x) => cap([x, .9, .1], [x, .64, .2], .062, .058, RED, { k: .018 })), cap([.27, .6, .08], [.13, .74, .24], .07, .062, RED, { k: .03 }), cap([.13, .74, .24], [.0, .8, .25], .058, .05, RED, { k: .02 })], .016));

// ---- chinelos: a flip-flop, blue on top, yellow round the side, a green strap (three fly, like the souvlaki)
const soleCol = (x, y) => (y > .02 ? C('#2f6fe0') : C(OURO));
const chinelo = part(() => blob([ell([0, 0, .25], [.24, .055, .36], soleCol), ell([0, 0, -.3], [.2, .055, .32], soleCol, { k: .12 }), ...[-1, 1].flatMap((s) => [cap([0, .05, .36], [s * .1, .16, .2], .03, .03, VERDE, { k: .03 }), cap([s * .1, .16, .2], [s * .21, .05, .02], .03, .03, VERDE, { k: .03 })])], .02));
const flip = () => { const g = group(), b = group(g); b.scale.setScalar(1.5); b.add(chinelo()); return g; };

// ---- feijoada in a clay pot: black beans, sausage, a slice of orange on the rim
const potCol = (x, y, z) => (abs(y - .5) < .03 ? C('#6a3a22') : C('#4a2a1c')), beans = (x, y, z) => { const h = hash(floor(x * 22), floor(y * 22), floor(z * 22)); return h > .88 ? C('#a8422a') : h > .8 ? C('#2f7a2a') : h > .4 ? C('#1c1214') : C('#3a2228'); };
const pot = part(() => blob([ell([0, .38, 0], [.62, .36, .62], potCol), cap([-.6, .52, 0], [-.78, .56, 0], .07, .06, '#4a2a1c', { k: .06 }), cap([.6, .52, 0], [.78, .56, 0], .07, .06, '#4a2a1c', { k: .06 }), ell([0, .82, 0], [.52, .22, .52], '#3a2218', { cut: true, k: .04 }),
  ell([0, .64, 0], [.52, .1, .52], beans, { k: .05 }), sph([-.1, .7, .1], .2, beans, { k: .12 })], .022));
let SAUS = null;

// ---- the marmoset: a little grey monkey with white ear tufts and a ringed tail, a stolen banana in its hands
const fur = (x, y, z) => (sin(z * 30 + y * 10) > .5 ? C('#5a4e44') : C('#8a7c6e')), ring = (x, y, z) => (sin(hypot(x, z + .4) * 26) > 0 ? C('#2a2420') : C('#b8aa98'));
const marmoset = part(() => { const e = [ell([0, .5, 0], [.22, .28, .24], fur, { rot: [.3, 0, 0] }), sph([0, .92, .1], .2, '#4a3e36', { k: .08 }), ell([0, .88, .26], [.12, .1, .06], '#d8c8b4', { k: .04 }), ...[-1, 1].map((s) => ell([s * .26, .98, .06], [.15, .17, .05], '#ffffff', { k: .05, rot: [0, s * .3, s * .2] })),
  ...[-1, 1].flatMap((s) => [cap([s * .15, .25, .05], [s * .18, .05, .15], .07, .05, '#5a4e44', { k: .05 }), cap([s * .15, .6, .12], [s * .06, .55, .3], .05, .04, '#5a4e44', { k: .05 })])];
  for (let i = 0; i < 10; i++) { const t = i / 9, a = t * 4; e.push(sph([0, .3 + sin(a) * .35 + t * .3, -.28 - (1 - cos(a)) * .2 - t * .1], .06 - t * .015, ring, { k: .05 })); }
  e.push(cap([-.14, .5, .34], [.18, .6, .36], .05, .04, '#ffd84a', { k: .02 }), cap([.18, .6, .36], [.24, .72, .32], .04, .02, '#ffd84a', { k: .02 })); return blob(e, .022); });

// ---- the mega capybara, wearing a carnival fruit hat, on four wheels (userData.wh: its wheels)
const hide = (x, y, z) => (sin(x * 3 + z * 2.2) * sin(y * 3.4 + z * 1.3 + 1) > .45 ? C('#7e5030') : C('#8f5e36'));
const pine = (x, y, z) => (abs(sin(x * 30 + y * 22)) < .25 || abs(sin(x * 30 - y * 22)) < .25 ? C('#c8781e') : C('#ffb52e'));
const capy = part(() => blob([ell([0, 1.85, 0], [.95, .92, 1.55], hide), cap([0, 2.55, 1.25], [0, 2.35, 2.35], .62, .52, hide, { k: .2 }), ell([0, 2.3, 2.82], [.32, .2, .08], '#3a2418', { k: .08 }), ...[-1, 1].map((s) => sph([s * .38, 3.08, 1.45], .13, '#6a3e22', { k: .06 })),
  ...[[.55, 1], [-.55, 1], [.55, -1], [-.55, -1]].map(([x, z]) => cap([x, 1.3, z], [x, .5, z], .3, .26, hide, { k: .12 })), ell([0, 3.14, 1.55], [.42, .16, .42], '#ff3f8f', { k: .05 }), ell([0, 3.6, 1.55], [.17, .28, .17], pine, { k: .04 }),
  ...[-2, -1, 0, 1, 2].map((i) => ell([i * .06, 4.0, 1.55], [.04, .2, .1], '#2f9a3a', { k: .03, rot: [0, i * .6, i * .35] })), ...[-1, 1].map((s) => sph([s * .3, 3.35, 1.75], .14, '#ff8a1e', { k: .04 })),
  ...[-1, 1].map((s) => cap([s * .25, 3.3, 1.25], [s * .5, 3.55, 1.45], .07, .05, OURO, { k: .03 })), ...[0, 1, 2, 3].map((i) => sph([-.3 + (i % 2) * .08, 3.32 - floor(i / 2) * .1, 1.82 - (i % 2) * .05], .07, '#7a2a8a', { k: .02 }))], .08));

// ---- olê: a pandeiro, the samba tambourine, with ribbons
const frameMat = () => std('#c8925a', { roughness: .45, side: THREE.DoubleSide });
let PAN = null;

// ---- açaí in half a coconut: banana, granola and a strawberry on top
const shell = (x, y, z) => (y > .52 ? C('#f4ecd8') : hash(floor(x * 18), floor(y * 18), floor(z * 18)) > .6 ? C('#5a3a20') : C('#7a5230'));
const acaiCol = (x, y, z) => (hash(floor(x * 40), 1, floor(z * 40)) > .82 ? C('#c8924a') : C('#4a1a4e'));
const acai = part(() => blob([ell([0, .32, 0], [.58, .34, .58], shell), ell([0, .78, 0], [.52, .22, .52], '#f4ecd8', { cut: true, k: .03 }), ell([0, .58, 0], [.52, .1, .52], acaiCol, { k: .04 }), sph([-.05, .62, -.05], .18, acaiCol, { k: .1 }),
  ...[[.2, .1], [.32, -.12], [.1, .3]].map(([x, z]) => ell([x, .68, z], [.1, .035, .1], '#f6eab0', { k: .01 })), ell([-.25, .7, .15], [.08, .09, .08], '#d8202c', { k: .03 }), ell([-.25, .78, .15], [.05, .03, .05], '#2f9a3a', { k: .02 })], .022));

// ---- Tupã, the thunder: an angry storm cloud and its bolt
const cloudCol = (x, y) => (y < .55 ? C('#4e566a') : C('#7a8498'));
const cloud = part(() => blob([sph([0, .72, 0], .34, cloudCol), sph([-.34, .6, 0], .26, cloudCol), sph([.36, .6, .02], .27, cloudCol), sph([-.16, .95, -.04], .24, cloudCol), sph([.2, .98, -.06], .22, cloudCol), ell([0, .52, 0], [.6, .14, .26], cloudCol, { k: .12 })], .025));

export const LOCAL = {
  frappe: { name: 'Água de Coco', desc: 'Coconut water, straight from the beach', gift: 'It brought água de coco', mk: () => { const g = group(); g.add(coconut()); BROLLY ||= [new THREE.ConeGeometry(.3, .14, 12), std('#ffd21f', { side: THREE.DoubleSide }), std('#ff3f8f')];
    const u = mesh(BROLLY[0], BROLLY[1], g, -.18, 1.32, -.06); u.rotation.z = .35; mesh(new THREE.CylinderGeometry(.012, .012, .62, 6), M.wood, u, 0, -.28, 0); const t = mesh(new THREE.ConeGeometry(.31, .06, 12), BROLLY[2], u, 0, -.06, 0); t.castShadow = false; return g; }, icon: [4.4, .7] },
  melon: { name: 'Brigadeiro', desc: 'A chocolate truffle the size of a tyre. Hold ↓ to throw it back', mk: () => { const g = group(), b = group(g); b.add(choc(), sprinkles()); return g; }, icon: [4.2, 0] },
  goose: { name: 'Angry Toucan', desc: 'All beak, no brakes. Chases whoever is in front', mk: () => { const g = group(), b = group(g, 0, .45, 0); b.add(toucan()); g.userData.w = [-1, 1].map((s, i) => { const q = group(b, s * .26, .12, .02); q.add(touWing[i]()); return q; });
    [-1, 1].forEach((s) => { eye(b, s * .16, .51, .47, .055, [s * .5, 0, 1]); const m = mesh(new THREE.BoxGeometry(.11, .025, .03), M.dark, b, s * .15, .61, .48); m.rotation.z = s * .5; }); return g; }, icon: [5, .75, -.85] },
  oil: { name: 'Sun Cream', desc: 'Factor fifty, extra slippery', mk: () => { const g = group(); g.add(creamPool()); const b = group(g, .3, .25, .2); b.rotation.z = 1.4; b.rotation.y = .7; b.add(bottle()); return g; },
    iconMk: () => { const g = group(), b = group(g, 0, .02, 0); b.rotation.z = -.15; b.add(bottle()); return g; }, icon: [3.8, .42, -.25] },
  eye: { name: 'Figa', desc: 'The lucky fist. Blocks one attack', mk: () => { const g = group(); g.add(figa()); [VERDE, OURO, AZUL, '#ffffff'].forEach((c, i) => { const r = mesh(new THREE.BoxGeometry(.06, .55, .01), std(c, { side: THREE.DoubleSide }), g, -.12 + i * .08, .2, .2 + (i % 2) * .02); r.rotation.set(.15, 0, (i - 1.5) * .18); r.castShadow = false; }); return g; }, icon: [3.5, .58, -.2] },
  souvlaki: { name: 'Chinelos', desc: "Mum's flip-flops: three throws, straight ahead", mk: flip,
    iconMk: () => { const g = group(); [[-.28, .1, -.15], [.28, -.05, .15]].forEach(([x, z, r]) => { const q = flip(); q.position.set(x, .5, z); q.rotation.set(1.05, r, 0); g.add(q); }); return g; }, icon: [5.2, .5, 0] },
  moussaka: { name: 'Feijoada', desc: 'Eat it, grow huge, flatten people', mk: () => { const g = group(); g.add(pot()); SAUS ||= [new THREE.CylinderGeometry(.09, .09, .05, 14), std('#b84a2e'), new THREE.CylinderGeometry(.2, .2, .04, 16, 1, false, 0, PI), std('#ff9a1e', { emissive: '#7a3a00', emissiveIntensity: .2 })];
    for (const [x, z] of [[.2, .1], [-.25, -.15], [.05, -.3], [.3, -.15]]) { const s = mesh(SAUS[0], SAUS[1], g, x, .7, z); s.rotation.set(.3, 0, x); } const o = mesh(SAUS[2], SAUS[3], g, .35, .8, .38); o.rotation.set(PI / 2, 0, -.7); return g; }, icon: [4.4, .45] },
  pigeon: { name: 'Marmoset', desc: 'Steals a power-up from a rival', msg: 'A marmoset took it!', mk: () => { const g = group(); g.add(marmoset()); [-1, 1].forEach((s) => eye(g, s * .08, .96, .26, .055, [s * .3, 0, 1])); return g; }, icon: [3.8, .66, -.5] },
  trojan: { name: 'Mega Capybara', desc: 'Drives itself. Completely unbothered', mk: () => { const g = group(); g.add(capy()); const hub = std(OURO, { roughness: .3 }), tyre = std(VERDE, { roughness: .5 });
    for (const [x, z] of [[.8, 1], [-.8, 1], [.8, -1], [-.8, -1]]) { const m = mesh(new THREE.CylinderGeometry(.48, .48, .2, 20), tyre, g, x, .48, z); m.rotation.z = PI / 2; mesh(new THREE.CylinderGeometry(.2, .2, .24, 12), hub, m); (g.userData.wh ||= []).push(m); }
    [-1, 1].forEach((s) => eye(g, s * .44, 2.82, 1.78, .13, [s * .7, 0, .6], '#7a4c2a')); return g; }, icon: [11.5, 2.1, -.9] },
  plates: { name: 'Olê!', desc: 'A samba blast smashes what is after you, shoves rivals away', msg: 'OLÊ, OLÊ!', col: [OURO, VERDE, AZUL, '#ffffff', '#ff3f8f'], mk: () => { const g = group(), d = group(g, 0, .62, 0); d.rotation.x = 1.2; PAN ||= [frameMat(), std('#f8f0e0', { side: THREE.DoubleSide }), std(VERDE), std(OURO, { metalness: .8, roughness: .25 })];
    mesh(new THREE.CylinderGeometry(.55, .55, .16, 32, 1, true), PAN[0], d); const k = mesh(new THREE.CircleGeometry(.55, 32), PAN[1], d, 0, .08, 0); k.rotation.x = -PI / 2; const r = mesh(new THREE.TorusGeometry(.32, .03, 6, 32), PAN[2], d, 0, .085, 0); r.rotation.x = PI / 2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; for (const o of [-.035, .035]) { const j = mesh(new THREE.CylinderGeometry(.08, .08, .015, 14), PAN[3], d, cos(a) * .56, o, sin(a) * .56); j.rotation.z = PI / 2; j.rotation.y = -a; } }
    [VERDE, OURO, AZUL].forEach((c, i) => { const b = mesh(new THREE.BoxGeometry(.07, .6, .01), std(c, { side: THREE.DoubleSide }), g, -.2 + i * .2, .1, .35); b.rotation.set(.3, 0, (i - 1) * .3); b.castShadow = false; }); return g; }, icon: [4.2, .5, -.2] },
  tzatziki: { name: 'Açaí', desc: 'In the eyes of everyone ahead', msg: 'Açaí for everyone!', goo: ['#4e1a52', '#f2dc9a'], mk: () => { const g = group(); g.add(acai()); return g; }, iconMk: () => { const g = group(), b = group(g); b.rotation.x = .4; b.add(acai()); return g; }, icon: [4.2, .45] },
  zeus: { name: 'Tupã', desc: 'The thunder. Shrinks everyone ahead', mk: () => { const g = group(); g.add(cloud()); [-1, 1].forEach((s) => { eye(g, s * .15, .74, .3, .085, [0, -.2, 1]); const m = mesh(new THREE.BoxGeometry(.14, .03, .03), M.dark, g, s * .15, .86, .33); m.rotation.z = s * .5; });
    const b = mesh(boltGeo(), new THREE.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ff9a00', emissiveIntensity: .55, roughness: .3 }), g, .05, -.42, .05); b.scale.setScalar(.6); b.rotation.z = .15; return g; }, icon: [5, .6, -.2] },
};

// the host (tools/lines.py host-rio-<item>)
export const SAY = {
  frappe: ['Coconut water! Fresh from the beach, and off they go!', 'A coconut with a straw! Pure carnival power!'],
  melon: ['A brigadeiro the size of a tyre! Rolling!', 'Chocolate on the loose! Mind the sprinkles!'],
  goose: ['An angry toucan! All beak and no brakes!', 'The toucan has picked a target! Look at that beak!'],
  oil: ['Sun cream on the road! Factor fifty, zero grip!', 'Slippery as a beach towel! Mind the sun cream!'],
  eye: ['The figa! Lucky fist, no harm done!', 'Protected by the figa! Brazilian luck!'],
  souvlaki: ['Flip flops! Three of them, and Mum never misses!', 'Incoming flip flops! Every Brazilian child knows that fear!'],
  moussaka: ['Feijoada! Beans, sausage, and suddenly enormous!', 'One bowl of feijoada, and look at the size of them!'],
  pigeon: ['A marmoset! Tiny hands, big crimes!', 'The marmoset has pinched it! Cheeky monkey!'],
  trojan: ['A giant capybara! It drives itself, and it does not care!', 'The capybara is coming through! So calm! So enormous!'],
  plates: ['Ole, ole! A samba blast! Out of the way!', 'The drums! The confetti! Look at them scatter!'],
  tzatziki: ['Acai in the eyes! Purple everywhere!', 'A whole bowl of acai, right on the screen!'],
  zeus: ['Tupa, the thunder, has spoken!', 'Thunder over Rio! Everyone in front, shrunk!'],
};
// how the rolling one splatters, and the dust, the farewell burst and the sound of the one that drives itself
Object.assign(LOCAL.melon, { col: ['#4a2a1a', '#4a2a1a', '#ff4fd8', '#ffd23f'] }); Object.assign(LOCAL.trojan, { col: ['#f0d9a0', '#8a5a34'], snd: 'squeak' });
