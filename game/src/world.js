// Picks a level, builds its course and scenery, and keeps sky, sea and shadow light with the camera.
import * as THREE from 'three';
import * as T from './track.js';
import * as kit from './kit.js';
import { levelById } from './levels.js';

let now = null; const BUILD = { island: () => import('./island.js'), alps: () => import('./alps.js'), kitchen: () => import('./kitchen.js'), olympus: () => import('./olympus.js') };
export async function loadWorld(scene, id) {
  const def = levelById(id), mod = await BUILD[def.id](); if (now) kit.dispose(now.w); T.load(def); scene.fog = null; const w = kit.begin(scene, 7); mod.build(scene); now = { w, def }; return now;
}
const G = new THREE.Vector3();
export function tickWorld(t) { kit.wind.value = t; for (const f of now.w.ticks) f(t); }
// call before drawing each player's view
export function focusWorld(eye, f) { const w = now.w; if (w.sky) w.sky.position.copy(eye); if (w.sea) { w.sea.position.x = eye.x; w.sea.position.z = eye.z; } if (!w.sun) return; const r = w.sun.shadow.camera.right, g = r * 2 / 4096 * 4; G.set(Math.round(f.x / g) * g, Math.round(f.y / g) * g, Math.round(f.z / g) * g); w.sun.target.position.copy(G); w.sun.position.copy(G).addScaledVector(w.dir, 170); w.sun.target.updateMatrixWorld(); w.sun.updateMatrixWorld(); }
export const level = () => now;
