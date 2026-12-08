// The course engine: one closed spline plus a height field, loaded from a level definition (levels.js).
import * as THREE from 'three';

export const S = [];                         // samples about 1 m apart: {x,y,z,tx,tz,nx,nz,hw,sh,surf,open,curv,d,u}
export let N = 0, LEN = 0, cur = null;
export let GAPS = [], BOXROWS = [], PADS = [], CROSS = null;
export let HF = { x0: 0, z0: 0, nx: 2, nz: 2, c: 1 }, H = new Float32Array(4), ROADD = new Float32Array(4);

export const at = (i) => S[((i % N) + N) % N];
export const sampleAt = (dist) => at(Math.round(dist / LEN * N));
export const gapAt = (i) => { i = ((i % N) + N) % N; for (const g of GAPS) if (i > g.a && i < g.b) return g; return null; };
export const inGap = (i) => !!gapAt(i);

// nearest sample, searching near a known one (riders) or everywhere (hint < 0)
export function locate(x, z, hint = -1, out = {}) {
  let b = 0, bd = 1e9; const lo = hint < 0 ? 0 : hint - 28, hi = hint < 0 ? N - 1 : hint + 28;
  for (let i = lo; i <= hi; i++) { const q = ((i % N) + N) % N, s = S[q], d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < bd) { bd = d; b = q; } }
  const s = S[b], al = (x - s.x) * s.tx + (z - s.z) * s.tz, o = at(b + (al >= 0 ? 1 : -1)), f = Math.min(1, Math.abs(al) / (LEN / N));
  out.i = b; out.s = s; out.lat = (x - s.x) * s.nx + (z - s.z) * s.nz; out.y = s.y + (o.y - s.y) * f; out.dist = (s.d + al + LEN) % LEN; out.slope = (at(b + 2).y - at(b - 2).y) / (4 * LEN / N);
  return out;
}

// ---- noise
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g;
}
export const fbm = (x, y) => noise(x, y) * .5 + noise(x * 2.1, y * 2.1) * .27 + noise(x * 4.3, y * 4.3) * .15 + noise(x * 8.7, y * 8.7) * .08;
export const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export function load(def) {
  cur = def; S.length = 0; const P = def.pts, curve = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(p[0], p[2], p[1])), true, 'centripetal'); curve.arcLengthDivisions = 4000; LEN = curve.getLength(); N = Math.round(LEN);
  const L = curve.getLengths(4000), us = P.map((_, i) => L[Math.round(i / P.length * 4000)] / LEN); us.push(1);
  for (let i = 0; i < N; i++) { const u = i / N, p = curve.getPointAt(u), t = curve.getTangentAt(u), l = Math.hypot(t.x, t.z); let j = 0; while (us[j + 1] <= u) j++; const f = (u - us[j]) / (us[j + 1] - us[j]), A = P[j], B = P[(j + 1) % P.length], m = (q) => A[q] + (B[q] - A[q]) * f; S.push({ x: p.x, y: p.y, z: p.z, tx: t.x / l, tz: t.z / l, nx: -t.z / l, nz: t.x / l, hw: m(3), sh: m(4), surf: A[5], open: A[6] === 'open', d: u * LEN, curv: 0, u }); }
  for (let i = 0; i < N; i++) { const a = at(i - 6), b = at(i + 6); S[i].curv = (a.tx * b.tz - a.tz * b.tx) / (12 * LEN / N); } // >0 turns right
  GAPS = []; GAPS = (def.gaps || []).map(([x, z, len, rise, ramp]) => { const a = locate(x, z).i; for (let i = 0; i <= ramp; i++) at(a - ramp + i).y += rise * (i / ramp) ** 1.6; return { a, b: a + len }; });
  const D = ([x, z, l = 0]) => [locate(x, z).dist, l]; PADS = def.pads.map(D);
  // six rows of power-ups, evenly spread but never at a jump, an open edge or a boost pad
  const d0 = D(def.rows)[0], clear = (d) => { const i = Math.round(d / LEN * N); for (let q = -12; q <= 14; q++) if (at(i + q).open) return false; return !GAPS.some((g) => [-N, 0, N].some((w) => i + w > g.a - 34 && i + w < g.b + 24)) && !PADS.some(([p]) => Math.abs((p - d + LEN * 1.5) % LEN - LEN / 2) < 9); };
  BOXROWS = Array.from({ length: 6 }, (_, r) => { const d = d0 + r * LEN / 6; let o = 0; while (o < 90 && !clear(d + o)) o = o > 0 ? -o : 2 - o; return (d + o + LEN) % LEN; });
  CROSS = def.cross ? { ...def.cross, d: D(def.cross.at)[0] } : null;
  // height field
  const [x0, z0, x1, z1, c] = def.field; HF = { x0, z0, nx: Math.ceil((x1 - x0) / c), nz: Math.ceil((z1 - z0) / c), c }; H = new Float32Array(HF.nx * HF.nz); ROADD = new Float32Array(H.length); if (!def.land) { H.fill(-400); ROADD.fill(99); return; }
  const K = []; for (let i = 0; i < N; i += 6) K.push(S[i]); const inside = (x, z) => { let q = false; for (let i = 0, j = K.length - 1; i < K.length; j = i++) { const a = K[i], b = K[j]; if ((a.z > z) !== (b.z > z) && x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x) q = !q; } return q; };
  for (let j = 0; j < HF.nz; j++) for (let i = 0; i < HF.nx; i++) { const x = x0 + i * c, z = z0 + j * c; let bd = 1e9, bi = 0, w = 0, hy = 0; for (let q = 0; q < K.length; q++) { const s = K[q], d2 = (s.x - x) ** 2 + (s.z - z) ** 2, k = 1 / (d2 * d2 + 200); w += k; hy += k * s.y; if (d2 < bd) { bd = d2; bi = q * 6; } }
    let q = bi; if (bd < 12100) { bd = 1e9; for (let e = bi - 7; e <= bi + 7; e++) { const s = at(e), d2 = (s.x - x) ** 2 + (s.z - z) ** 2; if (d2 < bd) { bd = d2; q = (e + N) % N; } } } const d = Math.sqrt(bd), k = j * HF.nx + i; ROADD[k] = d; H[k] = def.land(x, z, { d, q, s: S[q], hy: hy / w, inn: () => inside(x, z) }); }
}
// blend land into the road bed: call from a level's land()
export const bed = (land, { d, s }, w = 9, lift = .05) => { if (d < s.hw + .6) return s.y - .45; const e = s.hw + s.sh, f = ss(e + .8, e + w, d); return (s.y - lift) * (1 - f) + land * f; };
export function ground(x, z) {
  const u = (x - HF.x0) / HF.c, v = (z - HF.z0) / HF.c, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= HF.nx - 1 || j >= HF.nz - 1) return -14;
  const f = u - i, g = v - j, k = j * HF.nx + i; return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + HF.nx] * (1 - f) + H[k + HF.nx + 1] * f) * g;
}
export const roadDist = (x, z) => { const i = Math.round((x - HF.x0) / HF.c), j = Math.round((z - HF.z0) / HF.c); return i < 0 || j < 0 || i >= HF.nx || j >= HF.nz ? 999 : ROADD[j * HF.nx + i]; };
export const gridPos = (n) => { const d = LEN - 8 - n * 4.2, s = sampleAt(d), lat = (n % 2 ? 1 : -1) * 3.4; return { x: s.x + s.nx * lat, z: s.z + s.nz * lat, y: s.y, h: Math.atan2(s.tx, s.tz), i: Math.round(s.u * N) }; };
