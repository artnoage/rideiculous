// Thumb controls: slide anywhere on the left half to steer; drift, item and brake buttons on the right. The ride accelerates by itself.
import { devices, rumble } from './input.js';
const $ = (i) => document.getElementById(i);
export function initTouch({ counting, onPause }) {
  const s = { steer: 0, drift: false, brake: false, hop: false, use: false }, zone = $('tsteer'), ring = $('tring'), knob = ring.firstElementChild; let id = null, ox = 0, R = 58;
  const end = (e) => { if (e.pointerId !== id) return; id = null; s.steer = 0; ring.classList.remove('on'); ring.style.left = ring.style.top = ''; knob.style.transform = ''; };
  zone.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id); ox = e.clientX; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.classList.add('on'); });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; let d = e.clientX - ox; if (Math.abs(d) > R) { ox += d - Math.sign(d) * R; d = Math.sign(d) * R; ring.style.left = ox + 'px'; } const a = Math.abs(d) / R; s.steer = a < .08 ? 0 : Math.sign(d) * a ** 1.25; knob.style.transform = `translateX(${d}px)`; });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, end);
  const hold = (el, down, up) => { let p = null; el.addEventListener('pointerdown', (e) => { e.preventDefault(); p = e.pointerId; try { el.setPointerCapture(p); } catch { /* synthetic */ } el.classList.add('dn'); down(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, (e) => { if (e.pointerId !== p) return; p = null; el.classList.remove('dn'); up?.(); }); };
  hold($('tdrift'), () => { s.drift = s.hop = true; rumble('touch', .2, 12); }, () => { s.drift = false; }); hold($('tbrake'), () => { s.brake = true; }, () => { s.brake = false; }); hold(document.querySelector('#v0 .slot'), () => { s.use = true; rumble('touch', .2, 12); }); $('tpause').onclick = onPause;
  // during the countdown the drift button is the throttle, so the timed start still works
  devices.touch = () => { const o = { steer: s.steer, drift: s.drift, hop: s.hop && !counting(), use: s.use, gas: s.brake ? -1 : counting() ? (s.drift ? 1 : 0) : 1 }; s.hop = s.use = false; return o; };
  return { reset() { Object.assign(s, { steer: 0, drift: false, brake: false, hop: false, use: false }); } };
}
