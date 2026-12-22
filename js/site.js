// What an admin changes about the whole site, for every visitor: an announcement at the top of every page, which
// sections are open, the main words of the home page, and the names of categories (and whether each is shown).
// Everyone reads it at start (api.siteSettings); only the admin functions write it (admin.js, docs/admin.md).
import { CATEGORIES } from './categories.js?v=c2c4555402';
import { setWords, getLang, esc } from './i18n.js?v=c2c4555402';

// a section and the first part of its addresses; "rides" is the existing coming-soon switch (config.js), the others hide
export const SECTIONS = { shops: ['shops', 'shop', 'myshop'], qatera: ['qatera'], global: ['global'], estate: ['estate'], sites: ['sites'], map: ['map', 'place'], rides: ['go', 'trip', 'drive'] };
export const SECTION_NAMES = { shops: ['ሱቆች', 'Shops'], qatera: ['ነኪር ቃጠራ', 'Nekir Qatera'], global: ['ግሎባል ሽያጭ', 'Global Sales'], estate: ['ነኪር ሪል እስቴት', 'Nekir Real Estate'], sites: ['ድረ-ገጽ በነኪር', 'Websites by Nekir'], map: ['ካርታ', 'Map'], rides: ['ጉዞ እና መላኪያ', 'Rides and delivery'] };
// the words an admin may change: the home page's headline and the lines around it
export const WORD_KEYS = ['heroTitle', 'heroLine', 'tagline', 'heroSub', 'trust1', 'trust2', 'trust3', 'openTitle', 'openSub'];
export const TONES = ['honey', 'pine', 'wine'];

export const blankSite = () => ({ banner: { on: false, am: '', en: '', tone: 'honey', link: '' }, closed: [], rides: null, words: {}, cats: {} });
const BASE = {};                     // each category as shipped, so a change can always be undone
let site = blankSite();
export const getSite = () => site;

// a value from outside (stored data or the database) is checked here, so a bad value never breaks a page
export function cleanSite(s) {
  const b = blankSite(), x = s && typeof s === 'object' ? s : {}, str = (v, n) => String(v ?? '').trim().slice(0, n);
  const bn = x.banner ?? {};
  b.banner = { on: !!bn.on, am: str(bn.am, 240), en: str(bn.en, 240), tone: TONES.includes(bn.tone) ? bn.tone : 'honey', link: /^#\/[\w\-/?=&%.]*$/.test(bn.link ?? '') ? bn.link : '' };
  b.closed = Array.isArray(x.closed) ? x.closed.filter(k => k in SECTIONS && k !== 'rides') : [];
  b.rides = typeof x.rides === 'boolean' ? x.rides : null;
  for (const k of WORD_KEYS) { const w = x.words?.[k]; if (w && (str(w.am, 200) || str(w.en, 200))) b.words[k] = { am: str(w.am, 200), en: str(w.en, 200) }; }
  for (const c of CATEGORIES) {
    const o = x.cats?.[c.slug];
    if (!o) continue;
    const v = {};
    if (typeof o.on === 'boolean') v.on = o.on;
    if (str(o.am, 80)) v.am = str(o.am, 80);
    if (str(o.en, 80)) v.en = str(o.en, 80);
    if (Object.keys(v).length) b.cats[c.slug] = v;
  }
  return b;
}

export function applySite(s) {
  site = cleanSite(s);
  setWords(site.words);
  for (const c of CATEGORIES) {
    BASE[c.slug] ??= { am: c.am, en: c.en, enabled: c.enabled };
    const o = site.cats[c.slug] ?? {}, b = BASE[c.slug];
    c.am = o.am || b.am; c.en = o.en || b.en; c.enabled = typeof o.on === 'boolean' ? o.on : b.enabled;
  }
  const doc = globalThis.document;
  if (doc?.body) doc.body.dataset.closed = site.closed.join(' ');
  showBanner();
  return site;
}
export const baseCategory = slug => BASE[slug] ?? CATEGORIES.find(c => c.slug === slug);

export const isOpen = k => (k === 'rides' ? site.rides ?? globalThis.NEKIR_CONFIG?.rides === true : !site.closed.includes(k));
export const sectionOf = name => Object.keys(SECTIONS).find(k => SECTIONS[k].includes(name));
export const sectionName = k => SECTION_NAMES[k]?.[getLang() === 'en' ? 1 : 0] ?? k;

// the announcement: one line above every page, in the visitor's language (the other language if one is empty)
export function bannerHtml(bn = site.banner) {
  const text = (getLang() === 'en' ? bn.en || bn.am : bn.am || bn.en);
  if (!bn.on || !text) return '';
  return `<p class="site-banner tone-${esc(bn.tone)}" role="status"><span>${esc(text)}</span>${bn.link ? `<a href="${esc(bn.link)}">${getLang() === 'en' ? 'See more' : 'ተጨማሪ'} →</a>` : ''}</p>`;
}
export function showBanner() {
  const el = globalThis.document?.getElementById('site-banner');
  if (!el) return;
  el.innerHTML = bannerHtml();
  el.hidden = !el.innerHTML;
}

// what a visitor sees at the address of a closed section
export function closedPage(k) {
  const en = getLang() === 'en';
  return `<section class="empty site-closed"><h1>${esc(sectionName(k))}</h1><p>${en ? 'This part of Nekir is closed for now. Please come back later.' : 'ይህ የNekir ክፍል ለጊዜው ተዘግቷል። እባክዎ በኋላ ይመለሱ።'}</p><a class="btn primary inline" href="#/">${en ? 'Go to the home page' : 'ወደ መነሻ ገጽ'}</a></section>`;
}
