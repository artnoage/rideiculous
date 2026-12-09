// Online racing, mixed into Race. Every device drives its own riders; the host also drives the rivals and stands in for anyone who is away.
// Riders driven elsewhere are "ghosts": they follow the last news about them, moved on to the present moment so nobody lags behind.
// News (S) goes out about 15 times a second. Happenings (E) go out at once: u used a power-up, h hit, g charged into, x thing gone, b box, c crossing animal, p pigeon.
import { LEN, at, locate, inGap, cur } from './track.js';
import { ITEMS } from './race.js';

const { sin, cos, PI, abs, min, max, hypot, atan2, exp, floor, round, sign } = Math, cl = (x, a, b) => max(a, min(b, x)), wrap = (a) => atan2(sin(a), cos(a)), wd = (d) => { d %= LEN; return d > LEN / 2 ? d - LEN : d < -LEN / 2 ? d + LEN : d; };
const HEXES = ['', 'flat', 'snow', 'roll', 'held', 'beam', 'clamp'], TIMERS = ['giant', 'trojan', 'boost', 'safe', 'shield', 'shrink', 'goo', 'spin', 'hexT', 'out', 'trick'], MERCY = 45; let keys;
const KEYS = () => (keys ||= [null, ...Object.keys(ITEMS)]), SHOT = ['x', 'y', 'z', 'h', 'v', 'i', 'd', 'l', 'l0'];
const num = (a) => Array.isArray(a) && a.every((q) => typeof q === 'number' && abs(q) < 1e9);

export const NET = {
  // who(k) says who drives a rider: true means this device
  assign(who) { for (const k of this.karts) { const own = who(k); if (own && !k.own) { Object.assign(k, { news: null, gy: k.y, gv: 0, L: {}, charge: 0, drift: 0, tier: 0, late: [0, 0], kx: 0, kz: 0, ai: !k.player || !!k.fin }); if (!k.its[0] && !k.its[1]) k.use = [2, 2]; } else if (!own && k.own) { k.news = null; k.roll = [0, 0]; } k.own = own; } },
  news(all) { const I = KEYS(), r = (x) => round(x * 100); return [r(this.t), ...this.karts.filter((k) => k.own && (all || k.human)).map((k) => [k.n, r(k.x), r(k.y), r(k.z), r(wrap(k.h)), r(wrap(k.mh)), r(k.v), r(k.spin > 0 ? 0 : cl(k.w || 0, -3, 3)), r(k.steer), r(k.air), r(k.vy), r(k.prog), k.i, k.drift, k.tier, k.fell ? 1 : 0, r(k.fin), HEXES.indexOf(k.hexT > 0 ? k.hex : ''), I.indexOf(k.its[0]), I.indexOf(k.its[1]), k.ammo, r(k.kx), r(k.kz), ...TIMERS.map((q) => r(k[q]))])]; },
  // ok(k): does the sender really drive this rider?
  hear(m, ok) { if (!Array.isArray(m) || typeof m[0] !== 'number') return; const t = m[0] / 100, I = KEYS(); for (const a of m.slice(1, 10)) { if (!num(a) || a.length !== 23 + TIMERS.length) continue; const k = this.karts[a[0]]; if (!k || k.own || !ok(k) || (k.news && k.news.t > t)) continue; const f = (i) => a[i] / 100, held = k.hexT > 0;
    k.news = { t, fresh: 1, x: f(1), y: f(2), z: f(3), h: f(4), mh: f(5), v: f(6), w: f(7), air: f(9), vy: f(10), prog: f(11), i: floor(a[12]), kx: f(21), kz: f(22) }; k.to = f(8); k.drift = sign(a[13]); k.tier = cl(floor(a[14]), 0, 3); k.fell = a[15] ? 1 : 0; k.hex = HEXES[a[17]] || ''; k.its = [I[a[18]] || null, I[a[19]] || null]; k.ammo = a[20]; const out = k.out; TIMERS.forEach((q, i) => { k[q] = cl(f(23 + i), 0, 60); }); if (!k.hex) k.hexT = 0; if (k.hexT > 0 && !held) k.hexD = k.hexT; if (k.out > 0 && !out) { k.x = k.news.x; k.y = k.news.y; k.z = k.news.z; this.splash(k); } if (a[16] > 0 && !k.fin) this.home(k, f(16)); } },
  ghost(k, dt) {
    for (const q of [...TIMERS.slice(0, -1), 'mood']) k[q] = max(0, k[q] - dt); k.scale += ((k.shrink > 0 ? .48 : k.giant > 0 ? 1.75 : 1) - k.scale) * min(1, dt * 7); k.steer += ((k.to || 0) - k.steer) * min(1, dt * 10); const n = k.news; if (!n) return;
    if (n.fresh && (k.out > 0 || hypot(n.x - k.x, n.z - k.z) > 25)) { k.x = n.x; k.y = n.y; k.z = n.z; k.h = n.h; k.i = n.i; k.ex = k.ez = k.ey = k.eh = 0; n.fresh = 0; } if (k.out > 0) { k.v = 0; k.prog = n.prog; return; }
    const a = cl(this.t - n.t, 0, .6), m = n.mh + n.w * a / 2, kb = (1 - exp(-5 * a)) / 5, gone = n.v * a; let x = n.x + sin(m) * gone + n.kx * kb, z = n.z + cos(m) * gone + n.kz * kb, h = n.h + n.w * a;
    const fresh = n.fresh; if (fresh) { n.fresh = 0; k.ex = k.x + sin(k.mh) * k.v * dt - x; k.ez = k.z + cos(k.mh) * k.v * dt - z; k.eh = wrap(k.h - h); } const e = exp(-9 * dt); k.ex *= e; k.ez *= e; k.eh *= e; x += k.ex || 0; z += k.ez || 0;
    const L = locate(x, z, k.i, k.L ||= {}), S = L.s, lim = S.hw + S.sh - .9 * k.scale; if (!S.open && !k.fell && abs(L.lat) > lim) { const o = L.lat - sign(L.lat) * lim; x -= S.nx * o; z -= S.nz * o; L.lat -= o; }
    let y = L.y; const g = 25 * (cur.gravity || 1), gap = k.fell || inGap(L.i); if (n.air > 0 || gap) { y = n.y + (n.air > 0 ? n.vy : 0) * a - g * a * a / 2; if (!gap && y <= L.y) { y = L.y; k.air = 0; } else { k.air = n.air + a; k.vy = n.vy - g * a; } } else k.air = 0;
    if (fresh) k.ey = cl(k.y - y, -2, 2); k.ey = (k.ey || 0) * exp(-14 * dt); k.x = x; k.z = z; k.y = k.air ? y + k.ey : y + max(0, k.ey); k.h = h + (k.eh || 0); k.mh = m; k.v = n.v; k.i = L.i; k.dist = L.dist; k.lat = L.lat; k.prog = n.prog + wd(L.dist - ((n.prog % LEN) + LEN) % LEN); k.lap = max(k.lap, floor(k.prog / LEN) + 1); k.slope = L.slope * cos(wrap(k.h - atan2(S.tx, S.tz)));
  },
  packShot(s) { return [s.id, round(this.t * 100), s.tgt ? s.tgt.n : -1, ...SHOT.map((q) => round((s[q] ?? 0) * 100))]; },
  happen(m, ok) {
    if (!Array.isArray(m)) return; const [e, a, b, c, d] = m, K = this.karts, k = K[a];
    if (e === 'u' && k && ok(k) && Object.hasOwn(ITEMS, b) && b !== 'pigeon') { const s = this.cast(k, b, !!c); if (!s || !num(d) || d.length !== 3 + SHOT.length) return; s.id = d[0]; s.tgt = K[d[2]] || null; SHOT.forEach((q, i) => { if (s[q] !== undefined) s[q] = d[3 + i] / 100; }); s.i &&= floor(s.i); if (s.d !== undefined) s.d = ((s.d % LEN) + LEN) % LEN;
      // it left some time ago over there: catch up
      for (let left = cl(this.t - d[1] / 100, 0, .6); left > .004; left -= .02) if (this.fly(s, min(.02, left))) { this.shots = this.shots.filter((q) => q !== s); return; } }
    else if (e === 'h' && k && ok(k)) this.struck(k, K[b]);
    else if (e === 'g' && K[b] && ok(K[b])) this.shots.find((s) => s.id === a && s.got)?.got.add(K[b]);
    else if (e === 'x') { const s = this.shots.find((q) => q.id === a); if (s) s.kill = 1; }
    else if (e === 'b' && this.boxes[a] && K[b] && ok(K[b])) this.smash(this.boxes[a], K[b]);
    else if (e === 'c' && this.sheep[a] && K[b] && ok(K[b])) this.boing(this.sheep[a], K[b]);
    else if (e === 'p' && k && ok(k)) { this.ev('item', { it: 'pigeon', k }); this.play('coo', k); if (K[b] && (c === 0 || c === 1)) this.robbed(K[b], c); }
  },
  // this device was away: jump to the present
  skip(t) { this.t = t; if (t >= 0 && this.state === 'count') this.state = 'run'; for (const s of this.shots) this.drop(s); this.shots = []; },
  // once the first person is home, the others get some time; then the race is over for everyone
  mercy() { if (this.state !== 'run' || this.folk.length < 2) return; const f = min(...this.folk.map((m) => m.fin || Infinity)); if (f === Infinity) return; for (const m of this.folk) { if (m.fin) continue; if (m.player && !m.grace) { m.grace = 1; this.ev('msg', { p: m.pl, s: `${MERCY} seconds left!` }); } if (m.own && this.time > f + MERCY) this.home(m, f + MERCY + cl(this.laps * LEN - m.prog, 0, 9000) / 10000); } },
};
