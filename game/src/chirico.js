// The Enigma of Opa: the island course as a de Chirico. Empty piazzas under a green evening sky, arcades with black arches, red towers and chimneys,
// a train crossing the sea on a viaduct, a sleeping marble Ariadne, faceless mannequins, long shadows, and the painter himself: Gyro de Chirico.
import * as THREE from 'three';
import { ell, sph, cap, meshField, rgb, blob } from './sdf.js';
import { S, N, LEN, HF, GAPS, ground, roadDist, at, noise, fbm, locate } from './track.js';
import { LOW } from './quality.js';
import { mesh, group, M } from './rides.js';
import { W, V, Cx, rnd, pickOf, tex, grain, road, mtx, put, B, RB, CY, SP, CO, clear, free, idx, off, yawTo, yawOf, ribbon, gapped, roads, kerbs, stripe, furniture, terrain, scatter, light, tick, vcol, detail, assemble, finish, sin, cos, PI, abs, min, max, floor, hypot, atan2 } from './kit.js';

const SUN = V(-.7, .27, .66).normalize(), DARK = '#2a1b14', CREAM = '#ecd8a8', BRICK = '#a8402a', WALLS = ['#d9a259', '#e0b878', '#d98c5c', '#e8cf98', '#c9b48a', '#d6a46c'];
const v3 = (h) => { const c = Cx(h); return `vec3(${[c.r, c.g, c.b].map((q) => q.toFixed(4)).join(',')})`; };

// ---- the repaint: smooth flat colour (strokes that never cross an edge), a gentle poster of tones, umber shadows, canvas
export const post = `varying vec2 u; uniform sampler2D tex,ori; uniform vec2 px; uniform float t,cell,keep;
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
  vec2 flow(vec2 c){ ${LOW ? 'return vec2(.96,.28);' : 'vec3 e=texture2D(ori,c).rgb; float k=length(vec2(e.x-e.y,2.*e.z)); float a=.5*atan(2.*e.z,e.x-e.y)+1.5708; vec2 d=vec2(cos(a),sin(a)); if(d.x<0.) d=-d; return normalize(mix(vec2(.96,.28),d,smoothstep(.0004,.004,k)));'} }
  void main(){ vec3 o=texture2D(tex,u).rgb; vec2 fd=flow(u), d=fd*px*cell*${LOW ? '.45' : '.3'}; vec3 c=o; float W=1.;
    for(int i=1;i<=${LOW ? 2 : 4};i++){ float f=float(i); vec3 a=texture2D(tex,u+d*f).rgb,b=texture2D(tex,u-d*f).rgb; float wa=exp(-dot(a-o,a-o)*40.)*(1.-f*.15),wb=exp(-dot(b-o,b-o)*40.)*(1.-f*.15); c+=a*wa+b*wb; W+=wa+wb; } c/=W;
    float l=dot(c,vec3(.3,.59,.11));
    c=mix(c,c*vec3(.78,.84,.66)+vec3(.035,.03,.0),smoothstep(.32,.04,l)*.7); c=mix(c,c*vec3(1.06,1.,.86),smoothstep(.45,.9,l)*.45);
    vec2 g=u/px/cell; float s=vn(vec2(dot(g,fd)*.35,dot(g,vec2(-fd.y,fd.x))*2.6)); c*=.965+.07*s;
    vec2 w=u/px; float cv=sin(w.x*2.1)*sin(w.y*2.1)*.5+.5; c*=.975+.04*cv*vn(w*.4);
    vec2 v=u-.5; c*=1.-dot(v,v)*.45; gl_FragColor=vec4(c,1.); }`;
export const look = { exp: 1.02, env: .32, floor: '#b8894a', cool: .55 };

// ---- the power-up holder: a plaster head on a plinth
export const box = { name: 'plaster head', snd: 'jar', cols: ['#f4ecd8', '#e8dcc0', '#c8643a', '#2a1b14'], make() {
  const g = group(), m = (x, y, z) => rgb(abs(x) < .012 && z > 0 && y > .7 ? '#8a7a64' : y < .5 ? (abs(y - .44) < .02 ? '#2a1b14' : '#c8643a') : '#f4ecd8');
  g.add(blob([cap([0, 0, 0], [0, .46, 0], .34, .34, m, { k: .02 }), ell([0, .62, 0], [.34, .14, .24], m, { k: .08 }), cap([0, .66, 0], [0, .86, 0], .12, .11, m, { k: .06 }), ell([0, 1.1, 0], [.21, .29, .23], m, { k: .06 }), ell([0, 1.06, .21], [.035, .09, .05], m, { k: .04 }), ell([0, 1.3, -.05], [.2, .08, .19], m, { k: .06 })], .035)); return g; } };

// ---- textures: flat paint, slow wide strokes, hard little shadows between slabs
const brushTex = (base, f) => tex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); f(x, w, h); for (let i = 0; i < 420; i++) { x.strokeStyle = `rgba(${rnd() > .5 ? '255,240,200' : '90,50,20'},${.025 + rnd() * .04})`; x.lineWidth = 6 + rnd() * 16; const X = rnd() * w, Y = rnd() * h, a = (rnd() - .5) * .5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + cos(a) * 90, Y + sin(a) * 90); x.stroke(); } grain(x, w, h, 2500, .05); });
const roadTex = {
  stone: () => brushTex('#c9a46c', (x) => { for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const X = i * 160 + (j % 2) * 80; x.fillStyle = `hsl(${32 + rnd() * 6},${34 + rnd() * 8}%,${60 + rnd() * 6}%)`; x.fillRect(X + 3, j * 128 + 3, 154, 122); x.fillStyle = 'rgba(60,30,14,.35)'; x.fillRect(X, j * 128, 160, 3); x.fillRect(X, j * 128, 3, 128); } }),
  cobble: () => brushTex('#d6905a', (x) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? `hsl(${22 + rnd() * 5},${48 + rnd() * 6}%,${62 + rnd() * 5}%)` : `hsl(${34 + rnd() * 5},${44 + rnd() * 6}%,${72 + rnd() * 5}%)`; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } }),
  dirt: () => brushTex('#cf9a56', (x) => { for (const X of [130, 382]) { x.fillStyle = 'rgba(140,80,40,.18)'; x.fillRect(X - 34, 0, 68, 512); } }),
  marble: () => brushTex('#e9d9b2', (x) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = `hsl(40,${30 + rnd() * 8}%,${84 + rnd() * 5}%)`; x.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); } }),
  sand: () => brushTex('#e4c27c', () => {}),
  wood: () => tex(512, 512, (x, w, h) => { for (let j = 0; j < 10; j++) { x.fillStyle = `hsl(${24 + rnd() * 6},${34 + rnd() * 8}%,${34 + rnd() * 8}%)`; x.fillRect(0, j * 51.2, w, 52); x.fillStyle = 'rgba(30,14,6,.7)'; x.fillRect(0, j * 51.2, w, 4); } grain(x, w, h, 3000, .06); }),
};

// ---- the sky: lemon at the horizon, green, then a deep bottle green overhead; a few long streaks of paint
function heaven() {
  const U = { sun: { value: SUN }, t: { value: 0 } }, m = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; varying vec3 d; uniform vec3 sun; uniform float t;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 v=normalize(d); float y=v.y, a=atan(v.z,v.x), s=max(dot(v,sun),0.); float w=n(vec2(a*3.,y*7.))*.08+n(vec2(a*14.,y*60.))*.03-.05; float Y=y+w*.25;
        vec3 c=mix(${v3('#f3dc7e')},${v3('#c9d27e')},smoothstep(.0,.1,Y)); c=mix(c,${v3('#6f9c72')},smoothstep(.07,.3,Y)); c=mix(c,${v3('#2a5e4e')},smoothstep(.25,.55,Y)); c=mix(c,${v3('#12302c')},smoothstep(.5,.95,Y));
        c+=${v3('#ffb050')}*pow(s,10.)*.35*smoothstep(.4,0.,y); c=mix(c,${v3('#fff2b8')},smoothstep(.9985,.9992,s)*.9);
        float st=smoothstep(.62,.8,n(vec2(a*1.2+4.,y*26.)))*smoothstep(.04,.12,y)*smoothstep(.4,.2,y); c=mix(c,c*vec3(.8,.9,.78),st*.5);
        if(y<0.) c=mix(${v3('#e0c46e')},${v3('#5a6a4a')},smoothstep(0.,-.2,y)); c*=1.+(n(vec2(a*40.,y*90.))-.5)*.05; gl_FragColor=vec4(c,1.); }` }));
  m.renderOrder = -1; m.frustumCulled = false; W.g.add(m); W.sky = m; tick((t) => { U.t.value = t; }); return m;
}

// ---- a flat, dark green sea with long lines of light
function sea() {
  const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, sun: { value: SUN } }]), g = new THREE.PlaneGeometry(3600, 3600, 1, 1); g.rotateX(-PI / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ fog: true, uniforms: U,
    vertexShader: `varying vec3 w;
      #include <fog_pars_vertex>
      void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 mvPosition=viewMatrix*q; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `precision highp float; varying vec3 w; uniform float t; uniform vec3 sun;
      #include <fog_pars_fragment>
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 e=normalize(cameraPosition-w); float L=length(cameraPosition-w); float b=n(w.xz*vec2(.012,.05)+vec2(t*.01,0.)), r=n(w.xz*vec2(.04,.35)+vec2(t*.05,t*.02));
        vec3 c=mix(${v3('#1c3a30')},${v3('#2f5a46')},b); c=mix(c,${v3('#4f7a5a')},smoothstep(.72,.9,r)*.6); float f=pow(1.-max(e.y,0.),5.); c=mix(c,${v3('#b9c47a')},f*.55);
        vec3 rf=reflect(-e,vec3(0.,1.,0.)); float g=pow(max(dot(rf,sun),0.),40.)*smoothstep(.6,.85,r); c+=${v3('#ffd890')}*g*1.4; gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` })); m.position.y = -.05; m.renderOrder = 2; W.g.add(m); W.sea = m; tick((t) => { U.t.value = t; }); return m;
}

// ---- an arcaded palazzo, front (+z) to the street: black arches below, little black windows above, a cornice
function arcade(x, z, ry, w, d, h, o = {}) {
  const y = o.y ?? min(ground(x, z), ground(x + cos(ry) * w / 2, z - sin(ry) * w / 2), ground(x - cos(ry) * w / 2, z + sin(ry) * w / 2)), P = (a, b, c, r = 0, s = 1, rx = 0, rz = 0) => mtx(x, y, z, ry).multiply(mtx(a, b, c, r, s, rx, rz));
  const col = o.col || pickOf(WALLS), n = max(2, floor(w / 2.8)), aw = w / n * .64, ah = min(h * .55, 3.6 + aw * .4);
  put(B(w, h + 9, d), P(0, h / 2 - 4.5, 0), col); put(B(w + .5, .45, d + .5), P(0, h + .2, 0), CREAM);
  for (let i = 0; i < n; i++) { const X = (i + .5 - n / 2) * w / n; put(B(aw, ah, .2), P(X, ah / 2, d / 2 + .01), DARK); put(CY(aw / 2, aw / 2, .2, 14), P(X, ah, d / 2 + .01, 0, 1, PI / 2), DARK); if (h > ah + 2.6) put(B(aw * .38, 1.1, .12), P(X, ah + (h - ah) * .55, d / 2 + .01), DARK); }
  if (o.side !== false && d > 5) for (const s of [-1, 1]) { const m = max(1, floor(d / 3.2)); for (let i = 0; i < m; i++) { const Z = (i + .5 - m / 2) * d / m; put(B(.12, 1.1, d / m * .3), P(s * (w / 2 + .01), ah + (h - ah) * .55, Z), DARK); } }
  if (o.top && w > 7) { put(B(w * .45, 3, d * .6), P(-w * .2, h + 1.5, -d * .1), col); put(B(w * .45 + .4, .35, d * .6 + .4), P(-w * .2, h + 3.1, -d * .1), CREAM); for (let k = 0; k < 3; k++) put(B(.7, 1, .12), P(-w * .2 + (k - 1) * w * .13, h + 1.6, d * .2 + .01), DARK); }
}
// ---- the red tower: a drum of brick, two rings of little columns, a cap and two flags
function tower(x, z, s = 1) { const y = ground(x, z) - 1, P = (a, b, c, e = 1) => mtx(x, y, z, 0, s).multiply(mtx(a, b, c, 0, e)); put(CY(3, 3.3, 15, 24), P(0, 7.5, 0), BRICK); put(CY(3.4, 3.4, .5, 24), P(0, 15.2, 0), CREAM);
  for (const [r, Y, hh] of [[3.1, 15.4, 2.6], [2.2, 21.4, 2]]) for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; put(CY(.16, .16, hh, 6), P(cos(a) * r, Y + hh / 2, sin(a) * r), CREAM); }
  put(CY(2.6, 2.6, 3.2, 20), P(0, 19.8, 0), BRICK); put(CY(2.9, 2.9, .4, 20), P(0, 18.2, 0), CREAM); put(CY(2.5, 2.5, .4, 20), P(0, 21.4, 0), CREAM); put(CY(1.7, 1.9, 2, 16), P(0, 24.4, 0), BRICK); put(CY(2.4, 2.4, .35, 16), P(0, 23.5, 0), CREAM); put(SP(1.7, 16, 8), P(0, 25.4, 0, [1, .55, 1]), '#5a7a4a');
  put(CY(.06, .06, 5, 5), P(0, 28.2, 0), DARK); for (const [Y, c, k] of [[30.2, '#d8402a', 1], [29.3, '#3f7a4a', -1]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .45, 0, 0, -.45, 0, k * 3.2, .1 + sin(Y) * .3, 0], 3)); g.computeVertexNormals(); put(g, P(0, Y, 0), c); } }
// ---- factory chimney with a smoke plume
let puffs = []; function chimney(x, z, h = 30) { const y = ground(x, z) - 1; put(CY(.9, 1.7, h, 14), mtx(x, y + h / 2, z), BRICK); put(CY(1.05, 1.05, .8, 14), mtx(x, y + h - .4, z), DARK); for (let k = 0; k < 3; k++) put(CY(1.5 - k * .2, 1.5 - k * .2, .25, 14), mtx(x, y + h * (.25 + k * .2), z), '#c8643a'); puffs.push([x, y + h + .5, z, 1.2]); put(B(9, 5, 6), mtx(x + 5, y + 2, z + 1, .3), '#b8794a'); put(B(9.4, .4, 6.4), mtx(x + 5, y + 4.6, z + 1, .3), CREAM); }

export function build() {
  puffs = []; heaven(); W.g.parent.fog = new THREE.Fog('#d6c88a', 230, 1100);
  const pal = { hill: Cx('#c9a05a'), olive: Cx('#a39a5c'), rust: Cx('#b8703c'), brown: Cx('#8a5a34'), pave: Cx('#d9955c'), sand: Cx('#e6c27a'), wet: Cx('#9a8a5a'), deep: Cx('#24453a') }, g = new THREE.Color();
  terrain((c, x, h, z, sl, St) => { const f = fbm(x * .02, z * .02), b = x < -150 && z > -60; c.copy(pal.hill).lerp(pal.olive, St(f, .42, .62)).lerp(pal.rust, St(noise(x * .015 + 40, z * .015), .55, .8) * .7); c.lerp(pal.sand, St(b ? 6.5 - h : 2.1 - h, 0, b ? 2.5 : .8)); c.lerp(pal.brown, St(sl, .55, 1.05)); if (x > -100 && x < 150 && z > 55 && h > 1.2) c.lerp(pal.pave, .85 * St(z, 55, 72)); if (x > -80 && z > -10 && z < 60 && sl < .5) c.lerp(pal.pave, .5); if (h < .35) c.lerp(pal.wet, St(-h, -.35, .3)); if (h < -1.5) c.lerp(pal.deep, min(1, (-h - 1.5) / 4)); }, { tint: .16, bump: .05 });
  sea();
  const mats = {}; for (const k of Object.keys(roadTex)) mats[k] = road(roadTex[k](), { r: .92, bump: k === 'wood' ? 3 : .6, tint: .06 }); roads(mats, { wood: { slab: .35 } });
  kerbs(stripe(CREAM, '#8a2f1e'), (s) => s.surf !== 'sand' && s.surf !== 'wood');
  furniture((P, w) => { for (const q of [-1, 1]) { put(B(2, 10.4, 2), P(q * w, 4.2, 0), BRICK); put(B(2.5, .5, 2.5), P(q * w, 9.6, 0), CREAM); for (let k = 0; k < 3; k++) put(B(.5, 1.2, .1), P(q * w, 2 + k * 2.4, 1.01), DARK); put(CY(.05, .05, 3, 5), P(q * w, 11.3, 0), DARK); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, .5, 0, 0, -.5, 0, q * -2.6, .2, 0], 3)); g.computeVertexNormals(); put(g, P(q * w, 12.3, 0), q > 0 ? '#d8402a' : '#3f7a4a'); } }, [CREAM, '#8a2f1e']);

  // ---- pier: piles and rope rails, dark against the green water
  for (let i = 0; i < N; i += 5) { const s = S[i]; if (s.surf !== 'wood' || gapped(i)) continue; for (const c of [-1, 1]) { put(CY(.24, .28, s.y + 6.5, 8), mtx(s.x + s.nx * c * (s.hw + .15), (s.y + 1.3 - 5) / 2, s.z + s.nz * c * (s.hw + .15)), '#4a2c1a'); put(CY(.3, .3, .16, 8), mtx(s.x + s.nx * c * (s.hw + .15), s.y + 1.45, s.z + s.nz * c * (s.hw + .15)), CREAM); } }
  const rope = new THREE.MeshStandardMaterial({ color: '#e8cf98', roughness: .9, side: THREE.DoubleSide }); for (const c of [-1, 1]) for (const h of [.55, 1.0]) ribbon(GAPS[0].a - 62, N, (s, i) => { const d = h - abs(sin(i / 5 * PI)) * .14; return [[c * (s.hw + .15), d, 0], [c * (s.hw + .15), d + .09, 1]]; }, rope, 1, { skip: (i) => gapped(i) || at(i).surf !== 'wood' });

  // ---- the painter's stall by the start: Gyro de Chirico, a slowly turning gyro with a tailor's dummy for a head, painting the race on his easel
  const TX = 12, ts = at(idx(TX, 100)), gx = ts.x - ts.nx * (ts.hw + 5.4), gz = ts.z - ts.nz * (ts.hw + 5.4), gy = ts.y - .1, ga = atan2(ts.nx, ts.nz); W.used.push([gx, gz, 5]);
  { const P = (a, b, c, r = 0, s = 1, rx = 0, rz = 0) => mtx(gx, gy, gz, ga).multiply(mtx(a, b, c, r, s, rx, rz)); put(B(3.2, 1, 2.4), P(0, .5, 0), '#8a4a2c'); put(B(3.4, .15, 2.6), P(0, 1.05, 0), CREAM); put(CY(.06, .06, 4.6, 6), P(0, 3.2, 0), '#c8c0b0');
    const meat = new THREE.Mesh(meshField([cap([0, 0, 0], [0, 2.3, 0], .5, .85, (x, y, z) => { const a = atan2(z, x), q = sin(a * 9 + y * 4) * .5 + .5, k = noise(a * 3 + 9, y * 6); return rgb(q > .78 ? '#5a2a12' : k > .55 ? '#c8783a' : '#9a5426'); }, { k: .1 })], .07), vcol); meat.position.set(gx, gy + 1.2, gz); meat.castShadow = true; W.g.add(meat); tick((t) => { meat.rotation.y = t * .6; });
    const skin = (x, y, z) => rgb(abs(x) < .014 && z > 0 ? '#7a6a54' : '#efe2c4'), head = meshField([ell([0, 0, 0], [.34, .46, .36], skin, { k: .04 }), cap([0, -.38, 0], [0, -.62, 0], .12, .14, skin, { k: .06 }), ell([0, .43, -.04], [.42, .1, .4], '#1a1612', { k: .04 }), sph([0, .54, -.04], .06, '#1a1612', { k: .02 }), cap([.3, -.75, .05], [.95, -.6, .55], .09, .07, '#efe2c4', { k: .05 }), cap([.95, -.6, .55], [1.4, -.2, .9], .025, .02, '#6b3a1e', { k: .02 }), sph([1.42, -.18, .92], .05, '#2f62c0', { k: .02 }), cap([-.3, -.75, .05], [-.8, -.9, .5], .09, .07, '#efe2c4', { k: .05 }), ell([-.95, -.88, .6], [.4, .05, .3], '#e8c88a', { k: .05 }), sph([-1.05, -.82, .55], .06, '#d8402a', { k: .02 }), sph([-.85, -.82, .7], .06, '#3f7a4a', { k: .02 }), sph([-1.1, -.82, .75], .06, '#ffd23a', { k: .02 })], .045);
    put(head, P(0, 4.75, 0));
    const pic = tex(256, 200, (x) => { x.fillStyle = '#3f7a5e'; x.fillRect(0, 0, 256, 200); const gr = x.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, '#1d4a3e'); gr.addColorStop(1, '#e8d77a'); x.fillStyle = gr; x.fillRect(0, 0, 256, 120); x.fillStyle = '#d9955c'; x.beginPath(); x.moveTo(0, 200); x.lineTo(256, 200); x.lineTo(256, 120); x.lineTo(0, 120); x.fill(); x.fillStyle = '#e0b878'; x.beginPath(); x.moveTo(0, 50); x.lineTo(120, 92); x.lineTo(120, 150); x.lineTo(0, 200); x.fill(); x.fillStyle = '#2a1b14'; for (let i = 0; i < 4; i++) { const X = 10 + i * 28, h = 34 - i * 5; x.fillRect(X, 150 - i * 12 - h + 18, 14 - i, h); x.beginPath(); x.arc(X + 7 - i / 2, 150 - i * 12 - h + 18, 7 - i / 2, PI, 0); x.fill(); } x.fillStyle = '#a8402a'; x.fillRect(190, 40, 18, 80); x.fillStyle = '#ecd8a8'; x.fillRect(150, 150, 46, 14); x.fillStyle = 'rgba(40,20,10,.55)'; x.beginPath(); x.moveTo(120, 150); x.lineTo(256, 185); x.lineTo(256, 200); x.lineTo(120, 165); x.fill(); x.fillStyle = '#2a1b14'; x.fillRect(200, 104, 40, 6); x.beginPath(); x.arc(196, 98, 5, 0, 7); x.fill(); }, false);
    const ez = assemble([[B(3, 2.4, .12), mtx(0, .5, 0), '#c8924a'], [B(.16, 4.6, .16), mtx(-1.2, -.6, -.2, 0, 1, .12), '#6b3a1e'], [B(.16, 4.6, .16), mtx(1.2, -.6, -.2, 0, 1, .12), '#6b3a1e'], [B(.16, 4.4, .16), mtx(0, -.8, -.8, 0, 1, -.3), '#6b3a1e']]); const cv = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), new THREE.MeshStandardMaterial({ map: pic, roughness: .9 })); cv.position.set(0, .5, .07); ez.add(cv); ez.applyMatrix4(P(3.1, 2.8, .9, -.55)); ez.rotation.order = 'YXZ'; W.g.add(ez);
    const sign = tex(512, 96, (x) => { x.fillStyle = CREAM; x.fillRect(0, 0, 512, 96); x.fillStyle = '#8a2f1e'; x.font = 'italic 700 54px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Gyro de Chirico', 256, 50, 480); }, false); const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .64), new THREE.MeshStandardMaterial({ map: sign, roughness: .8 })); sg.applyMatrix4(P(0, .55, 1.22)); W.g.add(sg); }

  // ---- marble: the sleeping Ariadne on her plinth, and draped statues on tall bases
  const marble = (x, y, z) => rgb(noise(x * 3 + y * 2, z * 3) > .62 ? '#e2d4b4' : '#f4ead2');
  const ariadne = meshField([ell([-.15, .5, 0], [.5, .2, .26], marble), ell([.45, .42, .02], [.46, .24, .34], marble, { k: .12 }), ell([1.15, .3, .08], [.6, .17, .3], marble, { k: .12 }), cap([1.4, .3, -.05], [1.9, .22, -.12], .13, .1, marble, { k: .08 }), ell([-.62, .64, .05], [.18, .2, .2], marble, { k: .1 }), sph([-.82, .9, .06], .16, marble, { k: .08 }), ell([-.86, 1.0, -.02], [.17, .12, .17], '#d8c8a4', { k: .06 }), cap([-.62, .5, .2], [-.9, .82, .18], .07, .06, marble, { k: .06 }), cap([-.1, .62, .22], [.5, .55, .32], .07, .06, marble, { k: .06 }), ell([.5, .5, .24], [.6, .14, .2], (x, y, z) => rgb(sin(x * 30) > .3 ? '#e4d6b6' : '#f4ead2'), { k: .14 })], .06);
  const standing = meshField([cap([0, 0, 0], [0, 1.15, 0], .34, .22, (x, y, z) => rgb(sin(atan2(z, x) * 7) > .4 ? '#e0d2b0' : '#f2e8d0'), { k: .05 }), ell([0, 1.45, 0], [.24, .32, .17], marble, { k: .1 }), cap([0, 1.7, 0], [0, 1.8, 0], .07, .07, marble, { k: .05 }), sph([0, 1.93, .01], .14, marble, { k: .05 }), cap([.2, 1.6, 0], [.42, 2.15, .05], .06, .05, marble, { k: .05 }), cap([-.2, 1.6, 0], [-.3, 1.05, .1], .06, .05, marble, { k: .05 })], .05);
  const plinth = (x, z, a, w, h, d, sc, geo) => { const y = ground(x, z) - .2; put(B(w, h, d), mtx(x, y + h / 2, z, a), '#d9c08e'); put(B(w + .3, .25, d + .3), mtx(x, y + h, z, a), CREAM); put(geo, mtx(x, y + h + .1, z, a, sc)); };
  { const i = idx(-30, 100), [x, z, s] = off(i, -(at(i).hw + at(i).sh + 3.6)); W.used.push([x, z, 5]); plinth(x, z, yawOf(s) + PI / 2, 7, 1.6, 3, 2.9, ariadne); }
  { const s = at(idx(112, 0)), [x, z] = off(idx(112, 0), s.hw + 9); if (free(x, z, 4)) plinth(x, z, yawTo(s, 1) + PI / 2, 5.6, 1.6, 2.4, 2.2, ariadne); }
  for (const [px, pz, c, d] of [[88, 94, -1, 6], [130, 68, -1, 6], [66, 6, 1, 7], [34, -22, -1, 7], [-50, -60, 1, 7], [-62, 20, -1, 7], [-144, -28, 1, 8], [104, -118, -1, 8]]) { const i = idx(px, pz), s = at(i), [x, z] = off(i, c * (s.hw + s.sh + d)); if (ground(x, z) < .5 || !clear(x, z, 1.5) || !free(x, z, 2)) continue; plinth(x, z, yawTo(s, c) + PI, 1.3, 3.2, 1.3, 1.5, standing); }

  // ---- quay front: one long arcade after another, facing the sea
  for (let x = -84; x < 108;) { const w = 12 + rnd() * 10, d = 7 + rnd() * 2, cx = x + w / 2, z = 98 - 8.5 - 1.5 - d / 2 - 4.6 - max(0, cx - 70) * .28; x += w + 1.5 + rnd() * 3; if (!clear(cx, z, d * .5) || !free(cx, z, w * .45)) continue; arcade(cx, z, 0, w, d, 6 + rnd() * 5, { top: rnd() < .4 }); }
  // ---- the village up the hill: arcades along the street, palazzi behind
  for (let k = 0; k < 200; k++) { const a = idx(128, 72), b = idx(36, -30), i = a + floor(rnd() * (b - a)), s = at(i), c = rnd() < .5 ? -1 : 1, row = floor(rnd() * 2), w = 10 + rnd() * 8, d = 7 + rnd() * 3, l = s.hw + s.sh + 2 + d / 2 + row * 12, x = s.x + s.nx * c * l, z = s.z + s.nz * c * l; if (ground(x, z) < 1 || !clear(x, z, d * .5 + .4) || !free(x, z, w * .42)) continue; arcade(x, z, atan2(-s.nx * c, -s.nz * c) + PI / 2 * 0, w, d, 5 + rnd() * 5, { top: rnd() < .3 }); }
  for (let k = 0; k < 90; k++) { const x = -70 + rnd() * 180, z = 24 + rnd() * 48, y = ground(x, z); if (y < 2 || !clear(x, z, 7) || !free(x, z, 6)) continue; arcade(x, z, (rnd() - .5) * .3 + (rnd() < .5 ? 0 : PI / 2), 9 + rnd() * 7, 7 + rnd() * 3, 5 + rnd() * 5, { top: rnd() < .4 }); }

  // ---- red towers and chimneys on the hills
  for (const [x, z, s] of [[146, -44, 1], [16, -46, .8], [-84, -34, .9], [150, -150, 1.2], [-118, -120, 1.1], [-250, -140, 1.4]]) { if (!clear(x, z, 4 * s) || !free(x, z, 4 * s)) continue; tower(x, z, s); }
  for (const [x, z, h] of [[190, 30, 34], [178, -96, 28], [-46, -176, 36], [70, -200, 40], [-200, -90, 30], [230, -40, 38]]) { if (!clear(x, z, 8) || !free(x, z, 7)) continue; chimney(x, z, h); }

  // ---- temple on the cliff, columns lining the marble stretch, statues on the way
  const drum = (() => { const s = new THREE.Shape(); for (let i = 0; i <= 64; i++) { const a = i / 64 * PI * 2, r = .62 - .04 * abs(sin(a * 8)); i ? s.lineTo(cos(a) * r, sin(a) * r) : s.moveTo(cos(a) * r, sin(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-PI / 2); return g; })();
  const column = (x, y, z, h, broken) => { put(B(1.75, .35, 1.75), mtx(x, y + .1, z), '#e0cc9e'); put(drum, mtx(x, y + .25, z, 0, [1, h, 1]), '#f0e2be'); if (!broken) { put(CY(.95, .62, .5, 16), mtx(x, y + h + .45, z), '#eadbb6'); put(B(1.9, .35, 1.9), mtx(x, y + h + .85, z), '#f0e2be'); } else put(drum, mtx(x + 1.6, y + .55, z + .8, rnd() * 3, [.95, 1.6, .95], 0, PI / 2), '#e8d8b0'); };
  { const s = at(idx(10, -118)), l = 27, c = s.z + s.nz < s.z ? 1 : -1, X = s.x + s.nx * c * l, Z = s.z + s.nz * c * l, ry = atan2(-s.nx * c, -s.nz * c), y = s.y + .8; W.used.push([X, Z, 19]); const T = (a, b) => [X + cos(ry) * a + sin(ry) * b, Z - sin(ry) * a + cos(ry) * b];
    for (let k = 0; k < 3; k++) put(B(30 - k * 1.6, k ? .55 : 8, 17 - k * 1.6), mtx(X, y + k * .55 - (k ? 0 : 3.72), Z, ry), k % 2 ? '#f0e2be' : '#d9c08e');
    for (let i = 0; i < 8; i++) for (const b of [-6, 6]) { const [a, q] = T(-12.2 + i * 3.5, b); column(a, y + 1.4, q, b > 0 ? 7.2 : i > 5 ? 3 + (i % 2) * 2 : 7.2, b < 0 && i > 5); } for (const b of [-2, 2]) for (const e of [-12.2, 12.3]) { const [a, q] = T(e, b); column(a, y + 1.4, q, 7.2, false); }
    const P = (a, b, d) => mtx(X, y, Z, ry).multiply(mtx(a, b, d)); put(B(27.4, 1.3, 2.1), P(0, 10.3, 6), '#f0e2be'); put(B(18, 1.3, 2.1), P(-4.6, 10.3, -6), '#f0e2be'); for (const e of [-12.2, 12.3]) put(B(2.1, 1.3, e < 0 ? 12 : 7), P(e, 10.3, e < 0 ? 0 : 2.6), '#f0e2be'); const ped = new THREE.Shape(); ped.moveTo(-13.9, 0); ped.lineTo(13.9, 0); ped.lineTo(0, 4.2); put(new THREE.ExtrudeGeometry(ped, { depth: 1.4, bevelEnabled: false }), P(0, 11.3, 5.2), '#e8d6ae'); }
  for (let i = idx(84, -124); i < idx(-36, -88); i += 13) for (const c of [-1, 1]) { const s = at(i), l = s.hw + s.sh + 1.5, x = s.x + s.nx * c * l, z = s.z + s.nz * c * l; if (!free(x, z, 1.2)) continue; const br = rnd() < .3; column(x, ground(x, z) - .1, z, br ? 1.4 + rnd() * 2 : 5.4, br); }

  // ---- tailors' dummies instead of a crowd: they watch, they do not cheer
  const seam = (x, y, z) => rgb(abs(x) < .016 && z > 0 || abs(y - 1.36) < .012 ? '#5a3a22' : '#f2e2c0'), dummy = meshField([...[0, 2.1, 4.2].map((a) => cap([0, .5, 0], [sin(a) * .42, 0, cos(a) * .42], .035, .03, '#3a2414', { k: .03 })), cap([0, .45, 0], [0, .95, 0], .04, .04, '#5a3a22'), ell([0, 1.44, 0], [.34, .17, .2], seam, { k: .04 }), ell([0, 1.16, 0], [.21, .3, .17], seam, { k: .1 }), ell([0, .98, 0], [.26, .14, .19], seam, { k: .08 }), sph([0, 1.66, 0], .055, '#5a3a22', { k: .02 }), cap([0, 1.64, 0], [0, 1.76, 0], .07, .07, '#f2e2c0', { k: .03 }), ell([0, 1.97, 0], [.15, .22, .16], (x, y, z) => rgb(abs(x) < .012 && z > 0 ? '#6b5a44' : '#f2e2c0'), { k: .04 })], .04);
  const DUM = [], DC = ['#ffffff', '#ffd9b0', '#c8e0c0', '#ffc0a0', '#e8d8ff'];
  for (const [a, b, st, p] of [[0, 130, 3, .35], [idx(133, 62), idx(40, -18), 4, .3], [idx(60, -127), idx(-20, -106), 3, .35], [idx(-176, -26), idx(-200, 48), 4, .3]]) for (let i = a; i < b; i += st) for (const c of [-1, 1]) if (rnd() < p) { const s = at(i), l = s.hw + s.sh + 1.4 + rnd() * 1.5, x = s.x + s.nx * c * l, z = s.z + s.nz * c * l, y = ground(x, z); if (y < s.y - 1.2 || y < .4 || hypot(x - gx, z - gz) < 6) continue; DUM.push([x, max(y, s.surf === 'stone' ? s.y - .1 : y), z, yawTo(s, c) + (rnd() - .5) * .8, 1 + rnd() * .2, pickOf(DC)]); }
  scatter(dummy, DUM, vcol, { cell: 80 });

  // ---- a few black cypresses and dark bushes, far apart
  const cyp = meshField([cap([0, -.3, 0], [0, .8, 0], .16, .16, '#3a2414'), ...Array.from({ length: 14 }, (_, i) => { const f = i / 13, a = i * 2.4, r = .5 * (1 - f) ** .75 + .04; return cap([cos(a) * r * .5, .9 + f * 5.4, sin(a) * r * .5], [cos(a) * r * .4, 1.5 + f * 5.4, sin(a) * r * .4], r * .65 + .06, r * .2 + .03, i % 3 ? '#23402c' : '#2f5236', { k: .12 }); })], .16), CYP = [];
  for (let k = 0; k < 1400; k++) { const x = HF.x0 + rnd() * HF.nx * HF.c, z = HF.z0 + rnd() * HF.nz * HF.c, y = ground(x, z); if (y < 2.4 || roadDist(x, z) < 14) continue; const s = S[locate(x, z).i]; if (roadDist(x, z) - s.hw - s.sh < 3 || !free(x, z, 3)) continue; CYP.push([x, y - .2, z, rnd() * 6, .9 + rnd() * .7]); if (CYP.length > (LOW ? 140 : 320)) break; }
  scatter(cyp, CYP, vcol);

  // ---- low walls along the country road, ochre posts and rails
  for (let i = idx(50, -54); i < idx(-44, -74); i += 4) for (const c of [-1, 1]) { const s = at(i), l = s.hw + s.sh + .5; put(B(.5, 1.3, .5), mtx(s.x + s.nx * c * l, s.y + .3, s.z + s.nz * c * l, atan2(s.tx, s.tz)), CREAM); put(B(.16, .16, LEN / N * 4.3), mtx(s.x + s.nx * c * l + s.tx * 2, s.y + .68 + (at(i + 4).y - s.y) / 2, s.z + s.nz * c * l + s.tz * 2, atan2(s.tx, s.tz)), '#6b3a1e'); }
  for (let i = idx(134, 60); i < idx(40, -18); i += 3) for (const c of [-1, 1]) { const s = at(i), l = s.hw + s.sh + .45; put(B(.55, 1.5, LEN / N * 3.5), mtx(s.x + s.nx * c * l, s.y + .15, s.z + s.nz * c * l, atan2(s.tx, s.tz)), '#e0b878'); }
  for (let x = -74; x < 100; x += 8) { const s = at(idx(x, 100)), l = s.hw + 1.9; put(CY(.22, .3, .8, 8), mtx(s.x + s.nx * l, s.y + .3, s.z + s.nz * l), DARK); }

  // ---- the viaduct across the sea, and the train that runs along it, puffing
  const VZ = 214, VY = 9, VX = [-360, 330]; const span = (() => { const sh = new THREE.Shape(); sh.moveTo(-6, -4); sh.lineTo(6, -4); sh.lineTo(6, VY + .9); sh.lineTo(-6, VY + .9); sh.closePath(); const h = new THREE.Path(), r = 4.6, c = VY - 1.3 - r; h.moveTo(-r, -4); h.lineTo(r, -4); h.lineTo(r, c); h.absarc(0, c, r, 0, PI, false); h.lineTo(-r, -4); sh.holes.push(h); const g = new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -1.7); return g; })();
  for (let x = VX[0]; x < VX[1]; x += 12) { put(span, mtx(x + 6, 0, VZ), '#d8bf8a'); put(B(12, .3, 4), mtx(x + 6, VY + 1, VZ), CREAM); }
  const train = new THREE.Group(), cars = [[B(5.2, 2, 2.2), mtx(0, 1.4, 0), DARK], [CY(.95, .95, 4.6, 14), mtx(.4, 1.9, 0, 0, 1, 0, PI / 2), '#2e2620'], [CY(.32, .45, 1.4, 10), mtx(2, 3.2, 0), DARK], [B(1.8, 2.6, 2.3), mtx(-2, 2.2, 0), '#3a2c24'], [B(2.1, .25, 2.5), mtx(-2, 3.6, 0), '#8a2f1e']];
  for (let k = 0; k < 4; k++) { const X = -6.4 - k * 5.4; cars.push([B(5, 2.4, 2.3), mtx(X, 1.9, 0), k % 2 ? '#3f5a4a' : '#5a2e22'], [B(5.2, .25, 2.5), mtx(X, 3.2, 0), DARK]); for (let j = 0; j < 4; j++) cars.push([B(.7, .7, 2.34), mtx(X - 1.8 + j * 1.2, 2.3, 0), '#e8d77a']); }
  for (const X of [1.6, -.4, -2.2]) for (const s of [-1, 1]) cars.push([CY(.45, .45, .2, 10), mtx(X, .5, s * 1.1, 0, 1, PI / 2), '#1a1410']); train.add(assemble(cars)); W.g.add(train);
  const TRL = VX[1] - VX[0] - 40; tick((t) => { const x = VX[0] + 20 + ((t * 9) % TRL); train.position.set(x, VY + 1.1, VZ); }); puffs.push({ train });

  // ---- smoke: white puffs that rise and swell, from the chimneys and the engine
  { const n = 7, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: 1, emissive: '#d8c8a0', emissiveIntensity: .25, flatShading: true }), puffs.length * n), q = new THREE.Matrix4(), v = V(0, 0, 0); m.frustumCulled = false; W.g.add(m);
    tick((t) => { let k = 0; for (const p of puffs) { const tr = p.train, bx = tr ? tr.position.x + 2 : p[0], by = tr ? tr.position.y + 3.9 : p[1], bz = tr ? VZ : p[2], s0 = tr ? .7 : p[3]; for (let j = 0; j < n; j++) { const f = (t * .18 + j / n + (tr ? 0 : bx * .013)) % 1, r = s0 * (.6 + f * 2.6); v.set(bx - (tr ? f * 26 : f * 9), by + f * (tr ? 6 : 16), bz + (tr ? 0 : f * 4)); q.makeScale(r * 1.3, r, r).setPosition(v); m.setMatrixAt(k++, q); } } m.instanceMatrix.needsUpdate = true; }); }

  // ---- sailing ships with white sails, waiting in the harbour mouth
  const hull = (() => { const g = new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, PI / 2, PI / 2); g.scale(1.3, 1, 4); return g; })();
  for (const [x, z, r, s] of [[-40, 150, .2, 1.5], [70, 165, -.3, 1.8], [-150, 150, .9, 1.4], [180, 150, -.6, 1.6]]) { const g = new THREE.Group(), h = new THREE.Mesh(hull, new THREE.MeshStandardMaterial({ color: '#2a1b14', roughness: .8 })); h.position.y = .8; g.add(h);
    for (const [Z, H] of [[-1.4, 9], [1.4, 7]]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, H); sh.quadraticCurveTo(2.6, H * .5, 3.2, 0); const sl = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), new THREE.MeshStandardMaterial({ color: '#f6ecd2', side: THREE.DoubleSide, emissive: '#c8a878', emissiveIntensity: .35 })); sl.rotation.y = PI / 2; sl.position.set(0, 1.4, Z); g.add(sl); const mm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, H + 1, 5), M.dark); mm.position.set(0, 1.4 + H / 2, Z); g.add(mm); }
    g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(s); W.g.add(g); tick((t) => { g.position.y = sin(t * .8 + x) * .1 - .2; g.rotation.z = sin(t * .6 + z) * .03; }); }

  finish();
  light({ sky: '#c8cc9c', ground: '#c8884a', hemi: 1.3, color: '#ffcf86', power: 4.2, dir: SUN, range: 90 });
}
