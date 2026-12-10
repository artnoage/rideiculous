// Loch Mess creatures and the item box: Nessie in her tam o' shanter, the wild haggis (three legs), the Highland coo, the shortbread tin. Everything faces +z.
import * as THREE from 'three';
import { mesh, group, eye, M } from './rides.js';
import { ell, sph, cap, box, blob, rgb } from './sdf.js';
import { noise } from './track.js';

const { sin, cos, PI, abs, floor } = Math;
// Royal Stewart-ish tartan as a colour function of two coordinates
const TC = ['#c4162a', '#1c3f8a', '#1f6a3a', '#f2d24a', '#ffffff', '#16141a'].map(rgb);
export const tartan = (u, v, s = 1) => { const f = (q) => { q = ((q * s % 1) + 1) % 1; return q < .08 ? 1 : q < .16 ? 2 : q < .19 ? 5 : q < .21 ? 3 : q < .5 ? 0 : q < .53 ? 4 : q < .62 ? 2 : 0; }, a = f(u), b = f(v); const A = TC[a], B = TC[b]; return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]; };
const leg = (g, x, y, z, parts, cell = .06) => { const q = group(g, x, y, z); q.add(blob(parts, cell)); return q; };
const dark = new THREE.MeshStandardMaterial({ color: '#173040', roughness: .15, metalness: .1, polygonOffset: true, polygonOffsetFactor: -3 }), foam = new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: .8 });
const tam = (g, x, y, z, r, tilt = .25) => { const t = group(g, x, y, z); t.rotation.z = tilt; t.add(blob([ell([0, 0, 0], [r, r * .32, r], (X, Y, Z) => tartan(X * 1.4 / r, Z * 1.4 / r)), cap([0, -r * .22, 0], [0, -r * .1, 0], r * .62, r * .62, '#1c2a5a', { k: .02 }), sph([0, r * .42, 0], r * .26, '#d81e2a', { k: .05 })], r * .09)); return t; };

export const BEASTS = {
  // Nessie: three humps and a long neck that swim through the tarmac, each one in its own little patch of loch
  nessie: () => { const g = group(), sk = (x, y, z) => rgb(sin(x * 4 + z * 3) * sin(z * 2.2 - y * 3) > .35 ? '#1f6f5a' : y < .35 ? '#8fd0a0' : '#2f9a78'), H = [];
    for (const [z, r, h] of [[-1.7, 1, 1.15], [-3.9, .85, .95], [-5.8, .62, .7]]) { const q = group(g, 0, 0, z); q.add(blob([ell([0, 0, 0], [r * .8, h, r * 1.15], sk), ...[-1, 0, 1].map((i) => cap([0, h * .8, i * r * .45], [0, h * 1.12, i * r * .45 - .1], .1, .03, '#e0662a', { k: .06 }))], .085)); H.push(q); }
    const tip = group(g, 0, 0, -7.1); tip.add(blob([cap([0, -.2, .3], [0, .45, -.5], .3, .08, sk), ell([0, .55, -.62], [.06, .28, .2], '#e0662a', { k: .05 })], .06)); H.push(tip);
    const n = group(g, 0, 0, .1); n.add(blob([ell([0, .2, -.1], [.8, .7, 1], sk), cap([0, .5, 0], [0, 2.2, .55], .62, .45, sk, { k: .3 }), cap([0, 2.2, .55], [0, 3.5, 1.4], .45, .36, sk, { k: .25 }), ell([0, 3.75, 1.85], [.52, .44, .72], sk, { k: .2 }), ell([0, 3.55, 2.4], [.4, .3, .42], '#8fd0a0', { k: .12 }), cap([-.22, 3.4, 2.72], [.22, 3.4, 2.72], .05, .05, '#14302a', { k: .02 }), sph([.13, 3.66, 2.78], .05, '#14302a', { k: .01 }), sph([-.13, 3.66, 2.78], .05, '#14302a', { k: .01 }),
      ...[-1, 1].map((s) => ell([s * .95, .2, .5], [.55, .1, .3], sk, { k: .1, rot: [0, s * .5, s * .3] })), ...[0, 1, 2, 3].map((i) => cap([0, 1 + i * .75, .25 + i * .32], [0, 1.25 + i * .75, .05 + i * .32], .09, .03, '#e0662a', { k: .05 }))], .09));
    [-1, 1].forEach((s) => eye(n, s * .3, 4.02, 2.12, .16, [s * .4, -.1, 1])); const hat = tam(n, 0, 4.2, 1.7, .62, .3); n.userData.hat = hat; g.userData.neck = n; g.userData.humps = H;
    // a patch of dark loch water and a ring of foam where she breaks the surface
    for (const [z, r] of [[.2, 1.5], [-1.7, 1.5], [-3.9, 1.3], [-5.8, 1], [-7.1, .7]]) { const d = mesh(new THREE.CircleGeometry(r, 24), dark, g, 0, .06, z); d.rotation.x = -PI / 2; d.castShadow = false; d.receiveShadow = true; const f = mesh(new THREE.TorusGeometry(r, .14, 6, 24), foam, g, 0, .08, z); f.rotation.x = PI / 2; f.scale.z = .5; }
    return g; },
  // the wild haggis: a ball of shaggy fur on three legs (two short on the left, one long on the right), so it always leans
  haggis: () => { const g = group(), b = group(g, 0, .78, 0), fur = (x, y, z) => { const k = sin(x * 21 + sin(y * 17) * 2) * sin(z * 19 + y * 9); return rgb(k > .45 ? '#c88a4a' : k < -.5 ? '#5a3418' : '#8a5428'); }, T = [ell([0, 0, 0], [.55, .48, .6], fur)];
    for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; if (y < -.4) continue; T.push(cap([cos(a) * r * .45, y * .38, sin(a) * r * .5], [cos(a) * r * .68, y * .5 + .05, sin(a) * r * .72], .1, .03, fur, { k: .08 })); }
    T.push(ell([0, -.02, .5], [.24, .2, .14], '#e8b890', { k: .08 }), sph([0, .04, .64], .075, '#2a1410', { k: .02 }), cap([-.1, -.12, .6], [.1, -.12, .6], .025, .025, '#5a2014', { k: .01 }), ell([0, -.3, .3], [.4, .08, .34], (x, y, z) => tartan(x * 3, z * 3), { k: .05 }), cap([.38, .4, .05], [.5, .62, 0], .07, .03, fur, { k: .05 }), cap([-.38, .4, .05], [-.5, .62, 0], .07, .03, fur, { k: .05 }));
    b.add(blob(T, .045)); [-1, 1].forEach((s) => eye(b, s * .19, .2, .48, .13, [s * .35, 0, 1])); b.rotation.z = -.16;
    g.userData.legs = [[-.28, .3, -.42], [-.28, -.3, -.42], [.3, 0, -.6]].map(([x, z, y]) => leg(g, x, .62, z, [cap([0, 0, 0], [0, y, .04], .09, .07, '#5a3418'), ell([0, y - .05, .1], [.11, .06, .17], '#2a1a12', { k: .03 })], .04)); g.userData.body = b; return g; },
  // the haggis on your head: same beast, sitting, waving its little paws
  haggisHug: () => { const g = group(), h = BEASTS.haggis(); h.position.y = .3; h.scale.setScalar(.6); g.add(h); g.userData.w = h.userData.legs; return g; },
  // the Highland coo: shaggy ginger, a fringe over the eyes, horns like handlebars
  coo: () => { const g = group(), hair = (x, y, z) => { const k = noise(x * 7 + z * 3 + 9, y * 11 + z * 2); return rgb(k > .66 ? '#dc8a44' : k < .3 ? '#a04c1c' : '#c26426'); }, L = [ell([0, 1.28, -.05], [.66, .62, 1.05], hair), ell([0, 1.45, .62], [.6, .6, .5], hair, { k: .2 })];
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -.85 + i * .2; L.push(cap([s * .55, 1.35, z], [s * .66, .72 - (i % 2) * .08, z + .05], .16, .07, hair, { k: .08 })); }
    L.push(sph([0, 1.42, 1.1], .4, hair, { k: .18 }), ell([0, 1.2, 1.48], [.3, .24, .22], '#f0b49a', { k: .08 }), sph([.11, 1.18, 1.68], .05, '#3a1c14', { k: .01 }), sph([-.11, 1.18, 1.68], .05, '#3a1c14', { k: .01 }));
    for (let i = 0; i < 9; i++) { const x = (i / 8 - .5) * .7; L.push(cap([x * .7, 1.84, 1.08], [x, 1.32 - abs(x) * .3, 1.48], .09, .05, (X, Y) => rgb(Y > 1.5 ? '#e89a4a' : '#f2b25e'), { k: .06 })); }
    for (const s of [-1, 1]) L.push(cap([s * .28, 1.72, 1.02], [s * .78, 1.82, 1.05], .1, .07, '#f2e6c8', { k: .06 }), cap([s * .78, 1.82, 1.05], [s * 1.02, 2.2, .96], .07, .03, (X, Y) => rgb(Y > 2.05 ? '#4a3a2a' : '#f2e6c8'), { k: .04 }), ell([s * .5, 1.56, .98], [.2, .08, .12], hair, { k: .04 }));
    L.push(cap([0, 1.5, -1.05], [.08, .7, -1.3], .06, .05, hair, { k: .05 }), sph([.08, .62, -1.32], .14, '#8a3c14', { k: .05 }));
    g.add(blob(L, .07)); g.userData.legs = [[.36, .68], [-.36, .68], [.36, -.68], [-.36, -.68]].map(([x, z]) => leg(g, x, .95, z, [cap([0, 0, 0], [0, -.72, 0], .17, .13, hair), cap([0, -.84, .02], [0, -.92, .04], .15, .15, '#2a1a12', { k: .02 })], .06)); return g; },
};

// the item box: a round tartan shortbread tin with question marks round the lid, a finger of shortbread poking out
export const BOX = { name: 'shortbread tin', snd: 'rattle', cols: ['#c4162a', '#1f6a3a', '#f2d48a', '#1c3f8a'], make() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c4162a'; x.fillRect(0, 0, 256, 128);
  for (const [w, col, a] of [[20, '#1c3f8a', .85], [12, '#1f6a3a', .8], [3, '#f2d24a', 1], [3, '#ffffff', .9]]) { x.globalAlpha = a * .55; x.fillStyle = col; for (let i = 0; i < 4; i++) { const o = i * 64 + (w > 10 ? 10 : 34) + (col === '#ffffff' ? 18 : 0); x.fillRect(o, 0, w, 128); x.fillRect(0, (o / 2) % 128, 256, w / 2); } } x.globalAlpha = 1;
  x.fillStyle = '#f6ecd2'; x.fillRect(0, 44, 256, 40); x.fillStyle = '#16141a'; x.font = '900 34px sans-serif'; x.textAlign = 'center'; for (let i = 0; i < 4; i++) x.fillText('?', (i + .5) * 64, 76); x.fillStyle = '#c9a64a'; x.fillRect(0, 0, 256, 5); x.fillRect(0, 123, 256, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const g = group(), m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, metalness: .35, clearcoat: .8, emissive: '#ff5a3a', emissiveIntensity: .12 });
  mesh(new THREE.CylinderGeometry(.5, .5, .62, 28), m, g, 0, .36, 0); const lid = mesh(new THREE.CylinderGeometry(.54, .54, .16, 28), new THREE.MeshPhysicalMaterial({ color: '#c4162a', roughness: .3, metalness: .4, clearcoat: .8 }), g, 0, .74, 0); lid.rotation.z = .12; lid.position.x = -.04;
  const s = mesh(new THREE.BoxGeometry(.18, .5, .07), new THREE.MeshStandardMaterial({ color: '#f2cf7e', roughness: .8 }), g, .2, .85, .1); s.rotation.z = -.35; for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(.018, 6, 4), new THREE.MeshStandardMaterial({ color: '#b8873a' }), s, 0, -.12 + i * .12, .04);
  const k = mesh(new THREE.TorusGeometry(.33, .035, 6, 24), M.gold, g, 0, .84, 0); k.rotation.x = PI / 2; k.rotation.y = .12; return g; } };
