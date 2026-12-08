// Particles: one pooled point cloud. glow=1 adds light, glow=0 is a soft matte puff.
import * as THREE from 'three';
const N = 2600, P = new Float32Array(N * 3), C = new Float32Array(N * 4), Z = new Float32Array(N * 2), L = new Array(N).fill(null); let next = 0;
const g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(P, 3), aC = new THREE.BufferAttribute(C, 4), aZ = new THREE.BufferAttribute(Z, 2); g.setAttribute('position', aP); g.setAttribute('col', aC); g.setAttribute('sz', aZ);
const u = { h: { value: 700 } };
export const points = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'attribute vec4 col; attribute vec2 sz; varying vec4 c; varying float gl; uniform float h; void main(){ c=col; gl=sz.y; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=sz.x*h/max(.1,-m.z); }',
  fragmentShader: 'varying vec4 c; varying float gl; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float a=c.a*mix(smoothstep(1.,.35,d),pow(1.-d,1.6),gl); gl_FragColor=vec4(c.rgb*a,a*(1.-gl)); }' }));
points.frustumCulled = false; points.renderOrder = 5;
const tc = new THREE.Color();
export function puff(x, y, z, o = {}) { const i = next; next = (next + 1) % N; tc.set(o.col || '#fff'); const s = o.spread ?? 1, r = () => (Math.random() - .5) * 2 * s; L[i] = { t: 0, life: (o.life || .6) * (.7 + Math.random() * .6), vx: (o.vx || 0) + r(), vy: (o.vy || 0) + r() * .6, vz: (o.vz || 0) + r(), g: o.g || 0, s0: o.s0 ?? .3, s1: o.s1 ?? .8, a: o.a ?? .7, drag: o.drag ?? 1 }; P.set([x, y, z], i * 3); C.set([tc.r * (o.k || 1), tc.g * (o.k || 1), tc.b * (o.k || 1), L[i].a], i * 4); Z.set([L[i].s0, o.glow ? 1 : 0], i * 2); }
export const burst = (n, x, y, z, o) => { for (let i = 0; i < n; i++) puff(x, y, z, typeof o === 'function' ? o(i) : o); };
export const sizeFx = (h, fov) => { u.h.value = h / (2 * Math.tan(fov * Math.PI / 360)); };
export function updateFx(dt) { for (let i = 0; i < N; i++) { const p = L[i]; if (!p) continue; p.t += dt; const f = p.t / p.life; if (f >= 1) { L[i] = null; C[i * 4 + 3] = 0; Z[i * 2] = 0; continue; } const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; P[i * 3] += p.vx * dt; P[i * 3 + 1] += p.vy * dt; P[i * 3 + 2] += p.vz * dt; Z[i * 2] = p.s0 + (p.s1 - p.s0) * f; C[i * 4 + 3] = p.a * (1 - f) ** .8; } aP.needsUpdate = aC.needsUpdate = aZ.needsUpdate = true; }
