// Carnival Rush (Brazil): course data, the painted version, its two power-ups, the crossing animal, the item box and the light.
import * as THREE from 'three';
import { fbm, noise, ss, bed, GAPS, LEN } from './track.js';
import { mesh, group, eye, M } from './rides.js';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';

const { sin, cos, PI, abs, min, max, hypot, atan2, sqrt, floor } = Math;
// landmarks shared by the course and its painting
export const SPOT = { corc: [-306, -42], loaf: [310, -220], urca: [236, -184], lagoon: [-62, 8, 96, 62] };
// the hills: Corcovado in the west, the favela hill in the south, Sugar Loaf and Urca out in the sea
export const hill = (x, z, cx, cz, r, h, p) => { const f = max(0, 1 - hypot(x - cx, z - cz) / r); return h * f ** p; };
// metres into the sea (Copacabana to the east, the bay to the north, the ocean to the south), and the shore: beach, then deep water
export const wet = (x, z) => max(x - 214 + sin(z * .021) * 6, min(-186 - z, x - 94), z - 272, -282 - z, -350 - x), shore = (u) => (u < 22 ? 1.5 - u * .07 : max(-16, -.04 - (u - 22) * .45));

export const LEVEL = { id: 'rio', name: 'Carnival Rush', line: 'Samba first, brakes later', yell: 'OLÊ OLÊ!', song: 'Carnaval não pode parar', field: [-370, -330, 370, 310, 2.2],
  // Sambadrome, the lagoon road, up through the forest under Corcovado, the favela and its rooftops, down past Sugar Loaf, Copacabana, back to the parade
  pts: [[48, 134, 3, 10, 2, 'plaza'], [-18, 136, 3, 10, 2, 'plaza'], [-84, 132, 3, 10, 2, 'plaza'], [-150, 110, 3, 9, 3, 'tarmac'], [-186, 66, 3, 9, 3, 'tarmac'], [-198, 14, 3.2, 9, 3, 'tarmac'], [-188, -36, 5.5, 8.5, 3, 'mud'], [-210, -90, 9.5, 8.5, 3, 'mud'], [-176, -131, 13.5, 8.5, 3, 'mud'],
    [-123, -126, 16, 8, 1.5, 'favela'], [-72, -157, 19, 8, 1.5, 'favela'], [-26, -136, 22, 8, 1.5, 'favela'], [17, -150, 24, 8.5, .5, 'roof'], [67, -162, 24, 8.5, .5, 'roof'], [125, -152, 18, 8.5, 3, 'tarmac'], [166, -120, 11, 8.5, 3, 'tarmac'], [188, -66, 5, 9, 2, 'stone'], [194, -6, 3, 9, 2, 'stone'], [190, 54, 3, 9, 2, 'stone'], [171, 103, 3, 9.5, 2, 'tarmac'], [124, 130, 3, 10, 2, 'plaza']],
  gaps: [[42, -157, 13, 2.4, 14]], rows: [-188, 48], pads: [[-192, 36, 2.5], [-194, -60, -2], [-48, -146, 0], [24, -151, 0], [142, -138, 2], [192, 24, -2.5]], cross: { kind: 'capybara', n: 4, at: [-195, 29], r: .9, snd: 'squeak' }, splash: 'floor', dropRel: 14,
  land(x, z, q) { const { d, s, hy } = q, n = fbm(x * .02 + 3, z * .02 + 7), inn = q.inn(); let h = hy + ss(14, 60, d) * (n - .45) * 6;
    // the city stays flat round the parade, the beach and inside the loop; outside the loop the Tijuca hills rise
    if (inn) h += (3 + (n - .5) * 2 - h) * ss(20, 70, d) * (1 - ss(-72, -120, z)); else h += ss(30, 150, d) * (16 + 64 * fbm(x * .011 + 5, z * .011)) * ss(-170, -260, x) * (1 - ss(180, 240, z));
    h += hill(x, z, ...SPOT.corc, 160, 158, 1.7) + hill(x, z, ...SPOT.corc, 34, 20, .6); // Corcovado, with a little round top for the statue
    h += ss(-154, -246, z) * ss(-250, -190, x) * ss(140, 96, x) * (44 + 34 * n) * ss(14, 44, d); // the favela hill behind the rooftops
    const lg = hypot((x - SPOT.lagoon[0]) / SPOT.lagoon[2], (z - SPOT.lagoon[1]) / SPOT.lagoon[3]); if (lg < 1.2) h += (-4.5 - h) * ss(1.12, .92, lg);
    const u = wet(x, z); h += (shore(u) - h) * ss(-10, 2, u); // beach, then sea
    h = max(h, hill(x, z, ...SPOT.loaf, 56, 128, .55) - 10, hill(x, z, ...SPOT.urca, 50, 48, .7) - 8); // the rocks rise out of the sea
    const g = GAPS[0]; if (q.q > g.a - 2 && q.q < g.b + 2 && d < 30) return min(h, s.y - 12 + ss(14, 30, d) * 6); // the alley between the rooftops
    if (s.surf === 'roof' && d < 30) return min(bed(h, q, 6), s.y - 4 + ss(10, 30, d) * 14); // under the roofs: houses fill this
    return bed(h, q, s.surf === 'plaza' || s.surf === 'stone' ? 6 : 10); } };
export const ART = { id: 'tarsila', name: 'Abaporush', line: 'By Tarsila do Amarelo', yell: 'LINDO!' };

// ---------------------------------------------------------------- the capybara: crosses the road, lounges by the lagoon, wears an orange if it wants to
const fur = (x, y, z) => rgb(y > .98 + sin(z * 6) * .03 ? '#6a4126' : '#8f5f38');
export const capy = (lie = 0, hat = 0) => [ell([0, .66 - lie, -.06], [.44, .42, .74], fur), ell([0, .92 - lie, .6], [.31, .33, .34], fur, { k: .16 }), box([0, .82 - lie, .94], [.23, .21, .18], .12, '#8f5f38', { k: .1 }), ell([0, .8 - lie, 1.11], [.15, .1, .05], '#3a2418', { k: .02 }), sph([.21, 1.2 - lie, .46], .085, '#5a3420', { k: .04 }), sph([-.21, 1.2 - lie, .46], .085, '#5a3420', { k: .04 }),
  sph([.21, 1.03 - lie, .78], .045, '#120c0a', { k: .01 }), sph([-.21, 1.03 - lie, .78], .045, '#120c0a', { k: .01 }), ...(lie ? [cap([.26, .2, .5], [.3, .12, .8], .12, .1, '#8f5f38'), cap([-.26, .2, .5], [-.3, .12, .8], .12, .1, '#8f5f38')] : []), ...(hat ? [sph([0, 1.3 - lie, .56], .13, '#ff9a1e', { k: .02 }), ell([.06, 1.43 - lie, .56], [.07, .02, .04], '#3f9a3c', { k: .01 })] : [])];
const capybara = () => { const g = group(); g.add(blob(capy(0, 1), .055)); g.userData.legs = [[1, .38], [-1, .38], [1, -.4], [-1, -.4]].map(([s, z]) => { const q = group(g, s * .24, .4, z); q.add(blob([cap([0, 0, 0], [0, -.34, .02], .1, .09, '#7a4c2c'), ell([0, -.38, .06], [.1, .05, .13], '#3a2418', { k: .03 })], .04)); return q; }); return g; };

// ---------------------------------------------------------------- Samba Float: a whole parade float with a giant toucan, a feather fan and its queen on top
const kite = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .5, .42, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, -.5, .42, 0], 3)); g.computeVertexNormals(); return g; })();
export const LOUD = ['#ff3f8f', '#ffd21f', '#19c3e6', '#7ddc3f', '#ff7a2e', '#9b5cf0', '#ff4a3c', '#1fd6a8'];
export const feathers = (p, n, L, A, cols, w = .16) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6, emissive: '#ffffff', emissiveIntensity: .08 }), P = [], C = []; const c = new THREE.Color(); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * A, s = sin(a), k = cos(a), q = kite.attributes.position.array; c.set(cols[i % cols.length]); for (let j = 0; j < 18; j += 3) { const x = q[j] * w * L, y = q[j + 1] * L; P.push(x * k + y * s, -x * s + y * k, (i % 2) * .02); C.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return mesh(g, m, p); };
const float = () => { const g = group(), b = group(g), stripe = (x, y, z) => rgb(LOUD[((floor(z * 2.2 + 40) % 8) + 8) % 8]);
  b.add(blob([box([0, .75, 0], [2.2, .62, 3.1], .2, stripe), box([0, 1.45, 0], [2.3, .12, 3.2], .06, '#ffd21f', { k: .04 }), box([0, 1.9, -.6], [1.8, .4, 2.2], .15, '#139a48', { k: .06 }), box([0, 2.35, -.6], [1.85, .06, 2.25], .04, '#ffd21f', { k: .03 }),
    ell([0, 2.4, 1.6], [.95, 1.05, .9], '#15131a', { k: .3 }), ell([0, 2.25, 2.25], [.62, .66, .3], '#fff6d0', { k: .2 }), sph([.6, 2.85, 2.1], .26, '#fffaf0', { k: .05 }), sph([-.6, 2.85, 2.1], .26, '#fffaf0', { k: .05 }), sph([.68, 2.88, 2.3], .14, '#1a74d8', { k: .02 }), sph([-.68, 2.88, 2.3], .14, '#1a74d8', { k: .02 }), sph([.72, 2.9, 2.4], .07, '#0a0a10', { k: .01 }), sph([-.72, 2.9, 2.4], .07, '#0a0a10', { k: .01 }),
    cap([0, 2.55, 2.3], [0, 2.1, 4.1], .55, .14, (x, y, z) => rgb(z > 3.7 ? '#15131a' : y > 2.3 + (z - 2.3) * -.2 ? '#ffb21f' : '#ff7a1e'), { k: .12 }), cap([0, 2.05, 2.4], [0, 1.95, 3.6], .3, .08, '#ff5a1e', { k: .1 })], .09));
  g.userData.fan = feathers(group(b, 0, 2.4, -1.5), 15, 3.4, 2.6, ['#ff3f8f', '#ffd21f', '#19c3e6', '#7ddc3f', '#ff7a2e', '#9b5cf0']); const q = g.userData.top = group(b, 0, 2.4, -.4);
  q.add(blob([cap([.1, 0, 0], [.12, .62, 0], .07, .06, '#c98257'), cap([-.1, 0, 0], [-.12, .62, 0], .07, .06, '#c98257'), ell([0, .86, 0], [.2, .3, .15], '#ffd21f', { k: .06 }), sph([0, 1.32, 0], .14, '#c98257', { k: .05 }), cap([.18, 1.05, 0], [.5, 1.55, 0], .05, .04, '#c98257'), cap([-.18, 1.05, 0], [-.5, 1.55, 0], .05, .04, '#c98257')], .035)); feathers(group(q, 0, 1.38, -.06), 9, .9, 1.8, ['#ffd21f', '#139a48', '#ffffff']);
  for (const [x, z] of [[1.1, 2], [-1.1, 2], [1.1, -2], [-1.1, -2]]) { const w = mesh(new THREE.CylinderGeometry(.42, .42, .3, 16), M.dark, b, x * 1.55, .42, z); w.rotation.z = PI / 2; } return g; };

// ---------------------------------------------------------------- Banana Kick: a football that bends round to whoever is in front
const ballTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), d = x.createImageData?.(256, 128); if (!d) return null; const ph = (1 + sqrt(5)) / 2, V = [[0, 1, ph], [0, -1, ph], [0, 1, -ph], [0, -1, -ph], [1, ph, 0], [-1, ph, 0], [1, -ph, 0], [-1, -ph, 0], [ph, 0, 1], [-ph, 0, 1], [ph, 0, -1], [-ph, 0, -1]].map((v) => v.map((q) => q / hypot(...v)));
  for (let j = 0; j < 128; j++) for (let i = 0; i < 256; i++) { const u = i / 256 * PI * 2, v = j / 128 * PI, D = [-cos(u) * sin(v), cos(v), sin(u) * sin(v)]; let m = -1; for (const q of V) m = max(m, D[0] * q[0] + D[1] * q[1] + D[2] * q[2]); const k = (j * 256 + i) * 4, blk = m > .935, seam = abs(m - .935) < .012 || (m < .935 && m > .8 && abs(((atan2(D[1], D[0]) * 5) % 1)) < .02); const c0 = blk ? [22, 22, 26] : seam ? [150, 150, 150] : [250, 250, 244]; d.data.set([...c0, 255], k); } x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let BALL = null;
const futebol = () => { const g = group(), b = group(g); BALL ||= new THREE.MeshPhysicalMaterial({ map: ballTex(), roughness: .3, clearcoat: .8 }); mesh(new THREE.SphereGeometry(.45, 28, 18), BALL, b); g.userData.ball = b; return g; };

// ---------------------------------------------------------------- the item box: a surdo, the big drum of the bateria, with feathers
const surdoTex = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d8dde4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#139a48'; x.fillRect(0, 0, 256, 18); x.fillRect(0, 110, 256, 18); x.fillStyle = '#ffd21f'; x.fillRect(0, 18, 256, 7); x.fillRect(0, 103, 256, 7); x.fillStyle = '#1f3fa8'; x.font = '900 52px sans-serif'; x.textAlign = 'center'; for (let i = 0; i < 4; i++) x.fillText('?', (i + .5) * 64, 82); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
export const BOX = { name: 'surdo', snd: 'bump', cols: ['#ffd21f', '#139a48', '#1f3fa8', '#ffffff'], make() {
  const g = group(), t = surdoTex(); mesh(new THREE.CylinderGeometry(.5, .5, .86, 28, 1, true), new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, metalness: .35, clearcoat: .8, emissive: '#fff', emissiveMap: t, emissiveIntensity: .18, side: THREE.DoubleSide }), g, 0, .55, 0);
  const skin = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .5 }), gold = new THREE.MeshStandardMaterial({ color: '#ffc53d', roughness: .25, metalness: .7 }); for (const y of [.12, .98]) { const s = mesh(new THREE.CircleGeometry(.5, 28), skin, g, 0, y, 0); s.rotation.x = y > .5 ? -PI / 2 : PI / 2; const r = mesh(new THREE.TorusGeometry(.5, .045, 8, 30), gold, g, 0, y, 0); r.rotation.x = PI / 2; }
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; mesh(new THREE.CylinderGeometry(.018, .018, .86, 5), gold, g, cos(a) * .52, .55, sin(a) * .52); } feathers(group(g, 0, .98, -.2), 7, .8, 1.6, ['#139a48', '#ffd21f', '#1f3fa8', '#ffd21f']); return g; } };

// [the big one, the hunter]
export const SPECIAL = ['float', 'futebol'];
export const ITEMS = { float: ['Samba Float', 'The whole parade, over everyone ahead'], futebol: ['Banana Kick', 'Bends round to the rival in front'] };
// the float sways down the road after the pack; the ball swings out wide and curls back in onto its target, bouncing
export const CHARGE = {
  float: { v: 42, life: 6.5, r: 2.8, z: 3, turn: 3.5, max: 9, size: 1.25, snd: 'strum', warn: 'SAMBA!', get fx() { return [LOUD[floor(Math.random() * 8)], 3, 1]; }, act(g, t) { const u = g.userData; u.top.position.y = 2.4 + abs(sin(t * 9)) * .25; u.top.rotation.y = sin(t * 4.5) * .5; u.fan.rotation.z = sin(t * 4.5) * .12; g.children[0].rotation.z = sin(t * 4.5) * .04; } },
  futebol: { v: 52, life: 6.5, r: 1.5, z: 2, max: 1, size: 1.6, snd: 'bump', warn: 'GOOOL!', vy: 9, fx: ['#ffe14a', 1, 1], lift: () => .72, hop: (s) => abs(sin(s.t * 5.5)) * 1.1, act(g, t) { g.userData.ball.rotation.z = t * 13; },
    path(s, hw, tg) { const dt = s.t - (s.pt ?? 0); s.pt = s.t; s.side ??= s.l0 > 0 ? -1 : 1; s.tl ??= s.l0; if (tg) s.tl += max(-16 * dt, min(16 * dt, tg.lat - s.tl)); const d = tg ? ((tg.dist - s.d) % LEN + LEN) % LEN : 0, want = s.tl + s.side * hw * .6 * (tg ? ss(6, 38, d) : sin(min(PI, s.t * 1.7))) * min(1, s.t * 2.5); return s.l + max(-20 * dt, min(20 * dt, want - s.l)); } },
};
export const HEX = { float: ['flat', 2.1] }, MK = { float, futebol, capybara }, ICON = { float: 11.5, futebol: 3.6 };
export const LOOK = { rio: { exp: 1.06, env: .42, floor: '#c9b48a' } };
