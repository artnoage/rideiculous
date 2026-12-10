// Runs before the 3D engine has downloaded, so the loading screen moves from the first moment.
// main.js reports how far it has got with BOOT(fraction); until then the bar creeps on its own.
const $ = (i) => document.getElementById(i), bar = $('lbar'), fill = bar.querySelector('i'), ride = bar.querySelector('em'), msg = $('ls');
const SAY = ['Feeding the crocodile…', 'Inflating the balloons…', 'Polishing Yiayia’s tapsi…', 'Teaching the goat to steer…', 'Waking up the snail…', 'Untangling the octopus…', 'Filling the bathtub…', 'Telling the pony he is a unicorn…', 'Hiding the moussaka…', 'Oiling the shopping trolley…', 'Brushing the ostrich…', 'Ironing the flying carpet…', 'Counting the teddy’s teeth…'];
let k = Math.floor(Math.random() * SAY.length), goal = 0, shown = 0, done = false; const t0 = performance.now();
msg.textContent = SAY[k];
const swap = setInterval(() => { if (done) return clearInterval(swap); k = (k + 1 + Math.floor(Math.random() * (SAY.length - 1))) % SAY.length; msg.textContent = SAY[k]; }, 1500);
function tick(now) {
  const creep = .3 * (1 - Math.exp(-(now - t0) / 3000)); shown += (Math.max(goal, creep) - shown) * .08; const p = Math.min(1, shown) * 100;
  fill.style.width = p + '%'; ride.style.left = p + '%'; bar.setAttribute('aria-valuenow', Math.round(p)); if (!done || shown < .995) requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
window.BOOT = (p) => { goal = Math.max(goal, p); if (p >= 1) done = true; };
