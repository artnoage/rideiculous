// Models made from code: smooth-blended distance fields, meshed once at load (surface nets).
import { LOW } from './quality.js';
import * as THREE from 'three';

const tmpC = new THREE.Color();
export const rgb = (hex) => { tmpC.set(hex); return [tmpC.r, tmpC.g, tmpC.b]; };

function rotInv(r) { // euler -> inverse rotation matrix rows
  if (!r) return null;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(r[0], r[1], r[2])).transpose().elements;
  return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
}

// ---- primitives. Every primitive: {d(x,y,z), lo, hi, col, k, cut}
export function ell(c, r, col, o = {}) {
  const [cx, cy, cz] = c, [a, b, e] = r, R = rotInv(o.rot), m = Math.max(a, b, e);
  const ext = R ? [m, m, m] : r;
  return { ...base(col, o), lo: c.map((v, i) => v - ext[i]), hi: c.map((v, i) => v + ext[i]),
    d(x, y, z) {
      x -= cx; y -= cy; z -= cz;
      if (R) { const X = R[0] * x + R[1] * y + R[2] * z, Y = R[3] * x + R[4] * y + R[5] * z; z = R[6] * x + R[7] * y + R[8] * z; x = X; y = Y; }
      const p = x / a, q = y / b, s = z / e, k0 = Math.sqrt(p * p + q * q + s * s);
      const u = p / a, v = q / b, w = s / e, k1 = Math.sqrt(u * u + v * v + w * w);
      return k1 < 1e-6 ? -Math.min(a, b, e) : k0 * (k0 - 1) / k1;
    } };
}
export const sph = (c, r, col, o) => ell(c, [r, r, r], col, o);
export function cap(a, b, ra, rb, col, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz || 1e-9, m = Math.max(ra, rb);
  return { ...base(col, o), lo: a.map((v, i) => Math.min(v, b[i]) - m), hi: a.map((v, i) => Math.max(v, b[i]) + m),
    d(x, y, z) {
      x -= a[0]; y -= a[1]; z -= a[2];
      let t = (x * dx + y * dy + z * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      x -= dx * t; y -= dy * t; z -= dz * t;
      return Math.sqrt(x * x + y * y + z * z) - (ra + (rb - ra) * t);
    } };
}
export function box(c, h, r, col, o = {}) {
  const R = rotInv(o.rot), m = Math.hypot(...h), ext = R ? [m, m, m] : h;
  return { ...base(col, o), lo: c.map((v, i) => v - ext[i]), hi: c.map((v, i) => v + ext[i]),
    d(x, y, z) {
      x -= c[0]; y -= c[1]; z -= c[2];
      if (R) { const X = R[0] * x + R[1] * y + R[2] * z, Y = R[3] * x + R[4] * y + R[5] * z; z = R[6] * x + R[7] * y + R[8] * z; x = X; y = Y; }
      const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, e = Math.abs(z) - h[2] + r;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - r;
    } };
}
function base(col, o) { return { col: typeof col === 'function' || Array.isArray(col) ? col : rgb(col ?? '#fff'), k: o.k ?? 0.08, cut: !!o.cut }; }

const C = [1, 1, 1];
function evalField(prims, x, y, z, wantCol) {
  let d = 1e9;
  for (let i = 0; i < prims.length; i++) {
    const p = prims[i], e = p.d(x, y, z), k = p.k;
    if (p.cut) { // smooth subtraction
      const h = Math.max(0, Math.min(1, 0.5 - 0.5 * (d + e) / k));
      d = d + (-e - d) * h + k * h * (1 - h);
      if (wantCol && h > 0.5) { const c = typeof p.col === 'function' ? p.col(x, y, z) : p.col; C[0] = c[0]; C[1] = c[1]; C[2] = c[2]; }
      continue;
    }
    if (d > 1e8) { d = e; if (wantCol) { const c = typeof p.col === 'function' ? p.col(x, y, z) : p.col; C[0] = c[0]; C[1] = c[1]; C[2] = c[2]; } continue; }
    const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (d - e) / k));
    if (wantCol && h > 0) {
      const c = typeof p.col === 'function' ? p.col(x, y, z) : p.col;
      let t = (h - 0.35) / 0.3; t = t < 0 ? 0 : t > 1 ? 1 : t; // crisper paint edge than the shape blend
      C[0] += (c[0] - C[0]) * t; C[1] += (c[1] - C[1]) * t; C[2] += (c[2] - C[2]) * t;
    }
    d = d + (e - d) * h - k * h * (1 - h);
  }
  return d;
}

export function meshField(prims, cell = 0.05, low = 1.75) {
  if (LOW) cell *= low;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) if (!p.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.lo[i]); hi[i] = Math.max(hi[i], p.hi[i]); }
  for (let i = 0; i < 3; i++) { lo[i] -= cell * 2.5; hi[i] += cell * 2.5; }
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
  const F = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = evalField(prims, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell, false);
    F[id(i, j, k)] = d;
    // far from the surface: the next cells along x cannot cross it either
    const skip = Math.floor(Math.abs(d) / cell * 0.5) - 2;
    for (let s = 0; s < skip && i + 1 < nx; s++) { i++; F[id(i, j, k)] = d; }
  }
  const vi = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], K = [], I = [];
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = F[id(i + corner[c][0], j + corner[c][1], k + corner[c][2])]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]), A = corner[a], B = corner[b];
      sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; n++;
    }
    let x = lo[0] + (i + sx / n) * cell, y = lo[1] + (j + sy / n) * cell, z = lo[2] + (k + sz / n) * cell;
    const e = cell * 0.25, g = () => {
      const gx = evalField(prims, x + e, y, z) - evalField(prims, x - e, y, z), gy = evalField(prims, x, y + e, z) - evalField(prims, x, y - e, z), gz = evalField(prims, x, y, z + e) - evalField(prims, x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l];
    };
    let q = g(); const d0 = Math.max(-cell * .5, Math.min(cell * .5, evalField(prims, x, y, z)));
    x -= q[0] * d0; y -= q[1] * d0; z -= q[2] * d0; q = g();
    evalField(prims, x, y, z, true);
    // ambient occlusion straight from the field
    const a1 = evalFieldD(prims, x + q[0] * .08, y + q[1] * .08, z + q[2] * .08) / .08, a2 = evalFieldD(prims, x + q[0] * .22, y + q[1] * .22, z + q[2] * .22) / .22;
    const ao = 0.5 + 0.5 * Math.max(0, Math.min(1, 0.5 * a1 + 0.5 * a2));
    vi[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(...q); K.push(C[0] * ao, C[1] * ao, C[2] * ao);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = F[id(i, j, k)] < 0;
    if (s !== F[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== F[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== F[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
  G.setIndex(I);
  return G;
}
const keep = [0, 0, 0];
function evalFieldD(p, x, y, z) { keep[0] = C[0]; keep[1] = C[1]; keep[2] = C[2]; const d = evalField(p, x, y, z, false); C[0] = keep[0]; C[1] = keep[1]; C[2] = keep[2]; return d; }

// vinyl-toy material shared by every creature
export const toy = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.8 });
export function blob(prims, cell, mat = toy) { const m = new THREE.Mesh(meshField(prims, cell, 1.4), mat); m.castShadow = true; m.receiveShadow = true; return m; }
export const mirror = (f) => [...f(-1), ...f(1)];
