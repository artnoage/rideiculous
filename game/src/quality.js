// LOW = phones and tablets (touch, short side up to 1100 css px): coarser models, short view distance for small things, cheaper shaders. ?low=1 or ?low=0 forces it.
const U = new URLSearchParams(globalThis.location?.search || ''), q = globalThis.location ? U.get('low') : '0';
export const TOUCH = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches || U.has('touch');
// a touch screen alone is not enough: a computer with a touch screen (or one the browser reports as touch) keeps full quality
const { min } = Math;
export const LOW = q === null ? TOUCH && min(globalThis.screen?.width || 0, globalThis.screen?.height || 0) <= 1100 : q === '1';
// HIGH+ = computers only (cascaded shadows, denser far grass, finer ground textures, full-res post). ?hq=1 or ?hq=0 forces it; steps back if slow.
const h = globalThis.location ? U.get('hq') : '0';
export let HQ = !LOW && (h === null ? true : h === '1');
export const setHQ = (v) => { HQ = !LOW && !!v; };
