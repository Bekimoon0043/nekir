// Websites by Nekir (ነኪር ድረ-ገጽ): a member orders a website, the Nekir team answers in a chat with a fixed price,
// and the site goes through design, building and the member's review before it goes live. This file holds the rules
// only: no browser, no database. Explained in docs/sites.md. The database side is NOT written yet.
import { phoneKey } from './shop-core.js?v=fee8fd7cad';
import { cleanLink } from './global-core.js?v=fee8fd7cad';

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
  return null;
}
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
// Does the team owe an answer? When the member spoke last, or nobody has priced a new order.
export function needsAnswer(r) {
  if (isOver(r)) return false;
  const last = r.messages.at(-1);
  return last ? last.from === 'owner' : r.status === 'asked';
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const refCode = (rand = Math.random) => 'NW-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
export { cleanLink };
