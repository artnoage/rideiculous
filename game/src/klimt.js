// The Cow in Gold: the alps course as a Klimt. Gold leaf sky with spirals, patchwork mountains of robe patterns, Attersee meadows of flower dots, birch woods, Trees of Life, gilded cows, and the painter himself: Gustav Klimb.
import * as THREE from 'three';
import { ell, sph, cap, box as sbox, meshField, rgb } from './sdf.js';
import { N, GAPS, HF, ground, roadDist, at, noise, fbm } from './track.js';
import { LOW } from './quality.js';
import { mesh, group } from './rides.js';
import { cowGeo } from './alps.js';
import { W, V, Cx, rnd, pickOf, tex, road, mtx, put, add, B, RB, CY, SP, CO, LA, clear, free, idx, off, yawTo, yawOf, ribbon, gapped, roads, kerbs, stripe, furniture, flags, terrain, scatter, crowd, light, tick, figure, detail, finish, assemble, sin, cos, PI, abs, min, max, floor, hypot, atan2 } from './kit.js';

const SUN = V(.5, .55, .62).normalize(), GOLD = '#e2b13c', INK = '#15110c', IVORY = '#f3ead2', TEAL = '#2f8f8a';
export const look = { exp: 1.04, env: .62, floor: '#9a6a1c', cool: .15 };

// ---- the motifs, in GLSL. Linear colours. kGold = how much of this pixel is gold leaf (makes it metal).
const KL = `float kGold=0.; float kh(vec2 p){ return dh(vec3(p,7.31)); }
float kaa(vec2 g){ return 1.-smoothstep(.22,.8,max(length(dFdx(g)),length(dFdy(g)))); }
vec3 kleaf(vec2 g){ vec2 c=floor(g*4.); return mix(vec3(.5,.29,.04),vec3(.98,.7,.2),kh(c))*(.85+.3*kh(c+3.)); }
vec3 kpat(vec2 g, float sty){ vec2 i=floor(g), q=fract(g)-.5; float r=kh(i+sty*17.), r2=kh(i+4.1), L=length(q); vec3 K=vec3(.012,.01,.008), Wh=vec3(.86,.82,.7), G=kleaf(g);
  vec3 P0=sty<.5?vec3(.62,.06,.04):sty<1.5?vec3(.03,.14,.5):sty<2.5?vec3(.02,.3,.26):vec3(.6,.22,.4); vec3 c=G; float m=1.;
  if(sty>2.5){ G=mix(vec3(.78,.78,.74),vec3(.95,.93,.88),kh(floor(g*4.))); c=G; m=0.; }
  if(r<.26){ float a=atan(q.y,q.x)/6.2832, f=fract(L*6.5-a), l=(1.-smoothstep(.1,.2,abs(f-.5)))*step(L,.46); c=mix(c,sty>2.5?vec3(.75,.5,.12):K,l); m=sty>2.5?l:m*(1.-l); }
  else if(r<.46){ float e=abs(q.y)/max(.001,.24*(1.-4.*q.x*q.x)); if(e<1.&&abs(q.x)<.5){ c=e>.78?K:Wh; m=0.; if(L<.12){ c=P0; } if(L<.055) c=K; } }
  else if(r<.66){ vec2 h=vec2(.18+r2*.22,.3+kh(i+8.)*.16); vec2 b=abs(q)/h; float o=max(b.x,b.y); if(o<1.){ c=K; m=0.; vec2 s=fract((q+h)*vec2(3.,4.)/h/2.); if(o<.86&&abs(s.x-.5)<.28&&abs(s.y-.5)<.28) c=r2<.5?Wh:G; if(o<.86&&abs(s.x-.5)<.28&&abs(s.y-.5)<.28&&r2>=.5) m=1.; } }
  else if(r<.84){ float k=floor(L*9.); if(L<.45){ c=mod(k,3.)<1.?P0:mod(k,3.)<2.?Wh:K; m=0.; if(mod(k,4.)>2.5){ c=G; m=1.; } } }
  else { vec2 d=fract(g*3.)-.5; if(length(d)<.16){ c=r2<.5?Wh:K; m=0.; } }
  kGold=m; return c; }
vec3 kdots(vec2 g, vec3 base){ vec2 i=floor(g), q=fract(g)-.5-(vec2(kh(i+1.),kh(i+2.))-.5)*.36; float r=kh(i); vec3 pc=r<.2?vec3(.85,.62,.06):r<.34?vec3(.86,.84,.76):r<.47?vec3(.62,.05,.05):r<.56?vec3(.3,.08,.42):r<.66?vec3(.08,.16,.62):r<.8?vec3(.3,.55,.08):vec3(.06,.2,.04); return mix(base,pc,smoothstep(.36,.27,length(q))); }`;
const AVG = 'vec3(.56,.37,.09)';
// a material with motifs whose gold parts turn to metal: body sets diffuseColor and kGold
function gild(mat, o = {}) { detail(mat, { ...o, fn: HASHLESS + (o.fn || ''), gild: 1 }); const f = mat.onBeforeCompile; mat.onBeforeCompile = (s) => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,${(o.metal ?? .9).toFixed(2)},kGold); roughnessFactor=mix(roughnessFactor,${(o.rough ?? .38).toFixed(2)},kGold);`); }; return mat; }
const HASHLESS = KL;

// ---- the sky: gold leaf, slow spirals, a sun of rings
function heaven() {
  const U = { t: { value: 0 }, sun: { value: SUN } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; varying vec3 d; uniform float t; uniform vec3 sun;
    float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
    float aa(vec2 g){ return 1.-smoothstep(.25,.9,max(length(dFdx(g)),length(dFdy(g)))); }
    void main(){ vec3 v=normalize(d); vec2 p=v.xz/(1.+max(v.y,-.1)); float y=v.y;
      vec2 tc=floor(p*70.); vec3 c=mix(vec3(.42,.27,.05),vec3(.86,.6,.16),hh(tc))*(.86+.28*hh(tc+5.)); c=mix(c,vec3(.6,.42,.12),1.-aa(p*70.));
      c*=.82+.3*nn(p*5.+3.);
      // slow spirals, the Tree of Life's own
      vec2 g=p*3.2+vec2(t*.01,0.), i=floor(g), q=fract(g)-.5; float r=hh(i), L=length(q);
      if(r<.55){ q+=(vec2(hh(i+2.),hh(i+3.))-.5)*.2; L=length(q); float a=atan(q.y,q.x)/6.2832+t*.02*(r<.27?1.:-1.), f=fract(L*7.-a); float l=(1.-smoothstep(.08,.17,abs(f-.5)))*smoothstep(.47,.4,L); c=mix(c,vec3(.1,.06,.02),l*aa(g*7.)*.85); }
      else if(r<.75){ float e=abs(q.y)/max(.001,.22*(1.-4.*q.x*q.x)); if(e<1.&&abs(q.x)<.5){ vec3 k=e>.75?vec3(.05,.04,.03):vec3(.78,.74,.62); if(L<.1) k=vec3(.04,.22,.3); if(L<.045) k=vec3(.03); c=mix(c,k,aa(g*4.)); } }
      else { vec2 s=fract(g*4.)-.5; float b=max(abs(s.x),abs(s.y)); if(b<.32) c=mix(c,b<.2?(hh(floor(g*4.))<.5?vec3(.8,.76,.64):vec3(.55,.04,.03)):vec3(.04,.03,.02),aa(g*12.)); }
      // a sun of rings
      float sd=acos(clamp(dot(v,sun),-1.,1.)); if(sd<.13){ float k=floor(sd*90.); vec3 rc=mod(k,3.)<1.?vec3(.9,.25,.05):mod(k,3.)<2.?vec3(1.,.78,.25):vec3(.35,.1,.02); c=mix(c,rc*.95,smoothstep(.13,.125,sd)); }
      // the horizon: a band of meadow dots under a blue line
      float hz=smoothstep(.16,.0,y); vec2 dg=vec2(atan(v.z,v.x)*90.,y*140.), di=floor(dg); float dr=hh(di); vec3 dc=dr<.3?vec3(.85,.62,.08):dr<.5?vec3(.6,.05,.05):dr<.7?vec3(.08,.18,.6):vec3(.2,.45,.08); float dot1=smoothstep(.38,.28,length(fract(dg)-.5))*aa(dg);
      c=mix(c,mix(vec3(.08,.2,.1),dc,dot1),hz*.9); c=mix(c,vec3(.1,.25,.45),smoothstep(.02,0.,abs(y-.17))*.7);
      gl_FragColor=vec4(c,1.); }` }));
  m.renderOrder = -1; m.frustumCulled = false; W.g.add(m); W.sky = m; tick((t) => { U.t.value = t; });
}

// ---- Unterach houses: white walls, red roofs, many windows
const prism = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
function house(x, z, ry, k = 1) {
  const y = min(ground(x + 4 * k, z), ground(x - 4 * k, z), ground(x, z + 4 * k), ground(x, z - 4 * k)) - .2, M = mtx(x, y, z, ry, k), P = (...a) => M.clone().multiply(mtx(...a)), w = 8.4, d = 7.4, c = pickOf(['#f6eedb', '#f1e3b8', '#f7f1e4', '#e9d79a', '#f0e6d0']), roof = pickOf(['#c8432a', '#b5502e', '#d9622e', '#9a3a2a']);
  put(B(w, 6.6, d), P(0, 3.1, 0), c); put(prism(w + .6, 3.6, d + .6), P(0, 6.4, 0), roof);
  for (const q of [-1, 1]) for (let r = 0; r < 2; r++) for (let n = 0; n < 4; n++) { const X = (n - 1.5) * 1.9, Y = 1.6 + r * 2.6; put(B(.9, 1.3, .1), P(X, Y, q * (d / 2 + .05)), pickOf(['#20302c', '#2a3a40', '#1c2622'])); put(B(1.1, .14, .14), P(X, Y - .72, q * (d / 2 + .08)), '#fffaf0'); }
  for (const q of [-1, 1]) for (let n = 0; n < 3; n++) put(B(.1, 1.3, .9), P(q * (w / 2 + .05), 3, (n - 1) * 2.2), '#20302c');
  put(B(.9, 2.2, .9), P(w * .25, 8.4, 1.5), '#c9b89a');
}

export function build() {
  heaven(); W.g.parent.fog = new THREE.Fog('#b08a40', 200, 1000);
  const HU = 'vec3 nw=normalize(vDN); vec2 gp=abs(nw.y)>.62?p.xz:(abs(nw.x)>abs(nw.z)?p.zy:p.xy);';
  // ---- the land: meadows of flower dots below, patchwork robes above, silver at the top
  const n0 = W.g.children.length;
  terrain((c, x, h, z, sl, St) => { const f = fbm(x * .03, z * .03); c.setRGB(.92 + f * .12, .92 + f * .1, .9 + f * .08); }, { cut: -90, tint: .05, bump: .12, scale: 1.1, r: .85, fn: KL, body: `{ ${HU} float pt=dn(p*.016+3.), h=p.y+(pt-.5)*34.;
      vec3 col; float gf=kaa(gp*.2);
      if(h<26.&&nw.y>.8){ vec3 base=mix(vec3(.05,.17,.03),vec3(.16,.34,.05),dn(p*.05)); float a=kaa(gp*1.3); col=mix(mix(base,vec3(.3,.3,.12),.3),kdots(gp*1.3,base),a); kGold=0.; }
      else { float sty=floor(dn(p*.011+9.)*3.99); if(h>92.) sty=3.; vec3 pc=kpat(gp*.2,sty); col=mix(sty>2.5?vec3(.82,.8,.75):${AVG},pc,gf); kGold*=gf; }
      diffuseColor.rgb*=col; }` });
  for (const m of W.g.children.slice(n0)) if (m.isMesh) { const mt = m.material; if (mt.userData.k) continue; mt.userData.k = 1; const f = mt.onBeforeCompile, key = mt.customProgramCacheKey(); mt.onBeforeCompile = (s) => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=mix(metalnessFactor,.9,kGold); roughnessFactor=mix(roughnessFactor,.32,kGold);'); }; mt.customProgramCacheKey = () => key + 'klimt'; }

  // ---- the roads, laid in mosaic
  const white = () => tex(4, 4, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 4); }), way = (body, o = {}) => gild(new THREE.MeshStandardMaterial({ map: white(), roughness: o.r ?? .7 }), { scale: .9, tint: o.tint ?? .1, bump: 0, body: `{ vec2 g=vMapUv*vec2(9.,9.); ${body} }`, metal: o.metal, rough: o.rough });
  const M = {
    paving: way('vec2 q=g*3.; vec2 i=floor(q); float r=kh(i); vec3 c=r<.78?kleaf(q*.25+.13):r<.9?vec3(.62,.3,.05):r<.97?vec3(.82,.76,.6):vec3(.03); float e=step(.1,fract(q.x))*step(.1,fract(q.y)); c*=mix(.55,1.,e); float a=kaa(q); c=mix(vec3(.5,.33,.09),c,a); kGold=step(r,.78)*e*a; vec2 s=g*.34; vec2 si=floor(s), sq=fract(s)-.5; float L=length(sq); if(kh(si)<.4){ float an=atan(sq.y,sq.x)/6.2832, f=fract(L*6.-an); float l=(1.-smoothstep(.07,.15,abs(f-.5)))*step(L,.44)*kaa(s*6.); c=mix(c,vec3(.04,.025,.01),l*.9); kGold*=1.-l; } float ed=abs(g.x/9.-.5); if(ed>.8){ vec2 b=floor(vec2(g.x*1.2,g.y*1.2)); float ch=mod(b.x+b.y,2.); c=mix(c,ch<1.?vec3(.02):vec3(.84,.8,.68),kaa(g*1.2)); kGold=0.; } diffuseColor.rgb*=c;'),
    snow: way('vec2 q=g*2.2; vec2 i=floor(q); vec3 c=mix(vec3(.74,.76,.78),vec3(.96,.95,.92),kh(i)); float e=step(.06,fract(q.x))*step(.06,fract(q.y)); c*=mix(.72,1.,e); vec2 s=g*.42; vec2 si=floor(s), sq=fract(s)-.5; float L=length(sq), sp=0.; if(kh(si)<.5){ float an=atan(sq.y,sq.x)/6.2832, f=fract(L*6.-an); sp=(1.-smoothstep(.08,.16,abs(f-.5)))*step(L,.42); } float a=kaa(q); c=mix(vec3(.86,.86,.84),c,a); c=mix(c,vec3(.8,.55,.15),sp*kaa(s*6.)); kGold=sp*kaa(s*6.); diffuseColor.rgb*=c;', { tint: .05 }),
    planks: way('vec2 q=vec2(g.x*.9,g.y*.5); vec2 i=floor(q); vec2 f=fract(q); float r=kh(i); vec3 c=r<.5?vec3(.02,.018,.015):kleaf(q*3.); float m=step(.5,r); if(r<.5&&abs(f.x-.5)<.3&&abs(f.y-.5)<.3) { c=mod(floor(f.x*6.)+floor(f.y*6.),2.)<1.?vec3(.86,.82,.7):vec3(.02); } float a=kaa(q*3.); c=mix(vec3(.3,.2,.06),c,a); kGold=m*a; diffuseColor.rgb*=c;'),
    ice: way('vec2 q=g*2.6; vec2 i=floor(q+.5*vec2(0.,mod(floor(q.x),2.))); float r=kh(i); vec3 c=r<.5?vec3(.1,.42,.55):r<.8?vec3(.3,.66,.78):r<.94?vec3(.78,.9,.94):vec3(.8,.55,.12); float e=step(.07,fract(q.x))*step(.07,fract(q.y+.5*mod(floor(q.x),2.))); c*=mix(.5,1.,e); float a=kaa(q); c=mix(vec3(.28,.6,.72),c,a); kGold=step(.94,r)*a; diffuseColor.rgb*=c;', { r: .12, metal: .9, rough: .25 }),
  };
  M.lake = way('vec2 q=g*1.6; vec2 i=floor(q); float r=kh(i); vec3 c=mix(vec3(.04,.2,.38),vec3(.1,.4,.55),r); vec2 s=fract(q)-.5; float L=length(s); if(r>.72&&L<.36){ float k=floor(L*12.); c=mod(k,2.)<1.?vec3(.8,.55,.12):vec3(.9,.88,.8); kGold=mod(k,2.)<1.?1.:0.; } float a=kaa(q*4.); c=mix(vec3(.08,.3,.48),c,a); kGold*=a; diffuseColor.rgb*=c;', { r: .1, metal: .9, rough: .2 });
  roads(M, { planks: { slab: .6 } }); kerbs(stripe(GOLD, INK), (s) => s.surf !== 'lake' && s.surf !== 'planks');
  { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), gild(new THREE.MeshStandardMaterial({ roughness: .1 }), { scale: .9, tint: .06, bump: 0, body: '{ vec2 q=p.xz*.5; vec2 i=floor(q); float r=kh(i); vec3 c=mix(vec3(.03,.16,.34),vec3(.08,.36,.5),r); vec2 s=fract(q)-.5; float L=length(s); if(r>.7&&L<.38){ float k=floor(L*12.); c=mod(k,2.)<1.?vec3(.8,.55,.12):vec3(.9,.88,.8); kGold=mod(k,2.)<1.?1.:0.; } float a=kaa(q*4.); c=mix(vec3(.08,.3,.48),c,a); kGold*=a; diffuseColor.rgb*=c; }' })); m.scale.set(64, 27, 1); m.rotation.x = -PI / 2; m.position.set(92, 4.86, 46); m.receiveShadow = true; W.g.add(m); }
  // ---- the walls: banks of white and gold, patterned
  const bank = gild(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7 }), { scale: 1.2, tint: .05, bump: 0, body: `{ ${HU} vec3 pc=kpat(gp*.55,3.); float a=kaa(gp*.55); diffuseColor.rgb*=mix(vec3(.85,.84,.8),pc,a); kGold*=a; }` });
  for (const c of [-1, 1]) ribbon(0, N, (s, i) => { const l = s.hw + s.sh - .3, q = .75 + noise(i * .13, c * 5) * .7, a = [[l - .3, -.5], [l + .15, q * .6], [l + .8, q], [l + 1.7, q * .7], [l + 2.5, -1]].map(([x, y]) => [c * x, y, .5]); return c > 0 ? a : a.reverse(); }, bank, .2, { skip: (i) => gapped(i) || at(i).surf === 'planks' || at(i).surf === 'ice', cast: true });
  // ---- ski jump deck, posts in black and gold, and its gate
  for (let i = 0; i < N; i += 3) if (at(i).surf === 'planks' && !gapped(i)) for (const c of [-1, 1]) { const s = at(i), [x, z] = off(i, c * (s.hw + .5)); put(B(.3, 1.5, .3), mtx(x, s.y + .5, z), INK); if (i % 2) put(B(.5, 16, .5), mtx(x, s.y - 8.4, z), '#3a2a14'); put(B(.14, .22, 3.3), mtx(x, s.y + 1.05, z, yawOf(s)), GOLD); }
  const goldM = gild(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), { local: 1, scale: 2, tint: .06, bump: 0, body: `{ ${HU} vec3 pc=kpat(gp*.9,0.); float a=kaa(gp*.9); diffuseColor.rgb*=mix(${AVG},pc,a); kGold*=a; }` });
  const goldW = gild(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), { scale: 2, tint: .06, bump: 0, body: `{ ${HU} vec3 pc=kpat(gp*.5,0.); float a=kaa(gp*.5); diffuseColor.rgb*=mix(${AVG},pc,a); kGold*=a; }` });
  { const s = at(GAPS[0].a - 16), P = (...a) => mtx(s.x, s.y, s.z, yawOf(s)).multiply(mtx(...a)); const parts = []; for (const c of [-1, 1]) parts.push([RB(1, 9, 1, .2), P(c * 10, 4.5, 0)]); parts.push([RB(21.5, 1.8, .7, .3), P(0, 8.8, 0)]); add(assemble(parts.map(([g, m]) => [g, m, '#ffffff']), goldW)); for (let i = 0; i < 9; i++) put(CO(.6, 1.1, 3), P(-8 + i * 2, 8.8, -.45, 0, 1, 0, -PI / 2), INK); }
  // ---- the ice tunnel: a vault of glass tesserae
  { const ice = gild(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, clearcoat: 1, side: THREE.DoubleSide, emissive: '#1f6f80', emissiveIntensity: .25 }), { scale: .5, tint: .05, bump: 0, body: `{ ${HU} vec2 q=gp*1.4; vec2 i=floor(q); float r=kh(i); vec3 c=r<.4?vec3(.06,.36,.48):r<.7?vec3(.25,.62,.72):r<.85?vec3(.75,.88,.92):r<.95?vec3(.8,.55,.12):vec3(.02); float e=step(.08,fract(q.x))*step(.08,fract(q.y)); c*=mix(.4,1.,e); float a=kaa(q); c=mix(vec3(.22,.55,.65),c,a); kGold=step(.85,r)*step(r,.95)*a; diffuseColor.rgb*=c; }`, metal: .9, rough: .25 }); let a = 0; while (at(a).surf !== 'ice') a++; let b = a; while (at(b).surf === 'ice') b++; a += 6; b -= 6; ribbon(a, b, (s, i) => Array.from({ length: 13 }, (_, k) => { const f = k / 12 * PI, r = 1 + (noise(k * 1.7, i * .25) - .5) * .1; return [-cos(f) * (s.hw + 2.6) * r, sin(f) * 10 * r - .8, k / 12]; }), ice, .1, { skip: (i) => (i - a) % 26 > 19, cast: true });
    for (let i = a; i < b; i += 5) for (const c of [-1, 1]) { const [x, z, s] = off(i, c * (at(i).hw + 1.6)); put(new THREE.OctahedronGeometry(.6 + rnd() * .7), mtx(x, s.y + .4, z, rnd() * 6, [1, 2 + rnd(), 1], rnd() * .4, c * .3), pickOf(['#2f8f8a', '#e2b13c', '#7fd0e0', '#15110c'])); } }
  furniture((P, w) => { for (const q of [-1, 1]) { for (let k = 0; k < 5; k++) put(B(1.2, 1.7, 1.2), P(q * w, .9 + k * 1.75, 0, k * .4), k % 2 ? INK : GOLD); put(SP(.9, 16, 12), P(q * w, 9.6, 0), GOLD); } put(B(w * 2 + 2, .5, .5), P(0, 8.4, 0), INK); }, [GOLD, INK]);

  // ---- Gustav Klimb, painting the race in his blue smock
  { const fur = '#d9cfbe', smock = (x, y, z) => rgb(noise(x * 4 + y * 2, z * 4 + y * 3) > .58 ? '#2a3f8c' : noise(x * 9, y * 9 + z * 5) > .7 ? '#e2b13c' : '#1f3378'), horn = '#8a7a5a';
    const body = meshField([cap([0, .2, 0], [0, 2, 0], 1.05, .75, smock, { k: .2 }), ell([0, 0, 0], [1.2, .5, 1.1], smock, { k: .2 }), cap([0, 2, .05], [0, 2.5, .25], .4, .34, fur, { k: .12 }), ell([0, 3.05, .3], [.6, .62, .64], fur, { k: .15 }), ell([0, 2.75, .95], [.33, .32, .55], fur, { k: .2 }), cap([0, 2.45, 1.1], [0, 1.55, 1.05], .2, .06, '#6a5a48', { k: .1 }), sph([0, 2.75, 1.45], .09, '#2a201a', { k: .03 }), ...[-1, 1].flatMap((s) => [sph([s * .32, 3.15, .82], .14, '#f2e8a0', { k: .02 }), sph([s * .34, 3.15, .92], .07, '#2a1a10', { k: .01 }), ell([s * .72, 3.1, .2], [.36, .12, .18], fur, { k: .1, rot: [0, 0, -s * .3] }), cap([s * .22, 3.5, .15], [s * .38, 4.25, -.35], .17, .13, horn, { k: .05 }), cap([s * .38, 4.25, -.35], [s * .46, 4.45, -1.1], .13, .09, horn, { k: .05 }), cap([s * .46, 4.45, -1.1], [s * .42, 4, -1.6], .09, .04, horn, { k: .05 }), cap([s * .45, .1, .4], [s * .5, -.6, .55], .16, .14, '#3a2a1a', { k: .05 })])], .07);
    const arm = meshField([cap([0, 0, 0], [.75, -.2, .6], .3, .24, smock), cap([.75, -.2, .6], [.95, .55, 1.35], .24, .18, smock, { k: .08 }), sph([.96, .65, 1.42], .18, fur, { k: .05 }), cap([.8, .2, 1.5], [1.15, 1.6, 1.45], .045, .045, '#5a3a1a', { k: .01 }), cap([1.15, 1.6, 1.45], [1.25, 1.95, 1.43], .1, .05, GOLD, { k: .02 })], .07);
    const m = detail(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), { local: 1, scale: 5, tint: .2, bump: 0, rim: .3 }), z = new THREE.Group(), up = new THREE.Group(), b = new THREE.Mesh(body, m), a = new THREE.Mesh(arm, m); a.position.set(.85, 2, .1); up.add(b, a); z.add(up);
    const pic = tex(256, 200, (x) => { x.fillStyle = '#c99a2e'; x.fillRect(0, 0, 256, 200); for (let i = 0; i < 900; i++) { x.fillStyle = pickOf(['#e8bf4a', '#a8781e', '#f2d27a']); x.fillRect(rnd() * 256, rnd() * 200, 5, 5); } x.strokeStyle = '#15110c'; x.lineWidth = 3; for (let k = 0; k < 7; k++) { const X = 20 + rnd() * 216, Y = 20 + rnd() * 80; x.beginPath(); for (let a = 0; a < 18; a += .2) x.lineTo(X + cos(a) * a * 1.1, Y + sin(a) * a * 1.1); x.stroke(); } x.fillStyle = '#fbf6ea'; x.beginPath(); x.ellipse(128, 150, 54, 28, 0, 0, 7); x.fill(); x.fillStyle = '#15110c'; for (const [X, Y, r] of [[105, 142, 10], [140, 158, 12], [158, 138, 7]]) { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } x.fillRect(85, 170, 8, 26); x.fillRect(160, 170, 8, 26); x.beginPath(); x.ellipse(184, 132, 18, 15, 0, 0, 7); x.fillStyle = '#fbf6ea'; x.fill(); }, false);
    const ez = assemble([[B(3.3, 2.6, .12), mtx(0, .6, 0), GOLD], [B(.18, 5, .18), mtx(-1.2, -.6, -.3, 0, 1, 0, -.18), '#5a3a1a'], [B(.18, 5, .18), mtx(1.2, -.6, -.3, 0, 1, 0, .18), '#5a3a1a']]), cv = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.35), new THREE.MeshStandardMaterial({ map: pic, roughness: .4, metalness: .5, emissive: '#fff', emissiveMap: pic, emissiveIntensity: .25 })); cv.position.set(0, .6, .08); ez.add(cv); ez.position.set(3.2, 1.9, 1.1); ez.rotation.y = -.35; z.add(ez); z.scale.setScalar(5);
    const i0 = idx(-20, 107), s = at(i0), [x, zz] = off(i0, -30), y = ground(x, zz); z.position.set(x, y + 1.4, zz); z.rotation.y = atan2(at(0).x - x, at(0).z - zz); W.g.add(z); W.used.push([x, zz, 16]); tick((t) => { up.rotation.y = .2 + sin(t * .45) * .3; up.rotation.z = sin(t * .8) * .03; a.rotation.set(sin(t * 3.1) * .2, sin(t * 2.3) * .25, sin(t * 4) * .12); }); }

  // ---- the village, by the lake
  for (let k = 0; k < 420; k++) { const i = idx(150, 74) + floor(rnd() * 330), c = rnd() < .5 ? -1 : 1, s = at(i), l = s.hw + s.sh + 8.5 + rnd() * 34, x = s.x + s.nx * c * l, z = s.z + s.nz * c * l; if (s.surf !== 'paving' || !clear(x, z, 7) || !free(x, z, 6.6)) continue; house(x, z, yawTo(s, c), .9 + rnd() * .25); }
  for (const [x, z] of [[40, 106], [-20, 107], [-70, 100], [84, 108]]) flags(idx(x, z), [GOLD, INK, IVORY, TEAL], 7);
  // church tower in white and gold
  { const i = idx(-62, 102), [x, z] = off(i, -17), y = ground(x, z); W.used.push([x, z, 7]); put(B(5, 17, 5), mtx(x, y + 8, z), '#f7f1e4'); const t = new THREE.Mesh(LA([[0, 0], [2.9, 0], [3.4, 1.2], [2.4, 2.9], [.9, 3.9], [.5, 5], [1, 5.7], [.4, 6.6], [0, 8.4]], 24), goldW); t.position.set(x, y + 16.5, z); add(t); for (const q of [0, 1, 2, 3]) put(CY(1.3, 1.3, .2, 24), mtx(x + sin(q * PI / 2) * 2.55, y + 13.6, z + cos(q * PI / 2) * 2.55, q * PI / 2, 1, PI / 2), INK); }
  // maypole: black and gold
  { const [x, z] = off(idx(10, 108), 14), y = ground(x, z); put(CY(.3, .4, 17, 12), mtx(x, y + 8, z), IVORY); for (let k = 0; k < 22; k++) put(CY(.42, .42, .42, 12), mtx(x, y + .6 + k * .75, z), k % 2 ? INK : GOLD); for (const [h, r] of [[13, 2.6], [10, 3.4]]) put(new THREE.TorusGeometry(r, .28, 10, 32), mtx(x, y + h, z, 0, 1, PI / 2), GOLD); W.used.push([x, z, 4]); }
  // the golden pretzel
  { const p = []; for (let i = 0; i <= 70; i++) { const q = (i / 70) * 2 - 1; p.push(V(3.1 * sin(q * 4.1) * (1.1 - .25 * abs(q)), 2.6 * cos(q * 4.1) * (abs(q) > .62 ? .9 : 1.1) + (abs(q) > .75 ? 1.1 : 0), sin(q * 8) * .35)); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 140, .78, 14), [x, z] = off(idx(112, 106), -15), m = add(new THREE.Mesh(g, goldM)), y = ground(x, z); m.scale.setScalar(1.7); m.position.set(x, y + 9.5, z); put(CY(.4, .5, 7, 12), mtx(x, y + 2.5, z), INK); tick((t) => { m.rotation.y = t * .5; }); W.used.push([x, z, 6]); }
  // benches
  for (let k = 0; k < 30; k++) { const i = idx(50, 106) + k * 5, c = k % 2 ? 1 : -1, s = at(i); if (s.surf !== 'paving') continue; const [x, z] = off(i, c * (s.hw + s.sh + 5)); if (!free(x, z, 2.4)) continue; const y = ground(x, z), P = (...a) => mtx(x, y, z, yawOf(s)).multiply(mtx(...a)); put(B(1.1, .12, 3.4), P(0, 1, 0), GOLD); for (const q of [-1, 1]) { put(B(.45, .1, 3.4), P(q * 1.1, .6, 0), INK); for (const e of [-1, 1]) { put(B(.1, 1, .1), P(q * .4, .5, e * 1.4), INK); put(CY(.14, .14, .34, 10), P(q * .25, 1.22, e * .7), GOLD); } } }

  // ---- gilded cows in the meadow
  { const cm = gild(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), { local: 1, scale: 8, tint: .05, bump: 0, rim: .25, body: `{ float k=1.-smoothstep(.05,.2,dot(diffuseColor.rgb,vec3(.33))); vec2 g=(abs(vDN.x)>.5?p.zy:p.xy)*3.4; vec3 pc=kpat(g,floor(kh(floor(p.xz*.7))*2.99)); float a=kaa(g); diffuseColor.rgb=mix(diffuseColor.rgb,mix(${AVG},pc,a),k); kGold*=k*a; }` }), cows = [];
    for (let k = 0; k < 500 && cows.length < 22; k++) { const i = idx(62, -4) + floor(rnd() * 190), c = rnd() < .5 ? -1 : 1, s = at(i), [x, z] = off(i, c * (s.hw + s.sh + 5 + rnd() * 14)), y = ground(x, z); if (abs(y - s.y) > 5 || !clear(x, z, 4) || !free(x, z, 3)) continue; cows.push([x, y - .05, z, yawTo(s, c) + (rnd() - .5) * 1.4, 1.1 + rnd() * .3]); } scatter(cowGeo(), cows, cm); }

  // ---- woods: birches, round dotted trees, Trees of Life
  const trunkM = detail(new THREE.MeshStandardMaterial({ color: '#f2eee4', roughness: .8 }), { local: 1, scale: 3, tint: .05, bump: 0, wind: .004, fn: 'float kh2(vec2 p){ return dh(vec3(p,3.1)); }', body: '{ vec2 g=vec2(atan(p.z,p.x)*1.4,p.y*3.); vec2 i=floor(g); float r=kh2(i); vec2 f=fract(g)-.5; if(r<.45&&abs(f.y)<.12*(.5+r)&&abs(f.x)<.42) diffuseColor.rgb=vec3(.02); }' });
  const dotM = (pal, cells) => gild(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), { scale: 3, tint: .08, bump: 0, wind: .01, rim: .3, body: `{ ${HU} vec2 g=gp*${cells}; vec2 i=floor(g), q=fract(g)-.5-(vec2(kh(i+1.),kh(i+2.))-.5)*.3; float r=kh(i); vec3 c=${pal}; float a=kaa(g); diffuseColor.rgb=mix(diffuseColor.rgb, mix(diffuseColor.rgb,c,smoothstep(.36,.26,length(q))), a); kGold=0.; }` });
  const leafM = dotM('r<.25?vec3(.85,.55,.05):r<.45?vec3(.7,.25,.03):r<.6?vec3(.3,.5,.06):r<.75?vec3(.86,.8,.5):vec3(.08,.25,.04)', '2.2'), fruitM = dotM('r<.2?vec3(.75,.06,.04):r<.32?vec3(.9,.7,.1):r<.42?vec3(.86,.84,.76):vec3(.04+r*.1,.2+r*.2,.03)', '2.6');
  const trunk = (() => { const g = CY(.22, .34, 9, 10); g.translate(0, 4, 0); return g; })(), crown = meshField([ell([0, 8.4, 0], [1.7, 2.6, 1.7], '#3f5a1a', { k: .3 }), ell([.8, 7.2, .3], [1.2, 1.6, 1.2], '#5a6a1a', { k: .3 }), ell([-.7, 9.6, -.2], [1.1, 1.5, 1.1], '#4a5a1a', { k: .3 })], .25, 1.4), round = meshField([cap([0, -.4, 0], [0, 2.2, 0], .32, .26, '#4a3020'), ell([0, 4, 0], [2.8, 2.5, 2.8], '#1e4a12', { k: .4 }), ell([1.2, 3.4, .6], [1.6, 1.5, 1.6], '#26561a', { k: .4 })], .25, 1.4);
  const BI = [], RO = [], hill = (x, z) => { const y = ground(x, z); return hypot(ground(x + 2, z) - y, ground(x, z + 2) - y) / 2; };
  for (let k = 0; k < (LOW ? 4500 : 9000); k++) { const x = HF.x0 + 20 + rnd() * (HF.nx * HF.c - 40), z = HF.z0 + 20 + rnd() * (HF.nz * HF.c - 40), d = roadDist(x, z); if (d < 13 || hypot((x - 92) / 72, (z - 46) / 36) < 1 || noise(x * .022, z * .022 + 3) < .32 + (d > 80 ? .25 : 0)) continue; const y = ground(x, z); if (hill(x, z) > 1 || !free(x, z, d > 70 ? 3.4 : 2.2)) continue; (noise(x * .05 + 7, z * .05) > .5 ? BI : RO).push([x, y - .2, z, rnd() * 6, (d > 70 ? 1.4 : 1) * (.8 + rnd() * .5)]); }
  scatter(trunk, BI, trunkM, { far: 420 }); scatter(crown, BI, leafM, { far: 420 }); scatter(round, RO, fruitM, { far: 420 });
  // Trees of Life: a gold trunk that ends in spirals
  { const P = []; const curl = (o, dir, up, n, r0) => { const pts = []; let a = 0; for (let k = 0; k <= 40; k++) { const f = k / 40, r = r0 * (1 - f * .85); a = f * PI * 2 * n; pts.push(o.clone().addScaledVector(dir, (1 - cos(a)) * r * 0 + sin(a) * r + f * r0 * .4).addScaledVector(up, (1 - cos(a)) * r)); } return pts; };
    P.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(.2, 3, 0), V(-.2, 6, .1), V(0, 8, 0)]), 16, .7, 8));
    for (let b = 0; b < 9; b++) { const az = b / 9 * PI * 2 + .3, dir = V(cos(az), 0, sin(az)), h = 5 + (b % 3) * 1.4, s = b % 2 ? 1 : -1, o = V(0, h, 0), mid = o.clone().addScaledVector(dir, 2.4).add(V(0, 1.6, 0)), end = o.clone().addScaledVector(dir, 4.6).add(V(0, 1.2 + (b % 3), 0)); const sp = curl(end, dir, V(0, s, 0), 1.6, 1.4); P.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([o, mid, end, ...sp.slice(1)]), 60, .2, 6)); for (let e = 0; e < 3; e++) { const q = o.clone().lerp(mid, .3 + e * .3).add(V(0, .3, 0)), m = new THREE.SphereGeometry(.38, 10, 6); m.scale(1, .42, .2); m.rotateY(-az); m.translate(q.x, q.y + .3, q.z); P.push(m); } }
    const geo = (await_merge(P)), L = [];
    for (let k = 0; k < 600 && L.length < (LOW ? 7 : 12); k++) { const i = floor(rnd() * N), c = rnd() < .5 ? -1 : 1, s = at(i), [x, z] = off(i, c * (s.hw + s.sh + 16 + rnd() * 26)), y = ground(x, z); if (abs(y - s.y) > 8 || !clear(x, z, 13) || !free(x, z, 9)) continue; L.push([x, y - .4, z, rnd() * 6, 2.3 + rnd() * .9]); }
    scatter(geo, L, new THREE.MeshStandardMaterial({ color: '#f0bc48', metalness: .8, roughness: .28, emissive: '#6a4200', emissiveIntensity: .35 }), { far: 800 }); }

  // ---- cable cars of gold
  { const a = V(-130, 46, 130), b = V(150, 78, -120), d = b.clone().sub(a), L = d.length(); for (const o of [-2, 2]) { const m = new THREE.Mesh(CY(.09, .09, L, 5), new THREE.MeshBasicMaterial({ color: '#2a2014' })); m.position.copy(a).lerp(b, .5); m.position.x += o; m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); W.g.add(m); } for (let i = 0; i < 6; i++) { const g = new THREE.Group(), c = new THREE.Mesh(RB(3.4, 3, 2.6, .5), goldM); c.position.y = -4.4; const w = new THREE.Mesh(RB(3.5, 1.1, 2.7, .2), new THREE.MeshStandardMaterial({ color: '#15110c', roughness: .3 })); w.position.y = -4; const r = new THREE.Mesh(B(.2, 3, .2), new THREE.MeshBasicMaterial({ color: '#2a2014' })); r.position.y = -1.5; c.castShadow = true; g.add(c, w, r); W.g.add(g); tick((t) => { const f = (t * .012 + i / 6) % 1; g.position.copy(a).lerp(b, i % 2 ? f : 1 - f); g.position.x += i % 2 ? 2 : -2; g.rotation.z = sin(t + i) * .05; }); } }

  finish(); crowd([[0, 120, 1, .55], [idx(84, 108), N, 1, .5], [idx(-20, -146), idx(30, -135), 2, .5, -.4], [idx(66, 52), idx(150, 74), 3, .4], [idx(62, -4), idx(16, 62), 4, .25]]);
  // ---- falling gold leaf, wrapped around the camera
  { const n = LOW ? 900 : 2200, a = new Float32Array(n * 3).map(() => Math.random() * 60), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const u = { t: { value: 0 } }, p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'uniform float t; varying float a,s; void main(){ vec3 p=position; p.y-=t*(1.2+fract(position.x)*1.); p.x+=sin(t*.9+position.z)*1.6; p.z+=cos(t*.7+position.x)*1.; p=mod(p-cameraPosition,60.)-30.+cameraPosition; vec4 m=viewMatrix*vec4(p,1.); float d=-m.z; a=smoothstep(30.,12.,length(m.xyz))*smoothstep(1.,4.,d); s=.5+.5*sin(t*4.+position.y*3.); gl_Position=projectionMatrix*m; gl_PointSize=min(10.,(40.+40.*fract(position.z))/max(1.,d)); }', fragmentShader: 'varying float a,s; void main(){ vec2 q=gl_PointCoord-.5; q=vec2(q.x+q.y,q.y-q.x)*.75; if(max(abs(q.x),abs(q.y*1.6))>.4) discard; gl_FragColor=vec4(mix(vec3(.75,.5,.12),vec3(1.4,1.1,.5),s),a*.9); }' })); p.frustumCulled = false; p.layers.set(1); p.renderOrder = 4; W.g.add(p); tick((t) => { u.t.value = t; }); }
  light({ sky: '#f2dca0', ground: '#7a6a3a', hemi: 1, color: '#fff0cc', power: 2.5, dir: SUN });
}
function await_merge(P) { return mergeGeometriesSafe(P); }
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
function mergeGeometriesSafe(P) { return mergeGeometries(P.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return q; })); }

// ---- what you break: a jewel box of gold leaf
const PAPER = (f) => { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const box = { name: 'jewel box of gold', snd: 'jar', cols: ['#e2b13c', '#15110c', '#f3ead2', '#2f8f8a', '#c8432a'], make() {
  const g = group(), t = PAPER((x) => { x.fillStyle = '#c99a2e'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { x.fillStyle = pickOf(['#e8bf4a', '#a8781e', '#f2d27a', '#d4a63a']); x.fillRect(floor(rnd() * 32) * 8, floor(rnd() * 32) * 8, 8, 8); } x.lineWidth = 5; x.strokeStyle = '#15110c'; for (const [X, Y] of [[64, 64], [192, 190]]) { x.beginPath(); for (let a = 0; a < 19; a += .15) x.lineTo(X + cos(a) * a * 2.4, Y + sin(a) * a * 2.4); x.stroke(); } for (const [X, Y] of [[190, 60], [62, 192]]) { x.fillStyle = '#f3ead2'; x.beginPath(); x.ellipse(X, Y, 36, 18, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#2f8f8a'; x.beginPath(); x.arc(X, Y, 10, 0, 7); x.fill(); x.fillStyle = '#15110c'; x.beginPath(); x.arc(X, Y, 5, 0, 7); x.fill(); } x.fillStyle = '#15110c'; x.fillRect(110, 110, 36, 36); x.fillStyle = '#f3ead2'; x.fillRect(118, 118, 9, 9); x.fillRect(130, 130, 9, 9); x.fillStyle = '#e8bf4a'; x.font = '900 40px serif'; x.textAlign = 'center'; });
  const gm = new THREE.MeshStandardMaterial({ map: t, metalness: .55, roughness: .35, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .45 }), k = new THREE.MeshStandardMaterial({ color: '#15110c', roughness: .4 });
  mesh(new THREE.BoxGeometry(1.15, .85, 1.15), gm, g, 0, .62, 0); mesh(new THREE.BoxGeometry(1.25, .18, 1.25), k, g, 0, 1.12, 0); const lid = mesh(new THREE.BoxGeometry(1.2, .22, 1.2), gm, g, 0, 1.3, 0); lid.rotation.y = .1;
  const sp = []; for (let a = 0; a < 15; a += .25) sp.push(V(cos(a) * a * .022, 1.5 + a * .012, sin(a) * a * .022)); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 60, .035, 6), gm, g);
  return g; } };
