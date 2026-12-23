// Websites by Nekir (ነኪር ድረ-ገጽ): a member orders a website, the Nekir team answers in a chat with a fixed price,
// and the site goes through design, building and the member's review before it goes live. This file holds the rules
// only: no browser, no database. Explained in docs/sites.md. The database side is supabase/migrations/0027_sites.sql.
import { phoneKey } from './shop-core.js?v=b731c2e4cc';
import { cleanLink, isPic, asPic } from './global-core.js?v=b731c2e4cc';

// SAMPLE PRICES in birr, to be set by the owner before launch (docs/sites.md). Every package includes Amharic and English.
export const PACKAGES = [
  { id: 'page', price: 8000, days: 5, pages: 1 },         // one page: who you are, what you sell, phone, map, Telegram
  { id: 'business', price: 25000, days: 14, pages: 6 },   // a business site with its own address
  { id: 'store', price: 60000, days: 30, pages: 10 },     // an online shop that takes Chapa and telebirr payments
  { id: 'parish', price: 15000, days: 10, pages: 5 },     // a parish or Sunday-school site: services, announcements, giving
  { id: 'custom', price: null, days: null, pages: null }, // anything else: priced after a talk
];
export const packageOf = id => PACKAGES.find(p => p.id === id) ?? null;
export const LANGS = ['am', 'en', 'om', 'ti'];
export const EXTRAS = { logo: 3000, writing_page: 500, lang_pct: 15, domain_year: 1500, care_month: 1000, advance_pct: 50, rounds: 2 };
export const LIMITS = { name_min: 2, name_max: 80, about_min: 10, about_max: 600, examples_max: 3, budget_max: 10000000, price_min: 1000, price_max: 10000000, days_max: 180, scope_max: 600, msg_max: 1000, msgs_max: 300, open_max: 3 };

const num = v => (v === '' || v == null ? NaN : Number(v));
const tens = n => Math.ceil(n / 10) * 10;

// What a package with its extras costs. null for a custom site: the team prices it.
export function estimate(o, x = EXTRAS) {
  const p = packageOf(o.pkg);
  if (!p || p.price == null) return null;
  const langs = (o.langs ?? []).filter(l => LANGS.includes(l)), extra = Math.max(0, langs.length - 2);
  const parts = { base: p.price, logo: o.logo ? x.logo : 0, writing: o.writing ? x.writing_page * p.pages : 0, langs: extra * Math.round(p.price * x.lang_pct / 100), domain: o.domain ? x.domain_year : 0 };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { ...parts, total, days: p.days + (o.logo ? 3 : 0) + extra * 2, care: x.care_month };
}
export const advanceOf = (total, x = EXTRAS) => Math.min(total, tens(total * x.advance_pct / 100));

export function checkOrder(o, now = Date.now()) {
  const name = String(o.name ?? '').trim(), about = String(o.about ?? '').trim();
  if (name.length < LIMITS.name_min || name.length > LIMITS.name_max) return 'write the name of the business or parish';
  if (about.length < LIMITS.about_min || about.length > LIMITS.about_max) return 'say in a few words what you do (10–600 letters)';
  if (!packageOf(o.pkg)) return 'choose a package';
  const langs = o.langs ?? [];
  if (!langs.length || langs.some(l => !LANGS.includes(l))) return 'choose at least one language';
  const ex = (o.examples ?? []).filter(s => String(s).trim());
  if (ex.length > LIMITS.examples_max || ex.some(s => !cleanLink(s))) return 'an example is not a web address';
  if (String(o.shop ?? '').trim() && !cleanLink(o.shop) && !/^#\/shop\//.test(String(o.shop).trim())) return 'the shop link is not a web address';
  if (o.budget !== '' && o.budget != null && !(num(o.budget) >= 1000 && num(o.budget) <= LIMITS.budget_max)) return 'the budget must be at least 1,000 birr';
  if (o.need_by) { const d = new Date(o.need_by); if (Number.isNaN(+d) || +d < now - 864e5) return 'the date you need it by has passed'; }
  if (!phoneKey(o.phone)) return 'your phone number is not right';
  return checkBrief(o.brief);
}

// ---------- the brief: style, colours, pages and parts, picked as chips on the order form ----------
export const STYLES = ['simple', 'modern', 'classic', 'heritage', 'bold'];
// the swatch colours are fixed here, never typed by anyone; 'logo' means "the colours of our logo"
export const COLOURS = [{ id: 'green', hex: '#2f6b4f' }, { id: 'gold', hex: '#c9a227' }, { id: 'red', hex: '#a3302b' }, { id: 'blue', hex: '#2b5c9e' }, { id: 'brown', hex: '#7a5232' },
  { id: 'black', hex: '#1f1f1f' }, { id: 'white', hex: '#f7f3ea' }, { id: 'purple', hex: '#6a3d8a' }, { id: 'logo', hex: null }];
export const PAGES = ['home', 'about', 'services', 'products', 'menu', 'prices', 'gallery', 'contact', 'booking', 'news', 'giving', 'schedule'];
export const SECTIONS = ['telegram', 'whatsapp', 'call', 'map', 'hours', 'reviews', 'order', 'pay', 'faq', 'team'];
export const BRIEF = { colours_max: 3 };
const only = (list, allowed) => Array.isArray(list) && list.every(x => allowed.includes(x));
export function checkBrief(b) {
  if (b == null) return null;
  if (b.style && !STYLES.includes(b.style)) return 'choose a style from the list';
  if (b.colours != null && (!only(b.colours, COLOURS.map(c => c.id)) || new Set(b.colours).size > BRIEF.colours_max)) return 'choose up to three colours';
  if ((b.pages != null && !only(b.pages, PAGES)) || (b.sections != null && !only(b.sections, SECTIONS))) return 'choose pages and parts from the list';
  return null;
}
export const cleanBrief = b => ({ style: STYLES.includes(b?.style) ? b.style : '', colours: [...new Set((b?.colours ?? []).filter(c => COLOURS.some(x => x.id === c)))].slice(0, BRIEF.colours_max),
  pages: PAGES.filter(p => (b?.pages ?? []).includes(p)), sections: SECTIONS.filter(s => (b?.sections ?? []).includes(s)) });
export const briefEmpty = b => !b || (!b.style && !b.colours?.length && !b.pages?.length && !b.sections?.length);

// ---------- the member's content: logo, photos, menu or price list ----------
export const CONTENT = { logo: 1, photo: 8, menu: 4, text_max: 3000 };
export const CONTENT_KINDS = ['logo', 'photo', 'menu'];
export function checkContent(kind, pics, have = 0) {
  if (!CONTENT_KINDS.includes(kind)) return 'choose what you are sending';
  if (!Array.isArray(pics) || !pics.length) return 'choose a photo to send';
  if (!pics.every(isPic)) return 'that photo could not be read';
  if (kind === 'logo' ? pics.length > 1 : have + pics.length > CONTENT[kind]) return kind === 'menu' ? 'at most 4 menu photos' : kind === 'logo' ? 'one logo only' : 'at most 8 photos';
  return null;
}
export const canSendContent = r => !['cancelled'].includes(r.status);

// ---------- after launch: the monthly care plan, the address, update requests ----------
export const CARE = { reminder_days: 45, tickets_open_max: 3, ticket_min: 5, ticket_max: 1000 };
const DAY = 864e5;
// how the address (domain) stands: 'ok', 'soon' (renew within 45 days) or 'late' (past the date)
export function domainState(until, now = Date.now()) {
  const t = Date.parse(until ?? ''); if (Number.isNaN(t)) return null;
  const days = Math.ceil((t - now) / DAY);
  return { days, state: days < 0 ? 'late' : days <= CARE.reminder_days ? 'soon' : 'ok' };
}
export const addYear = (iso, now = Date.now()) => { const d = new Date(Math.max(Date.parse(iso ?? '') || 0, now)); d.setUTCFullYear(d.getUTCFullYear() + 1); return d.toISOString().slice(0, 10); };
export const addMonth = (iso, now = Date.now()) => { const d = new Date(Math.max(Date.parse(iso ?? '') || 0, now)); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 10); };
export const careDue = (care, now = Date.now()) => !!care && (!care.paid_until || Date.parse(care.paid_until) < now);
export function checkTicket(text) {
  const s = String(text ?? '').trim();
  return s.length < CARE.ticket_min || s.length > CARE.ticket_max ? 'say what should be updated (5–1000 letters)' : null;
}
export function checkReview(o) {
  const stars = Number(o?.stars);
  if (!(Number.isInteger(stars) && stars >= 1 && stars <= 5)) return 'choose from 1 to 5 stars';
  if (String(o?.text ?? '').trim().length > 400) return 'the words are too long (400 letters at most)';
  return null;
}
export const isLive = r => r.status === 'live' || r.status === 'care';
export { isPic, asPic };
// The team's fixed price: what is built, by when, for how much.
export function checkQuote(o) {
  const price = num(o.price), days = num(o.days), scope = String(o.scope ?? '').trim();
  if (!(Number.isInteger(price) && price >= LIMITS.price_min && price <= LIMITS.price_max)) return 'the price must be at least 1,000 birr';
  if (!(Number.isInteger(days) && days >= 1 && days <= LIMITS.days_max)) return 'the days must be between 1 and 180';
  if (scope.length < 10 || scope.length > LIMITS.scope_max) return 'say what is included (10–600 letters)';
  return null;
}

// ---------- the journey ----------
export const STEPS = ['asked', 'quoted', 'agreed', 'design', 'build', 'review', 'live'];
export const isOver = r => r.status === 'live' || r.status === 'cancelled';
export const canCancel = r => ['asked', 'quoted'].includes(r.status) || (r.status === 'agreed' && !r.advance_paid);
// The team's next move by hand. Review is reached with a preview link; going live needs the member's approval.
export const NEXT = { design: 'build', build: 'review' };
export function launchProblem(r, { url, rest_paid } = {}) {
  if (r.status !== 'review') return 'the site is not in review';
  if (!r.approved) return 'the member has not approved the site yet';
  if (!rest_paid) return 'record the rest of the payment first';
  if (!cleanLink(url)) return 'write the address of the live site';
  return null;
}
// Does the team owe an answer? When an update request is open, the member spoke last, or nobody has priced a new order.
export function needsAnswer(r) {
  if (r.status === 'cancelled') return false;
  if ((r.tickets ?? []).some(t => t.status === 'open')) return true;
  if (isOver(r)) return false;
  const last = r.messages.at(-1);
  return last ? last.from === 'owner' : r.status === 'asked';
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const refCode = (rand = Math.random) => 'NW-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
export { cleanLink };
