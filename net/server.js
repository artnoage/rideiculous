// Rideiculous online rooms. Up to nine players, one or two per device. Everything lives in memory and nothing is logged about visitors.
// The server knows who sits where and who drives what; race messages (text starting with S or E) are passed on unread.
//   node server.js                    the real thing: 127.0.0.1:8801, only our own pages may connect
//   node server.js --dev [address]    for testing at home: also allows pages on localhost and the tailnet, port 8873
import crypto from 'node:crypto';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';

export const VERSION = 1, SEATS = 9;
const RIDES = ['croc', 'carriage', 'ostrich', 'tub', 'kilim', 'snail', 'octopus', 'trolley', 'unicorn', 'tapsaki', 'maurice'], COURSES = ['island', 'canyon', 'alps', 'sushi', 'jungle', 'moon', 'starry', 'compo', 'chirico', 'frida', 'klimt', 'rousseau', 'venice', 'botticelli', 'pyramid', 'tomb', 'loch', 'mackintosh', 'rio', 'tarsila'], LAPS = [1, 3, 5, 7], ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const ORIGIN = /^https:\/\/(metaskepsis\.com|([a-z0-9-]+\.)*(itch\.zone|ungrounded\.net|crazygames\.(com|net)))$/, DEV = /^http:\/\/(localhost|127\.0\.0\.1|100\.\d+\.\d+\.\d+)(:\d+)?$/;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s) => String(s ?? '').replace(/[\p{C}<>&"]/gu, '').trim().slice(0, 14);

export function serve({ port = 8801, host = '127.0.0.1', dev = false, hold = 40000, loadMax = 25000, lead = 6700, maxRooms = 60, maxConn = 400, perIp = 24, lookups = 30 } = {}) {
  const rooms = new Map(), ips = new Map(), misses = new Map(), now = () => Math.round(performance.now());
  const web = http.createServer((q, s) => { s.writeHead(q.url.endsWith('/health') ? 200 : 404, { 'content-type': 'text/plain' }); s.end(q.url.endsWith('/health') ? 'ok' : ''); }), wss = new WebSocketServer({ noServer: true, maxPayload: 4096, perMessageDeflate: false });
  const tell = (c, o) => { if (c.ws?.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); }, all = (r, o) => { const s = JSON.stringify(o); for (const c of r.c) tell(c, s); };
  // a room has a leader (first in the list who is connected) who picks the course and starts
  const view = (r) => ({ t: 'room', code: r.code, state: r.state, n: r.n, lead: (r.c.find((c) => c.ws) || r.c[0])?.id, c: r.c.map((c) => ({ id: c.id, n: c.n, seats: c.seats, here: !!c.ws, in: c.in, on: c.on && !!c.ws })) });
  const over = (r) => { r.state = 'lobby'; for (const c of r.c) c.in = c.on = c.ok = false; };
  // a race ends when everybody has gone back to the room; if the last ones only switched tabs, it waits for them a little
  const sync = (r) => { clearTimeout(r.idle); if (r.state === 'race' && !r.c.some((c) => c.on)) { if (!r.c.some((c) => c.in)) over(r); else r.idle = setTimeout(() => { over(r); all(r, view(r)); }, hold); } all(r, view(r)); };
  const drop = (r, c) => { clearTimeout(c.gone); r.c = r.c.filter((q) => q !== c); if (c.ws) c.ws.who = null; if (!r.c.length) { clearTimeout(r.wait); clearTimeout(r.idle); rooms.delete(r.code); return; } if (r.state === 'load') loaded(r); sync(r); };
  const loaded = (r, late) => { if (r.state !== 'load') return; const P = r.c.filter((c) => c.in); if (!late && P.some((c) => c.ws && !c.hid && !c.ok)) return; clearTimeout(r.wait); r.state = 'race'; r.at = now() + lead; for (const c of P) c.on = c.ok && !c.hid; for (const c of P) tell(c, { t: 'go', n: r.n, at: r.at }); sync(r); };
  const enter = (ws, r, n) => { const c = { id: r.next++, key: crypto.randomBytes(16).toString('hex'), n, seats: [], ws, in: false, on: false, ok: false, hid: false }; r.c.push(c); ws.who = [r, c]; tell(c, { t: 'you', id: c.id, key: c.key, code: r.code }); sync(r); };
  const no = (ws, why) => ws.send(JSON.stringify({ t: 'no', why }));
  const DO = {
    new(ws, m) { if (rooms.size >= maxRooms) return no(ws, 'busy'); let code; do code = Array.from({ length: 4 }, () => ABC[crypto.randomInt(ABC.length)]).join(''); while (rooms.has(code)); const r = { code, c: [], state: 'lobby', n: 0, next: 1 }; rooms.set(code, r); enter(ws, r, m.n === 2 ? 2 : 1); },
    join(ws, m) { const q = misses.get(ws.ip) || 0; if (q >= lookups) return no(ws, 'slow'); const r = rooms.get(String(m.code).toUpperCase()), n = m.n === 2 ? 2 : 1; if (!r) { misses.set(ws.ip, q + 1); return no(ws, 'room'); } if (r.c.reduce((a, c) => a + c.n, 0) + n > SEATS) return no(ws, 'full'); enter(ws, r, n); },
    back(ws, m) { const r = rooms.get(String(m.code)), c = r?.c.find((q) => q.key === m.key); if (!c) return no(ws, 'gone'); if (c.ws) { c.ws.who = null; c.ws.close(); } clearTimeout(c.gone); c.ws = ws; c.on = false; ws.who = [r, c]; tell(c, { t: 'you', id: c.id, key: c.key, code: r.code }); sync(r); },
  };
  const ROOM = {
    seat(r, c, m) { if (!Array.isArray(m.seats) || m.seats.length !== c.n || c.in) return; const rides = m.seats.map((s) => s?.ride), used = r.c.filter((q) => q !== c).flatMap((q) => q.seats.map((s) => s.ride)); if (rides.some((i) => !RIDES.includes(i)) || new Set(rides).size !== rides.length) return; if (rides.some((i) => used.includes(i))) return tell(c, { t: 'no', why: 'taken' }); c.seats = m.seats.map((s, i) => ({ name: clean(s.name) || `Player ${c.id}${i ? 'b' : ''}`, ride: s.ride })); tell(c, { t: 'sat' }); sync(r); },
    start(r, c, m) { if (r.state !== 'lobby' || view(r).lead !== c.id || !COURSES.includes(m.course) || !LAPS.includes(m.laps) || ![0, 1, 2].includes(m.level)) return; const P = r.c.filter((q) => q.ws && q.seats.length); if (!P.includes(c)) return; r.state = 'load'; r.n++; for (const q of r.c) { q.in = P.includes(q); q.ok = q.on = false; }
      const who = P.flatMap((q) => q.seats.map((s, i) => ({ id: q.id, i, ...s }))), rides = who.map((w) => w.ride); r.race = { t: 'load', n: r.n, course: m.course, laps: m.laps, level: m.level, grid: [...shuffle(RIDES.filter((i) => !rides.includes(i))).slice(0, 9 - rides.length), ...shuffle(rides)], who }; for (const q of P) tell(q, r.race); clearTimeout(r.wait); r.wait = setTimeout(() => loaded(r, true), loadMax); sync(r); },
    ok(r, c, m) { if (!c.in || m.n !== r.n) return; c.ok = true; if (r.state === 'load') loaded(r); else tell(c, { t: 'go', n: r.n, at: r.at }); },
    on(r, c, m) { c.hid = !m.on; if (r.state === 'load') return loaded(r); if (c.in && c.ok && c.on !== !!m.on) { c.on = !!m.on; sync(r); } },
    out(r, c) { if (!c.in) return; c.in = c.on = false; if (r.state === 'load') loaded(r); sync(r); },
    bye(r, c) { drop(r, c); },
  };
  wss.on('connection', (ws, q) => {
    ws.live = true; ws.quota = 240; ws.who = null; ws.on('pong', () => { ws.live = true; }); ws.on('error', () => {}); const join = setTimeout(() => { if (!ws.who) ws.close(); }, 15 * 60000);
    ws.on('message', (d, bin) => { if (bin || --ws.quota < 0) return ws.close(1008); const s = d.toString();
      if (s[0] === 'S' || s[0] === 'E') { if (!ws.who) return; const [r, c] = ws.who; if (!c.on || r.state !== 'race') return; const o = s[0] + c.id + '|' + s.slice(1); for (const p of r.c) if (p !== c && p.in && p.ws?.readyState === 1 && (s[0] === 'E' || p.ws.bufferedAmount < 32768)) p.ws.send(o); return; }
      let m; try { m = JSON.parse(s); } catch { return ws.close(1008); } if (!m || typeof m !== 'object') return ws.close(1008);
      if (m.t === 'ping') return ws.send(JSON.stringify({ t: 'pong', a: +m.a || 0, now: performance.now() }));
      if (Object.hasOwn(DO, m.t)) { if (ws.who) return; if (m.v !== VERSION) return no(ws, 'version'); return DO[m.t](ws, m); } if (ws.who && Object.hasOwn(ROOM, m.t)) ROOM[m.t](...ws.who, m); });
    // a lost connection keeps its place for a while; the leader's device drives its riders meanwhile
    ws.on('close', () => { clearTimeout(join); const n = (ips.get(ws.ip) || 1) - 1; if (n) ips.set(ws.ip, n); else ips.delete(ws.ip); if (!ws.who) return; const [r, c] = ws.who; if (c.ws !== ws) return; c.ws = null; c.on = false; c.gone = setTimeout(() => drop(r, c), hold); if (r.state === 'load') loaded(r); sync(r); });
  });
  web.on('upgrade', (q, sock, head) => { const o = q.headers.origin || '', ip = String(q.headers['x-real-ip'] || q.socket.remoteAddress).split(':').slice(0, 4).join(':'); const bad = !(ORIGIN.test(o) || (dev && DEV.test(o))) ? 403 : wss.clients.size >= maxConn || (ips.get(ip) || 0) >= perIp ? 429 : 0; if (bad) { sock.end(`HTTP/1.1 ${bad} No\r\nConnection: close\r\n\r\n`); return; } ips.set(ip, (ips.get(ip) || 0) + 1); sock.on('error', () => {}); let up = false; sock.once('close', () => { if (!up) { const n = ips.get(ip) - 1; if (n > 0) ips.set(ip, n); else ips.delete(ip); } }); wss.handleUpgrade(q, sock, head, (ws) => { up = true; ws.ip = ip; wss.emit('connection', ws, q); }); });
  const T = [setInterval(() => { for (const ws of wss.clients) ws.quota = Math.min(240, ws.quota + 80); }, 1000), setInterval(() => { for (const ws of wss.clients) { if (!ws.live) ws.terminate(); else { ws.live = false; ws.ping(); } } }, 12000), setInterval(() => misses.clear(), 600000)];
  web.listen(port, host); return { web, rooms, ready: new Promise((r) => web.once('listening', () => r(web.address().port))), close() { T.forEach(clearInterval); for (const r of rooms.values()) { clearTimeout(r.wait); clearTimeout(r.idle); for (const c of r.c) clearTimeout(c.gone); } for (const ws of wss.clients) { ws.who = null; ws.terminate(); } web.close(); } };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { const d = process.argv.indexOf('--dev'); const dev = d > 0, host = (dev && process.argv[d + 1]) || '127.0.0.1', port = +process.env.PORT || (dev ? 8873 : 8801); serve({ dev, host, port }).ready.then(() => console.log(`rooms on ${host}:${port}`)); }
