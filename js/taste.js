// What a person seems to be looking for, learned from what they do, and which things to show them first.
// Everything learned is kept only in this browser (localStorage), one list per account. This file sends nothing anywhere.
// No page and no database in this file: foryou.js fetches the things and draws them. How it works: docs/for-you.md.
import { CATEGORIES, catBySlug } from './categories.js?v=b731c2e4cc';

// How much each act says about what somebody wants
export const WEIGHT = { open: 1, stay: 1.5, browse: 1, search: 3, save: 4, cart: 4, offer: 5, need: 6, sell: 3 };
const DAY = 86400e3, HALF_LIFE = 14 * DAY;                    // an interest counts for half after two weeks
const MAX = { words: 60, items: 300, heat: 20 };
const NOT_LEARNED = new Set(['microfinance']);                // looking for a loan is nobody else's business: never learned, never shown as a reason

export const blank = () => ({ v: 1, off: false, cats: {}, ways: {}, words: {}, price: {}, items: {} });
const heat = (e, now) => (e ? e[0] * 2 ** (-Math.max(0, now - e[1]) / HALF_LIFE) : 0);
const warm = (box, key, add, now, ...rest) => { box[key] = [Math.max(0, Math.min(MAX.heat, heat(box[key], now) + add)), now, ...(rest.length ? rest : (box[key] ?? []).slice(2))]; };

// ---------- words ----------
// Amharic writes one sound with several letters (ሀ ሐ ኀ, ሰ ሠ, አ ዐ, ጸ ፀ) and people mix them, so they are read as one.
const ROWS = [[0x1210, 0x1200], [0x1280, 0x1200], [0x1220, 0x1230], [0x12D0, 0x12A0], [0x1340, 0x1338]];
export const fold = s => [...String(s ?? '').toLowerCase()].map(ch => {
  let c = ch.codePointAt(0);
  for (const [from, to] of ROWS) if (c >= from && c <= from + 6) { c = to + c - from; break; }
  return String.fromCodePoint(c === 0x1203 ? 0x1200 : c === 0x12A3 ? 0x12A0 : c);
}).join('');
const STOP = new Set(['and', 'the', 'for', 'with', 'from', 'new', 'used', 'buy', 'need', 'want', 'እና', 'ወይም', 'አዲስ', 'ንጹህ', 'ጥሩ', 'እፈልጋለሁ', 'የተለያዩ', 'ፍሬ', 'ባለ', 'ግራም', 'ሚሊ', 'ቀን'].map(fold));
export const tokens = s => [...new Set(fold(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 1 && !/^\d+$/.test(w) && !STOP.has(w)))];
const ge = w => /[\u1200-\u137f]/.test(w);
const stem = w => (ge(w) && w.length > 3 ? w.replace(/^[የለበከ]/, '') : w);          // "የቤት" and "ቤት" are one word
const same = (a, b) => {
  const x = stem(a), y = stem(b), [s, l] = x.length < y.length ? [x, y] : [y, x];
  return x === y || (s.length >= (ge(s) ? 3 : 4) && l.startsWith(s));
};
// The same thing in two languages, or by its brand, and the section it belongs to
const ALIKE = [
  ['goods-electronics', 'phone', 'smartphone', 'mobile', 'ስልክ', 'ሞባይል', 'samsung', 'ሳምሰንግ', 'iphone', 'አይፎን', 'tecno', 'ቴክኖ', 'infinix'],
  ['goods-electronics', 'laptop', 'ላፕቶፕ', 'computer', 'ኮምፒውተር', 'lenovo', 'macbook', 'notebook'],
  ['goods-electronics', 'tv', 'television', 'ቴሌቪዥን'], ['goods-electronics', 'headphone', 'earphone', 'charger', 'ቻርጀር'],
  ['vehicles', 'car', 'cars', 'መኪና', 'toyota', 'ቶዮታ', 'vitz', 'corolla', 'hyundai', 'suzuki'],
  ['property', 'house', 'apartment', 'condominium', 'condo', 'rent', 'ኮንዶሚኒየም', 'አፓርታማ', 'ኪራይ', 'መሬት', 'land'],
  ['goods-clothing', 'dress', 'ቀሚስ', 'kemis', 'habesha'], ['goods-clothing', 'netela', 'ነጠላ', 'gabi', 'ጋቢ'], ['goods-clothing', 'shoes', 'shoe', 'ጫማ'], ['goods-clothing', 'shirt', 'ሸሚዝ', 'clothes', 'ልብስ'],
  ['goods-church', 'candle', 'candles', 'ጧፍ', 'ሻማ'], ['goods-church', 'incense', 'እጣን'], ['goods-church', 'cross', 'መስቀል'],
  ['goods-cosmetics', 'shampoo', 'ሻምፖ', 'conditioner', 'lotion', 'ቅባት', 'perfume', 'ሽቶ'],
  ['goods-construction', 'cement', 'ሲሚንቶ'], ['goods-construction', 'rebar', 'steel', 'iron', 'ብረት', 'ፌሮ'], ['goods-construction', 'tile', 'tiles', 'ceramic', 'ሴራሚክ', 'paint', 'ቀለም'],
  ['wholesale-food', 'teff', 'ጤፍ'], ['wholesale-food', 'coffee', 'ቡና', 'grain', 'እህል', 'honey', 'ማር'],
  ['job-employment', 'job', 'jobs', 'vacancy', 'ሥራ', 'ቅጥር'], ['job-freelance', 'designer', 'ዲዛይነር', 'design', 'logo', 'ሎጎ'],
  ['trade-electrician', 'electrician', 'ኤሌክትሪሽያን'], ['trade-plumber', 'plumber', 'ቧንቧ'], ['trade-mason', 'mason', 'ግንበኛ'],
  ['lodging', 'hotel', 'ሆቴል', 'bed', 'አልጋ', 'guesthouse'], ['restaurants', 'restaurant', 'food', 'ምግብ', 'ሬስቶራንት'], ['salons', 'hair', 'ፀጉር', 'salon', 'barber', 'ሹሩባ'],
  ['trips', 'lalibela', 'ላሊበላ', 'pilgrimage', 'trip', 'ጉዞ', 'axum', 'አክሱም'], ['books', 'book', 'books', 'መጽሐፍ', 'መጻሕፍት', 'bible', 'ቅዱሳት'],
  ['course-language', 'english', 'language', 'ቋንቋ', 'geez', 'ግዕዝ'], ['course-church', 'begena', 'በገና', 'kidase', 'ቅዳሴ', 'zema', 'ዜማ'], ['freight', 'truck', 'cargo', 'isuzu', 'አይሱዙ', 'ጭነት'], ['delivery', 'delivery', 'ዴሊቨሪ', 'courier'],
  ['microfinance', 'loan', 'loans', 'borrow', 'lend', 'ብድር', 'አበዳሪ', 'microfinance', 'ማይክሮፋይናንስ'],
].map(([cat, ...ws]) => ({ cat, ws: new Set(ws.map(fold)) }));
const groupsOf = w => ALIKE.filter(g => g.ws.has(w) || g.ws.has(stem(w)));
const alike = (a, b) => same(a, b) || groupsOf(a).some(g => g.ws.has(b) || g.ws.has(stem(b)));
const NAMES = CATEGORIES.filter(c => c.door && c.enabled).map(c => ({ slug: c.slug, ws: tokens(`${c.am} ${c.en}`) }));
// the sections some words are about: "used samsung" -> electronics
export function catsFor(text) {
  const ws = tokens(text), hit = new Set(ws.flatMap(w => groupsOf(w).map(g => g.cat)));
  if (!hit.size) for (const c of NAMES) if (ws.some(w => c.ws.some(n => same(n, w)))) hit.add(c.slug);
  return [...hit].filter(s => catBySlug[s]?.enabled).slice(0, 3);
}

// ---------- which sections go together (0 = nothing in common, 1 = the same) ----------
const FAMILY = { jobs: .6, courses: .45, trades: .3 };                       // kinds of goods have nothing in common just for being goods
const PAIRS = [['vehicles', 'tender-vehicles', .6], ['trades', 'goods-construction', .3], ['trade-mason', 'goods-construction', .45], ['trades', 'tender-projects', .3], ['lodging', 'trips', .45], ['lodging', 'passenger-transport', .25],
  ['trips', 'passenger-transport', .35], ['trips', 'goods-church', .25], ['course-church', 'books', .6], ['course-church', 'goods-church', .25], ['jobs', 'course-vocational', .3], ['freight', 'wholesale', .25], ['freight', 'delivery', .4], ['goods-cosmetics', 'salons', .35]];
const tail = s => s.replace(/^(goods|wholesale)-/, '');
export function kin(a, b) {
  if (a === b) return 1;
  const A = catBySlug[a], B = catBySlug[b]; if (!A || !B) return 0;
  if (A.parent === b || B.parent === a) return .7;
  if (tail(a) === tail(b)) return .6;
  const is = (s, C) => s === C.slug || s === C.parent;
  const pair = PAIRS.find(([x, y]) => (is(x, A) && is(y, B)) || (is(x, B) && is(y, A)));
  return Math.max(pair?.[2] ?? 0, A.parent && A.parent === B.parent ? FAMILY[A.parent] ?? 0 : 0);
}

// ---------- learning ----------
// it: { id, category, title, price, direction, q, cats }. Returns a new profile.
export function learn(was, kind, it = {}, now = Date.now()) {
  if (was.off) return was;
  const p = structuredClone(was), w = WEIGHT[kind] ?? 0;
  const state = (id, s) => { if (!id) return; const e = p.items[id] ?? { s: '', n: 0 }; p.items[id] = { ...e, s: e.s === 'done' || (e.s === 'save' && s === 'open') ? e.s : s, at: now, ...(s === 'open' || s === 'save' ? { o: now } : {}) }; };
  if (kind === 'seen') { for (const id of it.ids ?? []) p.items[id] = { ...(p.items[id] ?? { s: '' }), n: (p.items[id]?.n ?? 0) + 1, at: now }; return trim(p); }
  if (kind === 'done') { state(it.id, 'done'); return trim(p); }
  if (NOT_LEARNED.has(it.category)) return kind === 'hide' ? (state(it.id, 'hide'), p) : was;

  if (kind === 'search') {
    const ws = tokens(it.q).slice(0, 4);
    if (!ws.length || ws.some(x => groupsOf(x).some(g => NOT_LEARNED.has(g.cat)))) return was;
    const cats = [...new Set([...catsFor(it.q), ...(it.cats ?? [])])].filter(c => catBySlug[c] && !NOT_LEARNED.has(c)).slice(0, 3);
    for (const x of ws) warm(p.words, x, w / Math.sqrt(ws.length), now, String(it.q).trim().slice(0, 40), cats[0] ?? null, 0);
    for (const c of cats) warm(p.cats, c, w * .7 / cats.length, now);
    return trim(p);
  }
  if (kind === 'hide') {                                      // "not interested": this one goes, and its kind counts for less
    state(it.id, 'hide');
    if (p.cats[it.category]) warm(p.cats, it.category, -Math.max(1, heat(p.cats[it.category], now) * .35), now);
    for (const x of tokens(it.title)) if (p.words[x] && !p.words[x][2]) delete p.words[x];
    return trim(p);
  }
  if (kind === 'unsave') { if (p.items[it.id]) p.items[it.id].s = 'open'; if (it.category) warm(p.cats, it.category, -WEIGHT.save, now); return trim(p); }

  const again = kind === 'open' && p.items[it.id]?.s;          // opening the same thing again says a little, not everything
  const gain = again ? w * .3 : w, cats = it.category ? [it.category] : catsFor(it.title);
  for (const c of cats) warm(p.cats, c, gain / cats.length, now);
  for (const x of tokens(it.title).filter(x => x.length > 2 || kind === 'need').slice(0, 6)) warm(p.words, x, kind === 'need' ? w / 2 : gain * .4, now, ...(kind === 'need' ? [String(it.title).trim().slice(0, 40), cats[0] ?? null, 1] : [p.words[x]?.[2] ?? '', p.words[x]?.[3] ?? cats[0] ?? null, p.words[x]?.[4] ?? 0]));
  // Offers or requests? Somebody who asks for a thing wants to see offers of it; somebody who sells it wants to see who is asking.
  const way = kind === 'need' ? 'offer' : kind === 'sell' ? 'request' : it.direction, c = catBySlug[cats[0]];
  if (way && c) warm(p.ways, `${c.parent ?? c.slug}:${way}`, gain, now);
  if (it.price > 0 && cats[0]) { const [n, m] = p.price[cats[0]] ?? [0, 0], k = Math.min(n, 8); p.price[cats[0]] = [k + 1, (m * k + Math.log(it.price)) / (k + 1)]; }
  if (kind === 'open' || kind === 'save') state(it.id, kind);
  if (kind === 'offer' || kind === 'cart') state(it.id, 'done');
  return trim(p);
}
function trim(p) {
  const keep = (box, n, rank) => { const ks = Object.keys(box); if (ks.length > n) for (const k of ks.sort((a, b) => rank(box[b]) - rank(box[a])).slice(n)) delete box[k]; };
  keep(p.words, MAX.words, e => e[1] + e[0] * DAY); keep(p.items, MAX.items, e => e.at + (e.s === 'hide' ? 60 * DAY : 0));
  return p;
}

// what it thinks the person wants, strongest first, to show them and to let them take back
export function interests(p, now = Date.now(), n = 8) {
  const said = new Map();
  for (const [k, e] of Object.entries(p.words)) if (e[2] && heat(e, now) > .25) said.set(e[2], Math.max(said.get(e[2]) ?? 0, heat(e, now)));
  return [...Object.entries(p.cats).filter(([s, e]) => catBySlug[s] && heat(e, now) > .25).map(([key, e]) => ({ type: 'cat', key, heat: heat(e, now) })),
    ...[...said].map(([key, h]) => ({ type: 'word', key, heat: h }))].sort((a, b) => b.heat - a.heat).slice(0, n);
}
export function forget(was, type, key) {
  const p = structuredClone(was);
  if (type === 'cat') { delete p.cats[key]; delete p.price[key]; }
  for (const [k, e] of Object.entries(p.words)) if (type === 'cat' ? e[3] === key : e[2] === key) delete p.words[k];
  return p;
}
export const topCats = (p, now = Date.now(), n = 3) => (p.off ? [] : interests(p, now, 99).filter(x => x.type === 'cat').slice(0, n).map(x => x.key));
export const topWords = (p, now = Date.now(), n = 1) => (p.off ? [] : interests(p, now, 99).filter(x => x.type === 'word').slice(0, n).map(x => x.key));

// ---------- choosing ----------
const clip = x => Math.max(0, Math.min(1, x));
// things: [{ id, category, title, price, city, direction, created_at, photo, verified, rating, boosted, seller, mine, closed, text }]
// season: [{ cats, words, k, label }], from the church calendar. Returns [{ it, fit, why: { k, label } }] in the order to show them;
// fit = true when it matches what they look for, false for the few put in for variety.
const FILL = 6;                                               // a short row is filled up to this many, so it never looks broken
export function choose(things, p, { now = Date.now(), city = '', season = [], limit = 10 } = {}) {
  if (p.off) return [];
  const cats = Object.entries(p.cats).map(([k, e]) => [k, heat(e, now)]).filter(x => x[1] > .05), words = Object.entries(p.words).map(([k, e]) => [k, heat(e, now), e[2], e[4]]).filter(x => x[1] > .05);
  if (!cats.length && !words.length) return [];
  const fits = [], others = [], door = catBySlug[[...cats].sort((x, y) => y[1] - x[1])[0]?.[0]]?.door;
  for (const it of things) {
    const past = p.items[it.id] ?? { s: '', n: 0 }, c = catBySlug[it.category];
    if (it.mine || it.closed || past.s === 'done' || past.s === 'hide' || NOT_LEARNED.has(it.category)) continue;
    // 1. how close it is to what they look at and search for
    let byCat = 0, bestCat = ['', 0], byWord = 0, bestWord = ['', 0, 0];
    for (const [k, h] of cats) { const x = h * kin(k, it.category); byCat += x; if (x > bestCat[1]) bestCat = [k, x]; }
    const ws = words.length ? tokens(`${it.title} ${it.text ?? ''}`).slice(0, 30) : [];
    for (const [k, h, said, asked] of words) if (ws.some(w => alike(k, w))) { byWord += h; if (said && h > bestWord[1]) bestWord = [said, h, asked]; }
    const a = byCat / (byCat + 4), b = byWord / (byWord + 3), close = bestCat[1] || bestWord[1] ? 1 - (1 - a) * (1 - b) : 0;      // sharing a word with a title they opened is not enough on its own
    // 2. how good it is: new, with a photo, from somebody checked, near them
    const age = it.created_at ? (now - Date.parse(it.created_at)) / DAY : 10, fresh = 2 ** (-Math.max(0, age) / 7);
    const good = .4 * !!it.photo + .25 * !!it.verified + .2 * clip(((it.rating ?? 3.5) - 3) / 2) + .15 * !!it.boosted, near = city && it.city ? fold(it.city) === fold(city) : .5;
    // 3. what lowers it: the other side of the deal, a price far from what they look at, opened before, shown often and never opened
    const top = c ? c.parent ?? c.slug : '', w1 = heat(p.ways[`${top}:${it.direction}`], now), w0 = heat(p.ways[`${top}:${it.direction === 'offer' ? 'request' : 'offer'}`], now), way = w0 + w1 < .5 ? 1 : .4 + .6 * w1 / (w0 + w1);
    const [n, mean] = p.price[it.category] ?? [0, 0], price = n >= 2 && it.price > 0 ? .6 + .4 * Math.exp(-((Math.log(it.price) - mean) ** 2) / 1.3) : 1;
    const seen = Math.max(.4, .9 ** (past.s ? 0 : past.n ?? 0)), again = past.s === 'save' ? .55 : past.s === 'open' ? .5 : 1;
    const inSeason = season.find(s => s.cats.includes(it.category) && (!s.words || s.words.some(x => fold(`${it.title} ${it.text ?? ''}`).includes(fold(x)))));
    if (close >= .07) fits.push({ it, again: again < 1, score: close ** 1.3 * way * price * seen * again * (.5 + .22 * fresh + .18 * good + .1 * near + (inSeason ? .12 : 0)),
      why: past.s === 'save' ? { k: 'saved' } : past.s === 'open' ? { k: 'opened' } : bestWord[1] && b >= a * .6 ? { k: bestWord[2] ? 'asked' : 'word', label: bestWord[0] } : { k: bestCat[0] === it.category || catBySlug[bestCat[0]]?.parent === it.category || c?.parent === bestCat[0] ? 'cat' : 'kin', label: bestCat[0] } });
    else if (it.direction !== 'request' && !past.s) others.push({ it, score: seen * (.4 * fresh + .4 * good + .2 * near + (inSeason ? .6 : 0) + (c?.door === door ? .3 : 0)), why: inSeason ? { k: inSeason.k, label: inSeason.label } : c?.door === door ? { k: 'door', label: door } : { k: 'fresh' } });
  }
  // One at a time, so the list is mixed: each further thing from the same section or seller counts for less.
  // Every fourth place goes to something outside their usual, or they would only ever see what they already know.
  const out = [], nCat = {}, nSeller = {}; let repeats = 0;
  const value = x => x.score * .8 ** (nCat[x.it.category] ?? 0) * .85 ** (nSeller[x.it.seller] ?? 0);
  const take = (pool, fit) => {
    let best = -1; pool.forEach((x, i) => { if (!(x.again && repeats >= 2) && (best < 0 || value(x) > value(pool[best]))) best = i; });
    if (best < 0) return false;
    const [x] = pool.splice(best, 1); out.push({ it: x.it, why: x.why, fit }); repeats += x.again ? 1 : 0;
    nCat[x.it.category] = (nCat[x.it.category] ?? 0) + 1; nSeller[x.it.seller] = (nSeller[x.it.seller] ?? 0) + 1;
    return true;
  };
  while (out.length < limit) if (!(out.length % 4 === 3 && take(others, false)) && !take(fits, true)) break;
  if (out.length) while (out.length < Math.min(FILL, limit) && take(others, false));
  return out;
}

// ---------- kept on this device, one list per account ----------
const KEY = 'nekir_taste_v1:', memory = new Map();
let who = 'guest';
const read = id => { try { const s = globalThis.localStorage?.getItem(KEY + id); if (s) { const v = JSON.parse(s); return v?.v === 1 ? { ...blank(), ...v } : null; } } catch { /* private mode or damaged: start again */ } return memory.get(id) ?? null; };
const write = (id, p) => { memory.set(id, p); try { globalThis.localStorage?.setItem(KEY + id, JSON.stringify(p)); } catch { /* private mode: kept until the page closes */ } };
const drop = id => { memory.delete(id); try { globalThis.localStorage?.removeItem(KEY + id); } catch { /* ignore */ } };
// Says whose list to use. What somebody did before signing in becomes theirs, and the next visitor on this phone starts empty.
export function use(id) {
  who = id || 'guest';
  if (who === 'guest') return;
  const before = read('guest'); if (!before) return;
  if (!read(who)) write(who, before);
  drop('guest');
}
export const mine = () => read(who) ?? blank();
export const note = (kind, it, now) => { const p = mine(); if (!p.off) write(who, learn(p, kind, it, now)); };
export const unlearn = (type, key) => write(who, forget(mine(), type, key));
// "Recently viewed": what was opened, newest first, after the last time the person cleared that row (2026-12-22)
export const recentIds = (p = mine(), n = 12) => (p.off ? [] : Object.entries(p.items).filter(([, e]) => e.o && e.o > (p.recentFrom ?? 0) && e.s !== 'hide')
  .sort((a, b) => b[1].o - a[1].o).slice(0, n).map(([id]) => id));
export const clearRecent = () => write(who, { ...mine(), recentFrom: Date.now() });
export const clear = () => write(who, { ...blank(), off: mine().off });
export const setOff = off => write(who, off ? { ...blank(), off: true } : blank());
