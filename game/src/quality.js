// LOW = phones and tablets: coarser models, short view distance for small things, cheaper shaders. ?low=1 or ?low=0 forces it.
const U = new URLSearchParams(globalThis.location?.search || ''), q = globalThis.location ? U.get('low') : '0';
export const TOUCH = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches || U.has('touch');
export const LOW = q === null ? TOUCH : q === '1';
