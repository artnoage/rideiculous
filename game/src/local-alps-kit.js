// Small helpers for the local power-ups of the Alps, Scotland and Egypt (local-alps.js, local-loch.js, local-pyramid.js).
import * as THREE from 'three';
import { rgb } from './sdf.js';
import { mesh, group, M } from './rides.js';

const { PI, sin, atan2, hypot, max, min, abs } = Math;
const base = (col, o) => ({ col: typeof col === 'function' || Array.isArray(col) ? col : rgb(col ?? '#fff'), k: o.k ?? 0.08, cut: !!o.cut });

// a rounded cylinder for blob(): centre c, radius R, half length h, edge rounding r, along the axis ax ('x', 'y' or 'z')
export function cyl(c, R, h, r, col, o = {}, ax = 'y') {
  const A = { x: 0, y: 1, z: 2 }[ax], ext = [R, R, R]; ext[A] = h;
  return { ...base(col, o), lo: c.map((v, i) => v - ext[i]), hi: c.map((v, i) => v + ext[i]),
    d(x, y, z) {
      const p = [x - c[0], y - c[1], z - c[2]], a = abs(p[A]); p[A] = 0;
      const dx = hypot(p[0], p[1], p[2]) - R + r, dy = a - h + r;
      return hypot(max(dx, 0), max(dy, 0)) + min(max(dx, dy), 0) - r;
    } };
}
// colour helpers for blob colour functions (linear rgb, like rgb())
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
// a cheap repeatable noise in 0..1
export const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

// the spilled-oil puddle of the original (race.js MK.oil), in another colour
export function puddle(color, r = 1.7, o = {}) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? .06, metalness: .05, clearcoat: 1, transparent: true, opacity: o.opacity ?? .9, polygonOffset: true, polygonOffsetFactor: -4 }));
  const p = m.geometry.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = atan2(p.getY(i), p.getX(i)), k = 1 + sin(a * 3 + (o.seed || 0)) * .13 + sin(a * 5 + 1) * .09; p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  m.rotation.x = -PI / 2; m.position.y = .1; m.receiveShadow = true; return m;
}
// the self-driving vehicle's wheels: race.js spins userData.wh with rotateY, so each one is a cylinder turned onto the x axis
export function wheels(g, at, r = .48, mat = M.dark, w = .2) {
  const geo = new THREE.CylinderGeometry(r, r, w, 20);
  g.userData.wh = at.map(([x, z, y]) => { const m = mesh(geo, mat, g, x, y ?? r, z); m.rotation.z = PI / 2; return m; });
  return g.userData.wh;
}
// a model turned and lifted for its HUD photograph
export const pose = (f, rot = [0, 0, 0], pos = [0, 0, 0], s = 1) => () => { const g = group(), m = f(); m.rotation.set(...rot); m.position.set(...pos); m.scale.multiplyScalar(s); g.add(m); return g; };
// a flat lightning bolt (the shape of the Greek Zeus icon), height about 1.4
export function bolt(p, x, y, z, s = 1, rz = -.1) {
  const sh = new THREE.Shape(); [[.1, 1.4], [-.45, .55], [-.08, .55], [-.3, -.1], [.45, .8], [.08, .8], [.42, 1.4]].forEach((q, i) => (i ? sh.lineTo(...q) : sh.moveTo(...q)));
  const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#ffd21f', emissive: '#ff9a00', emissiveIntensity: .55, roughness: .3 }), p, x, y, z);
  m.scale.setScalar(s); m.rotation.z = rz; return m;
}
