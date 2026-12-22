// Global Sales by Nekir (ነኪር ዓለም አቀፍ ሽያጭ): a member asks for anything from abroad, a Nekir admin answers in a chat
// and sends the full price, verified sellers may bid for the same request, and the member accepts one offer.
// This file holds the rules only: no browser, no database. Explained in docs/global.md.
// The database side (a Supabase migration with these same rules) is NOT written yet.
import { phoneKey } from './shop-core.js?v=82fac1b334';
import { cityOf } from './qatera-core.js?v=82fac1b334';

// Where the goods may come from. 'any' is only a wish on a request; an offer must name a real place.
export const SOURCES = [
  { id: 'any', am: 'ከየትም አገር', en: 'Anywhere' }, { id: 'cn', am: 'ቻይና', en: 'China' }, { id: 'ae', am: 'ዱባይ (ተ.ዐ.ኤ)', en: 'Dubai (UAE)' }, { id: 'tr', am: 'ቱርክ', en: 'Turkey' },
  { id: 'in', am: 'ሕንድ', en: 'India' }, { id: 'eu', am: 'አውሮፓ', en: 'Europe' }, { id: 'us', am: 'አሜሪካ', en: 'USA' }, { id: 'other', am: 'ሌላ አገር', en: 'Another country' },
];
export const KINDS = ['phone', 'computer', 'clothes', 'parts', 'machine', 'home', 'beauty', 'books', 'church', 'other'];
export const sourceOf = id => SOURCES.find(s => s.id === id) ?? null;

// SAMPLE FIGURES, to be set by the owner before launch (docs/global.md).
// service: what Nekir adds to its own quote. bid: what Nekir keeps from a winning seller's price.
// advance: the part the buyer pays before Nekir orders; the rest is paid on collection.
export const FEES = { service_pct: 8, service_min: 300, bid_pct: 5, advance_pct: 50 };
export const LIMITS = { title_min: 4, title_max: 100, details_max: 1000, qty_max: 10000, budget_max: 50000000, price_max: 50000000, days_max: 180, note_max: 300, msg_max: 1000, msgs_max: 300, offers_max: 20, nekir_offers_max: 3, open_max: 5 };
export const BID_LEVELS = ['seller', 'organisation'];      // who may bid: people a parish has verified as sellers

const num = v => (v === '' || v == null ? NaN : Number(v));
const money = v => { const n = num(v); return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN; };

// A product link, tidied. Only http and https; anything else (javascript:, data:) is refused.
export function cleanLink(v) {
  const s = String(v ?? '').trim();
  if (!s || /\s/.test(s)) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') && !u.username && u.href.length <= 300 ? u.href : null;
  } catch { return null; }
}
export const linkHost = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } };

// ---------- a request ----------
export function checkRequest(o, now = Date.now()) {
  const title = String(o.title ?? '').trim();
  if (title.length < LIMITS.title_min || title.length > LIMITS.title_max) return 'say what you want (4–100 letters)';
  if (String(o.details ?? '').length > LIMITS.details_max) return 'the details are too long (1000 letters at most)';
  if (!KINDS.includes(o.kind)) return 'choose what kind of thing it is';
  const qty = num(o.qty);
  if (!(Number.isInteger(qty) && qty >= 1 && qty <= LIMITS.qty_max)) return 'the quantity must be between 1 and 10,000';
  if (!sourceOf(o.source)) return 'choose where it may come from';
  if (o.budget !== '' && o.budget != null && !(money(o.budget) >= 100 && money(o.budget) <= LIMITS.budget_max)) return 'the budget must be at least 100 birr';
  if (String(o.link ?? '').trim() && !cleanLink(o.link)) return 'the link is not a web address';
  if (!cityOf(o.city)) return 'choose the city where you will collect it';
  if (!phoneKey(o.phone)) return 'your phone number is not right';
  if (o.need_by) { const d = new Date(o.need_by); if (Number.isNaN(+d) || +d < now - 864e5) return 'the date you need it by has passed'; }
  if (!o.agreed) return 'confirm that it is not a forbidden thing';
  return null;
}

// ---------- an offer: Nekir's own quote, or a verified seller's bid ----------
// kind 'nekir': { source, days, item, shipping, duty, note }.  kind 'bid': { source, days, price, note }.
export function checkOffer(o, kind) {
  const src = sourceOf(o.source);
  if (!src || src.id === 'any') return 'choose the country it comes from';
  const days = num(o.days);
  if (!(Number.isInteger(days) && days >= 1 && days <= LIMITS.days_max)) return 'the days must be between 1 and 180';
  if (String(o.note ?? '').length > LIMITS.note_max) return 'the note is too long (300 letters at most)';
  if (kind === 'nekir') {
    if (!(money(o.item) >= 1) || !(money(o.shipping) >= 0) || !(money(o.duty) >= 0)) return 'fill in the item price, the shipping and the customs';
    if (money(o.item) + money(o.shipping) + money(o.duty) > LIMITS.price_max) return 'the price is too high';
  } else if (!(money(o.price) >= 100 && money(o.price) <= LIMITS.price_max)) return 'the price must be at least 100 birr';
  return null;
}
// What the buyer pays. Nekir's quote shows its parts; a bid is one price for everything, delivered in Addis Ababa.
export function priceOffer(o, kind, fees = FEES) {
  if (kind === 'nekir') {
    const item = money(o.item), shipping = money(o.shipping), duty = money(o.duty);
    const fee = Math.max(fees.service_min, Math.round((item + shipping) * fees.service_pct / 100));
    return { item, shipping, duty, fee, total: item + shipping + duty + fee, keeps: fee };
  }
  const total = money(o.price);
  return { item: null, shipping: null, duty: null, fee: 0, total, keeps: Math.round(total * fees.bid_pct / 100) };
}
// The part paid before Nekir orders, rounded up to 10 birr.
export const advanceOf = (total, fees = FEES) => Math.min(total, Math.ceil(total * fees.advance_pct / 100 / 10) * 10);

// ---------- the journey ----------
export const STEPS = ['open', 'agreed', 'ordered', 'shipped', 'arrived', 'delivered'];
export const NEXT = { agreed: 'ordered', ordered: 'shipped', shipped: 'arrived', arrived: 'delivered' };
export const isOver = r => r.status === 'delivered' || r.status === 'cancelled';
// The buyer may walk away until money has changed hands.
export const canCancel = r => r.status === 'open' || (r.status === 'agreed' && !r.advance_paid);
// Nothing is ordered abroad before the advance is in.
export const canStep = r => !!NEXT[r.status] && (r.status !== 'agreed' || !!r.advance_paid);
// Why this person may not bid on this request, or null when they may.
export function bidProblem(r, me) {
  if (!me) return 'sign in first';
  if (r.status !== 'open' || !r.open_bids) return 'this request is not open for bids';
  if (r.owner_id === me.id) return 'this is your own request';
  if (me.admin) return 'an admin answers as Nekir, from the request itself';
  if (!BID_LEVELS.includes(me.level)) return 'only verified sellers can bid';
  return null;
}
// Does the admin owe this request an answer? Yes when the buyer spoke last, or nobody from Nekir has answered at all.
export function needsAnswer(r) {
  if (isOver(r)) return false;
  const last = r.messages.at(-1);
  return last ? last.from === 'owner' : !r.offers.some(o => o.kind === 'nekir');
}
const liveOffers = r => r.offers.filter(o => o.status === 'live');
// What the bid board shows: the thing wanted, never who wants it or their phone.
export const boardView = (r, me = null) => {
  const live = liveOffers(r), mine = me ? live.find(o => o.kind === 'bid' && o.by_id === me.id) : null;
  return { id: r.id, title: r.title, details: r.details, kind: r.kind, qty: r.qty, source: r.source, budget: r.show_budget ? r.budget : null, link: r.link, city: r.city, need_by: r.need_by, created_at: r.created_at,
    bids: live.length, best: live.length ? Math.min(...live.map(o => o.total)) : null, own: !!me && r.owner_id === me.id,
    mine: mine ? { id: mine.id, total: mine.total, days: mine.days, source: mine.source, note: mine.note, keeps: mine.keeps } : null };
};

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // no 0/O or 1/I: read aloud over the phone
export const refCode = (rand = Math.random) => 'NG-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
