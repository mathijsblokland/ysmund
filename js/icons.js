// Icons and ornaments taken from the Ysmund UI design study.
const ICON_PATH = {
  up: 'M7 14l5-5 5 5',
  down: 'M7 10l5 5 5-5',
  hammer: 'M14.5 4.5l5 5-2.5 2.5-5-5zM12 7l-9 9 3 3 9-9',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  star: 'M12 2l2.6 6.9L22 9.3l-5.6 4.6L18.2 21 12 17.2 5.8 21l1.8-7.1L2 9.3l7.4-.4z',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  mug: 'M5 8h11v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM16 11h2.5a1.5 1.5 0 0 1 1.5 1.5v2a2.5 2.5 0 0 1-2.5 2.5H16M5 8c-1-3 2-4 3.5-3C9.500 3 13 3 13.500 5c2-.5 3.500 1 2.500 3M8.500 12v5M12.500 12v5',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15zM5 19l8-8',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  deck: 'M8 3h11a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM4 6v13a2 2 0 0 0 2 2M13.5 8.5l1.5 3-1.5 3-1.5-3z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  party: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14.5 14.2c.5-.1 1-.2 1.5-.2 3.3 0 6 2.7 6 6',
  hero: 'M4 14a8 8 0 0 1 16 0v6h-5v-5H9v5H4zM12 6v5M8 14h8',
  skills: 'M12 2v20M5 6l14 12M19 6 5 18',
  check: 'M5 12.5 10 17 19 7',
  close: 'M6 6l12 12M18 6 6 18',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 1v4M12 19v4M1 12h4M19 12h4',
  fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chev: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  plus: 'M12 5v14M5 12h14',
  pin: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  minus: 'M5 12h14',
  swords: 'M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6',
  sword: 'M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2',
  mask: 'M3 6c3 1 6 1 9-1 3 2 6 2 9 1 0 8-4 13-9 13S3 14 3 6zM8 11h2M14 11h2',
  peace: 'M11 17l2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4M21 3l1 11h-2M3 3L2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8',   // a handshake, from Lucide (ISC licence)
  quest: 'M6 3h12v14l-6 4.5L6 17zM12 7v5.5M12 15.8h.01',
  talk: 'M4 5h16v11H9l-5 4z',
  bag: 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2',
  run: 'M13 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM7 21l3-6 3 2v5M10 15l1-6 4 3 4 1M11 9 7 10l-2 4',
  cart: 'M3 17h13l3-9H6M6 8 5 4H2M8 21a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16 21a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z',
  gem: 'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM9 5l3-3 3 3-3 3z',
  scroll: 'M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4M19 17V5a2 2 0 0 0-2-2H4',
  fish: 'M2 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2zM14 11h.01',
  map: 'M9 3 3 6v15l6-3 6 3 6-3V3l-6 3zM9 3v15M15 6v15',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  hood: 'M12 3C7 3 4 7 4 12v8h4v-6a4 4 0 0 1 8 0v6h4v-8c0-5-3-9-8-9z',
  armour: 'M8 3h8l4 5-3 2v11H7V10L4 8zM12 3v18',
  lantern: 'M9 2h6M12 2v3M7 8h10l-1 12H8zM7 8l1-3h8l1 3M12 12v4',
  flask: 'M10 2v6l-5 9a3 3 0 0 0 2.6 4.5h8.8A3 3 0 0 0 19 17l-5-9V2M8.5 2h7M7 15h10',
  boot: 'M7 3h6v9l6 3v5H5V12z',
  glove: 'M7 21v-6L4 11V6a1.5 1.5 0 0 1 3 0v4V4a1.5 1.5 0 0 1 3 0v6V3.5a1.5 1.5 0 0 1 3 0V10V5a1.5 1.5 0 0 1 3 0v10l-3 6z',
  amulet: 'M5 3c0 5 3 8 7 8s7-3 7-8M12 11v2M12 21a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  belt: 'M2 10h20v4H2zM10 9h4v6h-4z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  diamondgem: 'M6 3h12l4 6-10 13L2 9zM2 9h20M9 3l3 6 3-6M12 9v13',
  flame: 'M12 21c4 0 6.5-2.6 6.5-6.2 0-3.6-2.8-5.5-3.6-8.8-1.9 1.4-2.6 3.4-2.6 5-1.2-.7-2-2.2-2-3.8C7.8 9 5.5 11.8 5.5 15c0 3.6 2.5 6 6.5 6z',
  frost: 'M12 2v20M4 6l16 12M20 6L4 18M9 3l3 3 3-3M9 21l3-3 3 3',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  book: 'M3 5.5C3 4.7 3.7 4 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H3zM21 5.5c0-.8-.7-1.5-1.5-1.5H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z',
  quests: 'M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6M6 3a2 2 0 0 0-2 2v1h4V5a2 2 0 0 0-2-2zM9 9h7M9 13h7M9 17h4',
  goback: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  pack: 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2M9 13h6',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
  dice: 'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM8.5 8.5h.01M15.5 8.5h.01M8.5 15.5h.01M15.5 15.5h.01M12 12h.01',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01',
  cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  store: 'M3 10.5 12 4l9 6.5V20H3zM7 20v-7h10v7M7 16.5h10',
  key: 'M15.5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM12 11.6 3 20.5M6.5 17l2.5 2.5M4.5 19l2 2M17 7.5h.01',
  quill: 'M20 3C13 4 8 9 6.5 16.5L5 21M20 3c-1 5-4 9-9 11.5M20 3c-3.5 1.5-6 4-8 7M9 14l-2 .5',
};
// An icon that sits inside a line of text: lined up with the letters, with a little room after it.
function icoIn(name, size, stroke, sw) { return `<span class="icoin">${ico(name, size, stroke, sw)}</span>`; }
function ico(name, size, stroke, sw) { return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${sw || 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON_PATH[name] || ICON_PATH.star}"/></svg>`; }
let GRAIN_N = 0;
function grain(op) { const id = 'gr' + (++GRAIN_N); return `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:${op || 0.38};mix-blend-mode:multiply;pointer-events:none" aria-hidden="true"><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"></feTurbulence><feColorMatrix values="0 0 0 0 0.42 0 0 0 0 0.31 0 0 0 0 0.17 0 0 0 0.55 0"></feColorMatrix></filter><rect width="100%" height="100%" filter="url(#${id})"></rect></svg>`; }
function corners() {
  const c = (pos, tf) => `<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" style="position:absolute;${pos};transform:${tf};pointer-events:none"><path d="M1 15V6a5 5 0 0 1 5-5h9" fill="none" stroke="#B08A4E" stroke-width="1.1"></path><circle cx="5" cy="5" r="1.4" fill="#B08A4E"></circle></svg>`;
  return c('top:5px;left:5px', 'none') + c('top:5px;right:5px', 'scaleX(-1)') + c('bottom:5px;left:5px', 'scaleY(-1)') + c('bottom:5px;right:5px', 'scale(-1,-1)');
}
function divider(w, colour) { const m = w / 2; return `<svg width="${w}" height="14" viewBox="0 0 ${w} 14" aria-hidden="true" style="display:block"><path d="M0 7h${m - 16}M${m + 16} 7h${w}" stroke="${colour}" stroke-width="1"></path><path d="M${m} 1.5l5.5 5.5-5.5 5.5-5.5-5.5z" fill="none" stroke="${colour}" stroke-width="1.2"></path><path d="M${m} 4.5l2.5 2.5-2.5 2.5-2.5-2.5z" fill="${colour}"></path><circle cx="${m - 11}" cy="7" r="1.6" fill="${colour}"></circle><circle cx="${m + 11}" cy="7" r="1.6" fill="${colour}"></circle></svg>`; }
function shieldBadge(w, h, fill) { return `<svg width="${w}" height="${h}" viewBox="0 0 38 42" aria-hidden="true" style="position:absolute;inset:0"><path d="M19 1.5 35.5 7v13c0 10.5-7.5 17-16.5 20.5C10 37 2.5 30.5 2.5 20V7z" fill="${fill}"></path><path d="M19 5 32 9.5v10.5c0 8.5-6 14-13 17-7-3-13-8.5-13-17V9.5z" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="0.8"></path></svg>`; }
const SEAL_PATH = 'M22 2c3 0 4 2.5 6.5 3.3s5-.5 7 1.5.8 4.6 1.6 7S41 18 41 22s-2.5 4-3.3 6.5.5 5-1.5 7-4.6.8-7 1.6S25 41 22 41s-4-2.5-6.5-3.3-5 .5-7-1.5-.8-4.6-1.6-7S3 25 3 22s2.5-4 3.3-6.5-.5-5 1.5-7 4.6-.8 7-1.6S19 2 22 2z';
function sealOk(ok) { return `<svg width="76" height="76" viewBox="0 0 44 44" aria-hidden="true"><path d="${SEAL_PATH}" fill="${ok ? '#3F7778' : '#A8432F'}"></path><circle cx="22" cy="22" r="13" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="1.4"></circle>${ok ? '<path d="M15 22.5l4.5 4.5L29 17.5" fill="none" stroke="#FFF4DE" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>' : '<path d="M16.5 16.5l11 11M27.5 16.5l-11 11" fill="none" stroke="#FFF4DE" stroke-width="2.6" stroke-linecap="round"></path>'}</svg>`; }
function medal(letter) { return `<svg width="104" height="104" viewBox="0 0 44 44" aria-hidden="true" style="filter:drop-shadow(0 6px 14px rgba(0,0,0,0.5))"><path d="${SEAL_PATH}" fill="#B8752A"></path><circle cx="22" cy="22" r="13" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="1.2"></circle><text x="22" y="27.5" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="15" fill="#FFF4DE">${letter}</text></svg>`; }
function cardEmblem(s) { return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" fill="#141A22" stroke="#C99A4A" stroke-width="1.2"></circle><path d="M20 9l3 11-3 11-3-11z" fill="#E0A040"></path><circle cx="20" cy="20" r="2" fill="#141A22"></circle></svg>`; }
const TORN = '<svg width="100%" height="18" viewBox="0 0 390 18" preserveAspectRatio="none" aria-hidden="true" style="display:block"><path d="M0 18 L11 8.6 L23 6.6 L30 7.7 L37 4.6 L43 8.4 L52 2.3 L64 4.9 L73 2.6 L85 2.4 L92 8.6 L98 6.0 L110 2.3 L119 2.3 L127 4.0 L135 5.8 L145 5.9 L153 2.7 L162 4.6 L176 7.0 L182 6.3 L195 6.8 L207 7.4 L220 6.1 L233 4.5 L242 7.6 L251 2.6 L261 5.7 L272 7.1 L282 6.3 L289 2.8 L301 3.2 L312 3.1 L325 5.0 L332 7.4 L343 4.4 L354 6.2 L367 2.5 L374 8.6 L387 6.9 L390 2.4 L390 18 Z" fill="#EFE6D2"></path></svg>';
