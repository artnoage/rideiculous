// Content-hashed files. deploy/publish.sh fills FILES on the website: every song, voice line and model is served once
// under r/f/<hash of its content>, so a returning player never downloads an unchanged file again, even after an update.
// Empty here, so local runs and the itch.io build use the plain paths.
export const FILES = {};
export const url = (p) => FILES[p] || p;
