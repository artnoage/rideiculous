// Abaporush: Carnival Rush as a Tarsila. The same Rio in flat fields of colour: round green hills, lollipop trees and papaya trees, fat cacti,
// pastel houses stacked up the Morro da Favela, a lemon-slice sun, and on Corcovado, instead of the statue, the Abaporu himself, sitting by his giant foot.
// The painter is at the start, at her easel: Tarsila do Amarelo. By the avenue, the paper tower of Carnaval em Madureira.
import * as THREE from 'three';
import { ell, sph, cap, meshField, rgb } from './sdf.js';
import { ground, at } from './track.js';
import { LOW } from './quality.js';
import { W, V, Cx, rnd, pickOf, tex, grain, mtx, put, add, B, CY, CO, idx, off, yawOf, detail, sin, cos, PI, abs, max, min } from './kit.js';
import { build as rio, SUN, WIN, span } from './rio.js';
import { SPOT } from './rio-def.js';

const ROSA = '#f2a6a0', CEU = '#8cc8e8', AZUL = '#2f6cb8', VERDE = '#3f9a4a', FOLHA = '#2a7a44', LIMA = '#9cc85a', AMAR = '#f6c832', LARANJA = '#e8743a', CREME = '#f6ead2', LILAS = '#b89ad8';
const mixC = (a, b, t) => rgb('#' + Cx(a).lerp(Cx(b), max(0, min(1, t))).getHexString());
const grad = (lo, hi, y0, y1) => (X, Y) => mixC(lo, hi, (Y - y0) / (y1 - y0));

// ---- the painting's own post: colour pooled into flat fields with soft edges, gently banded light, violet shade, linen canvas
export const post = `varying vec2 u; uniform sampler2D tex,ori; uniform vec2 px; uniform float t,cell,keep; float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
  vec3 T(vec2 q){return texture2D(tex,q).rgb;}
  void main(){ vec3 o=T(u),c=o; float W=1.;
    for(int i=0;i<${LOW ? 6 : 12};i++){ float a=float(i)*${LOW ? '1.047' : '.5236'}+.4; for(int r=1;r<=${LOW ? 1 : 2};r++){ vec2 d=vec2(cos(a),sin(a))*px*cell*float(r)*${LOW ? '.9' : '.55'}; vec3 s=T(u+d); float w=exp(-dot(s-o,s-o)*28.); c+=s*w; W+=w; } } c/=W;
    float l=L(c),q=(floor(l*6.)+smoothstep(.15,.85,fract(l*6.)))/6.; c*=mix(1.,q/max(l,.03),.45);
    c=max(vec3(0.),mix(vec3(L(c)),c,1.22)); c=mix(c,c*vec3(.86,.8,1.02)+vec3(.04,.02,.05),smoothstep(.4,.08,l)*.6); c=mix(c,c*vec3(1.04,1.,.9),smoothstep(.5,.95,l)*.4);
    vec2 e=px*1.4; float g=length(T(u+vec2(e.x,0.))-T(u-vec2(e.x,0.)))+length(T(u+vec2(0.,e.y))-T(u-vec2(0.,e.y))); c=mix(c,c*vec3(.62,.5,.55),smoothstep(.3,.7,g)*.35);
    vec2 f=u/px; float lin=sin(f.x*1.9)*sin(f.y*1.9)*.5+.5; c*=.97+.035*lin+.03*(bh(floor(f/3.))-.5); vec2 v=u-.5; c*=1.-dot(v,v)*.35; gl_FragColor=vec4(c,1.); }`;
export const look = { exp: 1, env: .5, floor: '#e8a07a', cool: .1 };

// ---- plants, as she paints them: a ball on a stick, the papaya tree, fat cacti, round bushes
const lollipop = (h, r, lo, hi) => meshField([cap([0, -.5, 0], [.25, h * .5, 0], .26, .2, '#8a4a3a'), cap([.25, h * .5, 0], [0, h, 0], .2, .16, '#8a4a3a', { k: .1 }), ell([0, h + r * .5, 0], [r, r * .92, r], grad(lo, hi, h - r * .4, h + r * 1.4), { k: .2 })], .2, 1.5);
const mamoeiro = () => meshField([cap([0, -.5, 0], [.35, 5, 0], .3, .2, grad('#7a6a5a', '#a89a7a', 0, 6)), cap([.35, 5, 0], [.1, 8.4, 0], .2, .16, '#a89a7a', { k: .1 }),
  ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2, u = [.1 + cos(a) * 1.3, 9.3, sin(a) * 1.3], v = [.1 + cos(a) * 2.6, 8.4, sin(a) * 2.6]; return [cap([.1, 8.5, 0], u, .2, .24, VERDE, { k: .1 }), cap(u, v, .3, .22, i % 2 ? LIMA : VERDE, { k: .12 })]; }).flat(),
  ...[0, 1, 2, 3, 4].map((i) => ell([.1 + cos(i * 1.3) * .35, 7.7 - (i % 2) * .35, sin(i * 1.3) * .35], [.24, .34, .24], i % 2 ? LARANJA : AMAR, { k: .05 }))], .14, 1.5);
const cacto = (h) => meshField([cap([0, -.3, 0], [0, h, 0], .7, .62, grad(FOLHA, LIMA, 0, h), { k: .1 }), cap([0, h * .4, 0], [1.1, h * .45, 0], .45, .4, VERDE, { k: .3 }), cap([1.1, h * .45, 0], [1.2, h * .75, 0], .42, .36, grad(FOLHA, LIMA, h * .4, h * .8), { k: .2 }), cap([0, h * .55, 0], [-.9, h * .6, .2], .4, .36, VERDE, { k: .3 }), cap([-.9, h * .6, .2], [-1, h * .85, .2], .36, .3, grad(FOLHA, LIMA, h * .5, h * .9), { k: .2 }), sph([0, h + .55, 0], .3, AMAR, { k: .1 })], .12, 1.6);
const moita = () => meshField([ell([0, .5, 0], [1.3, .9, 1.2], grad(FOLHA, LIMA, 0, 1.4)), ell([.9, .4, .3], [.8, .6, .8], grad(FOLHA, VERDE, 0, 1), { k: .3 }), sph([.3, 1.25, .4], .16, '#f25a6a', { k: .05 }), sph([-.5, 1.1, .6], .14, AMAR, { k: .05 })], .1, 1.6);
const flat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });

// ---- the Abaporu, sitting on the summit, head on his hand, one enormous foot in front
function abaporu() {
  const [cx, cz] = SPOT.corc, y = ground(cx, cz), skin = grad('#c8603a', '#f2a07a', 0, 2.6);
  const F = [ell([0, .02, .1], [1.6, .14, 1.5], grad('#3f9a4a', '#7cc452', -.1, .2), { k: .2 }), // his patch of grass
    ell([-.25, .7, -.35], [.42, .55, .36], skin, { k: .2 }), ell([-.25, 1.3, -.3], [.3, .42, .3], skin, { k: .25 }), // a body much too small
    cap([-.25, .45, -.2], [.45, 1.15, .55], .3, .34, skin, { k: .15 }), cap([.45, 1.15, .55], [.55, .3, .95], .34, .42, skin, { k: .12 }), ell([.6, .2, 1.25], [.58, .26, .78], skin, { k: .12 }), // the leg and the foot
    ...[0, 1, 2, 3, 4].map((i) => sph([.3 + i * .14, .2 - i * .015, 1.98 - (i % 2) * .05 - abs(i - 2) * .04], .15 - i * .012, skin, { k: .05 })),
    cap([-.4, .5, -.1], [-.35, .85, .5], .26, .26, skin, { k: .1 }), ell([-.3, .2, .7], [.42, .2, .55], skin, { k: .12 }), // the other leg, folded
    cap([-.25, 1.55, -.25], [.4, 1.3, .5], .14, .16, skin, { k: .1 }), cap([.4, 1.3, .5], [.25, 1.85, .45], .16, .14, skin, { k: .1 }), ell([.22, 1.95, .45], [.2, .14, .2], skin, { k: .08 }), // elbow on the knee, hand up
    sph([.15, 2.12, .35], .13, skin, { k: .1 }), cap([-.25, 1.6, -.3], [.1, 2.02, .3], .09, .08, skin, { k: .1 })]; // a small head on a long neck, resting on the hand
  const m = add(new THREE.Mesh(meshField(F, .035, 1.4), flat())); m.applyMatrix4(mtx(cx, y - 1.5, cz, PI / 2 + .5, 19)); W.used.push([cx, cz, 34]);
  const kx = cx - 12, kz = cz + 26, c = add(new THREE.Mesh(cacto(6), flat())); c.applyMatrix4(mtx(kx, ground(kx, kz) - .6, kz, .4, 4.5)); // his cactus, a head taller than he is
}

// ---- the lemon-slice sun, low over the hill, behind him
function lemon() {
  const t = tex(512, 512, (x) => { x.translate(256, 256); x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fillStyle = '#f0b81a'; x.fill(); x.beginPath(); x.arc(0, 0, 226, 0, 7); x.fillStyle = '#fff2b8'; x.fill();
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; x.beginPath(); x.moveTo(cos(a + .07) * 22, sin(a + .07) * 22); x.arc(0, 0, 206, a + .05, a + PI / 5 - .05); x.closePath(); const g = x.createRadialGradient(0, 0, 20, 0, 0, 206); g.addColorStop(0, '#fff0a0'); g.addColorStop(1, '#f6d02a'); x.fillStyle = g; x.fill(); } x.beginPath(); x.arc(0, 0, 18, 0, 7); x.fillStyle = '#fffbe8'; x.fill(); }, false);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false })); s.position.set(-700, 230, -270); s.scale.setScalar(140); s.renderOrder = -1; W.g.add(s);
}

// ---- the painter, at her easel on the grass before the start: yellow dress, red lips, hair pulled back
function painter() {
  const [a] = span(20, 2), i = a + 5, s = at(i), [x, z] = off(i, s.hw + s.sh + 4.2), y = ground(x, z), ry = yawOf(s) + PI * .75; W.used.push([x, z, 4]);
  const skin = '#e8b08a', F = [cap([0, .05, 0], [0, .9, 0], .36, .26, grad('#e8a81a', AMAR, 0, 1), { k: .1 }), ell([0, 1.1, 0], [.25, .3, .18], AMAR, { k: .1 }), cap([0, 1.35, 0], [0, 1.5, 0], .07, .07, skin), ell([0, 1.66, 0], [.14, .18, .16], skin, { k: .05 }),
    ell([0, 1.76, -.04], [.15, .12, .16], '#1a1214', { k: .04 }), sph([0, 1.74, -.2], .09, '#1a1214', { k: .03 }), ell([0, 1.58, .145], [.05, .022, .02], '#c81e2c', { k: .01 }), sph([.13, 1.58, 0], .03, AMAR, { k: .01 }), sph([-.13, 1.58, 0], .03, AMAR, { k: .01 }),
    cap([.2, 1.3, 0], [.38, 1.1, .3], .055, .05, skin, { k: .04 }), cap([.38, 1.1, .3], [.4, 1.35, .62], .05, .045, skin, { k: .04 }), cap([.4, 1.35, .62], [.42, 1.5, .85], .015, .015, '#6a3a1c'), sph([.42, 1.51, .86], .025, '#e8322a', { k: .01 }),
    cap([-.2, 1.3, 0], [-.3, 1, .2], .055, .05, skin, { k: .04 }), ell([-.34, .98, .3], [.2, .02, .14], '#c8a070', { k: .01 })];
  const m = add(new THREE.Mesh(meshField(F, .025, 1.4), flat())); m.applyMatrix4(mtx(x, y, z, ry, 1.15));
  const Q = (a, b, d, r = 0, sc = 1, rx = 0) => mtx(x, y, z, ry).multiply(mtx(a, b, d, r, sc, rx));
  for (const q of [-1, 1]) put(B(.06, 2.2, .06), Q(q * .5, 1.05, 1.25, 0, 1, -.12), '#8a5a3a'); put(B(.06, 2.2, .06), Q(0, 1.05, 1.6, 0, 1, .3), '#8a5a3a'); put(B(1.2, .06, .12), Q(0, .85, 1.18), '#8a5a3a');
  // on the canvas: the Abaporu, of course
  const t = tex(256, 320, (q) => { q.fillStyle = CEU; q.fillRect(0, 0, 256, 320); q.fillStyle = '#5fb04a'; q.fillRect(0, 210, 256, 110); q.beginPath(); q.arc(150, 70, 32, 0, 7); q.fillStyle = AMAR; q.fill(); for (let k = 0; k < 8; k++) { q.beginPath(); q.moveTo(150, 70); q.arc(150, 70, 26, k * PI / 4 + .06, (k + 1) * PI / 4 - .06); q.fillStyle = '#fff0a0'; q.fill(); }
    q.fillStyle = '#2f8a44'; q.beginPath(); q.ellipse(190, 160, 18, 80, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(214, 150, 10, 30, 0, 0, 7); q.fill(); q.fillStyle = '#e08a5a'; q.beginPath(); q.ellipse(84, 270, 70, 28, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(70, 200, 26, 60, -.2, 0, 7); q.fill(); q.beginPath(); q.arc(78, 130, 10, 0, 7); q.fill(); grain(q, 256, 320, 1500, .06); q.strokeStyle = '#8a5a3a'; q.lineWidth = 10; q.strokeRect(0, 0, 256, 320); }, false);
  const cv = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.38), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })), false); cv.applyMatrix4(Q(0, 1.55, 1.13, PI, 1, .12)); const back = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.38), new THREE.MeshStandardMaterial({ color: CREME })), false); back.applyMatrix4(Q(0, 1.55, 1.15, 0, 1, -.12));
}

// ---- Carnaval em Madureira: the tower the neighbourhood built for the parade, hung with strings of little flags
function torre() {
  const x = -128, z = 84, y = ground(x, z), H = 34, w = (h) => 6.5 * (1 - h / H) ** 1.8 + .5; W.used.push([x, z, 16]);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let k = 0; k < 8; k++) { const A = V(x + a * w(k * H / 8), y + k * H / 8, z + b * w(k * H / 8)), Bq = V(x + a * w((k + 1) * H / 8), y + (k + 1) * H / 8, z + b * w((k + 1) * H / 8)), d = Bq.clone().sub(A); const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); m.setPosition(A.clone().add(Bq).multiplyScalar(.5)); put(CY(.32, .38, d.length(), 6), m, '#e8846a'); }
  for (const h of [3, 9, 15, 22, 28]) { const q = w(h) + .1; put(B(2 * q + .5, .4, .4), mtx(x, y + h, z - q), '#e8846a'); put(B(2 * q + .5, .4, .4), mtx(x, y + h, z + q), '#e8846a'); put(B(.4, .4, 2 * q + .5), mtx(x - q, y + h, z), '#e8846a'); put(B(.4, .4, 2 * q + .5), mtx(x + q, y + h, z), '#e8846a'); }
  put(B(9, .5, 9), mtx(x, y + 3.3, z), '#d86a4a'); put(CO(.5, 3, 6), mtx(x, y + H + 1.5, z), AZUL);
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + .2, ex = x + cos(a) * 24, ez = z + sin(a) * 24, ey = ground(ex, ez) + 1; for (let q = 1; q < 14; q++) { const f = q / 14, px = x + (ex - x) * f, pz = z + (ez - z) * f, py = y + H - (y + H - ey) * f - sin(f * PI) * 2.5; put(B(.9, .8, .04), mtx(px, py - .4, pz, -a + PI / 2), [AZUL, AMAR, '#f25a6a', VERDE, CREME, LILAS][(q + k) % 6]); } }
}

// ---- road surfaces, painted flat
const flatTex = (base, draw) => () => tex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw?.(x, w, h); grain(x, w, h, 3000, .05); });
const ROADS = {
  plaza: flatTex('#f2c8b8', (x, w, h) => { for (let i = 0; i < 160; i++) { x.fillStyle = pickOf([AMAR, AZUL, '#f25a6a', VERDE, LILAS]); x.beginPath(); x.arc(rnd() * w, rnd() * h, 3 + rnd() * 3, 0, 7); x.fill(); } x.fillStyle = CREME; x.fillRect(248, 0, 16, h); }),
  tarmac: flatTex('#8a7aa0', (x, w, h) => { x.fillStyle = '#7a6a92'; for (const X of [100, 360]) x.fillRect(X, 0, 60, h); x.fillStyle = AMAR; x.fillRect(244, 0, 10, h); x.fillRect(260, 0, 10, h); x.fillStyle = CREME; for (const X of [8, 494]) x.fillRect(X, 0, 10, h); }),
  mud: flatTex('#d8643a', (x, w, h) => { for (let i = 0; i < 30; i++) { x.fillStyle = pickOf(['#c8542e', '#e87a4a', '#b84a2a']); x.globalAlpha = .5; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 50, 50 + rnd() * 80, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }),
  favela: flatTex('#f0cdb8', (x, w, h) => { for (let i = 0; i < 18; i++) { x.fillStyle = pickOf(['#e8b8a0', '#f8dcc8', '#e0c0b0']); x.fillRect(rnd() * w, rnd() * h, 40 + rnd() * 90, 40 + rnd() * 90); } }),
  roof: flatTex('#5fb04a', (x, w, h) => { x.fillStyle = '#4f9a40'; for (let i = 0; i < 8; i += 2) x.fillRect(0, i * 64, w, 64); x.strokeStyle = CREME; x.lineWidth = 8; x.strokeRect(22, -10, 468, h + 20); x.beginPath(); x.moveTo(22, 256); x.lineTo(490, 256); x.stroke(); x.beginPath(); x.arc(256, 256, 70, 0, 7); x.stroke(); }),
  stone: flatTex(CREME, (x, w, h) => { x.fillStyle = AZUL; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(k * w / 3 + w / 6, 0); for (let Y = 0; Y <= h; Y += 8) x.lineTo(k * w / 3 + w / 6 + sin(Y / h * PI * 4) * 30, Y); for (let Y = h; Y >= 0; Y -= 8) x.lineTo(k * w / 3 + w / 3 + sin(Y / h * PI * 4) * 30, Y); x.fill(); } }),
};

export function build(scene) {
  const mat = (o = {}) => detail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), { scale: 2.4, tint: .05, bump: 0, ...o });
  rio(scene, {
    sky: { sun: SUN, low: '#fbe2c8', mid: '#9fd2ee', top: '#4a90d0', cloud: '#fffaf0', shade: '#e8c0d0', glow: '#ffe08a', clouds: .55 }, fog: ['#f2dcd0', 240, 1150], flat: 1,
    pal: { grass: '#5fb04a', lush: '#2f8a44', dry: '#b8d062', rock: '#e8946a', rock2: '#f4c0a0', pave: '#f0d4c4', sand: '#f8e0a0', wet: '#e8c890', deep: '#3f8ac8', earth: '#e0703a' },
    roads: ROADS, kerbs: [ROSA, CREME, CREME, '#f0c8b8'], stands: [ROSA, CEU, AMAR, LIMA, LARANJA, LILAS],
    casa: ['#f4b8c0', '#a8d4f0', '#f8e08a', '#b8e0a0', '#fbf0e0', '#f0a880', '#e8846a', '#c8b0e8', '#8ad0c8', '#f6c8a0'], flats: ['#fbe8e0', '#f8e4b8', '#d8eaf6', '#f4d0c4', '#e4f0d8', '#e8dcf0'],
    towerM: mat({ body: WIN(3, 3.4, 1) }), casaM: mat({ body: WIN(2.3, 2.8, 1) }), leafy: detail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), { scale: 4, tint: .1, bump: .05, wind: .012, rim: .2 }),
    geo: { tree: lollipop(5, 2.6, FOLHA, LIMA), tree2: mamoeiro(), banana: cacto(3.4), fern: moita(), brom: cacto(1.6) },
    grass: ['#6fbe52', '#5fb04a', '#8ccc5a'], flowers: ['#f25a6a', AMAR, '#ffffff', LILAS],
    summit: abaporu, extra() { painter(); torre(); lemon(); },
    light: { sky: '#e8f2ff', ground: '#e8b890', hemi: 1.3, color: '#fff0dc', power: 3.2, dir: SUN },
  });
}
