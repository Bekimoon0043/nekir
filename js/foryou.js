// "For you": the things a person is probably looking for, on the home page before they ask, and on a page of their own
// where they see what it is based on, take things back, or switch it off. The rules are in taste.js (docs/for-you.md).
import { esc, birr, getLang, pick, t } from './i18n.js?v=c2c4555402';
import { icon } from './icons.js?v=c2c4555402';
import { catBySlug, DOORS } from './categories.js?v=c2c4555402';
import { catArt, emptyIcon, noPhoto, small } from './pics.js?v=c2c4555402';
import { dayInfo, nextFeast } from './calendar.js?v=c2c4555402';
import { readFilters } from './filters.js?v=c2c4555402';
import { choose, clear, clearRecent, interests, mine, note, recentIds, setOff, topCats, topWords, unlearn, use } from './taste.js?v=c2c4555402';

// Amharic first, English second. The Amharic needs a native review before launch.
const S = {
  seedHead: ['የሚወዱትን ይምረጡ', 'Pick what you like'], seedSub: ['ጥቂቶቹን ይንኩ፤ የዚያ ዓይነት ነገሮች ወዲያውኑ እዚህ ይመጣሉ።', 'Tap a few, and things of that kind come here straight away.'], seedOr: ['ወይም ገበያውን ይመልከቱ', 'or browse the market'],
  title: ['ለእርስዎ', 'For you'], lead: ['ከተመለከቱት እና ከፈለጉት በመነሳት', 'From what you looked at and searched for'],
  cat: ['ከ%s ተጨማሪ', 'More in %s'], kin: ['ከ%s ጋር የሚሄድ', 'Goes with %s'], word: ['“%s” ስለፈለጉ', 'You searched “%s”'], asked: ['“%s” እንደሚፈልጉ ስላሳወቁ', 'You asked for “%s”'], saved: ['ያስቀመጡት', 'You saved this'], opened: ['ተመልክተውት ነበር', 'You looked at this'],
  door: ['ከ%s ሌሎችም', 'Also in %s'], fresh: ['ሌላም ይመልከቱ', 'Something different'], fast: ['ለጾም', 'For the fast'], feast: ['ለ%s', 'For %s'],
  no: ['አልፈልገውም', 'Not interested'], noDone: ['እንዲህ ያለውን እንቀንሳለን', 'You will see fewer like this'],
  basis: ['የተመሠረተበት', 'What this is based on'], basisHint: ['ከዝርዝሩ ለማውጣት × ይንኩ።', 'Tap × to take something off the list.'], drop: ['አውጣ', 'Remove'],
  private: ['ነኪር ይህን የሚያውቀው በዚህ መሣሪያ ላይ ከሚከፍቱት፣ ከሚፈልጉት እና ከሚያስቀምጡት ነው። ዝርዝሩ የሚቀመጠው በዚህ መሣሪያ ላይ ብቻ ነው፤ ሻጮችም አያዩትም።', 'Nekir learns this from what you open, search for and save on this device. The list is kept only on this device, and sellers never see it.'],
  clear: ['ሁሉንም አጽዳ', 'Clear all'], cleared: ['ጸድቷል', 'Cleared'], off: ['ይህን አጥፋ', 'Turn this off'], on: ['አብራ', 'Turn it on'], isOff: ['“ለእርስዎ” ጠፍቷል። ምንም አይመዘገብም።', '“For you” is off. Nothing is being remembered.'],
  none: ['ጥቂት ነገሮችን ይክፈቱ ወይም ይፈልጉ፤ የሚፈልጉት ዓይነት እዚህ ይመጣል።', 'Open or search for a few things, and more of that kind will come here.'], prev: ['ያለፉት', 'Previous'], next: ['ቀጣይ', 'Next'],
  link: ['ለእርስዎ የሚታዩትን ይቆጣጠሩ', 'Manage what is shown to you'],
  recent: ['በቅርቡ የተመለከቷቸው', 'Recently viewed'], recentClear: ['ዝርዝሩን አጽዳ', 'Clear this list'], recentCleared: ['ዝርዝሩ ጸድቷል', 'List cleared'],
};
export const Y = (k, v) => S[k][getLang() === 'en' ? 1 : 0].replace('%s', v ?? '');

// the church calendar: things people look for on these days
export function seasonOf(now = new Date()) {
  const out = [], f = nextFeast(now), big = f && /Genna|Timket|Fasika|Meskel|Enkutatash/.test(f.en);
  if (big && f.days <= 21) out.push({ k: 'feast', cats: ['goods-clothing', 'goods-church', 'trips'], label: pick(f).replace(/\s*\(.*\)/, '') });
  if (dayInfo(now).fast) out.push({ k: 'fast', cats: ['restaurants', 'wholesale-food'], words: ['ጾም', 'fasting'] });
  return out;
}

const ofPost = p => ({ id: p.id, category: p.category, title: p.title, text: String(p.body ?? '').slice(0, 160), price: p.price_min, city: p.city, direction: p.direction, created_at: p.created_at, photo: !!p.photos?.length,
  verified: !!p.author?.level, rating: p.author?.rating, boosted: p.boosted, seller: p.author?.id, mine: p.mine, closed: (p.status ?? 'live') !== 'live' || (!!p.closes_at && new Date(p.closes_at) < new Date()), post: p });
const ofGoods = p => ({ id: p.id, category: p.category, title: p.name, text: p.description, price: p.price, city: null, direction: 'offer', created_at: p.created_at, photo: !!p.photo, verified: true, seller: 'shop:' + p.shop, closed: p.stock != null && p.stock <= 0, goods: p });

// What to show `me`, best first. Nothing known yet, or switched off: an empty list, at no cost.
export async function picksFor(api, me, { city = '', now = new Date(), limit = 12 } = {}) {
  use(me?.id);
  const p = mine(), cats = topCats(p, +now, 2), [word] = topWords(p, +now, 1);
  if (p.off || (!cats.length && !word)) return [];
  const filters = city ? readFilters({ city }) : null, quiet = x => Promise.resolve(x).catch(() => []);
  const [posts, goods] = await Promise.all([
    Promise.all([api.listPosts({ limit: 40, filters }), ...cats.map(category => api.listPosts({ category, limit: 20, filters })), ...(word ? [api.listPosts({ q: word, limit: 10, filters })] : [])].map(quiet)),
    Promise.all((api.shopProducts ? [api.shopProducts({ limit: 60 }), ...(word ? [api.shopProducts({ q: word, limit: 10 })] : [])] : []).map(quiet))]);
  const things = new Map([...posts.flat().map(ofPost), ...goods.flat().map(ofGoods)].map(x => [x.id, x]));
  return choose([...things.values()].filter(x => catBySlug[x.category]), p, { now: +now, city: city || me?.account?.city || '', season: seasonOf(now), limit });
}

const goodsCard = p => `<a class="card post listing" href="#/item/${esc(p.id)}" data-morph="${esc(p.id)}"><span class="pic" data-tone="market">${p.photo ? `<img class="thumb photo" src="${esc(small(p.photo))}" alt="" loading="lazy">` : noPhoto(p.category)}</span>
    <div class="post-main"><div class="row between head"><span class="title grow">${esc(p.name)}</span><span class="price">${esc(birr(p.price))}</span></div><div class="sub place"><span class="loc">${icon('shop')}</span><span class="ellipsis">${esc(p.shop_name)}</span></div></div></a>`;
const why = w => Y(w.k, w.k === 'cat' || w.k === 'kin' ? pick(catBySlug[w.label]) : w.k === 'door' ? pick(DOORS.find(d => d.id === w.label)) : w.label);
const card = ({ it, why: w }, postCard) => `<div class="pick" data-pick="${esc(it.id)}">${it.post ? postCard(it.post) : goodsCard(it.goods)}
    <div class="pick-why"><span>${esc(why(w))}</span><button type="button" data-action="fy-hide" data-id="${esc(it.id)}" data-cat="${esc(it.category)}" data-title="${esc(it.title)}" aria-label="${esc(Y('no'))}: ${esc(it.title)}" title="${esc(Y('no'))}">×</button></div></div>`;

// the row on the home page; with nothing that fits, or fewer than three things, it stays away
export const enough = picks => picks.some(x => x.fit) && picks.length >= 3;
export const forYouRail = (picks, postCard) => (enough(picks) ? `<section class="home-latest for-you" aria-labelledby="fy-h">
      <div class="section-head"><h2 id="fy-h">${esc(Y('title'))}</h2><span class="fy-lead">${esc(Y('lead'))}</span><a href="#/foryou">${esc(t('seeAll'))} ${icon('arrow')}</a>
        <div class="rail-controls"><button type="button" data-slide="-1" aria-label="${esc(Y('prev'))}">${icon('chev')}</button><button type="button" data-slide="1" aria-label="${esc(Y('next'))}">${icon('chev')}</button></div></div>
      <div class="stack post-list grid">${picks.map(x => card(x, postCard)).join('')}</div></section>` : '');

// "Recently viewed": the posts this person opened on this device, newest first, still open and not their own.
// Kept only in this browser like the rest of taste.js; "Clear this list" empties the row without forgetting interests.
export async function recentFor(api, me, n = 8) {
  use(me?.id);
  const ids = recentIds(mine(), n + 4);
  if (ids.length < 2) return [];
  const got = await Promise.all(ids.map(id => Promise.resolve(api.getPost(id)).catch(() => null)));
  return got.filter(p => p && p.status === 'live' && !p.mine).slice(0, n);
}
export const recentRail = (posts, postCard) => (posts.length >= 2 ? `<section class="home-latest recent-rail" aria-labelledby="rv-h">
      <div class="section-head"><h2 id="rv-h">${esc(Y('recent'))}</h2><button type="button" class="recent-clear" data-action="recent-clear">${esc(Y('recentClear'))}</button>
        <div class="rail-controls"><button type="button" data-slide="-1" aria-label="${esc(Y('prev'))}">${icon('chev')}</button><button type="button" data-slide="1" aria-label="${esc(Y('next'))}">${icon('chev')}</button></div></div>
      <div class="stack post-list grid">${posts.map(p => postCard(p)).join('')}</div></section>` : '');

// With nothing learned yet, a person can say what they like in a few taps instead of being sent away (2026-12-22).
// A tap counts as much as opening that section once ("browse" in taste.js), so it is learned like any other visit.
const SEEDS = ['goods-electronics', 'goods-clothing', 'vehicles', 'property', 'job-employment', 'goods-church', 'trades', 'restaurants', 'books', 'goods-cosmetics', 'delivery', 'lodging'];
const seedPicker = () => `<section class="fy-seed" aria-labelledby="fy-seed-h">${emptyIcon('eye')}<h2 id="fy-seed-h">${esc(Y('seedHead'))}</h2><p class="muted">${esc(Y('seedSub'))}</p>
    <div class="fy-seed-grid">${SEEDS.map(s => catBySlug[s]).filter(c => c?.enabled).map(c => `<button type="button" data-action="fy-seed" data-cat="${esc(c.slug)}">${catArt(c.slug)}<span>${esc(pick(c))}</span></button>`).join('')}</div>
    <a class="small fy-seed-or" href="#/door/market">${esc(Y('seedOr'))} ${icon('arrow')}</a></section>`;

export async function forYouScreen(api, postCard, city = '') {
  const me = await api.me(), picks = await picksFor(api, me, { city, limit: 30 }), p = mine(), list = p.off ? [] : interests(p);
  const chips = list.map(x => { const label = x.type === 'cat' ? pick(catBySlug[x.key]) : `“${x.key}”`; return `<li><span>${esc(label)}</span><button type="button" data-action="fy-forget" data-type="${x.type}" data-key="${esc(x.key)}" aria-label="${esc(Y('drop'))}: ${esc(label)}">×</button></li>`; }).join('');
  return `<div class="stack fy-page"><a class="back small muted" href="#/">← ${esc(t('back'))}</a>
    <header><h1>${esc(Y('title'))}</h1>${p.off ? '' : `<p class="muted">${esc(Y('lead'))}</p>`}</header>
    ${p.off ? `<div class="empty">${emptyIcon('eye')}<p>${esc(Y('isOff'))}</p><button class="btn primary inline" type="button" data-action="fy-on">${esc(Y('on'))}</button></div>`
      : picks.length ? `<div class="stack post-list grid">${picks.map(x => card(x, postCard)).join('')}</div>`
        : seedPicker()}
    <section class="card flat stack fy-basis"><h2>${esc(Y('basis'))}</h2>
      ${chips ? `<ul class="fy-chips">${chips}</ul><p class="small muted">${esc(Y('basisHint'))}</p>` : ''}
      <p class="small muted">${esc(Y('private'))}</p>
      ${p.off ? '' : `<div class="row wrap">${chips ? `<button class="btn inline" type="button" data-action="fy-clear">${esc(Y('clear'))}</button>` : ''}<button class="btn ghost inline" type="button" data-action="fy-off">${esc(Y('off'))}</button></div>`}
    </section></div>`;
}

// ---------- what a page is about, written on the page for main.js to read: data-learn='{"k":"open",…}' ----------
export const learnAttr = o => `data-learn="${esc(JSON.stringify(o))}"`;
export const aboutPost = p => (p.mine ? '' : learnAttr({ k: 'open', id: p.id, category: p.category, title: p.title, price: p.price_min, direction: p.direction }));
export const aboutGoods = p => learnAttr({ k: 'open', id: p.id, category: p.category, title: p.name, price: p.price, direction: 'offer' });
const topOf = list => { const n = {}; for (const x of list) n[x.category] = (n[x.category] ?? 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 2); };
export const aboutSearch = (q, posts) => (q ? learnAttr({ k: 'search', q, cats: topOf(posts) }) : '');
export const aboutDoor = cat => (cat ? learnAttr({ k: 'browse', category: cat }) : '');

// ---------- the browser side ----------
const STAY = 12e3;                                            // looking at one thing for 12 seconds is more than passing by
let here = null, since = 0, eyes = null;
export const thisThing = () => here;
export function leavePage(now = Date.now()) { if (here?.k === 'open' && now - since >= STAY) note('stay', here); here = null; }
export function visitPage(view, { back = false } = {}) {
  leavePage(); eyes?.disconnect();
  try { here = JSON.parse(view.querySelector('[data-learn]')?.dataset.learn ?? 'null'); } catch { here = null; }
  since = Date.now();
  if (here && !back) note(here.k, here);                      // going back to a page is not a new interest
  watchPicks(view);
}
// a suggestion counts as shown once most of it has been on the screen for a second
export function watchPicks(view) {
  eyes?.disconnect(); eyes = null;
  const picks = view.querySelectorAll('[data-pick]');
  if (!picks.length || !globalThis.IntersectionObserver) return;
  const timers = new Map();
  eyes = new IntersectionObserver(list => {
    for (const { target, isIntersecting } of list) {
      clearTimeout(timers.get(target));
      if (isIntersecting) timers.set(target, setTimeout(() => { eyes?.unobserve(target); if (target.isConnected) note('seen', { ids: [target.dataset.pick] }); }, 1000));
    }
  }, { threshold: .6 });
  for (const el of picks) eyes.observe(el);
}
export function bindForYou(_forms, actions, ctx) {
  actions['fy-hide'] = async (id, el) => { note('hide', { id, category: el.dataset.cat, title: el.dataset.title }); ctx.toast(Y('noDone')); await ctx.route(true); };
  actions['fy-forget'] = async (_id, el) => { unlearn(el.dataset.type, el.dataset.key); await ctx.route(true); };
  actions['fy-clear'] = async () => { clear(); ctx.toast(Y('cleared')); await ctx.route(true); };
  actions['fy-off'] = async () => { setOff(true); await ctx.route(true); };
  actions['recent-clear'] = async () => { clearRecent(); ctx.toast(Y('recentCleared')); await ctx.route(true); };
  actions['fy-on'] = async () => { setOff(false); await ctx.route(true); };
  actions['fy-seed'] = async (_id, el) => {
    note('browse', { category: el.dataset.cat });
    document.body.dataset.seeded = ''; await ctx.route(true);
    document.querySelectorAll('.fy-page .pick').forEach((x, i) => x.style.setProperty('--i', Math.min(i, 10)));
    setTimeout(() => delete document.body.dataset.seeded, 1400);
  };
}
