// The connection to the room server (../net/server.js): rooms, seats, a shared clock, and reconnecting.
const V = 1, H = location.hostname, home = /(^|\.)(metaskepsis\.com|itch\.zone|ungrounded\.net|crazygames\.(com|net))$/.test(H), URL_ = new URLSearchParams(location.search).get('net') && !home ? new URLSearchParams(location.search).get('net') : home ? 'wss://metaskepsis.com/rideiculous/net' : `ws://${H}:8873/`;
export const N = { room: null, id: 0, up: false, on: {} }; // on: room, load, go, no, sat, news, lost, back, gone
let ws = null, me = null, off = 0, best = 1e9, beat = 0, tries = 0, leaving = false, again = 0;
export const send = (t, o) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ t, ...o })); };
export const raw = (k, m) => { if (ws?.readyState === 1 && (k === 'E' || ws.bufferedAmount < 8192)) ws.send(k + JSON.stringify(m)); };
export const clock = () => performance.now() + off; // the server's clock, in ms
export const mine = () => N.room?.c.find((c) => c.id === N.id);
export const invite = () => `${home ? 'https://metaskepsis.com/rideiculous/' : location.origin + location.pathname}?room=${N.room.code}`;
const ping = () => send('ping', { a: performance.now() });
function open(hello) {
  clearTimeout(again); clearInterval(beat); const w = ws = new WebSocket(URL_); let heard = performance.now(); const late = setTimeout(() => w.close(), 9000);
  w.onopen = () => { clearTimeout(late); best = 1e9; w.send(JSON.stringify({ ...hello, v: V })); for (let i = 0; i < 6; i++) setTimeout(ping, i * 150); heard = performance.now(); let tick = heard; beat = setInterval(() => { const n = performance.now(); if (n - tick > 6000) heard = n; tick = n; ping(); best += 2; if (n - heard > 9000) w.close(); }, 2000); };
  w.onmessage = (e) => { if (w !== ws) return; const s = e.data; heard = performance.now(); if (s[0] === 'S' || s[0] === 'E') { const i = s.indexOf('|'); try { N.on.news?.(s[0], +s.slice(1, i), JSON.parse(s.slice(i + 1))); } catch (x) { console.warn(x); } return; }
    const m = JSON.parse(s); if (m.t === 'pong') { const n = performance.now(), rtt = n - m.a; if (rtt < best) { best = rtt; off = m.now + rtt / 2 - n; } N.rtt = rtt; } else if (m.t === 'you') { const back = !!me; me = { code: m.code, key: m.key }; N.id = m.id; N.up = true; tries = 0; if (back) N.on.back?.(); } else if (m.t === 'room') { N.room = m; N.on.room?.(m); } else if (m.t === 'no' && m.why === 'gone') { drop(); N.on.gone?.('gone'); } else if (m.t === 'no') { if (!me) close(); N.on.no?.(m.why); } else N.on[m.t]?.(m); };
  w.onclose = () => { clearTimeout(late); if (w !== ws) return; clearInterval(beat); const was = N.up; N.up = false; if (leaving) return; if (!me) { ws = null; return N.on.no?.('net'); } if (was) N.on.lost?.(); if (++tries > 16) { drop(); return N.on.gone?.('net'); } again = setTimeout(() => open({ t: 'back', ...me }), min(3000, 300 * tries)); };
}
const min = Math.min, drop = () => { clearInterval(beat); clearTimeout(again); me = null; N.room = null; N.up = false; const w = ws; ws = null; w?.close(); }, close = drop;
export function enter(n, code) { leaving = false; tries = 0; drop(); open(code ? { t: 'join', n, code } : { t: 'new', n }); }
export function leave() { leaving = true; send('bye'); drop(); }
addEventListener('pagehide', () => { if (me) send('bye'); });
