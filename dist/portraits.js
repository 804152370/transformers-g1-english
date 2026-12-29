import {character} from './characters.js';
import {portraitSources} from './portrait-sources.js';
const symbols={
  autobot:'<path d="M5 5h16l11 9L43 5h16l-4 32-10 18-13 6-13-6L9 37z"/><path class="cutout" d="m13 17 13 5-2 9-10-6zm38 0-13 5 2 9 10-6zM22 39l10 5 10-5-3 12-7 4-7-4z"/>',
  decepticon:'<path d="m3 5 18 10 11-8 11 8L61 5l-6 33-23 23L9 38z"/><path class="cutout" d="m13 22 13 8-7 5zm38 0-13 8 7 5zM28 37h8l-4 15zM24 13l8 8 8-8-8 16z"/>',
  human:'<circle cx="32" cy="23" r="12"/><path d="M10 58c1-15 9-22 22-22s21 7 22 22z"/>',
  computer:'<path d="M6 10h52v35H6zm10 40h32v6H16z"/><path class="cutout" d="M12 16h40v23H12z"/><path fill="#77d9e5" d="M17 28h8l3-7 5 13 4-6h10v3H39l-7 9-5-12-1 3h-9z"/>',
  narrator:'<rect x="23" y="7" width="18" height="31" rx="9"/><path fill="none" stroke="currentColor" stroke-width="5" d="M14 27v4a18 18 0 0 0 36 0v-4M32 49v10M23 59h18"/>'
};
export function emblem(faction,classes='') {
  const type=Object.hasOwn(symbols,faction)?faction:'narrator';
  return `<svg class="faction-emblem ${classes}" viewBox="0 0 64 64" aria-hidden="true">${symbols[type]}</svg>`;
}
export function portraitMarkup(speaker) {
  const profile=character(speaker),source=portraitSources[profile.key];
  const crop=source?.crop;
  const frame=crop?`width:${source.width/crop[2]*100}%;height:${source.height/crop[2]*100}%;left:${-crop[0]/crop[2]*100}%;top:${-crop[1]/crop[2]*100}%;`:'';
  const body=source?`<img src="./portraits/${source.file}" alt="" width="40" height="40" loading="lazy" decoding="async" style="${frame}">`:emblem(profile.faction);
  return `<span class="character-avatar ${profile.faction}" data-character="${profile.key}" aria-hidden="true">${body}</span>`;
}
