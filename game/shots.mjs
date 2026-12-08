// node shots.mjs <url-query> <out.png> [waitMs] [js to eval before the shot]...  (dev helper)
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = import.meta.dirname, T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); s.end(b); }); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const { chromium } = createRequire(process.env.PW || '/home/artnoage/sites/forests-and-faeries-private/webgame/test-tools/x.js')('playwright-core');
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const seen = new Set(); p.on('console', (m) => { const t = m.text().slice(0, 1500); if (seen.has(t) || t.includes('404')) return; seen.add(t); console.log('[' + m.type() + ']', t); }); p.on('pageerror', (e) => console.log('[pageerror]', e.stack)); p.on('requestfailed', (r) => console.log('[failed]', r.url()));
const [q, ...jobs] = process.argv.slice(2);
await p.goto(`http://127.0.0.1:${srv.address().port}/${q}`);
await p.waitForFunction(() => window.READY, null, { timeout: 60000 }).catch(() => console.log('never READY'));
for (let i = 0; i < jobs.length; i += 3) { // out wait js
  const [out, wait, js] = jobs.slice(i, i + 3);
  if (js) { const r = await p.evaluate(js); if (r !== undefined) console.log(JSON.stringify(r)); }
  await p.waitForTimeout(+wait); if (out !== '-') await p.screenshot({ path: out });
}
await b.close(); srv.close();
