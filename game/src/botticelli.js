// The Birth of Venice: the Gondola Gran Premio as a Botticelli. Pale tempera on panel: a chalky city, a sea of little V-shaped waves,
// a giant scallop shell with a gondolier standing on it like Venus, the winds puffing roses across the lagoon, orange groves from the Primavera,
// gold on every light edge, cracked old varnish over all of it, and the painter at his easel by the start: Sandro Botticheesy.
import * as THREE from 'three';
import { ell, sph, cap, meshField, rgb, blob } from './sdf.js';
import { N, ground, at, fbm } from './track.js';
import { LOW } from './quality.js';
import { mesh, group } from './rides.js';
import { W, V, Cx, rnd, tex, grain, mtx, put, B, CY, clear, free, idx, off, stripe, terrain, scatter, crowd, sky, light, tick, vcol, assemble, finish, sin, cos, PI, abs, max, floor, hypot, atan2 } from './kit.js';
import { city, water, mountains, brickTex, SUN } from './venice.js';
import { ISLES } from './venice-def.js';

const GOLD = '#d8b050', UMBER = '#5a3a22';
export const BOT = { walls: ['#f2c8a8', '#e8a898', '#f4dcb0', '#d8bc88', '#e8c0a0', '#bccca8', '#f0b4a4', '#ead2a8', '#dca08a', '#c8c09a'], stone: '#f4ecd8', stone2: '#ddd0b4', wet: '#8a9a7a', roof: ['#c8876a', '#b97a5e', '#d0957a', '#bf8c70'], shut: ['#7a9a86', '#8aa494', '#a08a6a'],
  glass: '#4e5650', door: '#6a5040', brick: '#cc9474', brick2: '#d8a888', gold: GOLD, lead: '#a8b4b0', copper: '#8ab4a0', marble: '#f6eee0', body: '#e8d8c0', doge: '#f2dcd0', lz: ['#f6e6dc', '#e8b8ac', '#fbf4ea'], blue: '#5a7aa8', granite: '#c8bcb0',
  flower: ['#f0a0b0', '#ffffff', '#f4d080'], gondola: '#2e2a30', awn: ['#c87a6a', '#8aa48a', '#f2e6c8', '#7a8ab0'], cloth: ['#ffffff', '#f6eee0'], laundry: ['#ffffff', '#f0b8c0', '#b8c8e0', '#f4e0a0', '#c8dcc0'], poles: ['#c87a6a', '#7a8ab0', '#8aa48a'], vespa: ['#bfe0d4', '#f0c8c0', '#f4ecd0'],
  water: { shallow: '#a6ccbc', deep: '#76a6a0', far: '#86b2b4', foam: '#fffdf4', sky: '#eef0dc', top: '#bcd8d4' } };
const v3 = (h) => { const c = Cx(h); return `vec3(${[c.r, c.g, c.b].map((q) => q.toFixed(4)).join(',')})`; };

// ---- the repaint: smooth flat tempera, pale and chalky, umber contour lines, gold on the lit edges, craquelure and an old yellow varnish
export const post = `varying vec2 u; uniform sampler2D tex,ori; uniform vec2 px; uniform float t,cell,keep;
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
  float L(vec2 q){return dot(texture2D(tex,q).rgb,vec3(.3,.59,.11));}
  vec2 flow(vec2 c){ ${LOW ? 'return vec2(.28,.96);' : 'vec3 e=texture2D(ori,c).rgb; float k=length(vec2(e.x-e.y,2.*e.z)); float a=.5*atan(2.*e.z,e.x-e.y)+1.5708; vec2 d=vec2(cos(a),sin(a)); if(d.y<0.) d=-d; return normalize(mix(vec2(.28,.96),d,smoothstep(.0004,.004,k)));'} }
  float crack(vec2 p){ vec2 i=floor(p),f=fract(p); float a=8.,b=8.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),r=o+vec2(bh(i+o),bh(i+o+17.3))*.9-f; float d=dot(r,r); if(d<a){b=a;a=d;} else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
  void main(){ vec3 o=texture2D(tex,u).rgb; vec2 fd=flow(u), d=fd*px*cell*${LOW ? '.4' : '.28'}; vec3 c=o; float W=1.;
    for(int i=1;i<=${LOW ? 2 : 3};i++){ float f=float(i); vec3 a=texture2D(tex,u+d*f).rgb,b=texture2D(tex,u-d*f).rgb; float wa=exp(-dot(a-o,a-o)*50.),wb=exp(-dot(b-o,b-o)*50.); c+=a*wa+b*wb; W+=wa+wb; } c/=W;
    float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.08); c=c*.9+vec3(.07,.065,.05);
    vec2 e=px*1.2; float g=abs(L(u+vec2(e.x,0.))-L(u-vec2(e.x,0.)))+abs(L(u+vec2(0.,e.y))-L(u-vec2(0.,e.y))), ed=smoothstep(.07,.26,g);
    c=mix(c,${v3(UMBER)},ed*smoothstep(.62,.25,l)*.6); c=mix(c,${v3('#f4c450')},ed*smoothstep(.5,.8,l)*.75);
    vec2 G=u/px/cell; float s=vn(vec2(dot(G,fd)*3.,dot(G,vec2(-fd.y,fd.x))*.45)); c*=.975+.045*s;
    vec2 w=u/px; float k=crack(w/24.); c*=1.-.075*smoothstep(.04,.0,k)${LOW ? '' : '-.035*smoothstep(.05,.0,crack(w/9.+3.))'};
    c*=vec3(1.02,1.,.92); c+=vec3(.025,.02,0.)*(vn(w*.006)-.5); vec2 v=u-.5; c*=1.-dot(v,v)*.5; gl_FragColor=vec4(c,1.); }`;
export const look = { exp: .97, env: .5, floor: '#d8c8a8', cool: .3 };

// ---- a scallop shell: a fan of ribs with a scalloped rim; the texture paints the ribs (and, on the box, a golden question mark)
const shellTex = (q) => tex(256, 256, (x) => { x.fillStyle = '#f6e2d0'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 18; i++) { const a0 = -PI * .49 + i / 18 * PI * .98, a1 = a0 + PI * .98 / 18, g = x.createRadialGradient(128, 256, 10, 128, 256, 256); g.addColorStop(0, '#f8eadc'); g.addColorStop(1, i % 2 ? '#e8a8a0' : '#f2c4b4'); x.fillStyle = g; x.beginPath(); x.moveTo(128, 256); x.arc(128, 256, 256, -PI / 2 + a0, -PI / 2 + a1); x.fill(); x.strokeStyle = 'rgba(120,60,50,.35)'; x.lineWidth = 2; x.stroke(); }
  x.strokeStyle = GOLD; x.lineWidth = 6; x.beginPath(); x.arc(128, 256, 248, -PI, 0); x.stroke(); if (q) { x.fillStyle = GOLD; x.strokeStyle = '#7a4a1a'; x.lineWidth = 6; x.font = '900 150px Georgia, serif'; x.textAlign = 'center'; x.strokeText('?', 128, 200); x.fillText('?', 128, 200); } grain(x, 256, 256, 1500, .05); }, false);
function shellGeo(R) { const n = 72, m = 14, P = [], U = [], I = []; for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const a = -PI * .49 + j / n * PI * .98, f = i / m, r = R * f * (1 - .035 * abs(sin(a * 9 + PI / 2))), y = R * (.22 * f * f + .035 * f * (.5 + .5 * cos(a * 18))); P.push(r * sin(a), y, r * cos(a)); U.push(.5 + f * sin(a) * .5, f * cos(a)); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
export const box = { name: 'scallop shell', snd: 'jar', cols: ['#f6e2d0', '#e8a8a0', GOLD, '#ffffff'], make() {
  const g = group(), s = shellGeo(.72); s.rotateX(-PI / 2); s.translate(0, .14, 0); mesh(s, new THREE.MeshStandardMaterial({ map: shellTex(true), roughness: .45, side: THREE.DoubleSide, emissive: '#ffd0b0', emissiveIntensity: .2 }), g);
  g.add(blob([ell([0, .1, -.05], [.26, .12, .16], '#f2c4b4'), sph([0, .32, .12], .11, '#fffdf6', { k: .02 })], .03)); return g; } };

// ---- road textures in tempera: big flat slabs, soft paint, faint gold seams
const paintTex = (base, f) => tex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); f(x, w, h); for (let i = 0; i < 300; i++) { x.strokeStyle = `rgba(${rnd() > .5 ? '255,248,230' : '120,90,60'},${.02 + rnd() * .035})`; x.lineWidth = 4 + rnd() * 10; const X = rnd() * w, Y = rnd() * h; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rnd() - .5) * 30, Y + 70); x.stroke(); } grain(x, w, h, 4000, .05); });
const ROAD = {
  stone: () => paintTex('#a89c88', (x) => { for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const X = i * 150 + (j % 2) * 75; x.fillStyle = `hsl(${34 + rnd() * 8},${16 + rnd() * 8}%,${64 + rnd() * 6}%)`; x.fillRect(X + 3, j * 64 + 3, 144, 58); } }),
  plaza: () => paintTex('#bfae94', (x) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? `hsl(${20 + rnd() * 6},${30 + rnd() * 6}%,${60 + rnd() * 4}%)` : `hsl(${40 + rnd() * 6},${26 + rnd() * 6}%,${78 + rnd() * 4}%)`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } x.strokeStyle = GOLD; x.lineWidth = 5; x.strokeRect(4, 4, 504, 504); }),
  marble: () => paintTex('#f2e8d6', (x) => { for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(36,${22 + rnd() * 8}%,${88 + rnd() * 4}%)`; x.fillRect(0, j * 128 + 4, 512, 120); x.fillStyle = 'rgba(216,176,80,.5)'; x.fillRect(0, j * 128, 512, 4); } }),
  tarmac: () => paintTex('#dcb8a0', (x) => { x.save(); x.translate(256, 256); x.rotate(PI / 4); for (let j = -10; j < 10; j++) for (let i = -10; i < 10; i++) { x.fillStyle = `hsl(${14 + rnd() * 10},${30 + rnd() * 10}%,${58 + rnd() * 6}%)`; if ((i + j) % 2) x.fillRect(i * 44 + 2, j * 44 + 2, 84, 40); else x.fillRect(i * 44 + 2, j * 44 + 2, 40, 84); } x.restore(); x.fillStyle = '#cfc2aa'; for (const X of [0, 470]) x.fillRect(X, 0, 42, 512); }),
};

// ---- the sea of little V-shaped waves, in rows, drifting slowly toward the shore
const VWAVES = `{ vec2 vg=w.xz*vec2(.34,.5)+vec2(0.,t*.12); vec2 vi=floor(vg); vg.x+=mod(vi.y,2.)*.5; vi=floor(vg); vec2 vq=fract(vg)-.5; vq+=(vec2(h(vi),h(vi+7.))-.5)*.3;
  float vl=abs(vq.y-.08+abs(vq.x)*.6); float vm=smoothstep(.045,.0,vl)*step(abs(vq.x),.3)*(1.-far)*smoothstep(.6,1.6,dp); fo=max(fo,vm*.95); c=mix(c,c*vec3(.9,.97,.97),smoothstep(.3,.7,n(w.xz*.05))*.35); }`;

// ---- figures: the gondolier as Venus (hair to the knees, boater, one hand on his heart), the winds, the painter
const skin = '#f4dcc4', hair = (x, y) => rgb(sin(x * 20 + y * 6) > .3 ? '#e8b850' : '#d49a3a');
const venus = () => meshField([cap([.08, 0, 0], [.04, .9, 0], .16, .15, '#2a2a30'), cap([-.1, 0, .05], [-.04, .9, 0], .16, .15, '#2a2a30'), cap([0, .95, 0], [0, 1.55, 0], .27, .24, (x, y) => rgb(sin(y * 38) > 0 ? '#ffffff' : '#5a7aa8'), { k: .08 }), sph([.03, 1.9, 0], .21, skin, { k: .05 }),
  ell([-.1, 1.5, -.12], [.28, .75, .14], hair, { k: .1, rot: [0, 0, -.25] }), ell([-.32, 1.2, -.05], [.16, .6, .1], hair, { k: .1, rot: [0, 0, -.5] }), ell([.02, 1.98, -.04], [.25, .2, .22], hair, { k: .06 }), cap([.02, 2.04, 0], [.02, 2.18, 0], .19, .19, '#f2d88a', { k: .01 }), ell([.02, 2.05, 0], [.38, .03, .38], '#f2d88a', { k: .01 }), cap([.02, 2.09, 0], [.02, 2.12, 0], .2, .2, '#c8302a', { k: .005 }),
  cap([.22, 1.45, 0], [.1, 1.3, .22], .07, .06, '#ffffff'), cap([.1, 1.3, .22], [-.08, 1.42, .2], .06, .06, skin), cap([-.22, 1.45, 0], [-.3, 1.05, .1], .07, .06, '#ffffff'), ell([.03, 1.86, .19], [.07, .03, .04], '#8a4a3a', { k: .01 })], .045);
const wind = (c1) => meshField([ell([0, 0, 0], [.42, .4, .9], c1, { k: .1 }), cap([0, .05, -.8], [.1, -.15, -2.1], .32, .12, c1, { k: .2 }), sph([0, .45, .78], .34, skin, { k: .06 }), sph([.18, .38, 1.05], .15, '#f8c8b8', { k: .05 }), sph([-.18, .38, 1.05], .15, '#f8c8b8', { k: .05 }), ell([0, .36, 1.12], [.06, .05, .06], '#c86a6a', { k: .02 }),
  ell([0, .66, .66], [.3, .2, .3], hair, { k: .08 }), ell([.62, .5, -.1], [.6, .08, .45], '#f0e4d0', { k: .1, rot: [0, .3, -.4] }), ell([-.62, .5, -.1], [.6, .08, .45], '#f0e4d0', { k: .1, rot: [0, -.3, .4] }), cap([.3, .2, .3], [.4, .3, 1.1], .09, .07, skin), cap([-.3, .2, .3], [-.4, .3, 1.1], .09, .07, skin)], .06);
// ---- a Primavera orange tree: a round dark crown, oranges and white blossom, a thin trunk
const orange = () => { const e = [cap([0, 0, 0], [0, 2.2, 0], .14, .1, '#6a4a32')]; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .9 : 0, y = 3 + (i % 3) * .4; e.push(sph([cos(a) * r, y, sin(a) * r], 1.15, '#3a5a3a', { k: .3 })); } for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, r = Math.sqrt(max(0, 1 - y * y)), a = i * 2.4; e.push(sph([cos(a) * r * 1.85, 3.3 + y * 1.4, sin(a) * r * 1.85], i % 3 ? .2 : .14, i % 3 ? '#f08a28' : '#fffaf0', { k: .02 })); } return meshField(e, .12); };

export function build() {
  sky({ sun: SUN, low: '#f6ecd2', mid: '#c4dcd4', top: '#8fb8c8', cloud: '#fffaf0', shade: '#e8d4c4', glow: '#ffe4b8', clouds: .45 }); W.g.parent.fog = new THREE.Fog('#eae4cc', 260, 1700);
  const pal = { pave: Cx('#e0d4bc'), brick: Cx('#c8a088'), bed: Cx('#8aa490'), green: Cx('#6a8a5a'), dry: Cx('#a8b07a') };
  terrain((c, x, h, z, sl, St) => { const f = fbm(x * .05, z * .05); c.copy(pal.pave).multiplyScalar(.94 + f * .1); if (ISLES.some(([a, b, r]) => hypot(x - a, z - b) < r - 4)) c.copy(pal.green).lerp(pal.dry, St(f, .4, .7)); c.lerp(pal.brick, St(sl, .5, 1.2)); if (h < .3) c.lerp(pal.bed, St(-h, -.3, 1.5)); }, { tint: .1, bump: .03 });
  water(BOT.water, VWAVES);
  city(BOT, { roadTex: ROAD, road: { r: .92, bump: .5, tint: .05 }, brick: brickTex('#cc9474', '#f4ecd8', '#9aa87a', 18), kerb: stripe('#f4ecd8', '#e0c0a8'), banner: ['#d8b050', '#f6eee0'], bunting: ['#e8a8b0', '#ffffff', '#d8b050'], note: '#9a7a30' });
  mountains('#c8d4d0', '#b8c8cc', '#f6f4ec', '#a8b8c0');

  // ---- the shell in the lagoon off the Riva, Venus on it, the winds puffing from the left, roses everywhere
  const SX = 196, SZ = 184; W.used.push([SX, SZ, 16]);
  { const g = shellGeo(13), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: shellTex(false), roughness: .5, side: THREE.DoubleSide })); m.position.set(SX, .2, SZ - 6); m.rotation.set(-.55, .3, 0, 'YXZ'); m.castShadow = m.receiveShadow = true; W.g.add(m);
    const v = new THREE.Mesh(venus(), vcol); v.castShadow = true; v.position.set(SX - .6, .5, SZ - 3.6); v.rotation.set(0, PI + .35, .06); v.scale.setScalar(4.2); W.g.add(v); tick((t) => { m.position.y = .2 + sin(t * .7) * .12; v.position.y = .5 + sin(t * .7) * .12; }); }
  const winds = [], WX = SX - 34, WZ = SZ - 6; for (const [dx, dy, c] of [[0, 0, '#8ab4b0'], [2.2, -1.8, '#c8a8b8']]) { const w = new THREE.Mesh(wind(c), vcol); w.scale.setScalar(4); W.g.add(w); winds.push([w, dx, dy]); }
  tick((t) => { for (const [w, dx, dy] of winds) { w.position.set(WX + dx * 3, 16 + dy * 2 + sin(t * .8 + dx) * 1.2, WZ + dx * 2); w.rotation.set(-.25, PI / 2 + .2, -.3 + sin(t * .6) * .08); } });
  // roses: drifting from the winds across the shell and the Riva, turning as they go
  { const rose = meshField([sph([0, 0, 0], .32, '#f2a8b4', { k: .05 }), ...[0, 1.26, 2.5, 3.8, 5.0].map((a) => ell([cos(a) * .28, .02, sin(a) * .28], [.22, .06, .18], '#f8c4cc', { k: .06, rot: [0, -a, .3] })), ell([.32, -.06, 0], [.2, .03, .08], '#5a8a4a', { k: .03 })], .04), n = LOW ? 50 : 120, m = new THREE.InstancedMesh(rose, vcol, n), q = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), S1 = V(1, 1, 1), at0 = V(0, 0, 0), P0 = [];
    m.frustumCulled = false; W.g.add(m); for (let i = 0; i < n; i++) P0.push([rnd(), rnd(), rnd(), rnd()]);
    tick((t) => { for (let i = 0; i < n; i++) { const [a, b, c, d] = P0[i], f = (t * .03 + a) % 1, x = WX + f * 190 - 20 + sin(t * .5 + d * 9) * 4, y = 16 - f * 13 + sin(t * .9 + c * 9) * 1.5 + b * 6, z = WZ - 30 + b * 70 - f * 34; e.set(t * (.4 + c), t * (.3 + d), 0); Q.setFromEuler(e); S1.setScalar(1.4 + c * 1.4); q.compose(at0.set(x, max(.4, y), z), Q, S1); m.setMatrixAt(i, q); } m.instanceMatrix.needsUpdate = true; }); }

  // ---- orange groves on the islands, potted orange trees along the calle and round the campo
  const og = orange(), T = []; for (let k = 0; k < 500; k++) { const [a, b, r] = ISLES[k % 3], x = a + (rnd() - .5) * r * 2, z = b + (rnd() - .5) * r * 2; if (hypot(x - a, z - b) > r - 5 || ground(x, z) < .5) continue; T.push([x, ground(x, z) - .1, z, rnd() * 6, .9 + rnd() * .5]); }
  for (let i = idx(212, -104); i < idx(-56, -124); i += 9) for (const c of [-1, 1]) { const s = at(i), [x, z] = off(i, c * (s.hw + s.sh + 1.4)); if (s.surf === 'marble' || ground(x, z) < 1 || !clear(x, z, 1.2) || !free(x, z, 1.4)) continue; T.push([x, ground(x, z) + .7, z, rnd() * 6, .55]); put(CY(.55, .42, .8, 10), mtx(x, ground(x, z) + .4, z), '#c8876a'); }
  scatter(og, T, vcol, { cell: 70 });

  // ---- the painter by the start, on the Riva: Sandro Botticheesy in his red cap, a wheel of cheese, Venus on the easel
  { const i = idx(104, 130), s = at(i), o0 = off(i, -(s.hw + s.sh + 5)), side = ground(o0[0], o0[1]) > .9 ? -1 : 1, [px, pz] = off(i, side * (s.hw + s.sh + 4.5)), y = ground(px, pz), a = atan2(-s.nx * side, -s.nz * side), F = (p, q, r, ry = 0, k = 1) => mtx(px, y, pz, a).multiply(mtx(p, q, r, ry, k)); W.used.push([px, pz, 5]); window.PAINTER = [px, y, pz, a];
    put(meshField([cap([0, 0, 0], [0, 1.2, 0], .42, .32, '#c86a2a', { k: .1 }), ell([0, 1.4, 0], [.36, .36, .26], '#c86a2a', { k: .1 }), cap([0, 1.6, 0], [0, 1.72, 0], .12, .12, skin), sph([0, 1.98, 0], .26, skin, { k: .06 }), ell([0, 2.06, -.13], [.29, .22, .2], '#6a3a20', { k: .08 }), ell([0, 2.2, 0], [.28, .12, .26], '#a8302a', { k: .06 }), ell([0, 1.95, .25], [.06, .05, .05], '#e8b098', { k: .01 }), cap([.3, 1.45, 0], [.55, 1.75, .45], .08, .07, '#c86a2a'), cap([.55, 1.75, .45], [.62, 2.1, .7], .02, .02, '#6a4a32'), sph([.62, 2.12, .72], .04, '#e8a8b0'), cap([-.3, 1.45, 0], [-.35, 1.05, .3], .08, .07, '#c86a2a'), ell([-.4, 1.0, .35], [.18, .03, .14], '#d8c8a8', { k: .01 })], .045), F(0, 0, 0, 0, 1.25));
    const pic = tex(256, 192, (x) => { const g = x.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#9cc4c8'); g.addColorStop(1, '#e8ecd8'); x.fillStyle = g; x.fillRect(0, 0, 256, 192); x.fillStyle = '#86b0a8'; x.fillRect(0, 110, 256, 82); x.strokeStyle = '#ffffff'; x.lineWidth = 2; for (let j = 0; j < 5; j++) for (let k = 0; k < 12; k++) { const X = k * 22 + (j % 2) * 11, Y = 120 + j * 14; x.beginPath(); x.moveTo(X - 5, Y - 3); x.lineTo(X, Y); x.lineTo(X + 5, Y - 3); x.stroke(); }
      x.fillStyle = '#f2c4b4'; x.beginPath(); x.moveTo(128, 168); x.arc(128, 168, 52, PI, 0); x.fill(); x.fillStyle = '#2a2a30'; x.fillRect(122, 98, 12, 40); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#5a7aa8' : '#fff'; x.fillRect(118, 78 + k * 4, 20, 4); } x.fillStyle = '#f4dcc4'; x.beginPath(); x.arc(128, 70, 8, 0, 7); x.fill(); x.fillStyle = '#e8b850'; x.beginPath(); x.ellipse(118, 92, 7, 26, .3, 0, 7); x.fill(); x.fillStyle = '#f2d88a'; x.fillRect(116, 60, 24, 4);
      x.fillStyle = '#8ab4b0'; x.beginPath(); x.ellipse(34, 52, 22, 12, -.3, 0, 7); x.fill(); x.fillStyle = '#f0a0b0'; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(60 + k * 9, 50 + k * 4 + sin(k) * 6, 3, 0, 7); x.fill(); } x.fillStyle = '#3a5a3a'; x.beginPath(); x.arc(236, 60, 26, 0, 7); x.fill(); x.fillStyle = '#f08a28'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(222 + (k % 3) * 12, 50 + floor(k / 3) * 14, 3, 0, 7); x.fill(); } x.strokeStyle = GOLD; x.lineWidth = 8; x.strokeRect(4, 4, 248, 184); }, false);
    const ez = assemble([[B(2.9, 2.2, .12), mtx(0, .45, 0), GOLD], [B(.14, 4.2, .14), mtx(-1.1, -.6, -.2, 0, 1, .12), '#6b4a2e'], [B(.14, 4.2, .14), mtx(1.1, -.6, -.2, 0, 1, .12), '#6b4a2e'], [B(.14, 4, .14), mtx(0, -.8, -.8, 0, 1, -.3), '#6b4a2e']]), cv = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.95), new THREE.MeshStandardMaterial({ map: pic, roughness: .9 })); cv.position.set(0, .45, .07); ez.add(cv); ez.applyMatrix4(F(1.8, 2.6, .9, -.5)); W.g.add(ez);
    put(B(1.4, .7, 1.4), F(-1.7, .35, .6), '#8a6a4a'); put(new THREE.CylinderGeometry(.9, .9, .6, 24, 1, false, 0, PI * 1.7), F(-1.7, 1, .6), '#f2c84a'); put(B(.5, .5, .3), F(-.9, .95, 1.3, .4), '#f2c84a');
    const sign = tex(512, 96, (x) => { x.fillStyle = '#f6eee0'; x.fillRect(0, 0, 512, 96); x.strokeStyle = GOLD; x.lineWidth = 8; x.strokeRect(4, 4, 504, 88); x.fillStyle = '#7a3a22'; x.font = 'italic 700 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Sandro Botticheesy', 256, 50, 480); }, false), sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .68), new THREE.MeshStandardMaterial({ map: sign, roughness: .8 })); sg.applyMatrix4(F(-1.4, 2.4, -.6)); W.g.add(sg); put(CY(.05, .05, 2.4, 5), F(-2.9, 1.2, -.6), '#6b4a2e'); put(CY(.05, .05, 2.4, 5), F(.1, 1.2, -.6), '#6b4a2e'); }
  finish();
  const rg = (a, b) => { let i = idx(...a), j = idx(...b); if (j < i) i -= N; return [i, j]; };
  crowd([[...rg([70, 130], [240, 122]), 2, .5], [...rg([-112, 57], [-40, 72]), 2, .45], [...rg([212, -104], [150, -114]), 3, .4]], { skip: (x, z) => ground(x, z) < .9 });
  light({ sky: '#e6eee8', ground: '#e0ccb0', hemi: 1.25, color: '#fff0d6', power: 3.2, dir: SUN, range: 80 });
}
