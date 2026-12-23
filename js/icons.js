// Line icons (inline SVG — consistent on every Android version, unlike emoji) and the Nekir mark.
// The mark is an original geometric cross in the spirit of Ethiopian processional crosses:
// a Greek cross with an inner lattice diamond and four finials. It is not a copy of any church's seal.
const P = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><rect x="3.5" y="4.5" width="3" height="3"/><rect x="3.5" y="10.5" width="3" height="3"/><rect x="3.5" y="16.5" width="3" height="3"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
  chat: '<path d="M5 5h14v10H9l-4 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  deals: '<path d="M3 12l4-4 4 3 3-3 7 6"/><path d="M7 14l3 3 2-1 2 2 3-3"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
  map: '<path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M5 11h14"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  need: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  send: '<path d="M21 3 3 10l7 3 3 7z"/><path d="M10 13l11-10"/>',
  sos: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  steer: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M4.5 10h5M14.5 10h5M12 14v6"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  shop: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6"/><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5"/>',
  till: '<path d="M4 12h16v8H4zM7 12l1-5h8l1 5M10 7V4h5M8 16h.5M12 16h.5M16 16h.5"/>',
  gavel: '<path d="M13.5 4.5l6 6M11 7l6 6M14 10l-9 9M4 21h9"/>',
  work: '<rect x="3.5" y="7.5" width="17" height="12" rx="1.5"/><path d="M9 7.5V5h6v2.5M3.5 12.5h17"/>',
  camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  share: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>',
  shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  out: '<path d="M7 17 17 7M8 7h9v9"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  moto: '<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h5l3-6.5M5.5 13.5 9 10h6M14 6h2.5l2 10.5"/>',
  bajaj: '<path d="M3 16V9.500C3 7 4.5 5.5 7 5.500h7.500l5.5 6.500v4h-2"/><path d="M8 16h6M3 11h17M12.5 5.500V11"/><circle cx="6" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>',
  van: '<path d="M3 16V7h12l5 5v4h-1.500M8.5 16h6"/><path d="M15 7v5h5M9 7v5M3 12h12"/><circle cx="6.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  truck: '<path d="M2.5 16V6H14v10M14 9.500h4l3.5 3.500v3h-2M8.5 16h6"/><circle cx="6.5" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  shirt: '<path d="M8.5 4 3.5 7l2 4L8 10v10h8V10l2.5 1 2-4-5-3a3.5 3.5 0 0 1-7 0z"/>',
  mobile: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  bed: '<path d="M3 19V6M3 16h18v3M21 16v-2.500a3 3 0 0 0-3-3h-7V16"/><circle cx="7" cy="12" r="2"/>',
  food: '<path d="M3 12h18a9 9 0 0 1-18 0zM8 8c0-1.5 1.2-1.5 1.2-3M12.5 8c0-1.5 1.2-1.5 1.2-3"/>',
  tool: '<path d="M14.5 6.500a4 4 0 0 1 5-1l-2.7 2.7 1 1L20.5 6.500a4 4 0 0 1-5.5 5.500L8 19a2 2 0 0 1-3-3l7-7a4 4 0 0 1 2.5-2.500z"/>',
  laptop: '<rect x="4" y="4" width="16" height="12" rx="2"/><path d="M4 16 2 20h20l-2-4M10 18h4"/>',
  brick: '<path d="M3 6h18v12H3zM3 10h18M3 14h18M9 6v4M15 6v4M6 10v4M12 10v4M18 10v4M9 14v4M15 14v4"/>',
  bottle: '<path d="M10 3h4v4l2 3v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10l2-3zM8 13h8"/>',
  candle: '<path d="M9 11h6v10H9zM12 11V9M12 3c1.5 1.8 2 2.7 2 3.600a2 2 0 0 1-4 0C10 5.7 10.5 4.8 12 3z"/>',
  grain: '<path d="M12 21V8M12 8c-2-1.5-2-3.5 0-5 2 1.5 2 3.5 0 5zM12 13c-3 0-4.5-1.5-4.5-4 3 0 4.5 1.5 4.5 4zM12 13c3 0 4.5-1.5 4.5-4-3 0-4.5 1.5-4.5 4zM12 18c-3 0-4.5-1.5-4.5-4 3 0 4.5 1.5 4.5 4zM12 18c3 0 4.5-1.5 4.5-4-3 0-4.5 1.5-4.5 4z"/>',
  bank: '<path d="M3 9.5 12 4l9 5.500zM5 9.500V18M10 9.500V18M14 9.500V18M19 9.500V18M3 20h18"/>',
  horn: '<path d="M4 10v4h3l9 4.500v-13L7 10zM19 9.500a4 4 0 0 1 0 5M8 14l1.5 5H12l-1-3.5"/>',
  cut: '<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8.2 8 20 17M8.2 16 20 7"/>',
};
export const icon = (name, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] ?? ''}</svg>`;

export const MARK = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">
  <path d="M13 6.5h6v6.5h6.5v6H19v6.5h-6V19H6.5v-6H13z"/>
  <path d="M16 11.6 20.4 16 16 20.4 11.6 16Z"/>
  <g fill="currentColor" stroke="none"><circle cx="16" cy="3.4" r="1.7"/><circle cx="16" cy="28.6" r="1.7"/><circle cx="3.4" cy="16" r="1.7"/><circle cx="28.6" cy="16" r="1.7"/>
  <circle cx="12.4" cy="4.6" r="1"/><circle cx="19.6" cy="4.6" r="1"/><circle cx="12.4" cy="27.4" r="1"/><circle cx="19.6" cy="27.4" r="1"/>
  <circle cx="4.6" cy="12.4" r="1"/><circle cx="4.6" cy="19.6" r="1"/><circle cx="27.4" cy="12.4" r="1"/><circle cx="27.4" cy="19.6" r="1"/></g>
</svg>`;
