// The Book of the Dead Heat: Pyramid Scheme as a tomb wall painting. A lapis night sky with golden stars and the sky goddess Nut arched over the world,
// a procession painted round the horizon, Ra sailing his boat across the sky, a zigzag Nile, flat painted figures in profile beside the road,
// ochre, lapis, turquoise and red on plaster, and the painter himself: an unpaid scribe in profile with his palette.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ell, sph, cap, box as sbox, meshField, rgb, blob } from './sdf.js';
import { N, at } from './track.js';
import { LOW } from './quality.js';
import { group } from './rides.js';
import { W, rnd, pickOf, tex, grain, mtx, put, B, clear, free, idx, off, yawTo, gapped, tick, figure, sin, cos, PI, abs, floor, atan2 } from './kit.js';
import { build as world, SUN, glyph, walker, sign, v3 } from './pyramid.js';
import { PYR } from './pyramid-def.js';

const OCHRE = '#d9a441', YEL = '#ecc65a', RED = '#b8402a', LAPIS = '#1f3f8a', DEEP = '#142a5e', TURQ = '#2aa4a0', GREEN = '#3f8a4a', WHITE = '#f4ecd8', INK = '#1a1410', PLASTER = '#ead7a8', SKIN = '#b8643a', SKIN2 = '#e0b878';

// ---- the plaster: flat pigment, a dark outline round everything, cracks and flaking, a painted border at top and bottom
export const post = `varying vec2 u; uniform sampler2D tex,ori; uniform vec2 px; uniform float t,cell,keep; float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
  vec3 T(vec2 q){return texture2D(tex,q).rgb;}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
  vec3 bst; float bd; void P(vec3 c,vec3 p){ float d=dot(c-p,c-p); if(d<bd){bd=d;bst=p;} }
  void main(){ vec3 o=T(u),c=o; ${LOW ? '' : 'vec3 s=T(u+px*vec2(1.5,.5))+T(u-px*vec2(1.5,.5))+T(u+px*vec2(-.5,1.5))+T(u-px*vec2(-.5,1.5)); c=mix(c,s*.25,.5);'}
    float l=L(c),q=(floor(l*4.)+smoothstep(.3,.7,fract(l*4.)))/4.; c*=mix(1.,q/max(l,.03),.55); c=max(vec3(0.),mix(vec3(L(c)),c,1.25));
    bd=9.; P(c,${v3(OCHRE)}); P(c,${v3(YEL)}); P(c,${v3(RED)}); P(c,${v3(LAPIS)}); P(c,${v3(DEEP)}); P(c,${v3(TURQ)}); P(c,${v3(GREEN)}); P(c,${v3(WHITE)}); P(c,${v3(INK)}); P(c,${v3(PLASTER)}); P(c,${v3(SKIN)}); P(c,${v3('#8a5a2a')}); P(c,${v3('#7ab8d8')});
    c=mix(c,bst,.4);
    vec2 e=px*1.4; vec3 a=T(u+vec2(e.x,0.))-T(u-vec2(e.x,0.)),b=T(u+vec2(0.,e.y))-T(u-vec2(0.,e.y)); float g=length(a)+length(b); c=mix(c,vec3(.12,.07,.05),smoothstep(.2,.5,g)*.85);
    vec2 f=u/px; float pl=vn(f/5.)*.5+vn(f/23.)*.5; c*=.95+.09*pl; c=mix(c,c*.6+${v3(PLASTER)}*.4,smoothstep(.8,.86,vn(f/38.+7.))*.35);
    ${LOW ? '' : 'float cr=abs(vn(f/90.+3.)-.5); c*=1.-.3*smoothstep(.006,.001,cr)*step(.62,vn(f/260.));'}
    float H=1./px.y, y=f.y, bw=max(5.,H*.011); if(y<bw||y>H-bw){ float k=mod(floor(f.x/(bw*.9)),4.), m=fract(f.x/(bw*.9)); vec3 bc=k<1.?${v3(RED)}:k<2.?${v3(LAPIS)}:k<3.?${v3(GREEN)}:${v3(YEL)}; c=m<.12?${v3(PLASTER)}:bc; float yy=y<bw?y:H-y; if(yy<1.5||abs(yy-bw)<1.2)c=vec3(.1,.07,.05); c*=.93+.1*pl; }
    c=mix(c,c*vec3(1.05,.99,.88),.5); gl_FragColor=vec4(c,1.); }`;
export const look = { exp: 1.04, env: .45, floor: OCHRE };

// ---- the power-up holder: a painted sarcophagus with question marks
export const box = { name: 'sarcophagus', snd: 'wood', cols: [LAPIS, OCHRE, RED, TURQ, WHITE], make() {
  const g = group(), body = (x, y, z) => rgb(y > 1.3 ? (sin(atan2(x, z) * 9) > 0 ? LAPIS : YEL) : abs(sin(y * 12)) > .85 ? INK : y < .3 ? RED : (sin(y * 6) > 0 ? TURQ : OCHRE));
  g.add(blob([ell([0, .72, 0], [.36, .74, .26], body), ell([0, 1.42, .02], [.3, .3, .26], body, { k: .12 }), ell([0, 1.42, .2], [.17, .2, .1], OCHRE, { k: .05 }), ...[-1, 1].map((s) => sph([s * .07, 1.46, .29], .03, INK, { k: .01 })), cap([0, 1.24, .27], [0, 1.08, .3], .04, .03, LAPIS, { k: .02 }), ...[-1, 1].map((s) => cap([s * .26, .98, .22], [-s * .08, .8, .3], .07, .07, s > 0 ? RED : TURQ, { k: .04 }))], .035));
  const t = tex(128, 128, (x) => { x.fillStyle = WHITE; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.fillStyle = RED; x.font = '900 96px "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 64, 70); }, false), m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .7 });
  for (const [z, r] of [[.3, 0], [-.27, PI]]) { const q = new THREE.Mesh(new THREE.CircleGeometry(.15, 20), m); q.position.set(0, .52, z); q.rotation.y = r; g.add(q); } return g; } };

// ---- the sky: lapis with golden stars, Nut arched over it twice, a procession round the horizon
function heaven() {
  const k = LOW ? 1024 : 2048, t = tex(k * 2, k, (x, w, h) => { x.fillStyle = DEEP; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h * .4); g.addColorStop(0, DEEP); g.addColorStop(1, LAPIS); x.fillStyle = g; x.fillRect(0, 0, w, h * .4);
    const star = (X, Y, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .42 : r; x.lineTo(X + cos(a) * q, Y + sin(a) * q); } x.closePath(); x.fill(); };
    x.fillStyle = YEL; for (let j = 0; j < 19; j++) for (let i = 0; i < 72; i++) star((i + (j % 2) * .5) / 72 * w, h * (.03 + j * .023), h * .007);
    // Nut: fingertips on one horizon, toes on the other, her body covered with stars
    const nut = (cx, sp, top, foot) => { const S2 = sp / 2; x.save(); x.lineJoin = x.lineCap = 'round'; const P = new Path2D(); P.moveTo(cx - S2, foot); P.lineTo(cx - S2 + sp * .02, top + h * .06); P.quadraticCurveTo(cx - S2 + sp * .04, top, cx - S2 + sp * .14, top); P.lineTo(cx + S2 - sp * .16, top); P.quadraticCurveTo(cx + S2 - sp * .03, top + h * .005, cx + S2 - sp * .025, top + h * .07); P.lineTo(cx + S2, foot);
      P.lineTo(cx + S2 - sp * .05, foot); P.lineTo(cx + S2 - sp * .065, top + h * .06); P.quadraticCurveTo(cx + S2 - sp * .1, top + h * .035, cx + S2 - sp * .2, top + h * .035); P.lineTo(cx - S2 + sp * .16, top + h * .035); P.quadraticCurveTo(cx - S2 + sp * .07, top + h * .04, cx - S2 + sp * .055, top + h * .08); P.lineTo(cx - S2 + sp * .04, foot); P.closePath();
      x.lineWidth = h * .008; x.strokeStyle = INK; x.stroke(P); x.fillStyle = OCHRE; x.fill(P); x.save(); x.clip(P); x.fillStyle = LAPIS; for (let i = 0; i < 60; i++) star(cx - S2 + rnd() * sp, top + rnd() * (foot - top), h * .006); x.restore();
      x.fillStyle = OCHRE; x.beginPath(); x.ellipse(cx - S2 + sp * .12, top + h * .055, h * .018, h * .022, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = LAPIS; x.beginPath(); x.ellipse(cx - S2 + sp * .125, top + h * .045, h * .02, h * .018, 0, PI, PI * 2.2); x.fill(); x.fillStyle = WHITE; x.beginPath(); x.ellipse(cx - S2 + sp * .112, top + h * .055, h * .005, h * .003, 0, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(cx - S2 + sp * .11, top + h * .055, h * .002, 0, 7); x.fill();
      x.fillStyle = TURQ; x.fillRect(cx - S2 + sp * .16, top + h * .028, sp * .62, h * .008); x.restore(); };
    nut(w * .27, w * .3, h * .33, h * .47); nut(w * .77, w * .3, h * .33, h * .47);
    // the horizon: a register band with a procession and a row of glyphs, plaster and ochre below
    x.fillStyle = PLASTER; x.fillRect(0, h * .466, w, h * .534); grain(x, w, h, 20000, .08, '120,80,40'); const y0 = h * .468, hh = h * .02; x.fillStyle = INK; x.fillRect(0, y0, w, h * .002); x.fillRect(0, y0 + hh, w, h * .002);
    for (let i = 0; i < w; i += h * .008) { x.fillStyle = [RED, LAPIS, GREEN, YEL][floor(i / (h * .008)) % 4]; x.fillRect(i + 1, y0 - h * .005, h * .006, h * .0045); }
    for (let X = 10; X < w - 20;) { if (rnd() < .3) { for (let j = 0; j < 3; j++) glyph(x, floor(rnd() * 16), X, y0 + 6 + j * hh * .31, hh * .26, pickOf([LAPIS, INK, RED, GREEN])); X += hh * .35; } else { walker(x, X + hh * .1, y0 + hh * .08, hh * .86, { skin: pickOf([SKIN, SKIN2]), kilt: WHITE, collar: pickOf([TURQ, LAPIS, RED]), carry: rnd() < .5 ? pickOf([YEL, RED, GREEN]) : 0, arm: rnd() < .5 ? -.8 : 0 }); X += hh * .46; } }
    x.fillStyle = OCHRE; x.fillRect(0, y0 + hh + h * .002, w, h * .004); }, false);
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -1; m.frustumCulled = false; W.g.add(m); W.sky = m;
  // Ra in his boat, sailing slowly round the sky
  const bt = tex(512, 256, (x) => { x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = INK; x.fillStyle = YEL; x.beginPath(); x.moveTo(20, 150); x.quadraticCurveTo(256, 250, 492, 150); x.quadraticCurveTo(470, 210, 420, 196); x.lineTo(92, 196); x.quadraticCurveTo(42, 210, 20, 150); x.fill(); x.stroke(); x.fillStyle = TURQ; x.fillRect(120, 180, 270, 10);
    x.fillStyle = RED; x.beginPath(); x.arc(256, 92, 70, 0, 7); x.fill(); x.stroke(); x.fillStyle = YEL; x.beginPath(); x.moveTo(256, 160); x.quadraticCurveTo(300, 150, 290, 120); x.quadraticCurveTo(280, 140, 256, 150); x.fill(); x.stroke();
    x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(440, 160); x.lineTo(470, 60); x.stroke(); x.fillStyle = WHITE; x.fillRect(440, 60, 40, 30); x.strokeRect(440, 60, 40, 30); }, false);
  const ra = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), new THREE.MeshBasicMaterial({ map: bt, transparent: true, alphaTest: .4, depthWrite: false, fog: false })); ra.renderOrder = -1; m.add(ra); const d = SUN.clone();
  tick((q) => { const a = q * .01; d.set(SUN.x * cos(a) - SUN.z * sin(a), SUN.y + sin(q * .2) * .02, SUN.x * sin(a) + SUN.z * cos(a)).normalize(); ra.position.copy(d).multiplyScalar(760); ra.lookAt(0, 0, 0); });
  return m; }

// ---- flat painted figures in profile: one sheet with eight of them, each outlined in black
const KINDS = 8;
function figures() { const cw = LOW ? 128 : 256, ch = cw * 2, sc = cw / 256;
  return tex(cw * KINDS, ch, (x) => { for (let k = 0; k < KINDS; k++) { const F = document.createElement('canvas'); F.width = cw; F.height = ch; const f = F.getContext('2d'); f.scale(sc, sc); f.lineJoin = f.lineCap = 'round'; draw(f, k);
    x.filter = 'brightness(0)'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.drawImage(F, k * cw + cos(a) * 4 * sc, sin(a) * 4 * sc); } x.filter = 'none'; x.drawImage(F, k * cw, 0); } }, false); }
function draw(x, k) { const s = 44, W2 = (o) => walker(x, 96, 40, 440, o), head = (fn) => { x.save(); x.translate(96, 40); x.scale(s, s); fn(); x.restore(); };
  if (k === 0) { // a pharaoh with the crook, in his striped headcloth
    W2({ skin: SKIN, kilt: WHITE, collar: LAPIS, arm: -1.2 }); head(() => { x.fillStyle = YEL; x.beginPath(); x.moveTo(-1, .2); x.lineTo(.55, .2); x.lineTo(.5, .85); x.lineTo(-.1, 1); x.lineTo(.1, 2.9); x.lineTo(-1.2, 2.9); x.closePath(); x.fill(); x.fillStyle = LAPIS; for (let i = 0; i < 6; i++) x.fillRect(-1.15, .3 + i * .45, 1.2, .18); x.fillStyle = RED; x.beginPath(); x.arc(.45, .25, .18, 0, 7); x.fill(); x.fillStyle = LAPIS; x.fillRect(.25, 2.1, .22, .9);
      x.strokeStyle = YEL; x.lineWidth = .3; x.beginPath(); x.moveTo(2.5, 1.2); x.lineTo(2.5, 5.2); x.moveTo(2.5, 1.2); x.arc(2.1, 1.2, .4, 0, PI, true); x.stroke(); x.fillStyle = WHITE; x.beginPath(); x.moveTo(-.6, 5.1); x.lineTo(.7, 5.1); x.lineTo(1.6, 7.4); x.lineTo(-.7, 7.4); x.fill(); x.fillStyle = YEL; x.fillRect(-.6, 5.05, 1.3, .3); }); }
  else if (k === 1) { // Anubis
    W2({ skin: SKIN, kilt: YEL, collar: TURQ, arm: -.6 }); head(() => { x.fillStyle = INK; x.beginPath(); x.ellipse(0, 1.3, .8, .75, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(.3, .9); x.lineTo(1.9, 1.5); x.lineTo(1.8, 1.8); x.lineTo(.4, 1.9); x.fill(); x.beginPath(); x.moveTo(-.5, .8); x.lineTo(-.3, -.8); x.lineTo(.1, .7); x.fill(); x.beginPath(); x.moveTo(-.1, .8); x.lineTo(.2, -.6); x.lineTo(.4, .9); x.fill(); x.fillStyle = YEL; x.beginPath(); x.ellipse(.6, 1.2, .14, .07, 0, 0, 7); x.fill();
      x.strokeStyle = YEL; x.lineWidth = .22; x.beginPath(); x.moveTo(2.6, 1.5); x.lineTo(2.6, 9.8); x.moveTo(2.6, 1.5); x.lineTo(3, 1.2); x.stroke(); }); }
  else if (k === 2) { // Thoth with an ibis head, holding his palette
    W2({ skin: SKIN, kilt: WHITE, collar: RED, arm: -.4 }); head(() => { x.fillStyle = WHITE; x.beginPath(); x.ellipse(0, 1.2, .7, .7, 0, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.moveTo(-.8, .7); x.lineTo(.2, .6); x.lineTo(.1, 2.6); x.lineTo(-1.1, 2.6); x.fill(); x.strokeStyle = INK; x.lineWidth = .2; x.beginPath(); x.moveTo(.6, 1.2); x.quadraticCurveTo(1.9, 1.3, 2.3, 2.9); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(.25, 1.05, .1, 0, 7); x.fill();
      x.fillStyle = WHITE; x.fillRect(2.1, 2.5, 1.4, .45); x.fillStyle = RED; x.beginPath(); x.arc(2.4, 2.72, .12, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(2.75, 2.72, .12, 0, 7); x.fill(); }); }
  else if (k === 3) { // a queen in a white dress with the sun between cow horns
    W2({ skin: SKIN2, kilt: WHITE, collar: TURQ, arm: .4, wig: INK }); head(() => { x.fillStyle = 'rgba(244,236,216,.95)'; x.beginPath(); x.moveTo(-.5, 2.3); x.lineTo(.6, 2.3); x.lineTo(1.1, 9.5); x.lineTo(-.6, 9.5); x.fill(); x.fillStyle = RED; x.fillRect(-.45, 5, 1.2, .2); x.strokeStyle = INK; x.lineWidth = .18; x.beginPath(); x.moveTo(-.8, .2); x.quadraticCurveTo(-1.2, -1.4, -.2, -1.7); x.moveTo(.6, .2); x.quadraticCurveTo(1, -1.4, 0, -1.7); x.stroke(); x.fillStyle = RED; x.beginPath(); x.arc(-.1, -.6, .65, 0, 7); x.fill(); }); }
  else if (k === 4) { // a seated cat with a gold earring
    x.fillStyle = INK; x.beginPath(); x.ellipse(120, 360, 70, 110, -.1, 0, 7); x.fill(); x.beginPath(); x.ellipse(130, 220, 44, 48, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(100, 190); x.lineTo(104, 130); x.lineTo(128, 180); x.moveTo(140, 180); x.lineTo(166, 130); x.lineTo(164, 196); x.fill(); x.beginPath(); x.ellipse(90, 455, 60, 18, 0, 0, 7); x.fill();
    x.strokeStyle = INK; x.lineWidth = 16; x.beginPath(); x.moveTo(60, 440); x.quadraticCurveTo(10, 470, 30, 400); x.stroke(); x.fillStyle = YEL; x.beginPath(); x.arc(150, 250, 9, 0, 7); x.fill(); x.fillStyle = TURQ; x.fillRect(95, 262, 70, 14); x.fillStyle = YEL; x.beginPath(); x.ellipse(148, 212, 9, 6, 0, 0, 7); x.fill(); }
  else if (k === 5) { // Horus the falcon with the double crown
    x.fillStyle = '#6a4a2a'; x.beginPath(); x.ellipse(120, 300, 62, 120, .25, 0, 7); x.fill(); x.fillStyle = WHITE; x.beginPath(); x.ellipse(140, 320, 36, 80, .25, 0, 7); x.fill(); x.fillStyle = LAPIS; x.beginPath(); x.moveTo(70, 220); x.quadraticCurveTo(40, 380, 90, 440); x.lineTo(120, 420); x.quadraticCurveTo(100, 320, 130, 240); x.fill();
    x.fillStyle = '#6a4a2a'; x.beginPath(); x.arc(150, 180, 40, 0, 7); x.fill(); x.fillStyle = YEL; x.beginPath(); x.moveTo(185, 175); x.lineTo(205, 195); x.lineTo(180, 200); x.fill(); x.fillStyle = WHITE; x.beginPath(); x.arc(160, 172, 9, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(162, 172, 5, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.beginPath(); x.moveTo(160, 184); x.lineTo(150, 210); x.stroke();
    x.fillStyle = RED; x.fillRect(110, 110, 70, 40); x.fillRect(110, 60, 18, 60); x.fillStyle = WHITE; x.beginPath(); x.ellipse(150, 90, 20, 46, 0, 0, 7); x.fill(); x.strokeStyle = YEL; x.lineWidth = 10; x.beginPath(); x.moveTo(110, 440); x.lineTo(110, 480); x.moveTo(140, 440); x.lineTo(140, 480); x.stroke(); }
  else if (k === 6) { // a camel, in profile, minding its own business
    x.fillStyle = '#c8864a'; x.beginPath(); x.ellipse(110, 300, 90, 50, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(105, 250, 50, 40, 0, PI, 0); x.fill(); x.beginPath(); x.moveTo(180, 290); x.quadraticCurveTo(230, 260, 210, 190); x.lineTo(240, 180); x.lineTo(250, 200); x.lineTo(230, 210); x.quadraticCurveTo(245, 280, 190, 320); x.fill();
    x.strokeStyle = '#c8864a'; x.lineWidth = 18; for (const X of [50, 75, 150, 175]) { x.beginPath(); x.moveTo(X, 330); x.lineTo(X + (X % 2 ? 5 : -5), 470); x.stroke(); } x.fillStyle = INK; x.beginPath(); x.arc(232, 190, 5, 0, 7); x.fill(); x.fillStyle = RED; x.fillRect(60, 258, 100, 22); x.fillStyle = YEL; for (let i = 0; i < 5; i++) x.fillRect(62 + i * 20, 280, 8, 16); }
  else { // a servant carrying a jar of beer on his shoulder
    W2({ skin: '#8a4a2a', kilt: WHITE, collar: RED, arm: -2.2 }); head(() => { x.fillStyle = RED; x.beginPath(); x.moveTo(1.5, -.6); x.quadraticCurveTo(3, .2, 2.4, 1.8); x.lineTo(1.4, 1.8); x.quadraticCurveTo(.8, .2, 1.5, -.6); x.fill(); x.fillStyle = WHITE; x.fillRect(1.4, .4, 1.4, .3); }); } }

export function build(scene) {
  let FR = null;
  world(scene, {
    sky: heaven, fog: PLASTER,
    pal: { sand: '#e2b860', sand2: '#d49a48', rip: '#f0d088', rock: '#b8642a', green: GREEN, green2: '#6aa04a', mud: '#6a5030', pave: PLASTER },
    nile: { c: ['#2a5fb0', '#3a86c8', '#8ac8e0'], zig: DEEP },
    light: { sky: '#fff0d8', ground: '#e8b060', hemi: 1.5, color: '#fff2d8', power: 2.6 },
    // keep a place for the scribe by the start before the town fills up
    pre() { const i = idx(30, 101), s = at(i), a = off(i, s.hw + s.sh + 8), b = off(i, -(s.hw + s.sh + 8)), side = a[1] < b[1] ? 1 : -1, [x, z] = side > 0 ? a : b; FR = { s, x, z, side }; W.used.push([x, z, 10]); },
    extra() { painted(); scribe(FR); } });
}

// the painted figures stand beside the road in long processions, walking the way the race goes
function painted() { const m = new THREE.MeshStandardMaterial({ map: figures(), alphaTest: .5, side: THREE.DoubleSide, roughness: .85 }), G = [];
  for (let i = 0; i < N; i += 9) { const s = at(i); if (s.surf === 'tomb' || gapped(i) || abs(s.x - PYR.x) < PYR.hb + 8 && abs(s.z - PYR.z) < PYR.hb + 8) continue; const c = (floor(i / 90) % 2) * 2 - 1; if (rnd() < .35) continue;
    const l = s.hw + s.sh + 5 + rnd() * 4, [x, z] = off(i, c * l); if (!clear(x, z, 1.5) || !free(x, z, 2)) continue; const k = floor(rnd() * KINDS), h = k === 4 || k === 6 ? 5 + rnd() * 1.5 : 7 + rnd() * 2.5, ry = yawTo(s, c), g = new THREE.PlaneGeometry(h / 2, h);
    const flip = cos(ry) * s.tx - sin(ry) * s.tz < 0, uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) { const u0 = flip ? 1 - uv.getX(j) : uv.getX(j); uv.setX(j, (k + u0) / KINDS); }
    g.applyMatrix4(mtx(x, s.y + h / 2 - .4, z, ry)); G.push(g); W.used.push([x, z, 1.5]); }
  if (G.length) { const mm = new THREE.Mesh(mergeGeometries(G), m); mm.castShadow = true; W.g.add(mm); } }

// the painter: an unpaid scribe sitting cross-legged on his mat, palette in one hand, reed pen in the other, his papyrus of the race on a stand
const box2 = (c, h, col) => sbox(c, h, .04, col, { k: .03 });
function scribe({ s, x, z, side }) { const G = new THREE.Group(), gy = s.y - .1; G.position.set(x, gy, z); G.rotation.y = yawTo(s, side) + PI - .7; G.scale.setScalar(3); W.g.add(G);
  const mat = new THREE.Mesh(B(3.2, .12, 2.2), new THREE.MeshStandardMaterial({ map: tex(128, 64, (q) => { for (let i = 0; i < 16; i++) { q.fillStyle = i % 2 ? YEL : '#b8862a'; q.fillRect(i * 8, 0, 8, 64); } q.fillStyle = RED; q.fillRect(0, 0, 128, 6); q.fillRect(0, 58, 128, 6); }, false), roughness: .9 })); mat.position.y = .06; G.add(mat);
  const body = new THREE.Mesh(meshField([ell([0, .62, 0], [1.05, .32, .7], WHITE), ...[-1, 1].map((q) => ell([q * .55, .45, .35], [.4, .22, .35], SKIN, { k: .2 })), ell([0, 1.35, -.05], [.42, .62, .32], SKIN, { k: .25 }), ell([0, 1.15, .05], [.5, .5, .36], SKIN, { k: .2 }), ell([0, 1.62, .05], [.5, .14, .38], TURQ, { k: .05 }), ell([0, 1.67, .05], [.46, .08, .36], RED, { k: .03 }), cap([0, 1.75, 0], [0, 1.95, .02], .16, .15, SKIN, { k: .1 }),
    ell([0, 2.25, .05], [.3, .34, .32], SKIN, { k: .1 }), ell([0, 2.38, -.04], [.36, .3, .36], INK, { k: .08 }), ell([0, 2.2, .3], [.07, .1, .08], SKIN, { k: .05 }), ell([.13, 2.3, .26], [.07, .04, .04], WHITE, { k: .01 }), ell([-.13, 2.3, .26], [.07, .04, .04], WHITE, { k: .01 }), sph([.13, 2.3, .29], .025, INK, { k: .005 }), sph([-.13, 2.3, .29], .025, INK, { k: .005 }), cap([.22, 2.3, .26], [.34, 2.28, .2], .015, .01, INK, { k: .005 }), cap([-.22, 2.3, .26], [-.34, 2.28, .2], .015, .01, INK, { k: .005 }),
    cap([-.5, .82, .4], [.5, .82, .4], .1, .1, '#f2e4b0', { k: .04 }), cap([-.52, .82, .4], [-.62, .9, .42], .13, .13, '#e2d098', { k: .02 })], .05), figure); G.add(body);
  // the palette in his left hand: a long board with two wells, red and black; the reed pen in his right
  const left = new THREE.Group(); left.position.set(-.5, 1.4, .1); G.add(left); left.add(new THREE.Mesh(meshField([cap([0, 0, 0], [-.35, -.35, .45], .12, .1, SKIN), box2([-.4, -.35, .6], [.08, .5, .1], WHITE), sph([-.35, -.2, .72], .05, RED, { k: .01 }), sph([-.35, -.36, .72], .05, INK, { k: .01 })], .03), figure));
  const right = new THREE.Group(); right.position.set(.5, 1.4, .1); G.add(right); right.add(new THREE.Mesh(meshField([cap([0, 0, 0], [.1, -.45, .5], .12, .1, SKIN), cap([.1, -.45, .5], [.05, -.25, .95], .025, .015, '#c8a060', { k: .01 })], .03), figure));
  tick((q) => { right.rotation.set(sin(q * 5) * .12, sin(q * 3.1) * .15, sin(q * 7) * .05); body.rotation.y = sin(q * .6) * .05; left.rotation.x = sin(q * .9) * .05; });
  // the papyrus on its stand: the race, as he sees it
  const pt = tex(512, 320, (q) => { q.fillStyle = '#efe0b0'; q.fillRect(0, 0, 512, 320); grain(q, 512, 320, 3000, .15, '120,90,40'); q.fillStyle = INK; q.fillRect(0, 150, 512, 5); q.fillRect(0, 300, 512, 5); for (let i = 0; i < 4; i++) { const X = 30 + i * 120; q.fillStyle = pickOf([RED, LAPIS, GREEN, YEL]); q.beginPath(); q.ellipse(X + 40, 120, 40, 18, 0, 0, 7); q.fill(); q.fillRect(X + 10, 120, 6, 26); q.fillRect(X + 64, 120, 6, 26); q.fillStyle = SKIN; q.beginPath(); q.arc(X + 44, 72, 12, 0, 7); q.fill(); q.fillRect(X + 38, 82, 12, 26); }
    for (let i = 0; i < 9; i++) glyph(q, i, 30 + i * 52, 180, 40, pickOf([INK, RED, LAPIS])); q.fillStyle = RED; q.font = '900 30px serif'; q.textAlign = 'center'; q.fillText('THE DEAD HEAT, CH. 1', 256, 280); }, false);
  const st = new THREE.Group(); st.position.set(2.2, 0, .4); st.rotation.y = -.5; G.add(st); const wd = new THREE.MeshStandardMaterial({ color: '#8a5a2a', roughness: .8 }); for (const q of [-.7, .7]) { const p = new THREE.Mesh(B(.08, 2.4, .08), wd); p.position.set(q, 1.2, 0); st.add(p); } const pp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.06), new THREE.MeshStandardMaterial({ map: pt, roughness: .9, side: THREE.DoubleSide })); pp.position.set(0, 1.9, .05); st.add(pp);
  // his sign
  const ry = yawTo(s, side), sx = x + s.tx * 6, sz = z + s.tz * 6, sg = sign('THE BOOK OF THE DEAD HEAT\nby an unpaid scribe. Wages: 3 loaves (pending)', 9, 2.4, { bg: PLASTER, ink: RED, edge: LAPIS, glow: .25 }); sg.position.set(sx, gy + 6.4, sz); sg.rotation.y = ry; for (const q of [-1, 1]) put(B(.2, 6.4, .2), mtx(sx + cos(ry) * q * 3.8, gy + 3, sz - sin(ry) * q * 3.8), '#6a4a2a'); }
