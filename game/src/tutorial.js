// Riding school: every control, one at a time, on a real course with nobody else on it.
import * as T from './track.js';
// Each step: Watch (your own ride shows the move by itself), Your turn (you do it), Nice! (on to the next).
const PAD = `<svg viewBox="0 0 200 128" aria-hidden="true"><g fill="#dfe8f7" stroke="#0c2f6b" stroke-width="3">
<rect data-k="lt" x="28" y="4" width="40" height="16" rx="7"/><rect data-k="rt" x="132" y="4" width="40" height="16" rx="7"/>
<rect data-k="lb" x="24" y="22" width="48" height="11" rx="5"/><rect data-k="rb" x="128" y="22" width="48" height="11" rx="5"/>
<path fill="#1557b8" d="M50 32h100c22 0 34 18 40 46 6 28-4 44-18 44-12 0-18-10-26-24H54c-8 14-14 24-26 24-14 0-24-16-18-44 6-28 18-46 40-46z"/>
<circle data-k="ls" cx="58" cy="62" r="15"/><circle data-k="y" cx="146" cy="48" r="9"/><circle data-k="x" cx="130" cy="63" r="9"/><circle data-k="b" cx="162" cy="63" r="9"/><circle data-k="a" cx="146" cy="78" r="9"/>
<rect data-k="st" x="104" y="50" width="13" height="8" rx="4"/><rect data-k="bk" x="83" y="50" width="13" height="8" rx="4"/></g>
<g font="800 9px sans-serif" font-family="sans-serif" font-weight="800" font-size="9" fill="#0c2f6b" text-anchor="middle" pointer-events="none">
<text x="48" y="16">LT</text><text x="152" y="16">RT</text><text x="48" y="31">LB</text><text x="152" y="31">RB</text><text x="146" y="51">Y</text><text x="130" y="66">X</text><text x="162" y="66">B</text><text x="146" y="81">A</text></g></svg>`;

// what to press on each device: gamepad buttons to light up, the keys, and the touch screen
const { abs } = Math;
const STEPS = [
  { t: 'Go!', pad: ['a'], btn: ['<kbd>A</kbd>', '<kbd>W</kbd> or <kbd>↑</kbd>', ''], d: (b) => (b ? `Hold ${b} to ride. Faster, faster!` : 'On a phone your ride goes by itself. Just hang on!'), watch: 2.2, done: (k, s, dt) => k.v > 15 && (s.n += dt) > .7 },
  { t: 'Steer', pad: ['ls'], btn: ['the <kbd>left stick</kbd>', '<kbd>A</kbd> <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd>', 'your left thumb: slide it on the left half of the screen'], d: (b) => `Steer left and right with ${b}.`, watch: 3, done: (k, s, dt, q) => { if (k.v > 6) { if (q.steer < -.4) s.l = 1; if (q.steer > .4) s.r = 1; } return s.l && s.r; } },
  { t: 'Brake', pad: ['b'], btn: ['<kbd>B</kbd>', '<kbd>S</kbd> or <kbd>↓</kbd>', 'the brake button'], d: (b) => `Hold ${b} to stop. Keep holding it and you ride backwards.`, watch: 3, demo: (c, s) => { if (s.w > 1.6) c.gas = -1; }, done: (k, s, dt, q) => { if (k.v > 10) s.fast = 1; return s.fast && q.gas < 0 && k.v < 3; } },
  { t: 'Hop', pad: ['rb'], btn: ['<kbd>RB</kbd>', '<kbd>Space</kbd> or <kbd>Right Shift</kbd>', 'the drift button'], d: (b) => `Tap ${b} to hop. Good for little bumps.`, watch: 3, demo: (c, s) => { c.hop = s.w % 1 < s.dt * 1.01 && s.w > .5; }, done: (k, s, dt, q) => { if (q.hop) s.h = .6; s.h = (s.h || 0) - dt; return s.h > 0 && k.air > .05; } },
  { t: 'Drift for a boost', pad: ['rb', 'ls'], btn: ['<kbd>RB</kbd>', '<kbd>Space</kbd> or <kbd>Right Shift</kbd>', 'the drift button'], d: (b) => `In a bend, hold ${b} and steer into it. The sparks turn blue, then orange. Let go for a boost!`, watch: 10, show: (k, s) => s.boosted, done: (k, s) => s.boosted,
    // wait for a bend, hop, hold the slide until the sparks change colour, let go
    demo: (c, s, k) => { const q = T.sampleAt((k.dist + 20) % T.LEN); if (!s.on && abs(q.curv) > .01 && k.v > 15 && !k.air && s.w > .8) { s.on = s.w; c.hop = true; } if (!s.on) return; const a = s.w - s.on; if (a > 3.2 || (a > .9 && k.tier >= 1 && (a > 1.8 || abs(q.curv) < .006))) s.on = 0; else { c.drift = true; c.steer = Math.sign(q.curv || 1) * .85; } } },
  { t: 'Item boxes', pad: [], btn: ['', '', ''], d: () => 'Ride through a box with a question mark on it. It gives you something silly.', watch: 6, show: (k) => k.roll[0] > 0 || k.roll[1] > 0, done: (k) => k.roll[0] > 0 || k.roll[1] > 0 || k.its[0] || k.its[1], fresh: true },
  { t: 'Attack', pad: ['rt'], btn: ['<kbd>RT</kbd>', '<kbd>E</kbd> or <kbd>Enter</kbd>', 'the red item button'], d: (b) => `Press ${b} to throw what is in the right box. This watermelon rolls ahead. Hold down as you throw it to throw it backwards.`, give: [0, 'melon'], watch: 2.6, demo: (c, s) => { c.use = s.w > 1.2 && !s.used; if (c.use) s.used = 1; }, done: (k, s) => s.had && !k.its[0] },
  { t: 'Help', pad: ['lt'], btn: ['<kbd>LT</kbd>', '<kbd>Q</kbd> or <kbd>Backspace</kbd>', 'the blue item button'], d: (b) => `Press ${b} to use what is in the left box. A frappé: pure speed!`, give: [1, 'frappe'], watch: 2.6, demo: (c, s) => { c.help = s.w > 1.2 && !s.used; if (c.help) s.used = 1; }, done: (k, s) => s.had && !k.its[1] },
];

export function makeTutorial({ race, $, dev, say, sfx, onEnd }) {
  let i = -1, ph = 'watch', s = {}, wait = 0, over = false;
  const card = $('tcard'), pad = card.querySelector('.pad'), kind = () => { const d = dev(); return d?.startsWith('pad') ? 0 : d === 'touch' ? 2 : 1; };
  pad.innerHTML = PAD;
  function draw() {
    const st = STEPS[i], k = kind(); card.dataset.k = k;
    $('tn').textContent = over ? '' : `${i + 1} / ${STEPS.length}`; $('tph').className = over ? 'ok' : ph === 'watch' ? '' : ph === 'go' ? 'yt' : 'ok'; $('tph').textContent = over ? 'Done!' : ph === 'watch' ? 'Watch' : ph === 'go' ? 'Your turn' : 'Nice!';
    $('tt').textContent = over ? 'You are ready!' : st.t; $('td').innerHTML = over ? 'That is everything. The rest is chaos. Press Start or Esc any time to pause.' : st.d(st.btn[k]);
    pad.hidden = k !== 0; pad.querySelectorAll('[data-k]').forEach((e) => e.classList.toggle('hl', !over && st.pad.includes(e.dataset.k)));
    $('tskip').innerHTML = over ? 'Race now!' : `Skip step ${k === 0 ? '<kbd>View</kbd>' : k === 1 ? '<kbd>Tab</kbd>' : ''}`; $('texit').innerHTML = over ? 'Back to the menu' : `Exit ${k === 1 ? '<kbd>Esc</kbd>' : ''}`;
  }
  function step(n) {
    i = n; if (i >= STEPS.length) { over = true; say('host', 'tut-done', true); sfx('win'); draw(); return; }
    ph = 'watch'; s = { w: 0, n: 0 }; wait = 0; const k = race.hum[0], st = STEPS[i]; if (st.fresh) { k.its = [null, null]; k.roll = [0, 0]; } if (st.give) { k.its[st.give[0]] = st.give[1]; k.roll[st.give[0]] = 0; } draw();
  }
  function nice() { ph = 'ok'; wait = 1.3; sfx('got'); if (Math.random() < .7) say('host', 'tut-nice', true); draw(); }
  return {
    get over() { return over; },
    start() { say('host', 'tut-hi', true); step(0); },
    skip() { if (over) return onEnd(true); step(i + 1); },
    exit() { onEnd(false); },
    // the input the race should use for the player this frame
    input(q, k, dt) {
      if (over || i < 0 || race.state !== 'run') return q; const st = STEPS[i];
      if (ph !== 'watch') return q;
      s.w += dt; s.dt = dt; const c = { ...race.brain(k, dt), use: false, help: false, aim: false }; st.demo?.(c, s, k); return c;
    },
    tick(dt, q) {
      if (over || i < 0 || race.state !== 'run') return; const st = STEPS[i], k = race.hum[0];
      if (k.drift && k.tier) s.tier = k.tier; if (!k.drift && s.tier && k.boost > 0) { s.boosted = 1; s.tier = 0; } if (!k.drift && !k.boost) s.tier = 0;
      if (ph === 'watch') { if ((st.show ? st.show(k, s) : false) || s.w > st.watch) { ph = 'go'; s = { w: 0, n: 0 }; if (st.give) { k.its[st.give[0]] = st.give[1]; k.roll[st.give[0]] = 0; } if (st.fresh) { k.its = [null, null]; k.roll = [0, 0]; } draw(); } return; }
      if (ph === 'go') { if (st.give && k.its[st.give[0]] === st.give[1]) s.had = 1; if (st.done(k, s, dt, q)) nice(); return; }
      if ((wait -= dt) <= 0) step(i + 1);
    },
    redraw: draw,
  };
}
