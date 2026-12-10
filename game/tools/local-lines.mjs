// node tools/local-lines.mjs: collect SAY from every game/src/local-<course>.js into game/tools/local_lines.py (host lines "<course>-<item>")
import { registerHooks } from 'node:module'; import fs from 'node:fs';
const G = new URL('../', import.meta.url).pathname, base = 'file://' + G + 'vendor/three/';
registerHooks({ resolve: (s, c, n) => (s === 'three' ? { url: base + 'three.module.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: base + 'addons/' + s.slice(13), shortCircuit: true } : n(s, c)) });
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }); globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const out = {};
for (const c of ['canyon', 'alps', 'sushi', 'jungle', 'moon', 'venice', 'pyramid', 'loch', 'rio']) { const m = await import(G + `src/local-${c}.js`); for (const [it, L] of Object.entries(m.SAY || {})) out[`${c}-${it}`] = L; }
fs.writeFileSync(G + 'tools/local_lines.py', '"""Host lines for the local everyday power-ups, written by local-lines.mjs from SAY in src/local-<course>.js. Do not edit by hand."""\nSAY = ' + JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length, 'keys', Object.values(out).flat().length, 'lines');
