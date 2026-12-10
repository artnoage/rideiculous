// Picks a level, builds its course and scenery, and keeps sky, sea and shadow light with the camera.
import * as THREE from 'three';
import * as T from './track.js';
import * as kit from './kit.js';
import { levelById } from './levels.js';
import { BOXES } from './boxes.js';

let now = null; const BUILD = { island: () => import('./island.js'), alps: () => import('./alps.js'), canyon: () => import('./canyon.js'), sushi: () => import('./sushi.js'), jungle: () => import('./jungle.js'), moon: () => import('./moon.js'), starry: () => import('./starry.js'), compo: () => import('./compo.js'), chirico: () => import('./chirico.js'), frida: () => import('./frida.js'), klimt: () => import('./klimt.js'), rousseau: () => import('./rousseau.js'), venice: () => import('./venice.js'), botticelli: () => import('./botticelli.js'), pyramid: () => import('./pyramid.js'), tomb: () => import('./tomb.js'), loch: () => import('./loch.js'), mackintosh: () => import('./mackintosh.js'), rio: () => import('./rio.js'), tarsila: () => import('./tarsila.js') };
export async function loadWorld(scene, id) {
  const def = levelById(id), mod = await BUILD[def.id](); if (now) kit.dispose(now.w); T.load(def); scene.fog = null; const w = kit.begin(scene, 7); mod.build(scene); await Promise.race([Promise.all(w.wait), new Promise((r) => setTimeout(r, 6000))]); BOXES[def.id] ||= mod.box || BOXES[def.base]; now = { w, def, mod }; return now;
}
const G = new THREE.Vector3();
export function tickWorld(t) { kit.wind.value = t; for (const f of now.w.ticks) f(t); }
// call before drawing each player's view
export function focusWorld(eye, f, i = 0, n = 1) { const w = now.w; (w.eyes[i] ||= new THREE.Vector3()).copy(eye); w.eyes.length = Math.min(w.eyes.length, n); if (w.sky) w.sky.position.copy(eye); if (w.sea) { w.sea.position.x = eye.x; w.sea.position.z = eye.z; } if (!w.sun) return; if (w.sun.isSunLight) { G.subVectors(f, eye); G.y = 0; if (G.lengthSq() > 1e-4) G.normalize(); w.sun.shadow.focus(eye, G, f, w.sun.rBase); w.sun.updateMatrixWorld(); return; } const r = w.sun.shadow.camera.right, g = r * 2 / w.sun.shadow.mapSize.x * 4; G.set(Math.round(f.x / g) * g, Math.round(f.y / g) * g, Math.round(f.z / g) * g); w.sun.target.position.copy(G); w.sun.position.copy(G).addScaledVector(w.dir, 170); w.sun.target.updateMatrixWorld(); w.sun.updateMatrixWorld(); }
export const level = () => now;
