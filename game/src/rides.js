// The eleven rides and their riders (nine race at a time). Forward is +z, ground is y=0. Every ride: {g, anim(t, dt, st)}.
// st: {v: 0..1.4 speed, steer: -1..1, phase: gait phase, air, spin, boost, mood}
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ell, sph, cap, box, blob, rgb, mirror } from './sdf.js';
import { url } from './files.js';

const { sin, cos, PI, abs, max, min } = Math;
const G = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p?.add(g); return g; };
// soft-edged paint: a where f<0, b where f>0, w = edge width
const pt = (a, b, f, w = .06) => { const A = typeof a === 'string' ? rgb(a) : a, B = rgb(b); let t = max(0, min(1, f / w + .5)); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
const M = {
  eye: new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .15, clearcoat: 1 }),
  pup: new THREE.MeshPhysicalMaterial({ color: '#14100e', roughness: .1, clearcoat: 1 }),
  gold: new THREE.MeshStandardMaterial({ color: '#ffb52e', roughness: .25, metalness: .9 }),
  steel: new THREE.MeshStandardMaterial({ color: '#cfd8de', roughness: .25, metalness: .95 }),
  red: new THREE.MeshPhysicalMaterial({ color: '#d8262c', roughness: .35, clearcoat: .8 }),
  dark: new THREE.MeshStandardMaterial({ color: '#2b2422', roughness: .6 }),
  wood: new THREE.MeshStandardMaterial({ color: '#8a4b24', roughness: .6 }),
  white: new THREE.MeshPhysicalMaterial({ color: '#fbf7ee', roughness: .25, clearcoat: 1 }),
  tooth: new THREE.MeshStandardMaterial({ color: '#fff6df', roughness: .4 }),
  water: new THREE.MeshPhysicalMaterial({ color: '#8fe3f2', roughness: .05, transparent: true, opacity: .85 }),
  bubble: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .75, clearcoat: 1 }),
  flame: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.7, .35), transparent: true, opacity: .9, depthWrite: false }),
};
const mesh = (geo, mat, p, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p?.add(m); return m; };
const SG = new THREE.SphereGeometry(1, 20, 14);
function eye(p, x, y, z, r, look = [0, 0, 1], lid) {
  const g = G(p, x, y, z), w = mesh(SG, M.eye, g); w.scale.setScalar(r);
  const d = new THREE.Vector3(...look).normalize().multiplyScalar(r * .62), u = mesh(SG, M.pup, g, d.x, d.y, d.z); u.scale.setScalar(r * .5);
  const h = mesh(SG, M.eye, g, d.x * 1.5 + r * .12, d.y * 1.5 + r * .28, d.z * 1.5); h.scale.setScalar(r * .13);
  if (lid) { const l = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 18, 10, 0, PI * 2, 0, PI * .36), new THREE.MeshStandardMaterial({ color: lid, roughness: .5 })); l.rotation.x = .25; g.add(l); }
  return g;
}
const pole = (a, b, r, mat, p) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), mat, p); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); return m; };

// ---------------------------------------------------------------- riders
function rider(p, x, y, z, o) {
  const g = G(p, x, y, z), skin = o.skin || '#f0b48a', top = o.top || '#e33', leg = o.leg || '#345', shoe = o.shoe || '#3a2417';
  const stripe = o.stripe && ((X, Y) => pt(top, o.stripe, sin(Y * 42), .9));
  const body = [ell([0, .3, 0], [.25, .3, .2], stripe || top), ell([0, .08, 0], [.25, .16, .22], leg, { k: .05 })];
  if (!o.dress) body.push(...mirror((s) => [cap([s * .15, .06, .05], [s * .3, .02, .34], .105, .09, leg, { k: .05 }), cap([s * .3, .02, .34], [s * .33, -.28, .32], .085, .075, leg, { k: .04 }), ell([s * .34, -.36, .38], [.09, .075, .15], shoe, { k: .03 })]));
  else body.push(ell([0, .02, .1], [.4, .22, .42], leg, { k: .1 }));
  if (o.bag) body.push(box([0, .34, -.3], [.24, .26, .17], .05, o.bag, { k: .01 }));
  if (o.beltCol) body.push(ell([0, .16, 0], [.262, .05, .225], o.beltCol, { k: .01 }));
  const b = blob(body, .032); g.add(b);
  const arms = [-1, 1].map((s) => { const a = G(g, s * .24, .46, .02); a.add(blob([cap([0, 0, 0], [s * .1, -.17, .14], .085, .07, o.sleeve || top, { k: .04 }), cap([s * .1, -.17, .14], [s * -.02, -.16, .36], .062, .055, o.bare ? skin : (o.sleeve || top), { k: .04 }), sph([s * -.03, -.15, .41], .08, o.glove || skin, { k: .02 })], .026)); return a; });
  const h = G(g, 0, .6, .02), hp = [ell([0, .3, 0], [.31, .3, .29], skin), sph([0, .25, .3], .062, skin, { k: .05 })];
  hp.push(...mirror((s) => [sph([s * .31, .27, -.01], .065, skin, { k: .03 }), sph([s * .18, .2, .215], .055, pt(skin, '#f0553f', -.014), { k: .05 })]));
  if (o.smile !== false) hp.push(ell([0, .085, .245], [.095, .03, .04], '#a8322b', { k: .008 }));
  if (o.hair) hp.push(ell([0, .4, -.07], [.335, .26, .29], o.hair, { k: .03 }), ...(o.bun ? [sph([0, .2, -.36], .14, o.hair, { k: .03 })] : []));
  if (o.beard) hp.push(ell([0, .1, .17], [.25, .17, .17], o.beard, { k: .05 }), ell([0, -.04, .22], [.14, .14, .1], o.beard, { k: .08 }));
  if (o.tache) hp.push(...mirror((s) => [cap([s * .03, .165, .3], [s * .17, .15, .25], .042, .022, o.tache, { k: .02 }), cap([s * .17, .15, .25], [s * .22, .2, .21], .022, .012, o.tache, { k: .02 })]));
  if (o.scarf) hp.push(ell([0, .33, -.05], [.36, .35, .31], o.scarf, { k: .02 }), ell([0, .27, .26], [.215, .215, .22], skin, { cut: false, k: .02 }), sph([0, -.01, .2], .07, o.scarf, { k: .05 }), sph([0, .25, .48], .05, skin, { k: .03 }));
  h.add(blob(hp, .028));
  const ez = o.scarf ? .44 : .255; [-1, 1].forEach((s) => eye(h, s * .105, .33, ez, .068, [s * -.1, 0, 1], o.lid));
  if (o.brow) [-1, 1].forEach((s) => { const m = mesh(new THREE.CapsuleGeometry(.018, .08, 4, 8), new THREE.MeshStandardMaterial({ color: o.brow }), h, s * .115, .435, ez + .03); m.rotation.z = PI / 2 + s * .25; });
  o.hat?.(h);
  return { g, h, arms, b, anim(t, st) {
    h.rotation.y += (-st.steer * .5 - h.rotation.y) * .15; h.rotation.z = sin(t * 9) * .03 * st.v; h.rotation.x = st.air ? -.25 : 0;
    g.rotation.z = st.steer * .16; g.scale.y = 1 + sin(st.phase * 2) * .025 * min(1, st.v);
    const up = st.mood > 0 || st.air || st.spin ? 1 : 0; arms.forEach((a, i) => { a.rotation.x += (-up * (1.7 + sin(t * 14 + i * 2) * .35) - a.rotation.x) * .2; });
  } };
}
const lathe = (pts, mat, p, seg = 28) => mesh(new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), seg), mat, p);
const std = (c, r = .6, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide, ...o });
const hats = {
  safari: (h) => { const m = lathe([[0, .3], [.17, .28], [.27, .17], [.31, .02], [.5, -.03], [.51, -.05]], std('#d9bd84', .9), h); m.position.y = .46; const b = mesh(new THREE.TorusGeometry(.305, .03, 8, 28), std('#7b4a26'), h, 0, .5, 0); b.rotation.x = PI / 2; },
  top: (h) => { const m = lathe([[0, .5], [.25, .5], [.22, .06], [.23, 0], [.42, 0], [.44, .03]], std('#32204f', .4), h); m.position.y = .52; m.rotation.z = .12; const b = mesh(new THREE.TorusGeometry(.225, .035, 8, 28), M.gold, h, -.01, .6, 0); b.rotation.x = PI / 2; },
  jockey: (h) => { h.add(blob([ell([0, .42, -.01], [.35, .28, .34], (x, y, z) => pt('#ff4f9a', '#fff', .09 - abs(x), .03)), ell([0, .42, .34], [.21, .03, .17], '#fff', { k: .03 })], .03)); },
  shower: (h) => { const pr = [ell([0, .46, -.04], [.36, .25, .34], '#ff9ec7')]; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; pr.push(sph([cos(a) * .33, .4 - sin(a) * .05, sin(a) * .31 - .03], .06, '#ffd3e6', { k: .03 })); } h.add(blob(pr, .03)); },
  helmet: (h) => { h.add(blob([ell([0, .4, -.04], [.37, .33, .35], (x, y) => pt('#1aa6b7', '#fff', .07 - abs(x), .03), { k: .02 }), box([0, .27, .3], [.2, .15, .2], .06, '#1aa6b7', { cut: true, k: .03 })], .03)); },
  paper: (h) => { const o = [], n = 9; for (let i = 0; i <= n * 2; i++) o.push(i % 2 ? .3 : .15); const q = new THREE.CylinderGeometry(.27, .25, 1, n * 2, 1, true), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) > 0 ? o[i % (n * 2 + 1)] : 0); q.computeVertexNormals(); const m = mesh(q, std('#ffc53d', .45, { metalness: .3 }), h, 0, .56, -.04); m.rotation.set(-.08, 0, .12);
    h.add(blob([ell([0, .26, -.13], [.3, .22, .22], '#7a4220')], .03), blob(mirror((s) => [sph([s * .34, .4, -.08], .07, '#35b4f2'), cap([s * .4, .38, -.08], [s * .56, .26, -.06], .1, .11, '#7a4220', { k: .02 }), cap([s * .56, .26, -.06], [s * .6, .06, -.02], .11, .035, '#7a4220', { k: .05 })]), .028)); mesh(new THREE.BoxGeometry(.045, .04, .02), M.tooth, h, .03, .1, .285); },
  captain: (h) => { h.add(blob([ell([0, .6, -.02], [.4, .12, .38], '#fbfbf7'), ell([0, .51, 0], [.325, .09, .31], '#16305c', { k: .02 }), ell([0, .46, .3], [.2, .03, .14], '#101820', { k: .02 })], .028)); const a = mesh(SG, M.gold, h, 0, .53, .315); a.scale.set(.055, .055, .03); },
};

// ---------------------------------------------------------------- shared legs
function leg2(p, x, y, z, o) { // two-segment leg, foot at y≈0
  const a = G(p, x, o.y || 0, z), l1 = y * o.split, l2 = y - l1;
  a.add(blob([cap([0, 0, 0], [0, -l1, 0], o.r[0], o.r[1], o.col, { k: .05 })], o.cell || .04));
  const b = G(a, 0, -l1, 0); b.add(blob([cap([0, 0, 0], [0, -l2 + .1, 0], o.r[1], o.r[2], o.col2 || o.col, { k: .05 }), ...o.foot(-l2)], o.cell || .035));
  return { a, b };
}

// ---------------------------------------------------------------- rides
const R = {};

R.croc = () => {
  const g = G(), body = G(g, 0, .62, 0);
  const skin = (x, y, z) => { const n = sin(x * 9 + sin(z * 5) * 1.5) * sin(z * 7.5); return pt(pt('#4caf3c', '#2f7d32', n - .5, .3), '#f3e3a0', -.16 - y); };
  const pr = [ell([0, 0, .1], [.56, .36, .95], skin), ell([0, .02, -.75], [.4, .29, .55], skin, { k: .25 }), ell([0, .04, .95], [.4, .28, .45], skin, { k: .25 })];
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const z = .95 - i * .28; if (z > -.45 && z < .55) continue; pr.push(cap([s * .17, .2, z], [s * .19, .37, z - .06], .07, .015, '#1f5e2b', { k: .05 })); }
  body.add(blob(pr, .05));
  const head = G(body, 0, .1, 1.22);
  const up = [ell([0, .06, .12], [.37, .24, .36], skin2), ell([0, .02, .72], [.25, .13, .58], skin2, { k: .16 }), ell([0, .06, 1.17], [.21, .12, .17], skin2, { k: .1 }), ...mirror((s) => [sph([s * .19, .28, .16], .15, skin2, { k: .08 }), sph([s * .09, .18, 1.22], .06, '#3c9a35', { k: .05 })])];
  function skin2(x, y) { return pt('#4caf3c', '#f3e3a0', -.06 - y, .04); }
  head.add(blob(up, .042)); [-1, 1].forEach((s) => eye(head, s * .2, .33, .22, .115, [s * .25, .05, 1], '#2f7d32'));
  const jaw = G(head, 0, -.06, .05); jaw.add(blob([ell([0, -.07, .6], [.23, .09, .64], (x, y) => (y > -.035 ? rgb('#e4626b') : rgb('#f3e3a0')))], .042));
  const T = []; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = .42 + i * .125, c = new THREE.ConeGeometry(.038, .13, 7); c.rotateX(PI); c.translate(s * (.225 - i * .006), -.12, z); T.push(c); }
  mesh(mergeGeometries(T), M.tooth, head);
  const B = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(.033, .11, 7); c.translate(s * .19, .02, .45 + i * .13); B.push(c); } mesh(mergeGeometries(B), M.tooth, jaw);
  const tail = []; let q = G(body, 0, .02, -1.05); const rs = [.3, .23, .165, .1, .03];
  for (let i = 0; i < 4; i++) { q.add(blob([cap([0, 0, .06], [0, 0, -.5], rs[i], rs[i + 1], skin2b, { k: .08 }), cap([0, rs[i] * .7, -.12], [0, rs[i] + .13, -.2], .06, .015, '#1f5e2b', { k: .05 }), cap([0, rs[i] * .6, -.36], [0, rs[i] + .06, -.43], .05, .012, '#1f5e2b', { k: .05 })], .042)); tail.push(q); q = G(q, 0, 0, -.48); }
  function skin2b(x, y) { return pt('#4caf3c', '#f3e3a0', -.1 - y, .05); }
  const legs = [[1, .72], [-1, .72], [1, -.62], [-1, -.62]].map(([s, z], i) => { const a = G(body, s * .42, -.08, z); a.add(blob([cap([0, 0, 0], [s * .3, -.14, .02], .18, .14, '#4caf3c', { k: .08 }), cap([s * .3, -.14, .02], [s * .34, -.44, .06], .13, .11, '#4caf3c', { k: .08 }), ell([s * .37, -.48, .15], [.17, .07, .2], '#2f7d32', { k: .06 })], .045)); a.userData = { i }; return a; });
  body.add(blob([ell([0, .37, 0], [.34, .1, .36], '#b4412f'), ell([0, .46, -.28], [.28, .14, .09], '#8e2f22', { k: .08 })], .04));
  const r = rider(body, 0, .5, -.02, { top: '#d8b778', leg: '#8b6b3e', skin: '#c98257', hair: '#2c1810', bun: true, hat: hats.safari, beltCol: '#5b3418' });
  return { g, tall: 2.1, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); body.position.y = .6 + abs(sin(p)) * .1 * v; body.rotation.y = sin(p) * .1 * v; body.rotation.z = -st.steer * .1;
    head.rotation.y = -sin(p) * .16 * v + st.steer * -.25; jaw.rotation.x = .08 + max(0, sin(t * 1.7)) * .2 + (st.boost || st.mood > 0 ? .45 + sin(t * 18) * .2 : 0); head.rotation.x = -jaw.rotation.x * .35;
    tail.forEach((s, i) => { s.rotation.y = sin(p - 1 - i * .75) * (.1 + .2 * v) + st.steer * .12; s.rotation.x = .04 - i * .05; });
    legs.forEach((l, i) => { const a = p + (i === 0 || i === 3 ? 0 : PI); l.rotation.y = sin(a) * .55 * v * (i % 2 ? -1 : 1); l.rotation.z = max(0, cos(a)) * .35 * v * (i % 2 ? -1 : 1); }); r.anim(t, st);
  } };
};

R.carriage = () => {
  const g = G(), horse = G(g, 0, 0, 1.35), hb = G(horse, 0, 1.0, 0), W = '#fbf3ea', mane = '#ff8fb8';
  hb.add(blob([ell([0, 0, 0], [.3, .31, .62], W), sph([0, .03, .42], .29, W, { k: .15 }), sph([0, .03, -.42], .31, W, { k: .15 }), cap([0, .12, .5], [0, .62, .82], .21, .14, W, { k: .18 })], .045));
  const hd = G(hb, 0, .68, .84); const mp = [ell([0, .04, .04], [.17, .18, .2], W), cap([0, 0, .1], [0, -.15, .4], .14, .11, W, { k: .08 }), ell([0, -.17, .46], [.115, .1, .09], '#f3b9a8', { k: .05 }), ...mirror((s) => [cap([s * .1, .17, -.03], [s * .13, .36, -.04], .06, .015, W, { k: .04 })])];
  hd.add(blob(mp, .034)); [-1, 1].forEach((s) => eye(hd, s * .145, .06, .13, .065, [s * .7, 0, 1]));
  const mn = []; for (let i = 0; i < 7; i++) mn.push(sph([sin(i * 2) * .03, .92 - i * .115, .72 - i * .075], .12 - i * .004, mane, { k: .05 })); mn.push(sph([0, .98, .9], .1, mane, { k: .06 })); hb.add(blob(mn, .036));
  const plume = G(hd, 0, .24, 0); plume.add(blob([cap([0, 0, 0], [0, .3, -.06], .03, .09, '#7c4dff'), sph([0, .38, -.12], .11, '#b388ff', { k: .07 })], .035));
  const tl = G(hb, 0, .16, -.68); tl.add(blob([cap([0, 0, 0], [0, -.1, -.25], .08, .13, mane), cap([0, -.1, -.25], [0, -.5, -.36], .14, .04, mane, { k: .1 })], .042));
  const foot = (y) => [cap([0, y + .13, 0], [0, y + .05, .02], .09, .11, '#5b4636', { k: .02 })];
  const legs = [[1, .4], [-1, .4], [1, -.4], [-1, -.4]].map(([s, z]) => leg2(hb, s * .17, .98, z, { split: .48, r: [.14, .085, .07], col: W, foot }));
  // harness
  for (const z of [.34, -.2]) { const m = mesh(new THREE.TorusGeometry(.325, .028, 8, 26), M.red, hb, 0, .0, z); m.scale.set(1, 1.02, 1); }
  // carriage: golden shell on big wheels
  const car = G(g, 0, 0, -1.0), cb = G(car, 0, 0, 0);
  const shell = (x, y, z) => pt(pt('#5b2a86', '#ffc53d', sin(Math.atan2(x / .66, z / .78) * 8) - .75, .35), '#ffc53d', y - 1.17);
  cb.add(blob([ell([0, .92, 0], [.66, .5, .78], shell), ell([0, 1.22, .08], [.53, .46, .62], '#e8487f', { cut: true, k: .06 }), ell([0, 1.42, .0], [.9, .24, 1.1], '#ffc53d', { cut: true, k: .04 }), ell([0, 1.25, -.66], [.46, .42, .12], shell, { k: .08 }), box([0, .98, -.2], [.42, .1, .26], .06, '#e8487f', { k: .05 })], .05));
  [-1, 1].forEach((s) => { const l = mesh(SG, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, .6) }), cb, s * .5, 1.35, .62); l.scale.setScalar(.085); pole([s * .5, 1.0, .58], [s * .5, 1.3, .62], .02, M.gold, cb); });
  const wheels = []; for (const [s, z, r] of [[1, -.58, .55], [-1, -.58, .55], [1, .62, .4], [-1, .62, .4]]) {
    const w = G(car, s * .78, r, z), gs = [new THREE.TorusGeometry(r - .05, .05, 10, 30).rotateY(PI / 2), new THREE.CylinderGeometry(.09, .09, .14, 12).rotateZ(PI / 2)]; for (let i = 0; i < 5; i++) gs.push(new THREE.CylinderGeometry(.022, .022, r * 1.85, 6).rotateX(i / 5 * PI)); mesh(mergeGeometries(gs), M.gold, w); w.userData.r = r; wheels.push(w); }
  for (const z of [-.58, .62]) pole([-.78, z < 0 ? .55 : .4, z], [.78, z < 0 ? .55 : .4, z], .035, M.dark, car);
  [-1, 1].forEach((s) => pole([s * .37, .62, -.4], [s * .37, .95, 1.5], .03, M.gold, g));
  const r = rider(cb, 0, 1.12, -.08, { top: '#7a2bd0', sleeve: '#7a2bd0', leg: '#f3e8d2', skin: '#f6c9a4', tache: '#4a2a18', hat: hats.top, glove: '#fff', beltCol: '#ffc53d', lid: '#f6c9a4' });
  return { g, tall: 2.7, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); hb.position.y = 1 + sin(p) * .09 * v; hb.rotation.x = cos(p) * .1 * v; horse.rotation.y = -st.steer * .22; hd.rotation.x = -sin(p) * .14 * v; tl.rotation.x = .35 * v + sin(p) * .15; tl.rotation.z = sin(t * 3) * .2; plume.rotation.x = -.3 * v + sin(p) * .2 * v;
    const off = [0, .6, PI + .2, PI + .8]; legs.forEach((l, i) => { const a = p + off[i]; l.a.rotation.x = sin(a) * .75 * v; l.b.rotation.x = (i < 2 ? 1 : 1) * max(0, cos(a)) * 1.15 * v; });
    car.rotation.y += (st.steer * .16 - car.rotation.y) * .1; cb.rotation.z = sin(t * 7) * .02 * v - st.steer * .09; cb.position.y = abs(sin(t * 11)) * .03 * v; wheels.forEach((w) => { w.rotation.x += st.v * 28 * dt / w.userData.r * .45; }); r.anim(t, st);
  } };
};

R.ostrich = () => {
  const g = G(), b = G(g, 0, 1.22, 0), P = '#f4a58c';
  const fe = [ell([0, .02, 0], [.43, .4, .6], '#2a2630'), sph([0, .05, .36], .32, '#2a2630', { k: .15 })]; for (let i = 0; i < 9; i++) { const a = i / 8 * 2 - 1; fe.push(ell([a * .34, .22 - abs(a) * .12, -.62 - cos(a) * .1], [.14, .19, .17], i % 2 ? '#fff6ee' : '#f2dfd6', { k: .06 })); }
  b.add(blob(fe, .045));
  const wings = [-1, 1].map((s) => { const w = G(b, s * .38, .12, .12); w.add(blob([ell([s * .07, -.08, -.1], [.1, .24, .36], '#38323f'), ell([s * .09, -.2, -.4], [.09, .15, .2], '#fff6ee', { k: .07 }), ell([s * .1, -.28, -.12], [.08, .11, .22], '#fff6ee', { k: .05 })], .04)); return w; });
  const nk = []; let q = G(b, 0, .1, .55); for (let i = 0; i < 4; i++) { q.add(blob([cap([0, 0, 0], [0, .27, 0], .125 - i * .014, .112 - i * .014, i ? P : '#fff6ee', { k: .04 })], .035)); nk.push(q); q = G(q, 0, .26, 0); }
  q.add(blob([ell([0, .1, .05], [.17, .16, .19], P), cap([0, .06, .18], [0, .03, .38], .09, .045, '#f08a2c', { k: .03 }), cap([0, .24, 0], [0, .37, -.05], .025, .035, '#2a2630', { k: .02 }), cap([.04, .24, 0], [.1, .34, -.03], .022, .03, '#2a2630', { k: .02 }), cap([-.04, .24, 0], [-.1, .34, -.03], .022, .03, '#2a2630', { k: .02 })], .028));
  [-1, 1].forEach((s) => eye(q, s * .125, .15, .11, .095, [s * .5, 0, 1], '#e88d74'));
  const legs = [1, -1].map((s) => leg2(b, s * .2, 1.0, -.02, { y: -.18, split: .42, r: [.18, .08, .055], col: P, foot: (y) => [cap([0, y + .06, 0], [.06, y + .04, .26], .06, .045, '#e58a6f', { k: .04 }), cap([0, y + .06, 0], [-.08, y + .04, .2], .05, .04, '#e58a6f', { k: .04 })] }));
  b.add(blob([ell([0, .42, -.02], [.25, .08, .28], '#1d6fd1')], .04));
  const r = rider(b, 0, .5, -.06, { top: '#ff4f9a', stripe: '#fff', leg: '#fff', skin: '#f6cda8', hair: '#d9772b', hat: hats.jockey });
  return { g, tall: 2.9, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); b.position.y = 1.16 + abs(cos(p)) * .15 * v; b.rotation.x = .08 * v; b.rotation.z = -st.steer * .16 + sin(p) * .05 * v;
    nk.forEach((n, i) => { n.rotation.x = [.75, -.1, -.35, -.3][i] * (.55 + .45 * v) + sin(p * 2 - i * .9) * .13 * v; n.rotation.y = -st.steer * .12; n.rotation.z = sin(p - i) * .05; });
    legs.forEach((l, i) => { const a = p + i * PI; l.a.rotation.x = -.1 + sin(a) * .85 * v; l.b.rotation.x = .1 + max(0, cos(a)) * 1.25 * v; });
    wings.forEach((w, i) => { const s = i ? 1 : -1, f = st.air || st.boost ? 1.1 + sin(t * 30) * .5 : .12 + abs(sin(p)) * .18 * v; w.rotation.z = s * f; }); r.anim(t, st);
  } };
};

R.tub = () => {
  const g = G(), b = G(g, 0, .72, 0);
  const tub = (x, y) => pt('#2fb3c9', '#fffdf6', y - .3, .04);
  b.add(blob([ell([0, .34, 0], [.6, .68, 1.02], tub), box([0, .87, 0], [2, .45, 2], .02, '#fffdf6', { cut: true, k: .03 }), ell([0, .38, 0], [.53, .56, .95], '#fffdf6', { cut: true, k: .05 })], .05));
  const rim = mesh(new THREE.TorusGeometry(1, .075, 12, 48), M.white, b, 0, .42, 0); rim.rotation.x = PI / 2; rim.scale.set(.56, .96, 1);
  const w = mesh(new THREE.CircleGeometry(1, 40), M.water, b, 0, .3, 0); w.rotation.x = -PI / 2; w.scale.set(.52, .93, 1);
  const bub = new THREE.InstancedMesh(SG, M.bubble, 46), m4 = new THREE.Matrix4(); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt(i / 46), s = .07 + (i * 7 % 5) * .022; m4.makeScale(s, s, s).setPosition(cos(a) * q * .46, .34 + (i * 3 % 4) * .035, sin(a) * q * .85); bub.setMatrixAt(i, m4); } b.add(bub);
  pole([0, .38, 1.02], [0, 1.65, 1.06], .03, M.gold, b); pole([0, 1.65, 1.06], [0, 1.7, .72], .03, M.gold, b); const sh = mesh(new THREE.CylinderGeometry(.06, .17, .12, 18), M.gold, b, 0, 1.63, .7); sh.rotation.x = -.2;
  const duck = G(b, .27, .42, .52); duck.add(blob([ell([0, 0, 0], [.11, .085, .14], '#ffd21f'), sph([0, .13, .07], .085, '#ffd21f', { k: .03 }), ell([0, .12, .16], [.05, .022, .05], '#ff7a1a', { k: .01 })], .022));
  const L = '#f2a91e', legs = [[1, .68], [-1, .68], [1, -.68], [-1, -.68]].map(([s, z]) => { const a = G(b, s * .36, -.16, z); a.add(blob([sph([0, 0, 0], .19, L), cap([0, 0, 0], [s * .1, -.3, .02], .15, .1, L, { k: .06 }), ell([s * .1, -.45, .07], [.15, .11, .19], L, { k: .06 }), ...[-1, 0, 1].map((k) => sph([s * .1 + k * .09, -.48, .23], .062, '#ffd878', { k: .03 }))], .038)); return a; });
  const r = rider(b, 0, .42, -.4, { top: '#f2b48c', leg: '#f2b48c', skin: '#f2b48c', dress: true, sleeve: '#f2b48c', bare: true, tache: '#54341f', brow: '#54341f', hat: hats.shower });
  const br = G(r.arms[1], .03, -.12, .42); br.rotation.z = -.75; pole([0, 0, 0], [0, .42, .1], .025, M.wood, br); mesh(new THREE.BoxGeometry(.11, .2, .07), M.tooth, br, 0, .48, .14);
  return { g, tall: 2.5, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); b.position.y = .66 + abs(sin(p)) * .16 * v; b.rotation.x = cos(p) * .1 * v; b.rotation.z = -st.steer * .14;
    legs.forEach((l, i) => { l.rotation.x = -sin(p + (i < 2 ? 0 : PI * .9) + (i % 2) * .4) * .85 * v; }); w.position.y = .3 + sin(t * 5) * .015; w.rotation.y = st.steer * .12; duck.position.y = .43 + sin(t * 6) * .03; duck.rotation.z = sin(t * 5) * .2; duck.rotation.y = t * .6; r.anim(t, st);
  } };
};

R.kilim = () => {
  const g = G(), c = document.createElement('canvas'); c.width = 256; c.height = 384; const x = c.getContext('2d');
  x.fillStyle = '#b3202c'; x.fillRect(0, 0, 256, 384); const B = (i, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.strokeRect(i, i, 256 - 2 * i, 384 - 2 * i); }; B(8, '#1d2f6f', 16); B(22, '#ffc53d', 6); B(36, '#f6ead2', 8);
  const dia = (X, Y, r, col) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 8; i++) { x.lineTo(X - r + i * r / 8, Y - (i % 2 ? i - 1 : i) * r / 8); } x.lineTo(X + r, Y); x.lineTo(X, Y + r); x.lineTo(X - r, Y); x.fill(); };
  for (let i = 0; i < 3; i++) { const Y = 92 + i * 100; dia(128, Y, 50, '#ffc53d'); dia(128, Y, 38, '#1d2f6f'); dia(128, Y, 24, '#f6ead2'); dia(128, Y, 12, '#b3202c'); for (const s of [58, 198]) { dia(s, Y + 48, 16, '#19a0a0'); dia(s, Y, 12, '#f6ead2'); } }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const geo = new THREE.BoxGeometry(1.75, .07, 2.7, 8, 1, 22), mat = new THREE.MeshStandardMaterial({ map: tx, roughness: .95 }), side = std('#1d2f6f', .9), k = G(g), m = new THREE.Mesh(geo, [side, side, mat, mat, side, side]); m.castShadow = m.receiveShadow = true; k.add(m);
  const o = geo.attributes.position.array.slice(), tas = []; for (const e of [-1, 1]) for (let i = 0; i < 9; i++) { const t = mesh(new THREE.ConeGeometry(.035, .2, 6), M.gold, k); t.userData = { e, x: (i / 8 - .5) * 1.62 }; tas.push(t); }
  const wave = (X, Z, t, v) => .95 + sin(Z * 2.3 - t * 7) * (.07 + .05 * v) * (.5 + abs(Z) * .55) + X * X * .07 + max(0, Z - .8) ** 2 * .5;
  const cu = G(k); cu.add(blob([ell([0, 0, 0], [.42, .13, .4], '#19a0a0')], .05));
  const r = rider(k, 0, 0, -.1, { top: '#34323f', leg: '#34323f', dress: true, skin: '#f0c39c', scarf: (x, y, z) => pt('#34323f', '#e8487f', sin(x * 24) * sin(y * 24) * cos(z * 24) - .5, .2), brow: '#e9e4dc', lid: '#f0c39c' });
  const pin = G(r.arms[0], .0, -.1, .42); pin.rotation.z = .55; const _p = 0, ro = mesh(new THREE.CapsuleGeometry(.065, .36, 6, 12), new THREE.MeshStandardMaterial({ color: '#d9a662', roughness: .6 }), pin, 0, .16, .06); ro.rotation.x = .3; pole([0, -.1, -.02], [0, .42, .14], .03, M.wood, pin);
  return { g, hover: true, tall: 2.3, anim(t, dt, st) {
    const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = o[i + 1] + wave(o[i], o[i + 2], t, st.v); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    tas.forEach((q) => { const z = q.userData.e * 1.43; q.position.set(q.userData.x, wave(q.userData.x, q.userData.e * 1.35, t, st.v) - .02, z); q.rotation.x = q.userData.e * -(PI / 2) + (q.userData.e < 0 ? sin(t * 9 + q.userData.x * 4) * .3 : .3); });
    k.rotation.z = st.steer * -.3; k.rotation.x = -.04 - .05 * st.v; const y = wave(0, -.1, t, st.v); cu.position.y = y + .1; cu.position.z = -.1; r.g.position.y = y + .22; r.anim(t, st);
  } };
};

R.snail = () => {
  const g = G(), b = G(g), S = '#f7c08a', D = '#e79a62';
  const foot = blob([ell([0, .2, 0], [.46, .22, 1.2], S), ell([0, .12, 0], [.54, .12, 1.3], D, { k: .06 }), cap([0, .25, .75], [0, .72, 1.12], .28, .23, S, { k: .2 })], .05); b.add(foot);
  const hd = G(b, 0, .82, 1.14); hd.add(blob([ell([0, 0, .04], [.29, .25, .28], S), ell([0, -.1, .3], [.12, .025, .05], '#a33d2d', { k: .02 }), ...mirror((s) => [sph([s * .19, -.04, .22], .06, '#f58b74', { k: .05 })])], .036));
  const st2 = [-1, 1].map((s) => { const a = G(hd, s * .13, .15, .04); a.add(blob([cap([0, 0, 0], [s * .06, .38, .02], .065, .05, S)], .03)); eye(a, s * .065, .48, .03, .125, [0, 0, 1], D); return a; });
  const sh = G(b, 0, .95, -.25), pr = []; for (let i = 0; i <= 34; i++) { const f = i / 34, a = f * PI * 4.3 + .6, q = .06 + f ** 1.25 * .62, rr = .09 + f * .27, c = pt('#d6457a', '#ffd166', sin(i * .9), .8); pr.push(ell([0, sin(a) * q, -cos(a) * q], [rr * 1.25 + (1 - f) * .22, rr, rr], () => c, { k: .07 })); } sh.add(blob(pr, .05));
  const rk = [-1, 1].map((s) => { const q = G(sh, s * .62, -.14, -.15); const m = mesh(new THREE.CapsuleGeometry(.15, .62, 8, 18), M.red, q); m.rotation.x = PI / 2; const n = mesh(new THREE.CylinderGeometry(.11, .18, .16, 16, 1, true), M.steel, q, 0, 0, -.5); n.rotation.x = PI / 2; for (let i = 0; i < 3; i++) { const f = mesh(new THREE.BoxGeometry(.03, .22, .24), M.white, q, cos(i * 2.1 + .5) * .17, sin(i * 2.1 + .5) * .17, -.3); f.rotation.z = i * 2.1 + .5 - PI / 2; } const fl = new THREE.Mesh(new THREE.ConeGeometry(.12, .8, 12), M.flame); fl.rotation.x = -PI / 2; fl.position.z = -.95; q.add(fl); return fl; });
  const r = rider(sh, 0, .92, .08, { top: '#ff8a1e', leg: '#26364a', skin: '#8a5536', hat: hats.helmet, bag: '#1aa6b7', blush: '#a8573f' });
  return { g, tall: 2.8, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); foot.scale.set(1 - sin(p) * .05 * v, 1 + sin(p) * .07 * v, 1 + sin(p) * .07 * v); hd.position.z = 1.14 + sin(p) * .08 * v; sh.rotation.z = -st.steer * .16 + sin(p * .5) * .04; sh.rotation.x = sin(p + 1) * .05 * v;
    st2.forEach((s, i) => { s.rotation.x = -.35 * v + sin(t * 8 + i) * .12; s.rotation.z = sin(t * 5 + i * 2) * .1 + st.steer * .25; }); rk.forEach((f) => { const l = (st.v < .05 ? .01 : .45 + v * .5 + (st.boost ? 1.1 : 0)) * (.85 + Math.random() * .3); f.scale.set(1, l, 1); f.position.z = -.57 - .4 * l; }); r.anim(t, st);
  } };
};

R.octopus = () => {
  const g = G(), b = G(g, 0, .85, 0), A = '#ef5a4a', Bc = '#ffb199';
  const sp = (x, y, z) => pt(A, '#c23a3a', y > .3 ? sin(x * 11) * sin(z * 11 + 1) * sin(y * 10) - .35 : -1, .25);
  b.add(blob([ell([0, .42, -.12], [.58, .58, .64], sp), ell([0, .02, .04], [.5, .3, .5], A, { k: .18 }), ell([0, .03, .5], [.12, .07, .08], '#a5302c', { k: .05 })], .05));
  [-1, 1].forEach((s) => eye(b, s * .26, .36, .4, .17, [s * .1, 0, 1], '#c23a3a'));
  const ten = []; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2, q0 = G(b, sin(a) * .36, -.08, cos(a) * .36); q0.rotation.y = a; const ch = []; let q = q0, rs = [.17, .14, .105, .075, .045]; for (let k = 0; k < 4; k++) { const j = G(q); j.add(blob([cap([0, 0, 0], [0, 0, .36], rs[k], rs[k + 1], (x, y) => pt(A, Bc, -rs[k] * .35 - y, .04), { k: .03 })], .036)); ch.push(j); q = G(j, 0, 0, .34); } ten.push(ch); }
  const r = rider(b, 0, 1.06, -.14, { top: '#fff', stripe: '#1c4f9c', leg: '#16305c', skin: '#e9a67c', beard: '#f5f1ea', hat: hats.captain, smile: false });
  return { g, tall: 2.8, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); b.position.y = .82 + sin(p * 2) * .07 * v + sin(t * 2) * .02; b.rotation.x = .1 * v; b.rotation.z = -st.steer * .2; b.scale.set(1 - sin(p * 2) * .03, 1 + sin(p * 2) * .04, 1 - sin(p * 2) * .03);
    ten.forEach((c, i) => { const a = p + i * PI * .75; c[0].rotation.x = .25 + sin(a) * .3 * v; c[0].rotation.y = cos(a) * .4 * v; c[1].rotation.x = .75 + sin(a - .7) * .3 * v; c[2].rotation.x = -.35 + sin(a - 1.4) * .4 * v; c[3].rotation.x = -.75 + sin(a - 2) * .45 * v; }); r.anim(t, st);
  } };
};

R.trolley = () => {
  const g = G(), b = G(g, 0, .55, 0), W = []; const wire = (a, c, r = .014) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...c), q = new THREE.CylinderGeometry(r, r, A.distanceTo(B), 5); q.applyMatrix4(new THREE.Matrix4().compose(A.clone().lerp(B, .5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new THREE.Vector3(1, 1, 1))); W.push(q); };
  const P = (x, y, z) => [x * (.42 + y * .13) * (z > 0 ? .9 : 1), y * .68, z * .82 + (z > 0 ? y * .14 : -y * .08)];
  for (let i = 0; i <= 4; i++) { const y = i / 4, r = i === 4 ? .032 : .014; wire(P(-1, y, -1), P(1, y, -1), r); wire(P(-1, y, 1), P(1, y, 1), r); wire(P(-1, y, -1), P(-1, y, 1), r); wire(P(1, y, -1), P(1, y, 1), r); }
  const L = (a, c, f) => a.map((v, i) => v + (c[i] - v) * f); for (let i = 0; i <= 10; i++) { const f = i / 10; for (const s of [-1, 1]) wire(L(P(s, 0, -1), P(s, 0, 1), f), L(P(s, 1, -1), P(s, 1, 1), f)); wire(L(P(-1, 0, -1), P(-1, 0, 1), f), L(P(1, 0, -1), P(1, 0, 1), f)); if (i < 7) for (const z of [-1, 1]) wire(L(P(-1, 0, z), P(1, 0, z), i / 6), L(P(-1, 1, z), P(1, 1, z), i / 6)); }
  for (const s of [-1, 1]) { wire([s * .42, -.3, -.75], [s * .52, .95, -1.02], .028); wire([s * .42, -.3, -.75], [s * .36, -.3, .85], .028); } mesh(mergeGeometries(W), M.steel, b);
  const hn = mesh(new THREE.CapsuleGeometry(.05, .98, 6, 12), M.red, b, 0, .95, -1.02); hn.rotation.z = PI / 2;
  const wh = [[1, .78], [-1, .78], [1, -.7], [-1, -.7]].map(([s, z]) => { const w = G(g, s * .38, .14, z), q = mesh(new THREE.TorusGeometry(.1, .05, 8, 18), M.dark, w); q.rotation.y = PI / 2; return w; });
  // the engine: a fire extinguisher
  const ex = G(b, 0, .12, -1.06), c = mesh(new THREE.CapsuleGeometry(.15, .45, 8, 18), M.red, ex); c.rotation.x = PI / 2; const nz = mesh(new THREE.CylinderGeometry(.13, .05, .24, 14, 1, true), M.dark, ex, 0, 0, -.48); nz.rotation.x = PI / 2;
  // the goat
  const gt = G(b, 0, .16, 0), F = '#f5efe4', br = '#a9713f'; gt.add(blob([ell([0, .42, -.08], [.3, .3, .52], (x, y, z) => pt(F, br, -.12 - z)), cap([0, .5, .3], [0, .86, .48], .2, .15, F, { k: .12 }), ...mirror((s) => [cap([s * .17, .3, .26], [s * .18, .02, .3], .1, .07, F, { k: .05 }), cap([s * .17, .3, -.4], [s * .18, .02, -.4], .1, .07, br, { k: .05 })]), cap([0, .6, -.55], [0, .78, -.68], .07, .05, F, { k: .05 })], .042));
  const hd = G(gt, 0, .95, .5); hd.add(blob([ell([0, .05, .02], [.2, .2, .21], F), cap([0, .02, .12], [0, -.08, .34], .15, .115, F, { k: .08 }), ell([0, -.05, .43], [.085, .06, .05], '#e79a8a', { k: .03 }), cap([0, -.17, .3], [0, -.4, .32], .075, .015, '#d9cdb8', { k: .05 })], .032));
  const ears = [-1, 1].map((s) => { const e = G(hd, s * .17, .09, -.02); e.add(blob([ell([s * .13, -.05, 0], [.16, .065, .05], br, { rot: [0, 0, s * -.4] })], .028)); return e; });
  hd.add(blob(mirror((s) => [0, 1, 2, 3].map((i) => cap([s * (.08 + i * .03), .2 + i * .11 - i * i * .012, -.02 - i * i * .025], [s * (.11 + i * .03), .31 + i * .1 - (i + 1) ** 2 * .012, -.02 - (i + 1) ** 2 * .025], .052 - i * .009, .043 - i * .009, '#6b4a2e', { k: .02 }))), .026));
  // goat's aviator goggles
  [-1, 1].forEach((s) => { eye(hd, s * .12, .1, .17, .085, [s * .5, 0, 1]); const t = mesh(new THREE.TorusGeometry(.098, .022, 8, 22), M.gold, hd, s * .125, .1, .2); t.rotation.y = s * .35; });
  const sc = G(gt, 0, .72, .36), ring = mesh(new THREE.TorusGeometry(.19, .065, 10, 22), M.red, sc); ring.rotation.x = PI / 2 - .5; const fly = G(sc, 0, .02, -.2), fg = new THREE.BoxGeometry(.2, .03, .75, 1, 1, 8); fg.translate(0, 0, -.37); const fo = fg.attributes.position.array.slice(); mesh(fg, M.red, fly);
  return { g, tall: 2.3, anim(t, dt, st) {
    const v = min(1.3, st.v), j = sin(t * 47) * .012 * v; b.position.y = .55 + j; b.rotation.z = -st.steer * .1 + sin(t * 31) * .012 * v; gt.rotation.z = -st.steer * .14; gt.position.y = .16 + abs(sin(t * 6)) * .05 * v; hd.rotation.x = sin(t * 6) * .12 + (st.mood > 0 || st.boost ? -.45 : 0); hd.rotation.y = -st.steer * .4; ears.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * (.2 + sin(t * 13 + i) * .3 * v); e.rotation.y = (i ? -1 : 1) * .5 * v; });
    wh.forEach((w, i) => { w.rotation.x += st.v * 90 * dt; w.rotation.z = i === 1 ? sin(t * 40) * .35 * v : 0; }); const a = fg.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] = fo[i + 1] + sin(fo[i + 2] * 7 + t * 16) * .1 * -fo[i + 2] * min(1, v + .2) + fo[i + 2] * .5 * (1 - min(1, v)); } fg.attributes.position.needsUpdate = true;
  } };
};

// Kevin, a donkey: ice-cream cone on elastic, wool mane, cardboard wings
R.unicorn = () => {
  const g = G(), b = G(g, 0, .9, 0), F = '#8f8a9c', C = '#efe4d6', RB = ['#ff4d5e', '#ff9a2e', '#ffd93b', '#54cf5a', '#35b4f2', '#a86bf0'];
  const coat = (x, y, z) => pt(F, C, -.14 - y, .12);
  b.add(blob([ell([0, -.02, 0], [.35, .35, .58], coat), sph([0, .02, .36], .3, coat, { k: .14 }), sph([0, .03, -.36], .33, coat, { k: .14 }), cap([0, .12, .42], [0, .5, .68], .22, .165, F, { k: .16 })], .042));
  const hd = G(b, 0, .6, .74); hd.add(blob([ell([0, .05, 0], [.22, .22, .23], F), cap([0, 0, .12], [0, -.14, .42], .17, .15, (x, y, z) => pt(F, C, z - .25, .06), { k: .09 }), ...mirror((s) => [ell([s * .07, -.1, .57], [.026, .034, .02], '#5d4a52', { k: .01 })]), ell([0, -.22, .5], [.1, .016, .05], '#5d4a52', { k: .01 })], .03));
  const ears = [-1, 1].map((s) => { const e = G(hd, s * .14, .2, -.06); e.add(blob([ell([s * .04, .24, 0], [.085, .27, .05], F), ell([s * .04, .23, .035], [.05, .2, .03], '#f0a9b4', { k: .01 })], .026)); return e; });
  [-1, 1].forEach((s) => eye(hd, s * .135, .1, .155, .088, [s * .35, -.15, 1], '#77728a'));
  // the horn
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#e9a64f'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#a9642a'; x.lineWidth = 7; for (const [p, q] of [[0, 64], [64, 0]]) { x.beginPath(); x.moveTo(p, 0); x.lineTo(q, 64); x.stroke(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 4);
  const horn = G(hd, 0, .25, .1); horn.rotation.set(.42, 0, -.1); mesh(new THREE.ConeGeometry(.115, .52, 20), new THREE.MeshStandardMaterial({ map: tx, roughness: .7 }), horn, 0, .31, 0);
  horn.add(blob([ell([0, .03, 0], [.15, .075, .145], '#ff9cc4'), cap([.05, .02, .1], [.06, -.1, .16], .04, .032, '#ff9cc4', { k: .03 }), cap([-.06, .02, .1], [-.07, -.05, .14], .036, .03, '#ff9cc4', { k: .03 })], .022));
  const el = mesh(new THREE.TorusGeometry(.232, .011, 6, 32), std('#fff', .6), hd, 0, .03, .07); el.scale.y = 1.12; el.rotation.x = -.12;
  // wool mane and tail
  const mn = []; for (let i = 0; i < 12; i++) { const k = i / 11; mn.push(sph([(i % 2 ? .06 : -.06), .86 - k * .62, .6 - k * .4], .105, RB[i >> 1], { k: .012 })); } mn.push(sph([.05, .9, .74], .085, RB[0], { k: .012 }), sph([-.05, .92, .7], .085, RB[5], { k: .012 })); b.add(blob(mn, .03));
  const tl = G(b, 0, .16, -.64); tl.add(blob([cap([0, 0, 0], [0, -.06, -.2], .045, .04, F), ...RB.map((q, i) => { const a = i / 6 * PI * 2; return cap([cos(a) * .04, -.07, -.21 + sin(a) * .04], [cos(a) * .12, -.56, -.36 + sin(a) * .1], .06, .035, q, { k: .01 }); })], .03));
  // the wings: a removals box
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const y = c2.getContext('2d'); y.fillStyle = '#cf9d62'; y.fillRect(0, 0, 128, 128); y.fillStyle = '#bd8a50'; for (let i = 0; i < 128; i += 8) y.fillRect(i, 0, 2, 128); y.fillStyle = '#7a3f1f'; for (const q of [34, 78]) { y.fillRect(q, 52, 12, 42); y.beginPath(); y.moveTo(q - 10, 54); y.lineTo(q + 6, 28); y.lineTo(q + 22, 54); y.fill(); } y.fillRect(22, 100, 84, 7); const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(1.45, 1.45); t2.offset.set(.02, .02);
  const sh = new THREE.Shape(); [[0, 0], [.12, .42], [.34, .66], [.74, .74], [.68, .56], [.8, .5], [.66, .36], [.72, .24], [.52, .16], [.5, .02], [.28, .02], [.2, -.08]].forEach((q, i) => (i ? sh.lineTo(...q) : sh.moveTo(...q)));
  const wg = new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }), card = new THREE.MeshStandardMaterial({ map: t2, roughness: .9, side: THREE.DoubleSide });
  const wings = [-1, 1].map((s) => { const w = G(b, s * .3, .16, .2), m = mesh(wg, card, w); m.rotation.y = PI / 2; const t = mesh(new THREE.BoxGeometry(.05, .1, .3), std('#dfe6ea', .25), w, 0, .04, -.1); t.rotation.x = .3; return w; });
  const legs = [[1, .34], [-1, .34], [1, -.34], [-1, -.34]].map(([s, z]) => leg2(b, s * .19, .88, z, { split: .46, r: [.14, .09, .08], col: F, col2: C, foot: (q) => [cap([0, q + .12, 0], [0, q + .05, .02], .095, .115, '#ff7ab8', { k: .02 })] }));
  b.add(blob([ell([0, .33, -.1], [.27, .07, .28], '#7c4dff')], .04));
  const r = rider(b, 0, .43, -.16, { top: '#ff6fb5', sleeve: '#ffd3e8', bare: true, leg: '#ffa9d4', dress: true, skin: '#f7cfae', hair: '#7a4220', hat: hats.paper }); r.g.scale.setScalar(.8);
  r.b.add(blob(mirror((s) => [cap([s * .2, .02, .26], [s * .36, -.2, .36], .08, .07, '#fff', { k: .02 }), ell([s * .38, -.28, .42], [.085, .07, .14], '#e8452f', { k: .02 })]), .03));
  const wd = G(r.arms[1], -.03, -.12, .44), st5 = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? .07 : .16; st5[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } pole([0, -.1, 0], [.34, .3, .12], .016, M.white, wd); mesh(new THREE.ExtrudeGeometry(st5, { depth: .03, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), M.gold, wd, .4, .4, .12);
  const sc = r.g.scale.x, an = r.anim;
  return { g, tall: 2.7, anim(t, dt, st) {
    const p = st.phase, v = min(1, st.v); b.position.y = .9 + sin(p) * .08 * v; b.rotation.x = cos(p) * .09 * v; b.rotation.z = -st.steer * .12; hd.rotation.x = .06 - sin(p) * .13 * v; hd.rotation.y = -st.steer * .3; horn.rotation.z = -.1 + sin(p * 2) * .09 * v; tl.rotation.x = .5 * v + sin(p) * .15; tl.rotation.z = sin(t * 3) * .25;
    ears.forEach((e, i) => { const s = i ? -1 : 1; e.rotation.z = s * (.3 + sin(p + i) * .16 * v + (st.spin ? .7 : 0)); e.rotation.x = -.5 * v + sin(p * 2 + i) * .14 * v; });
    wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.z = s * (st.air || st.boost ? .9 + sin(t * 26) * .55 : .42 + sin(p) * .1 * v); });
    const off = [0, .6, PI + .2, PI + .8]; legs.forEach((l, i) => { const a = p + off[i]; l.a.rotation.x = sin(a) * .75 * v; l.b.rotation.x = max(0, cos(a)) * 1.1 * v; });
    an(t, st); r.g.scale.y *= sc;
  } };
};

// Tapsaki, a little girl's favourite teddy (made from a photo with Tripo, cut down in Blender), surfing on a tapsi: Yiayia's round baking tray
let bear = null, teddy = null; const plush = () => bear ||= import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url('models/tapsaki.glb'))).then((f) => { let m = null; f.scene.traverse((o) => { if (o.isMesh) m = o; }); const q = m.material; q.roughness = .95; q.metalness = 0; q.color.setRGB(1.3, 1.27, 1.2); q.normalScale?.set(.45, .45); q.emissive.set('#4a4438'); q.emissiveIntensity = .5; return (teddy = m); }).catch(() => null);
// Maurice, a very large tuxedo cat (from his owner's photos: Qwen-Image-Edit made him a cartoon, TRELLIS made him 3D, Blender cut him down)
let cat = null, kitty = null; const puss = () => cat ||= import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url('models/maurice.glb'))).then((f) => { let m = null; f.scene.traverse((o) => { if (o.isMesh) m = o; }); const q = m.material; q.roughness = .55; q.metalness = 0; return (kitty = m); }).catch(() => null);
export const ridesReady = Promise.all([plush(), puss()]);
R.tapsaki = () => {
  const g = G(), tray = G(g, 0, .1, 0), b = G(tray, 0, .1, 0), add = (m) => { if (!m) return; const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; b.add(c); }; if (teddy) add(teddy); else plush().then(add);
  // the tapsi: hammered aluminium, a rolled rim, two little handles and the brown ring of forty years of pastitsio
  const al = new THREE.MeshStandardMaterial({ color: '#d4d8dc', roughness: .3, metalness: .85 }), r = 1.05;
  const pan = lathe([[0, -.06], [r - .12, -.06], [r - .02, -.03], [r + .06, .1], [r + .1, .14], [r + .04, .15], [r - .04, .04], [r - .14, 0], [0, 0]], al, tray, 48); pan.receiveShadow = true;
  const rim = mesh(new THREE.TorusGeometry(r + .08, .035, 8, 48), al, tray, 0, .145, 0); rim.rotation.x = PI / 2;
  [-1, 1].forEach((s) => { const h = mesh(new THREE.TorusGeometry(.12, .025, 6, 16, PI), al, tray, s * (r + .14), .12, 0); h.rotation.set(PI / 2, 0, s * PI / 2); });
  const crust = mesh(new THREE.RingGeometry(r - .36, r - .12, 48), new THREE.MeshStandardMaterial({ color: '#8a5a2a', roughness: .8, transparent: true, opacity: .55, depthWrite: false }), tray, 0, .005, 0); crust.rotation.x = -PI / 2;
  return { g, tall: 2.2, anim(t, dt, st) {
    const v = min(1.3, st.v), p = st.phase;
    tray.rotation.y = sin(t * 2.3) * .12 * v + (st.spin ? t * 16 : 0) - st.steer * .25; tray.rotation.z = -st.steer * .12 + sin(t * 31) * .012 * v; tray.rotation.x = sin(t * 27) * .01 * v + (st.air ? -.15 : 0); tray.position.y = .1 + abs(sin(t * 19)) * .02 * v;
    b.rotation.z = sin(p * .5) * .1 * v - st.steer * .22; b.rotation.y = st.steer * .3 - tray.rotation.y * .6; b.rotation.x = (st.boost ? .18 : .06 * v) + (st.air ? -.25 : 0); const sq = st.mood > 0 || st.air ? abs(sin(t * 12)) * .06 : 0; b.scale.set(1.15 * (1 + sq), 1.15 * (1 - sq + sin(p) * .02 * v), 1.15 * (1 + sq)); b.position.y = .1 + sq * .4;
  } };
};

// Maurice's motorbike: a cherry-red retro bike, fat tyres, chrome, two exhausts that flame on boost
R.maurice = () => {
  const g = G(), all = G(g), rear = G(all, 0, .4, -.9), bike = G(rear, 0, -.4, .9), paint = new THREE.MeshPhysicalMaterial({ color: '#d8262c', roughness: .28, clearcoat: 1 }), tyre = new THREE.MeshStandardMaterial({ color: '#1f1c1c', roughness: .85 }), lth = new THREE.MeshStandardMaterial({ color: '#3a2418', roughness: .65 });
  const wheel = (z) => { const w = G(bike, 0, .4, z); const t = mesh(new THREE.TorusGeometry(.3, .11, 12, 30), tyre, w); t.rotation.y = PI / 2; const rim = mesh(new THREE.TorusGeometry(.2, .025, 8, 26), M.steel, w); rim.rotation.y = PI / 2; const hub = mesh(new THREE.CylinderGeometry(.08, .08, .2, 14), M.steel, w); hub.rotation.z = PI / 2; for (let i = 0; i < 8; i++) { const sp = mesh(new THREE.BoxGeometry(.014, .014, .4), M.steel, w); sp.rotation.x = i * PI / 8; } return w; };
  const wh = [wheel(.95), wheel(-.9)];
  const fender = (z, a0) => { const f = mesh(new THREE.TorusGeometry(.43, .07, 8, 20, PI * .55), paint, bike, 0, .4, z); f.rotation.set(0, PI / 2, a0); f.scale.set(1, 1, 1.9); };
  fender(.95, PI * .2); fender(-.9, PI * .25);
  [-1, 1].forEach((s) => { pole([s * .13, .4, .95], [s * .11, 1.08, .66], .035, M.steel, bike); pole([s * .12, .4, -.9], [s * .1, .78, -.3], .03, M.steel, bike); });
  pole([0, .5, .62], [0, .55, -.6], .055, M.steel, bike); pole([0, .78, .62], [0, .8, -.5], .045, M.steel, bike);
  const tank = mesh(SG, paint, bike, 0, .93, .36); tank.scale.set(.27, .2, .4); const stripe = mesh(SG, M.white, bike, 0, .935, .36); stripe.scale.set(.276, .055, .385);
  const eng = mesh(new THREE.BoxGeometry(.34, .32, .46), M.dark, bike, 0, .55, .12); for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(.42, .025, .4), M.steel, bike, 0, .44 + i * .075, .12);
  const seat = mesh(SG, lth, bike, 0, .86, -.32); seat.scale.set(.3, .09, .5);
  const bar = pole([-.44, 1.16, .6], [.44, 1.16, .6], .03, M.steel, bike); [-1, 1].forEach((s) => { pole([s * .44, 1.16, .6], [s * .58, 1.16, .55], .045, M.dark, bike); pole([s * .3, 1.16, .6], [s * .36, 1.25, .66], .015, M.steel, bike); });
  const lamp = mesh(new THREE.CylinderGeometry(.15, .12, .14, 18), M.steel, bike, 0, 1.0, .86); lamp.rotation.x = PI / 2; const lens = mesh(new THREE.CircleGeometry(.13, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2, 1.4) }), bike, 0, 1.0, .935);
  const fl = [-1, 1].map((s) => { pole([s * .2, .45, .2], [s * .25, .55, -1.02], .05, M.steel, bike); const tip = mesh(new THREE.CylinderGeometry(.07, .06, .12, 12), M.dark, bike, s * .25, .55, -1.05); tip.rotation.x = PI / 2; const f = new THREE.Mesh(new THREE.ConeGeometry(.07, .6, 10), M.flame); f.rotation.x = -PI / 2; f.position.set(s * .25, .55, -1.3); bike.add(f); return f; });
  const plate = mesh(new THREE.BoxGeometry(.3, .16, .02), M.white, bike, 0, .78, -1.2); plate.rotation.x = -.2;
  all.scale.setScalar(1.2);
  // Maurice, the biggest rider in the game
  const C = 1.45, body = G(bike, 0, .82, -.34); body.scale.setScalar(C); const add = (m) => { if (!m) return; const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; body.add(c); }; if (kitty) add(kitty); else puss().then(add);
  return { g, tall: 3, anim(t, dt, st) {
    const v = min(1.3, st.v), p = st.phase; wh.forEach((w) => { w.rotation.x += st.v * 70 * dt; });
    rear.rotation.x = st.boost ? -.32 + sin(t * 9) * .04 : st.air ? -.12 : 0; bike.rotation.z = -st.steer * .28; bike.position.y = -.4 + abs(sin(t * 23)) * .015 * v;
    body.rotation.z = -st.steer * .18; body.rotation.y = st.spin ? t * 14 : st.steer * .2; body.rotation.x = (st.boost ? .2 : .05 * v); const sq = st.mood > 0 || st.air ? abs(sin(t * 12)) * .07 : sin(p) * .015 * v; body.scale.set(C * (1 + sq), C * (1 - sq), C * (1 + sq)); body.position.y = .82 + sq * .3;
    fl.forEach((f) => { const l = (st.v < .05 ? .02 : .3 + v * .4 + (st.boost ? 1.2 : 0)) * (.85 + Math.random() * .3); f.scale.set(1, l, 1); f.position.z = -1.1 - .3 * l; });
  } };
};

// speed, accel, handling, weight: 1..5
export const RIDES = [
  { id: 'croc', name: 'Snappy', who: 'and Dr. Dora Dundas', line: 'Has eaten three sat-navs. Still lost.', s: [4, 2, 3, 5], step: 'slap', gait: 11 },
  { id: 'carriage', name: 'The 8:15 Carriage', who: 'Count Alphonse, late again', line: 'One horsepower. Literally.', s: [5, 2, 2, 5], step: 'hoof', gait: 13 },
  { id: 'ostrich', name: 'Usain Beak', who: 'and Pippa', line: 'Will not be taking questions, or flight.', s: [4, 4, 3, 1], step: 'tap', gait: 13 },
  { id: 'tub', name: 'Rub-a-Dub', who: 'Mr. Stavros, mid-bath', line: 'Somebody rang the doorbell. In Athens.', s: [3, 3, 3, 4], step: 'slosh', gait: 12 },
  { id: 'kilim', name: 'Yiayia Air', who: 'Yiayia Katina', line: 'You look thin. Eat something. Then lose.', s: [3, 3, 5, 2], step: 'whoosh', gait: 5 },
  { id: 'snail', name: 'Escargo Express', who: 'Nikos from deliveries', line: 'Same-day shipping, finally.', s: [5, 1, 3, 4], step: 'rocket', gait: 9 },
  { id: 'octopus', name: 'Eight-Wheel Drive', who: 'Captain Barba Yannis', line: 'Eight legs, no licence.', s: [2, 4, 5, 3], step: 'slap', gait: 10 },
  { id: 'trolley', name: 'Goat in Aisle 5', who: 'Goat', line: 'One wheel goes its own way. So does Goat.', s: [3, 5, 3, 2], step: 'rattle', gait: 10 },
  { id: 'unicorn', name: 'Definitely a Unicorn', who: 'Zoe, six, and Kevin', line: 'Please do not lick the horn.', s: [3, 4, 4, 2], step: 'hoof', gait: 13 },
  { id: 'tapsaki', name: 'The Tapsi', who: 'Tapsaki, a very brave teddy', line: 'Still smells of moussaka.', s: [4, 3, 4, 2], step: 'rattle', gait: 6 },
  { id: 'maurice', name: 'Purr Machine', who: 'Maurice, a very large cat', line: 'Sits on keyboards. Now sits on a motorbike.', s: [5, 2, 3, 5], step: 'rocket', gait: 8 },
];
export const buildRide = (id) => R[id]();
export { M, mesh, G as group, eye, std, SG, pole, lathe };
