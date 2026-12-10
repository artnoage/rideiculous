// Devices: every gamepad by index, plus two keyboard halves and the touch screen. Each gives race controls and menu presses.
const K = {}, Q = {}; export const keyHooks = [];
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.repeat) { if (/Arrow|Space|Enter|Backspace/.test(e.code)) e.preventDefault(); return; } K[e.code] = 1; Q[e.code] = 1; for (const f of keyHooks) f(e); });
addEventListener('keyup', (e) => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const KB = { wasd: { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', drift: ['Space', 'ShiftLeft'], use: ['KeyE'], help2: ['KeyQ'], cap: ['E', 'Q'], ok: ['Space'], no: ['KeyQ'], name: 'WASD keys', help: '<b>WASD</b> drive <b>Space</b> drift <b>E</b> attack <b>Q</b> help' }, arrows: { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', drift: ['ShiftRight'], use: ['Enter'], help2: ['Backspace'], cap: ['Enter', '⌫'], ok: ['Enter'], no: ['Backspace'], name: 'Arrow keys', help: '<b>Arrows</b> drive <b>Right Shift</b> drift <b>Enter</b> attack <b>Backspace</b> help' } };
const DIRS = ['l', 'r', 'u', 'd'], prev = new Map(), held = new Map(), zero = () => ({ steer: 0, gas: 0, drift: false, hop: false, use: false, help: false, aim: false, l: 0, r: 0, u: 0, d: 0, ok: 0, no: 0, start: 0, sel: 0 });
export const devices = {}; // extra sources, such as the touch screen
export let last = null; // the device used most recently
export const touched = () => { last = 'touch'; };
export const pads = () => [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected);
export const devName = (d) => (KB[d] ? KB[d].name : d === 'any' ? 'any controls' : d === 'touch' ? 'Touch' : `Gamepad ${+d.slice(3) + 1}`);
export const devHelp = (d) => { if (d === 'any') d = last?.startsWith('pad') || last === 'touch' ? last : devices.touch ? 'touch' : 'any'; return d === 'touch' ? 'Slide your left thumb to steer. Press <b>Drift</b> on “1” for a flying start' : d === 'any' ? '<b>Arrows</b> drive <b>Space</b> drift <b>E</b> attack <b>Q</b> help <b>Esc</b> pause' : KB[d] ? KB[d].help : '<b>A</b> go <b>B</b> brake <b>RB</b> drift <b>RT</b> attack <b>LT</b> help'; };
export const devCaps = (d) => { if (d === 'any') d = last || 'any'; return d.startsWith('pad') ? ['RT', 'LT'] : (KB[d] || KB.wasd).cap; }; // the two power-up buttons
export const devHere = (d) => !d.startsWith('pad') || pads().some((p) => 'pad' + p.index === d);
export function rumble(d, a, ms = 180) { if (d === 'any') d = last; if (d === 'touch') navigator.vibrate?.(Math.round(ms * Math.min(1, a) * .6)); for (const p of pads()) if (d === 'pad' + p.index) p.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * .7 })?.catch?.(() => {}); }
// one press when pushed, then repeats while held (menus)
const repeat = (id, o, s) => { const t = performance.now(); for (const q of DIRS) { const k = id + q; if (!s[q]) held.delete(k); else if (!held.has(k)) { held.set(k, t + 330); o[q] = 1; } else if (t > held.get(k)) { held.set(k, t + 120); o[q] = 1; } } };
function readPad(p) { // browsers call known pads "standard"; others arrive in the raw Linux order
  const b = (i) => !!p.buttons[i]?.pressed, a = (i) => p.axes[i] || 0, std = p.mapping === 'standard' || p.axes.length < 6, P = prev.get('pad' + p.index) || {};
  // a raw trigger rests at -1 but reads 0 until it is first touched
  const trig = (i, k) => { if (a(i) < -.5) P[k] = 1; return P[k] ? (a(i) + 1) / 2 : 0; }, lt = std ? p.buttons[6]?.value || +b(6) : trig(2, 'lt'), rt = std ? p.buttons[7]?.value || +b(7) : trig(5, 'rt'), hx = std ? b(15) - b(14) : Math.sign(Math.round(a(6))), hy = std ? b(13) - b(12) : Math.sign(Math.round(a(7))), x = a(0), y = a(1);
  return { x, hx, lt, rt, ltSeen: P.lt, rtSeen: P.rt, drift: b(5), s: { ok: b(0), no: b(1), start: std ? b(9) : b(7), sel: std ? b(8) : b(6), hop: b(5), use: rt > .5 || b(2), help: lt > .5 || b(3) || b(4) }, dir: { l: hx < 0 || x < -.55, r: hx > 0 || x > .55, u: hy < 0 || y < -.55, d: hy > 0 || y > .55 }, aim: hy > 0 || y > .55 };
}
let now = {};
export function poll() { // call once a frame
  now = {}; for (const id in KB) { const c = KB[id], o = now[id] = zero(), any = (L, m) => L.some((k) => m[k]); o.steer = (K[c.r] ? 1 : 0) - (K[c.l] ? 1 : 0); o.gas = K[c.d] ? -1 : K[c.u] ? 1 : 0; o.aim = !!K[c.d]; o.drift = any(c.drift, K); o.hop = any(c.drift, Q); o.use = any(c.use, Q); o.help = any(c.help2, Q); repeat(id, o, { l: K[c.l], r: K[c.r], u: K[c.u], d: K[c.d] }); for (const q of DIRS) if (Q[c[q]]) o[q] = 1; o.ok = any(c.ok, Q) ? 1 : 0; o.no = any(c.no, Q) ? 1 : 0; }
  for (const id of prev.keys()) if (!pads().some((p) => 'pad' + p.index === id)) prev.delete(id);
  for (const p of pads()) { const id = 'pad' + p.index, o = now[id] = zero(), r = readPad(p), P = prev.get(id) || {}; for (const q in r.s) if (r.s[q] && !P[q]) o[q] = q === 'hop' || q === 'use' || q === 'help' ? true : 1; prev.set(id, { ...r.s, lt: r.ltSeen, rt: r.rtSeen }); repeat(id, o, r.dir); o.steer = r.hx || (Math.abs(r.x) > .2 ? Math.sign(r.x) * Math.min(1, (Math.abs(r.x) - .2) / .75) : 0); o.gas = r.s.no ? -1 : r.s.ok ? 1 : 0; o.drift = r.drift; o.aim = r.aim; if (o.ok || o.use || o.help || o.gas || o.drift || Math.abs(o.steer) > .3) last = id; }
  if (Object.keys(Q).some((k) => Q[k])) last = 'keys'; for (const d in devices) now[d] = { ...zero(), ...devices[d](last === null || last === 'touch') };
  const a = now.any = zero(); for (const d in now) if (d !== 'any') for (const q in a) { const v = now[d][q]; if (typeof v === 'number' ? Math.abs(v) > Math.abs(a[q]) : v) a[q] = v; }
  if (Q.Space) a.hop = true; if (K.Space) a.drift = true; if (Q.KeyX) a.use = true; for (const d in now) if (now[d].gas < 0) a.gas = -1; for (const k in Q) Q[k] = 0; return now;
}
export const flush = () => { for (const k in Q) Q[k] = 0; }; // a key press that changed the screen must not count again on the next one
export const dev = (d) => now[d] || zero();
