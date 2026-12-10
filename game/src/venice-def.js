// Gondola Gran Premio (Italy): course data, the painted version, its two power-ups, the crossing animal and the light.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ss, GAPS } from './track.js';
import { mesh, group, eye, M } from './rides.js';
import { blob, ell, sph, cap, box, rgb } from './sdf.js';
const { min, max, hypot, abs, sin, cos, PI } = Math;

// ---- the water: canals as polylines [x, z, half width], the lagoon all round the city. Water is at y = 0, the quays at 1.3.
export const CANALS = [
  [[-494, -52, 20], [-325, -26, 18], [-155, -29, 17], [-86, -39, 14], [-26, -55, 8], [39, -44, 6]], // Canal Grande, under the Rialto
  [[39, 195, 5], [39, 78, 5], [39, -44, 5]],                                                         // Rio di Palazzo, under the Ponte della Paglia and the Bridge of Sighs
  [[109, -390, 7], [109, -114, 6], [109, -47, 6], [78, -26, 6], [39, -44, 5]],                     // the canal you jump
  [[-88, -390, 6], [-88, -114, 5], [-86, -39, 5]],                                                   // the canal under the calle bridge
  [[430, 16, 7], [276, 16, 6], [195, 13, 6], [109, -47, 6]],                                         // Rio de la Tana, under the Arsenale bridge
  [[300, 195, 9], [291, 78, 9], [291, -52, 9], [270, -143, 9], [258, -390, 9]],                      // along the Arsenale fondamenta
  [[-273, 208, 9], [-229, 78, 7], [-208, -29, 7]],                                                   // the west rio by the gardens
];
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); return [hypot(x - a[0] - dx * t, z - a[1] - dz * t), a[2] + (b[2] - a[2]) * t, t]; };
// metres from the nearest canal bank (< 0 in the water) and the width of that canal
export function canal(x, z) { let best = 1e9, w = 0; for (const C of CANALS) for (let i = 0; i < C.length - 1; i++) { const [d, hw] = seg(x, z, C[i], C[i + 1]); if (d - hw < best) { best = d - hw; w = hw; } } return [best, w]; }
// the city: near the track, south of it the open lagoon; little islands out in the lagoon
export const ISLES = [[125, 340, 50, 'giorgio'], [-229, 307, 34, 'pisa'], [-195, 200, 30, 'salute']];
export const isle = (x, z) => ISLES.find(([a, b, r]) => hypot(x - a, z - b) < r);
// the piazza, the piazzetta and the campo are paved flat right up to the buildings
export const FLATS = [[-136, -2, 40, 76], [-58, -14, 66, 122], [150, 214, -142, -118]], flatAt = (x, z) => FLATS.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
export const lagoon = (x, z, d, inn) => z > 141.5 || (d > 100 && !inn()) || (x < -260 && z > 52);

export const LEVEL = { id: 'venice', name: 'Gondola Gran Premio', line: 'Mind the gap. The gap is a canal', yell: 'MAMMA MIA!', song: 'Mamma mia, che corsa!', field: [-400, -300, 420, 390, 2],
  pts: [[130, 130, 1.6, 9.5, 1.5, 'stone'], [195, 130, 1.6, 9.5, 1.5, 'stone'], [244, 120, 1.6, 9, 1.2, 'stone'], [270, 83, 1.6, 8.5, 1.2, 'stone'], [274, 44, 1.6, 8.5, 1, 'stone'],
    [276, 28, 1.9, 8, .8, 'marble'], [276, 16, 3.8, 8, .8, 'marble'], [276, 4, 1.9, 8, 1, 'stone'], [272, -44, 1.6, 8.5, 1.2, 'stone'], [250, -88, 1.6, 8.5, 1.2, 'tarmac'],
    [203, -109, 1.6, 10, 1.5, 'tarmac'], [156, -114, 1.6, 10, 1.5, 'tarmac'], [125, -114, 1.8, 8.5, .8, 'marble'], [109, -114, 2.3, 8.5, .8, 'marble'], [93, -114, 1.7, 8.5, .8, 'stone'],
    [50, -119, 1.6, 7.5, .8, 'tarmac'], [12, -132, 1.6, 7.5, .8, 'tarmac'], [-24, -120, 1.6, 7.5, .8, 'tarmac'], [-56, -124, 1.6, 7.5, .8, 'tarmac'], [-76, -117, 1.9, 7.5, .6, 'marble'], [-88, -114, 3.7, 7.5, .6, 'marble'], [-100, -110, 1.9, 7.5, .8, 'stone'],
    [-133, -88, 1.6, 8, 1, 'stone'], [-151, -57, 1.9, 7.5, .5, 'marble'], [-154, -43, 4.3, 7.5, .5, 'marble'], [-155, -29, 5.9, 7.5, .5, 'marble'], [-154, -15, 4.3, 7.5, .5, 'marble'], [-151, -1, 1.9, 8, 1, 'stone'],
    [-143, 36, 1.6, 9, 1.5, 'stone'], [-114, 57, 1.6, 10.5, 2, 'plaza'], [-73, 57, 1.6, 10.5, 2, 'plaza'], [-44, 68, 1.6, 10, 2, 'plaza'], [-36, 91, 1.6, 9.5, 2, 'plaza'], [-29, 114, 1.6, 9.5, 1.5, 'stone'],
    [-5, 129, 1.6, 9.5, 1.5, 'stone'], [26, 130, 1.9, 9, 1, 'marble'], [39, 130, 3.5, 9, 1, 'marble'], [52, 130, 1.9, 9.5, 1.5, 'stone'], [88, 130, 1.6, 9.5, 1.5, 'stone']],
  gaps: [[114, -114, 10, 2.2, 13]], rows: [208, 129], pads: [[229, 125, 2.5], [179, -112, -2.5], [140, -114, 0], [-135, -84, 0], [-81, 57, 3.5], [-16, 126, -2]],
  cross: { kind: 'piccione', n: 5, at: [-96, 57], r: .45, snd: 'coo' }, splash: 'sea', drop: -.6,
  land(x, z, q) { const { d, s } = q, e = s.hw + s.sh, [cd] = canal(x, z), bridge = s.surf === 'marble' || GAPS.some((g) => q.q > g.a - 2 && q.q < g.b + 2), I = isle(x, z);
    if (I) { const [a, b, r] = I; return 1.1 - ss(r - 3, r, hypot(x - a, z - b)) * 4; }
    if (d < e + .6 && !(bridge && cd < 0)) return d < s.hw + .6 ? s.y - .45 : s.y - .05;
    if (lagoon(x, z, d, q.inn)) return -3 - ss(0, 60, z - 142) * 4 - ss(100, 170, d) * 3; if (cd < 0) return -3 + ss(-1.5, 0, cd) * .6;
    const c = flatAt(x, z) ? 1.55 : 1.3; return c + (s.y - .05 - c) * (1 - ss(e + .6, e + 3, d)); } };
export const ART = { id: 'botticelli', name: 'The Birth of Venice', line: 'By Sandro Botticheesy', yell: 'BELLISSIMO!' };
// BOX: the thing you break for a power-up (see boxes.js; the painting may bring its own as `box`)
// [the big one, the hunter]: names, how they run (see CHARGE in race.js), what a hit does (HEX), their models (MK) and icon camera distance (ICON)
// the big one rolls (a pizza the size of a gondola, its pizzaiolo running on top like a lumberjack on a log) and flattens everyone ahead;
// the hunter is a nonna on a Vespa: she catches the rider in front, smacks them with her wooden spoon and wraps them up in spaghetti
const SG2 = new THREE.SphereGeometry(1, 12, 8), paper = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let PIE = null; const pieTex = () => PIE ||= paper(256, 256, (x) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, dot = (X, Y, R, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); };
  dot(128, 128, 128, '#c8742e'); dot(128, 128, 118, '#e3a95a'); dot(128, 128, 104, '#d6361f'); for (let i = 0; i < 26; i++) { const a = r() * 7, d = r() * 88; x.fillStyle = '#fff0b8'; x.beginPath(); x.ellipse(128 + cos(a) * d, 128 + sin(a) * d, 12 + r() * 16, 8 + r() * 10, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 30 + (i % 3) * 26, X = 128 + cos(a) * d, Y = 128 + sin(a) * d; dot(X, Y, 15, '#9e1f18'); dot(X, Y, 12, '#b8281e'); for (let k = 0; k < 4; k++) dot(X + (r() - .5) * 16, Y + (r() - .5) * 16, 1.8, '#f2c8a0'); }
  for (let i = 0; i < 6; i++) { const a = i * 1.9 + .6, d = 20 + i * 12; x.save(); x.translate(128 + cos(a) * d, 128 + sin(a) * d); x.rotate(a); x.fillStyle = '#2f8a3a'; x.beginPath(); x.ellipse(0, 0, 11, 5, 0, 0, 7); x.fill(); x.restore(); } });
const legs = (g, list, cell = .04) => list.map(([x, y, z, parts]) => { const q = group(g, x, y, z); q.add(blob(parts, cell)); return q; });
const SPAG = [rgb('#f4d98a'), rgb('#d9a84a')], spag = (x, y, z) => SPAG[sin(x * 15 + sin(y * 9) * 2.4 + z * 7) > .55 ? 1 : 0];
export const SPECIAL = ['pizza', 'vespa'];
export const ITEMS = { pizza: ['Pizza Wheel', 'A giant pizza rolls down the road and flattens everyone ahead'], vespa: ['Nonna on a Vespa', 'Chases the rider in front: one spoon, much spaghetti'] };
export const CHARGE = {
  pizza: { v: 44, life: 6, r: 3, z: 2.4, turn: 4, max: 9, snd: 'splat', warn: 'PIZZA!', size: 1.4, fx: ['#f2e2b8', 2],
    act(g, t, s) { const u = g.userData; u.pie.rotation.x = s.run / 2.8; u.legs.forEach((q, i) => { q.rotation.x = sin(t * 22 + i * PI) * .9; }); u.cook.rotation.z = sin(t * 11) * .12; g.rotation.z = sin(t * 2.3) * .26; } },
  vespa: { v: 52, life: 7, r: 1.7, z: 2, turn: 15, max: 1, snd: 'honk', warn: 'NONNA!', size: 1.5, fx: ['#dfe3ea', 1],
    act(g, t, s) { const u = g.userData; u.wh.forEach((w) => { w.rotation.x = s.run / .26; }); u.paw.rotation.x = -.6 + sin(t * 13) * 1.1; g.rotation.z = sin(t * 7) * .06; } },
};
// a pizza wheel squashes you flat; Nonna leaves you rolled up in spaghetti (the third name is the model wrapped round you)
export const HEX = { pizza: ['flat', 2.2], vespa: ['roll', 1.9, 'spaghetti'] };
export const MK = {
  pizza: () => { const g = group(), R = 2, b = group(g, 0, R, 0), crust = new THREE.MeshStandardMaterial({ color: '#d99a4a', roughness: .75 }), top = new THREE.MeshStandardMaterial({ map: pieTex(), roughness: .55 }), cg = new THREE.CylinderGeometry(R, R, .9, 40); cg.rotateZ(PI / 2);
    const m = new THREE.Mesh(cg, [crust, top, top]); m.castShadow = true; b.add(m); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(R - .12, .26, 8, 40), crust, b, s * .42, 0, 0); r.rotation.y = PI / 2; }
    const c = group(g, 0, 2 * R + .02, 0); c.add(blob([ell([0, .95, 0], [.3, .34, .24], '#ffffff'), ell([0, .7, .05], [.27, .2, .2], '#c8202e', { k: .04 }), sph([0, 1.42, 0], .2, '#f2c49a', { k: .05 }), cap([0, 1.58, 0], [0, 1.95, 0], .17, .26, '#ffffff', { k: .1 }), ell([0, 1.36, .19], [.13, .04, .04], '#3a2018', { k: .01 }), cap([.26, 1.1, 0], [.62, 1.45, .1], .07, .06, '#ffffff'), cap([-.26, 1.1, 0], [-.62, 1.45, .1], .07, .06, '#ffffff'), sph([.66, 1.5, .1], .08, '#f2c49a'), sph([-.66, 1.5, .1], .08, '#f2c49a')], .045));
    [-1, 1].forEach((s) => eye(c, s * .08, 1.46, .17, .045, [s * .4, 0, 1])); g.userData.cook = c; g.userData.legs = legs(c, [-1, 1].map((s) => [s * .12, .62, 0, [cap([0, 0, 0], [0, -.5, 0], .09, .08, '#2a2a32'), ell([0, -.58, .07], [.09, .06, .15], '#1a1a1e', { k: .02 })]])); g.userData.pie = b; return g; },
  vespa: () => { const g = group(), col = '#9fd8c4', sk = '#f2c49a', dr = '#2a2a34';
    g.add(blob([ell([0, .52, -.3], [.36, .34, .6], col), ell([0, .48, .52], [.22, .34, .2], col, { k: .1 }), cap([0, .62, .6], [0, 1.22, .48], .1, .08, col), ell([0, .86, -.32], [.27, .1, .46], '#5a3a2a', { k: .05 }), cap([-.42, 1.24, .48], [.42, 1.24, .48], .04, .04, '#d8d8d8'), sph([0, 1.2, .6], .1, '#fffbe0', { k: .02 }), box([0, .82, .78], [.2, .12, .14], .04, '#c8a060', { k: .02 }), ell([0, .98, .8], [.17, .09, .12], spag, { k: .04 }),
      ell([0, 1.26, -.32], [.36, .42, .32], dr, { k: .06 }), ell([0, .98, -.12], [.34, .14, .36], dr, { k: .1 }), sph([0, 1.84, -.26], .24, sk, { k: .08 }), ell([0, 1.96, -.3], [.27, .2, .27], '#b8202e', { k: .04 }), sph([0, 2.0, -.46], .14, '#d8d8de', { k: .04 }), ell([0, 1.8, -.03], [.07, .06, .06], '#e8a080', { k: .01 }), ell([0, 1.68, -.06], [.1, .03, .03], '#a8504a', { k: .01 }),
      cap([-.3, 1.48, -.26], [-.38, 1.26, .44], .08, .07, dr), sph([-.4, 1.25, .48], .08, sk), cap([.18, .98, .02], [.18, .66, .3], .08, .07, dr), cap([-.18, .98, .02], [-.18, .66, .3], .08, .07, dr), ell([.18, .62, .38], [.08, .06, .12], '#1a1a1e', { k: .02 }), ell([-.18, .62, .38], [.08, .06, .12], '#1a1a1e', { k: .02 })], .045));
    [-1, 1].forEach((s) => { eye(g, s * .09, 1.88, -.05, .05, [s * .3, 0, 1]); const r = mesh(new THREE.TorusGeometry(.085, .014, 6, 16), M.dark, g, s * .09, 1.88, -.02); r.castShadow = false; });
    const W = new THREE.CylinderGeometry(.26, .26, .16, 16); W.rotateZ(PI / 2); g.userData.wh = [.58, -.62].map((z) => { const w = mesh(W, new THREE.MeshStandardMaterial({ color: '#1a1a1e', roughness: .8 }), g, 0, .26, z); mesh(new THREE.BoxGeometry(.18, .06, .3), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: .6, roughness: .3 }), w); return w; });
    const p = group(g, .32, 1.5, -.28); p.add(blob([cap([0, 0, 0], [0, .42, .18], .08, .07, dr), sph([0, .48, .2], .08, sk), cap([0, .42, .2], [0, 1.3, .44], .035, .035, '#b88a50'), ell([0, 1.44, .48], [.13, .19, .05], '#b88a50', { k: .03, rot: [.25, 0, 0] })], .03)); g.userData.paw = p; return g; },
  // the victim's spaghetti: a rolling ball of it, sauce and two meatballs, a fork stuck in
  spaghetti: () => { const g = group(), b = group(g), T = []; let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const t = new THREE.TorusGeometry(.82 + r() * .16, .045, 5, 30); t.rotateX(r() * 7); t.rotateY(r() * 7); t.rotateZ(r() * 7); T.push(t); }
    const nood = new THREE.MeshStandardMaterial({ color: '#f6dc8a', roughness: .45 }); mesh(mergeGeometries(T), nood, b); mesh(new THREE.SphereGeometry(.8, 18, 12), new THREE.MeshStandardMaterial({ color: '#e8c66a', roughness: .6 }), b).castShadow = false;
    const sauce = new THREE.MeshStandardMaterial({ color: '#c8321e', roughness: .35 }), meat = new THREE.MeshStandardMaterial({ color: '#6a3a22', roughness: .8 }), basil = new THREE.MeshStandardMaterial({ color: '#2f8a3a' });
    for (let i = 0; i < 10; i++) { const y = 1 - (i + .5) / 5, rr = Math.sqrt(1 - y * y), a = i * 2.4, d = i % 2 ? .98 : .92, m = mesh(SG2, i % 2 ? meat : sauce, b, cos(a) * rr * d, y * d, sin(a) * rr * d); m.scale.setScalar(i % 2 ? .2 : .26); if (!(i % 2)) m.scale.y = .14, m.lookAt(0, 0, 0); if (i % 4 === 1) mesh(SG2, basil, b, cos(a) * rr * 1.12, y * 1.12, sin(a) * rr * 1.12).scale.set(.1, .04, .07); }
    const f = mesh(new THREE.CylinderGeometry(.035, .035, 1.2, 6), new THREE.MeshStandardMaterial({ color: '#d8dce4', metalness: .7, roughness: .25 }), b, .3, 1.2, -.1); f.rotation.z = -.35; g.userData.ball = b; return g; },
  // the crossing: pigeons from the Piazza, who do not move for anyone
  piccione: () => { const g = group(), bar = (x, y, z) => rgb(abs(z + .12) < .05 || abs(z + .28) < .05 ? '#2a2e38' : '#8e98a8'), neck = (x, y, z) => rgb(sin(y * 30 + x * 10) > 0 ? '#5f8a7f' : '#7a5f92');
    g.add(blob([ell([0, .75, -.02], [.32, .32, .5], '#9aa4b4'), cap([0, .9, .22], [0, 1.18, .36], .22, .17, neck, { k: .1 }), sph([0, 1.32, .44], .19, '#8e98a8', { k: .06 }), cap([0, 1.3, .6], [0, 1.24, .78], .05, .025, '#3a3236', { k: .01 }), sph([0, 1.33, .62], .045, '#f4f0ea', { k: .01 }), ell([.3, .82, -.08], [.07, .2, .46], bar, { k: .06, rot: [-.15, 0, 0] }), ell([-.3, .82, -.08], [.07, .2, .46], bar, { k: .06, rot: [-.15, 0, 0] }), ell([0, .72, -.62], [.2, .05, .3], '#4e586c', { k: .05, rot: [-.25, 0, 0] })], .045));
    [-1, 1].forEach((s) => eye(g, s * .12, 1.37, .55, .055, [s * .7, 0, .7])); g.userData.legs = legs(g, [-1, 1].map((s) => [s * .13, .48, .05, [cap([0, 0, 0], [0, -.42, 0], .045, .035, '#e07a86'), ell([0, -.46, .08], [.1, .025, .15], '#e07a86', { k: .02 })]]), .03); return g; },
};
export const ICON = { pizza: 7.4, vespa: 6, spaghetti: 4.4, piccione: 4 };
// the box: a stack of pizza boxes, question marks on every lid
export const BOX = { name: 'pizza boxes', snd: 'paper', cols: ['#f4ead2', '#c8202e', '#2f8a4a', '#e3c79a'], make() {
  const lid = paper(256, 256, (x) => { x.fillStyle = '#efe2c2'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#c8202e'; x.lineWidth = 10; x.strokeRect(14, 14, 228, 228); x.fillStyle = '#2f8a4a'; x.beginPath(); x.arc(128, 128, 82, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 70, 0, 7); x.fill(); x.fillStyle = '#c8202e'; x.font = '900 120px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 128, 136); }),
    side = paper(256, 64, (x) => { x.fillStyle = '#e3d2ac'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#2f8a4a'; x.fillRect(0, 0, 256, 7); x.fillStyle = '#c8202e'; x.fillRect(0, 57, 256, 7); x.font = '900 50px sans-serif'; x.textAlign = 'center'; for (let i = 0; i < 3; i++) x.fillText('?', (i + .5) * 85, 52); }),
    S = new THREE.MeshStandardMaterial({ map: side, roughness: .8, emissive: '#ffb050', emissiveIntensity: .18 }), T = new THREE.MeshStandardMaterial({ map: lid, roughness: .7, emissive: '#ffffff', emissiveMap: lid, emissiveIntensity: .28 }), g = group(), q = new THREE.BoxGeometry(1.15, .3, 1.15);
  for (let i = 0; i < 4; i++) { const m = mesh(q, [S, S, T, S, S, S], g, sin(i * 2.3) * .06, .15 + i * .32, cos(i * 1.7) * .06); m.rotation.y = sin(i * 3.1) * .25; } return g; } };
export const LOOK = { venice: { exp: 1.08, env: .42, floor: '#b99a72' } };
