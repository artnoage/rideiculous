// Devices: every gamepad by index, plus two keyboard halves. Each gives race controls and menu presses.
const K = {}, Q = {}; export const keyHooks = [];
addEventListener('keydown', (e) => { if (e.repeat) { if (/Arrow|Space/.test(e.code)) e.preventDefault(); return; } K[e.code] = 1; Q[e.code] = 1; for (const f of keyHooks) f(e); });
addEventListener('keyup', (e) => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const KB = { wasd: { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', drift: ['Space'], use: ['KeyE'], back: ['KeyQ'], ok: ['Space'], no: ['KeyQ'], name: 'WASD keys', help: '<b>WASD</b> drive <b>Space</b> drift <b>E</b> item' }, arrows: { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', drift: ['ShiftRight'], use: ['Enter'], back: ['Backspace'], ok: ['Enter'], no: ['Backspace'], name: 'Arrow keys', help: '<b>Arrows</b> drive <b>Right Shift</b> drift <b>Enter</b> item' } };
const prev = new Map(), zero = () => ({ steer: 0, gas: 0, drift: false, hop: false, use: false, back: false, l: 0, r: 0, u: 0, d: 0, ok: 0, no: 0, start: 0 });
export const devices = {}; // extra sources, such as the touch screen
export const pads = () => [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected);
export const devName = (d) => (KB[d] ? KB[d].name : d === 'any' ? 'any controls' : `Gamepad ${+d.slice(3) + 1}`);
export const devHelp = (d) => (d === 'any' ? (pads().length ? devHelp('pad0') : devices.touch ? 'Slide your left thumb to steer. Press <b>Drift</b> on “1” for a flying start' : '<b>Arrows</b> drive <b>Space</b> drift <b>E</b> item <b>C</b> look back <b>Esc</b> pause') : KB[d] ? KB[d].help : '<b>A</b> go <b>B</b> brake <b>RB</b> drift <b>X</b> item <b>Y</b> look back');
export const devHere = (d) => !d.startsWith('pad') || pads().some((p) => 'pad' + p.index === d);
export function rumble(d, a, ms = 180) { if (devices.touch && (d === 'any' || d === 'touch')) navigator.vibrate?.(Math.round(ms * Math.min(1, a) * .6)); for (const p of pads()) if (d === 'any' || d === 'pad' + p.index) p.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * .7 }).catch(() => {}); }
let now = {};
export function poll() { // call once a frame
  now = {}; for (const id in KB) { const c = KB[id], o = now[id] = zero(), any = (L, m) => L.some((k) => m[k]); o.steer = (K[c.r] ? 1 : 0) - (K[c.l] ? 1 : 0); o.gas = K[c.d] ? -1 : K[c.u] ? 1 : 0; o.drift = any(c.drift, K); o.hop = any(c.drift, Q); o.use = any(c.use, Q); o.back = any(c.back, K); for (const q of 'lrud') o[q] = Q[c[q]] ? 1 : 0; o.ok = any(c.ok, Q) ? 1 : 0; o.no = any(c.no, Q) ? 1 : 0; }
  for (const p of pads()) { const id = 'pad' + p.index, o = now[id] = zero(), b = (i) => !!p.buttons[i]?.pressed, P = prev.get(id) || {}, x = p.axes[0] || 0, y = p.axes[1] || 0, s = { l: b(14) || x < -.55, r: b(15) || x > .55, u: b(12) || y < -.55, d: b(13) || y > .55, ok: b(0), no: b(1), start: b(9), hop: b(5) || b(7) && !b(0) && false, use: b(2) || b(4) }; for (const q in s) if (s[q] && !P[q] && prev.has(id)) o[q] = q === 'hop' || q === 'use' ? true : 1; prev.set(id, s); o.steer = Math.abs(x) > .14 ? Math.sign(x) * Math.min(1, (Math.abs(x) - .14) / .8) : 0; if (b(14)) o.steer = -1; if (b(15)) o.steer = 1; o.gas = b(1) || b(6) ? -1 : b(0) || b(7) ? 1 : 0; o.drift = b(5); o.back = b(3); }
  for (const d in devices) now[d] = { ...zero(), ...devices[d]() };
  const a = now.any = zero(); for (const d in now) if (d !== 'any') for (const q in a) { const v = now[d][q]; if (typeof v === 'number' ? Math.abs(v) > Math.abs(a[q]) : v) a[q] = v; }
  if (Q.Space) a.hop = true; if (K.Space) a.drift = true; if (Q.KeyE || Q.ShiftLeft || Q.KeyX) a.use = true; if (K.KeyC) a.back = true; for (const k in Q) Q[k] = 0; return now;
}
export const dev = (d) => now[d] || zero();
