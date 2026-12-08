// LOW = phones and tablets: coarser models, short view distance for small things, cheaper shaders. ?low=1 or ?low=0 forces it.
const q = globalThis.location ? new URLSearchParams(location.search).get('low') : '0';
export const TOUCH = !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches || q === '1';
export const LOW = q === null ? TOUCH : q === '1';
