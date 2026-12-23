// Shops: storefronts, one cart for many shops, orders, and the owner's side (reports, products, codes,
// customers, staff, cash). The counter till is in till.js; the rules are in shop-core.js.
// Screens return HTML strings like views.js; all user text goes through esc().
import { esc, birr, when, pick, getLang, t } from './i18n.js?v=b731c2e4cc';
import { accent } from './welcome.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { emptyIcon, noPhoto, small } from './pics.js?v=b731c2e4cc';
import { CATEGORIES, catBySlug } from './categories.js?v=b731c2e4cc';
import { toEthiopian, formatEth } from './calendar.js?v=b731c2e4cc';
import { shrink, checkPhotos } from './photos.js?v=b731c2e4cc';
import { W, sayError } from './shop-text.js?v=b731c2e4cc';
import { tillScreen, bindTill } from './till.js?v=b731c2e4cc';
import { receipt } from './receipt.js?v=b731c2e4cc';
import { reportBox } from './report.js?v=b731c2e4cc';
import * as core from './shop-core.js?v=b731c2e4cc';
import { aboutGoods } from './foryou.js?v=b731c2e4cc';
import { note } from './taste.js?v=b731c2e4cc';

// ---------- the cart lives on the phone ----------
const CART = 'nekir_cart';
let memory = null;                                        // private mode, tests
export function getCart() {
  let c = memory;
  try { c = JSON.parse(localStorage.getItem(CART) ?? 'null') ?? memory; } catch { /* ignore */ }
  return { lines: [], promos: {}, opts: {}, who: {}, sent: {}, ...(c ?? {}) };
}
export function setCart(c) {
  memory = c;
  try { localStorage.setItem(CART, JSON.stringify(c)); } catch { /* ignore */ }
  showCartBadge();
}
export function showCartBadge() {
  const b = globalThis.document?.querySelector?.('#cart-btn');
  if (!b) return;
  const n = core.cartCount(getCart().lines);
  b.hidden = !n; b.querySelector('b').textContent = n; b.setAttribute('aria-label', `${W('cart')}: ${n}`);
}

// ---------- pieces ----------
const back = (href, label = W('shops')) => `<a class="small muted" href="${href}">← ${esc(label)}</a>`;
const empty = (msg, ic = 'bag', extra = '') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const tile = (p, cls = '') => (p.photo ? `<img class="ptile ${cls}" src="${esc(cls === 'large' ? p.photo : small(p.photo))}" alt="${cls === 'large' ? esc(p.name) : ''}" ${cls === 'large' ? '' : 'loading="lazy"'}>`
  : `<span class="ptile none ${cls}" aria-hidden="true">${noPhoto(p.category)}</span>`);
const tint = s => `data-tint="${core.COLORS.includes(s?.color) ? s.color : 'rubric'}"`;
const badge = s => `<span class="badge ${s === 'done' ? 'ok' : s === 'cancelled' ? 'danger' : s === 'new' ? 'request' : 'warn'}">${esc(W('st_' + s))}</span>`;
const price = p => `<span class="price">${esc(birr(p.price))}</span>${p.was_price > p.price ? ` <s class="small muted">${esc(birr(p.was_price))}</s>` : ''}`;
const signInFirst = `<div class="stack">${'<!--signin-->'}</div>`;
export const shopUrl = handle => `${globalThis.location?.origin ?? ''}${globalThis.location?.pathname ?? '/'}?r=shop/${handle}`;

const inCart = id => getCart().lines.filter(l => l.id === id).reduce((n, l) => n + l.qty, 0);
export function productCard(p, withShop = false) {
  const n = inCart(p.id), sold = core.isOut(p), sizes = core.hasVariants(p);
  const off = p.was_price > p.price ? Math.round((1 - p.price / p.was_price) * 100) : 0;      // a real price cut, from the shop's own "was" price
  // a product with sizes or colours is chosen on its own page, so the round button leads there
  return `<article class="pcard ${sold ? 'sold' : ''}" data-morph="${esc(p.id)}"><a href="#/item/${esc(p.id)}">${tile(p)}${off >= 1 ? `<span class="psale">−${off}%</span>` : ''}<span class="pname">${esc(p.name)}</span></a>
    ${withShop ? `<a class="small muted ellipsis" href="#/shop/${esc(p.shop)}">${esc(p.shop_name)}</a>` : ''}
    <div class="prow"><span>${price(p)}</span>${sold ? `<span class="small muted">${esc(W('out'))}</span>`
      : sizes ? `<a class="padd" href="#/item/${esc(p.id)}" aria-label="${esc(W('pickV'))}: ${esc(p.name)}">${n ? `<b>${n}</b>` : '+'}</a>`
      : `<button class="padd" type="button" data-action="cart-add" data-id="${esc(p.id)}" aria-label="${esc(W('addToCart'))}: ${esc(p.name)}">${n ? `<b>${n}</b>` : '+'}</button>`}</div></article>`;
}
const cover = (s, ps) => { const list = ps.filter(p => p.shop === s.handle && p.photo).slice(0, 3); return `<span class="cover n${list.length}" aria-hidden="true">${list.map(p => `<img src="${esc(small(p.photo))}" alt="" loading="lazy">`).join('') || `<span class="sign big">${esc([...s.name][0])}</span>`}</span>`; };
// ★ 4.7 (12): the average of what buyers gave, and how many gave it
export const starsText = r => (r?.count ? `<span class="rating" aria-label="${esc(`${r.avg} ${W('outOf5')}, ${r.count} ${W('nReviews')}`)}"><span class="star" aria-hidden="true">★</span> ${esc(r.avg.toFixed(1))} <span class="muted" aria-hidden="true">(${r.count})</span></span>` : '');
// the time of day as people say it: by the Ethiopian clock in Amharic, AM/PM in English
export function clockText(hhmm) {
  const c = core.ethClock(hhmm); if (!c) return '';
  return getLang() === 'en' ? `${c.h12}:${c.m} ${c.am ? 'AM' : 'PM'}` : `${W('pt_' + c.part)} ${c.h}:${c.m}`;
}
export function openLine(hours, now = Date.now()) {
  const st = core.openState(hours, now); if (!st) return '';
  const text = st.open ? W('hOpen').replace('{t}', clockText(st.closes))
    : W('hClosed').replace('{d}', st.inDays === 0 ? '' : (st.inDays === 1 ? W('tomorrow') : W('dw' + st.day)) + ' ').replace('{t}', clockText(st.opens));
  return `<span class="hours-now ${st.open ? 'is-open' : ''}">${esc(text)}</span>`;
}
// "Monday – Saturday" or "Every day", then the hours
const ORDER = [1, 2, 3, 4, 5, 6, 0];
export function weekText(hours) {
  if (!hours?.days?.length) return '';
  const on = ORDER.filter(d => hours.days.includes(d)), idx = on.map(d => ORDER.indexOf(d));
  const run = idx.every((x, i) => !i || x === idx[i - 1] + 1);
  const days = on.length === 7 ? W('everyDay') : run && on.length > 2 ? `${W('dw' + on[0])} – ${W('dw' + on.at(-1))}` : on.map(d => W('dw' + d)).join(getLang() === 'en' ? ', ' : '፣ ');
  return `${days} · ${clockText(hours.open)} – ${clockText(hours.close)}`;
}
const shopCard = (s, ps = []) => `<a class="front" ${tint(s)} href="#/shop/${esc(s.handle)}">${cover(s, ps)}<span class="front-t"><b>${esc(s.name)}</b><span class="muted">${esc(s.tagline || [s.area, s.city].filter(Boolean).join(' · '))}</span>
  <span class="small muted">${s.level ? `<span class="ok-t">${icon('check')} ${esc(W('verified'))}</span> · ` : ''}${s.count} ${esc(W('items'))}${s.area ? ' · ' + esc(s.area) : ''}</span>
  ${s.rating?.count || s.hours ? `<span class="small front-more">${starsText(s.rating)}${openLine(s.hours)}</span>` : ''}</span></a>`;

// on the home page and in the market door
export async function shopStrip(api) {
  if (!api.shops) return '';
  const [list, ps] = await Promise.all([api.shops().catch(() => []), api.shopProducts({ limit: 60 }).catch(() => [])]);
  return `<section class="stack home-shops"><div class="section-head"><h2 class="rubric">${esc(W('shops'))}</h2><a href="#/shops">${esc(W('seeAll'))} ${icon('arrow')}</a></div>
    <div class="shop-strip">${list.slice(0, 3).map(s => shopCard(s, ps)).join('')}</div></section>`;
}
export async function productStrip(api, q = '') {
  if (!api.shopProducts) return '';
  const ps = await api.shopProducts({ q, limit: q ? 12 : 8 }).catch(() => []);
  return ps.length ? `<section class="stack"><div class="section-head"><h2 class="rubric">${esc(W('fromShops'))}</h2><a href="#/shops">${esc(W('seeAll'))} ${icon('arrow')}</a></div>
    <div class="pstrip">${ps.map(p => productCard(p, true)).join('')}</div></section>` : '';
}

// ---------- buyer screens ----------
async function shopsScreen(api, q) {
  const term = (q.q ?? '').trim().slice(0, 60);
  const [list, ps] = await Promise.all([api.shops(term), api.shopProducts({ q: term, limit: 60 })]);
  return `<div class="stack-lg"><div class="stack"><header class="door-head"><img src="img/dress-shop.webp" alt=""><div><h1>${esc(W('shops'))}</h1><p class="muted small">${esc(W('shopsHint'))}</p></div></header>
    <form class="search" data-form="shop-search" role="search"><input name="q" type="text" value="${esc(term)}" placeholder="${esc(W('findShop'))}" aria-label="${esc(W('findShop'))}" autocomplete="off"><button class="btn primary inline" type="submit">${esc(W('find'))}</button></form></div>
    ${list.length ? `<div class="shop-grid shops-row">${list.map(s => shopCard(s, ps)).join('')}</div>` : ps.length ? '' : empty(W('noShops'))}
    ${ps.length ? `<section class="stack"><h2 class="rubric">${esc(W('products'))}</h2><div class="pgrid">${ps.map(p => productCard(p, true)).join('')}</div></section>` : ''}
    <section class="open-shop shops-open"><div class="open-in"><div><h2>${accent(t('openTitle'))}</h2><p>${esc(t('openSub'))}</p>
      <a class="btn primary cta" href="#/myshop">${esc(t('openShop'))}${icon('arrow')}</a></div>
      <ol>${['openStep1', 'openStep2', 'openStep3'].map(k => `<li>${esc(t(k))}</li>`).join('')}</ol></div></section></div>`;
}

async function shopScreen(api, handle) {
  const s = await api.shopView(handle);
  if (!s) return `<div class="stack">${back('#/shops')}${empty(W('shopClosed'))}</div>`;
  const ships = [s.delivers ? `${W('deliversFor')} ${s.delivery_fee > 0 ? birr(s.delivery_fee) : W('free')}${s.delivery_fee > 0 && s.free_over != null ? ` (${W('freeFrom')} ${birr(s.free_over)})` : ''}` : '', s.pickup ? W('pickupAt') : ''].filter(Boolean).join(' · ');
  return `<div class="stack-lg storefront" ${tint(s)}>${back('#/shops')}
    <header class="shop-head"><span class="sign big" aria-hidden="true">${esc([...s.name][0])}</span><div class="grow"><h1>${esc(s.name)}</h1>${s.tagline ? `<p>${esc(s.tagline)}</p>` : ''}
      <p class="small muted">${[s.level ? '✓ ' + W('verified') : '', s.area, s.city].filter(Boolean).map(esc).join(' · ')}</p>
      ${s.rating?.count || s.hours ? `<p class="small front-more">${starsText(s.rating)}${openLine(s.hours)}</p>` : ''}${s.hours ? `<p class="small muted">${esc(weekText(s.hours))}</p>` : ''}</div></header>
    ${s.suspended ? `<p class="banner">${esc(W('suspended'))}</p>` : s.open ? '' : `<p class="banner">${esc(W('onlyYou'))}</p>`}
    <div class="row wrap"><span class="small muted ships">${esc(ships)}</span>
      ${s.phone ? `<a class="btn inline" href="tel:${esc(s.phone)}">${icon('phone')} ${esc(W('call'))}</a>` : ''}
      <button class="btn inline" type="button" data-action="share-text" data-text="${esc(s.name)}" data-link="shop/${esc(s.handle)}">${icon('share')} ${esc(W('share'))}</button>
      ${s.mine ? `<a class="btn primary inline" href="#/myshop">${esc(W('myShop'))}</a>` : ''}</div>
    ${s.products.length ? `<div class="pgrid">${s.products.map(p => productCard(p)).join('')}</div>` : empty(W('noProducts'))}
    ${s.reviews?.length ? `<section class="stack"><div class="section-head"><h2 class="rubric">${esc(W('reviews'))}</h2>${starsText(s.rating)}</div><div class="reviews">${s.reviews.map(reviewCard).join('')}</div></section>` : ''}
    ${s.mine ? '' : reportBox('shop', s.id)}</div>`;
}
const starRow = n => `<span class="star-row" aria-label="${n} ${esc(W('outOf5'))}">${'★'.repeat(n)}<span class="off" aria-hidden="true">${'★'.repeat(5 - n)}</span></span>`;
const reviewCard = r => `<article class="card flat review"><div class="row between"><b>${esc(r.name)}</b>${starRow(r.stars)}</div>${r.text ? `<p>${esc(r.text)}</p>` : ''}<span class="small muted">${esc(when(r.created_at))}</span></article>`;

async function itemScreen(api, id) {
  const [p] = await api.shopProducts({ ids: [id] });
  if (!p) return `<div class="stack">${back('#/shops')}${empty(W('noProducts'))}</div>`;
  const s = await api.shopView(p.shop), n = inCart(p.id), more = (s?.products ?? []).filter(x => x.id !== p.id).slice(0, 6);
  // sizes or colours: one must be chosen; a sold-out one cannot be
  const sizes = core.hasVariants(p) ? `<fieldset class="plain stack"><legend class="small muted">${esc(W('pickV'))}</legend><div class="pills vpick">${p.variants.map(v => {
    const out = v.stock != null && v.stock <= 0, own = v.price != null && v.price !== p.price;
    return `<label><input type="radio" name="variant" value="${esc(v.id)}" ${out ? 'disabled' : ''}><span>${esc(v.name)}${own ? ` · ${esc(birr(v.price))}` : ''}${out ? ` · ${esc(W('out'))}` : v.stock != null && v.stock <= 3 ? ` · ${v.stock} ${esc(W('left'))}` : ''}</span></label>`; }).join('')}</div></fieldset>` : '';
  return `<div class="stack-lg" ${tint(s)}>${back('#/shop/' + esc(p.shop), p.shop_name)}
    <div class="item-page" ${s?.mine ? '' : aboutGoods(p)}><div class="item-pic" data-morph-hero="${esc(p.id)}">${tile(p, 'large')}</div><div class="stack"><h1>${esc(p.name)}</h1><p class="big-price">${price(p)}</p>
      ${core.isOut(p) ? `<p><span class="badge danger">${esc(W('out'))}</span></p>` : `${!sizes && p.stock != null && p.stock <= 5 ? `<p class="small warn-text">${p.stock} ${esc(W('left'))}</p>` : ''}${sizes}
        <button class="btn primary" type="button" data-action="cart-add" data-id="${esc(p.id)}">${icon('bag')} ${esc(W('addToCart'))}${n ? ` (${n})` : ''}</button>${n ? `<a class="btn" href="#/cart">${esc(W('cart'))} →</a>` : ''}`}
      ${p.description ? `<p style="white-space:pre-line">${esc(p.description)}</p>` : ''}<a class="card flat scard" href="#/shop/${esc(p.shop)}"><span class="sign" aria-hidden="true">${esc([...p.shop_name][0])}</span><span class="grow"><b>${esc(p.shop_name)}</b><span class="small muted">${esc([s?.area, s?.city].filter(Boolean).join(' · '))}</span>${s?.rating?.count || s?.hours ? `<span class="small front-more">${starsText(s.rating)}${openLine(s.hours)}</span>` : ''}</span></a></div></div>
    ${more.length ? `<section class="stack"><h2 class="rubric">${esc(W('moreFrom'))} ${esc(p.shop_name)}</h2><div class="pstrip">${more.map(x => productCard(x)).join('')}</div></section>` : ''}</div>`;
}

// The cart with today's prices: what a line costs always comes from the shop, never from the phone.
export async function priceCart(api, cart) {
  const ids = [...new Set(cart.lines.map(l => l.id))], ps = ids.length ? await api.shopProducts({ ids }) : [];
  // a line is one product in one size; a size that is gone or sold out drops out, like a product
  const lines = cart.lines.map(l => ({ l, p: ps.find(p => p.id === l.id) }))
    .filter(({ l, p }) => p && !core.isOut(p) && (core.hasVariants(p) ? !!core.variantOf(p, l.v) : !l.v))
    .map(({ l, p }) => { const st = core.stockOf(p, l.v);
      return { ...p, v: l.v ?? null, vname: core.variantOf(p, l.v)?.name ?? null, key: core.lineKey(l), price: core.priceOf(p, l.v), stock: st, qty: st == null ? l.qty : Math.min(l.qty, st) }; })
    .filter(l => l.qty > 0);
  const groups = [];
  for (const { shop, lines: ls } of core.cartGroups(lines)) {
    const s = await api.shopView(shop);
    if (!s) continue;
    const o = cart.opts[shop] ?? {}, fulfil = (o.fulfil === 'pickup' && s.pickup) || !s.delivers ? 'pickup' : 'delivery', pay = s.pay_note && ['telebirr', 'bank'].includes(o.pay) ? o.pay : 'cash';
    groups.push({ s, lines: ls, fulfil, pay, promo: cart.promos[shop] ?? null, tot: core.orderTotals({ shop: s, lines: ls, promo: cart.promos[shop] ?? null, fulfil }) });
  }
  return { groups, dropped: lines.length < cart.lines.length, total: core.r2(groups.reduce((x, g) => x + g.tot.total, 0)) };
}
const problemText = (k, min) => W(k) + (k === 'codeMin' && min ? ' ' + birr(min) : '');
async function cartScreen(api) {
  const cart = getCart(), me = await api.me(), { groups, dropped, total } = await priceCart(api, cart);
  if (!groups.length) return `<div class="stack"><h1>${esc(W('cart'))}</h1>${empty(W('cartEmpty'), 'bag', `<a class="btn primary inline" href="#/shops">${esc(W('browseShops'))}</a>`)}</div>`;
  const line = l => `<div class="cline">${tile(l, 'small')}<div class="grow"><a href="#/item/${esc(l.id)}">${esc(l.name)}</a>${l.vname ? `<div class="small"><b>${esc(l.vname)}</b></div>` : ''}<div class="small muted">${esc(birr(l.price))}${l.stock != null && l.qty >= l.stock ? ` · ${l.stock} ${esc(W('left'))}` : ''}</div></div>
    <div class="stepper"><button type="button" data-action="cart-qty" data-id="${esc(l.key)}" data-d="-1" aria-label="${esc(W(l.qty > 1 ? 'qty' : 'remove'))} −1">−</button><b>${l.qty}</b><button type="button" data-action="cart-qty" data-id="${esc(l.key)}" data-d="1" ${l.stock != null && l.qty >= l.stock ? 'disabled' : ''} aria-label="${esc(W('qty'))} +1">+</button></div>
    <b class="cprice">${esc(birr(l.price * l.qty))}</b></div>`;
  const opt = (g, kind, v, label, on) => `<label><input type="radio" name="${kind}_${esc(g.s.handle)}" value="${v}" data-cart-opt="${kind}" data-shop="${esc(g.s.handle)}" ${on ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  return `<div class="stack-lg"><h1>${esc(W('cart'))}</h1>${dropped ? `<p class="banner">${esc(W('gone'))}</p>` : ''}
    ${groups.map(g => `<section class="card stack" ${tint(g.s)}><a href="#/shop/${esc(g.s.handle)}"><h2>${esc(g.s.name)}</h2></a>${g.lines.map(line).join('')}
      <div class="pills">${g.s.delivers ? opt(g, 'fulfil', 'delivery', W('delivery'), g.fulfil === 'delivery') : ''}${g.s.pickup ? opt(g, 'fulfil', 'pickup', W('pickup'), g.fulfil === 'pickup') : ''}</div>
      <div class="pills">${opt(g, 'pay', 'cash', W('cashLater'), g.pay === 'cash')}${g.s.pay_note ? opt(g, 'pay', 'telebirr', W('pm_telebirr'), g.pay === 'telebirr') + opt(g, 'pay', 'bank', W('pm_bank'), g.pay === 'bank') : ''}</div>
      <form class="row" data-form="cart-promo" data-shop="${esc(g.s.handle)}" data-sub="${g.tot.subtotal}"><input class="grow" name="code" type="text" maxlength="20" autocapitalize="characters" autocomplete="off" placeholder="${esc(W('promo'))}" aria-label="${esc(W('promo'))}" value="${esc(g.promo?.code ?? '')}"><button class="btn inline" type="submit">${esc(W('apply'))}</button></form>
      ${g.tot.problem ? `<p class="small warn-text">${esc(problemText(g.tot.problem, g.promo?.min_total))}</p>` : ''}
      ${sums(g.tot)}</section>`).join('')}
    ${me ? `<form class="card stack" data-form="checkout"><label>${esc(W('yourName'))}<input name="name" type="text" required minlength="2" maxlength="80" autocomplete="name" value="${esc(cart.who.name ?? me.name ?? '')}" data-who></label>
      <label>${esc(W('phone'))}<input name="phone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="09…" value="${esc(cart.who.phone ?? '')}" data-who></label>
      ${groups.some(g => g.fulfil === 'delivery') ? `<label>${esc(W('address'))}<input name="address" type="text" required minlength="4" maxlength="300" autocomplete="street-address" placeholder="${esc(W('addressPh'))}" value="${esc(cart.who.address ?? '')}" data-who></label>` : ''}
      <label>${esc(W('note'))}<input name="note" type="text" maxlength="500" value="${esc(cart.who.note ?? '')}" data-who></label>
      <p class="small muted">${icon('shield')} ${esc(W('payDirect'))}</p>
      <div class="row between"><b>${esc(W('total'))}${groups.length > 1 ? ` · ${groups.length} ${esc(W('forShops'))}` : ''}</b><b class="big-price">${esc(birr(total))}</b></div>
      <button class="btn primary" type="submit">${esc(W(groups.length > 1 ? 'placeOrders' : 'placeOrder'))}</button></form>`
    : '<!--signin-->'}</div>`;
}
const sums = o => `<dl class="sums"><dt>${esc(W('subtotal'))}</dt><dd>${esc(birr(o.subtotal))}</dd>${o.discount > 0 ? `<dt>${esc(W('discount'))}${o.promo_code ? ' ' + esc(o.promo_code) : ''}</dt><dd>−${esc(birr(o.discount))}</dd>` : ''}
  ${o.pointsOff > 0 ? `<dt>${esc(W('points'))}</dt><dd>−${esc(birr(o.pointsOff))}</dd>` : ''}${(o.delivery ?? o.delivery_fee) > 0 ? `<dt>${esc(W('deliversFor'))}</dt><dd>${esc(birr(o.delivery ?? o.delivery_fee))}</dd>` : ''}<dt class="t">${esc(W('total'))}</dt><dd class="t">${esc(birr(o.total))}</dd></dl>`;

const orderCard = (o, shopSide) => `<a class="card post" href="#/order/${esc(o.id)}"><div class="row between"><span class="title grow">${shopSide ? `#${o.number}${o.buyer_name ? ' · ' + esc(o.buyer_name) : ''}` : esc(o.shop.name)}</span><span class="price">${esc(birr(o.total))}</span></div>
  <div class="small muted ellipsis">${esc(o.items.map(i => `${i.qty}× ${i.name}`).join(', '))}</div>
  <div class="meta">${badge(o.status)}<span>${esc(W(shopSide && o.channel === 'till' ? 'ch_till' : o.fulfil === 'delivery' ? 'deliversFor' : 'pickupAt'))}</span><span>· ${esc(W('pm_' + o.pay_method))}</span><span>· ${esc(when(o.created_at))}</span></div></a>`;
export async function ordersSection(api) {
  const list = api.myOrders ? await api.myOrders().catch(() => []) : [];
  return list.length ? `<section class="stack"><div class="section-head"><h2 class="rubric">${esc(W('myOrders'))}</h2><a href="#/orders">${esc(W('seeAll'))} ${icon('arrow')}</a></div>${list.slice(0, 3).map(o => orderCard(o, false)).join('')}</section>` : '';
}
async function ordersScreen(api) {
  if (!(await api.me())) return signInFirst;
  const list = await api.myOrders(), openO = list.filter(o => !['done', 'cancelled'].includes(o.status)), past = list.filter(o => ['done', 'cancelled'].includes(o.status));
  return `<div class="stack-lg" ${openO.length ? 'data-refresh="12000"' : ''}><h1>${esc(W('myOrders'))}</h1>${list.length ? '' : empty(W('noOrders'), 'box', `<a class="btn primary inline" href="#/shops">${esc(W('browseShops'))}</a>`)}
    ${openO.length ? `<div class="stack">${openO.map(o => orderCard(o, false)).join('')}</div>` : ''}${past.length ? `<section class="stack"><h2 class="rubric">${esc(W('closed'))}</h2>${past.map(o => orderCard(o, false)).join('')}</section>` : ''}</div>`;
}

async function orderScreen(api, id) {
  if (!(await api.me())) return signInFirst;
  const o = await api.shopOrder(id);
  if (!o) return `<div class="stack">${back('#/orders', W('myOrders'))}${empty(W('noOrders'), 'box')}</div>`;
  const shopSide = o.role === 'shop', live = !['done', 'cancelled'].includes(o.status), steps = ['new', 'accepted', 'ready', ...(o.fulfil === 'delivery' ? ['out'] : []), 'done'], at = steps.indexOf(o.status);
  const next = shopSide ? core.nextSteps(o)[0] : null, boss = shopSide && o.staff_role !== 'cashier';
  return `<div class="stack-lg" ${live ? 'data-refresh="8000"' : ''}><div class="stack">${shopSide ? back('#/myshop/orders', W('orders')) : back('#/orders', W('myOrders'))}
      <div class="row between"><h1>${esc(W('order'))} #${o.number}</h1>${badge(o.status)}</div><p class="muted small">${esc(shopSide ? [o.buyer_name, when(o.created_at)].filter(Boolean).join(' · ') : `${o.shop.name} · ${when(o.created_at)}`)}</p></div>
    ${o.status !== 'cancelled' && o.channel === 'online' ? `<div class="steps ${steps.length === 5 ? 'five' : ''}">${steps.map((s, i) => `<span class="step ${i <= at ? 'done' : ''}">${esc(W('st_' + s))}</span>`).join('')}</div>` : ''}
    ${o.code && live ? `<div class="card stack"><b>${esc(W('yourCode'))}</b><div class="code">${esc(o.code)}</div><p class="small muted">${esc(W('codeHint'))}</p></div>` : ''}
    ${!shopSide && o.pay_method !== 'cash' && !o.paid && live ? `<div class="card stack"><b>${esc(W('payTo'))}</b><p>${esc(o.shop.pay_note)}</p><p class="small muted">${esc(W('payDirect'))}</p></div>` : ''}
    ${next === 'done' ? `<form class="card stack" data-form="order-done" data-id="${esc(o.id)}"><label>${esc(W('askCode'))}<input name="code" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
        ${o.demo_code ? `<p class="small muted">${esc(W('demoCode'))} ${esc(o.demo_code)}</p>` : ''}<button class="btn primary" type="submit">${esc(W('do_done'))}</button></form>`
      : next ? `<button class="btn primary" type="button" data-action="order-step" data-id="${esc(o.id)}" data-to="${next}">${esc(W('do_' + next))}</button>` : ''}
    ${shopSide && o.fulfil === 'delivery' && ['accepted', 'ready'].includes(o.status) ? `<a class="btn" href="#/go?kind=parcel">${icon('car')} ${esc(W('sendDriver'))}</a>` : ''}
    <div class="card stack">${o.items.map((i, n) => { const back = core.returnedQty(o, n); return `<div class="row between"><span class="grow">${i.qty} × ${esc(i.name)}${back ? ` <span class="small warn-text">(${back} ${esc(W('returned'))})</span>` : ''}</span><span>${esc(birr(i.price * i.qty))}</span></div>`; }).join('')}${sums({ ...o, pointsOff: core.r2(o.subtotal - o.discount + o.delivery_fee - o.total) })}
      ${o.returns?.length ? `<dl class="sums">${o.returns.map(r => `<dt>${esc(W('pastReturns'))} · ${esc(when(r.at))} · ${esc(W('pm_' + r.method))}</dt><dd>−${esc(birr(r.amount))}</dd>`).join('')}<dt class="t">${esc(W('net'))}</dt><dd class="t">${esc(birr(core.netOf(o)))}</dd></dl>` : ''}
      <p class="small">${esc(core.paysOf(o).map(p => W('pm_' + p.method) + (o.payments?.length ? ' ' + birr(p.amount) : '')).join(' + '))} · <b>${esc(W(o.paid ? 'paid' : 'notPaid'))}</b>${shopSide && o.cashier_name ? ` · ${esc(W('cashierT'))}: ${esc(o.cashier_name)}` : ''}</p>${boss && !o.paid && o.pay_method !== 'cash' && o.status !== 'cancelled' ? `<button class="btn" type="button" data-action="order-paid" data-id="${esc(o.id)}">${esc(W('markPaid'))}</button>` : ''}</div>
    ${boss && o.status === 'done' && api.returnItems ? returnForm(o) : ''}
    ${!shopSide && core.canReview(o) && api.reviewOrder ? reviewBox(o) : ''}
    ${!shopSide && ['done', 'cancelled'].includes(o.status) && o.items.some(i => i.product_id) ? `<button class="btn" type="button" data-action="order-again" data-id="${esc(o.id)}">${icon('bag')} ${esc(W('buyAgain'))}</button>` : ''}
    ${o.address || o.note || (shopSide && o.phone) ? `<div class="card stack">${o.address ? `<p>${icon('pin')} ${esc(o.address)}</p>` : ''}${o.note ? `<p class="muted">“${esc(o.note)}”</p>` : ''}${shopSide && o.phone ? `<a class="btn inline" href="tel:${esc(o.phone)}">${icon('phone')} ${esc(o.phone)}</a>` : ''}</div>` : ''}
    ${!shopSide && o.shop.phone ? `<a class="btn" href="tel:${esc(o.shop.phone)}">${icon('phone')} ${esc(W('call'))} · ${esc(o.shop.name)}</a>` : ''}
    ${o.status === 'done' ? `<details class="card flat"><summary>${esc(W('receipt'))}</summary>${receipt(o, o.shop)}<button class="btn" type="button" data-action="print-receipt">${esc(W('print'))}</button></details>` : ''}
    ${!shopSide && ['ready', 'out'].includes(o.status) ? `<button class="btn" type="button" data-action="order-got" data-id="${esc(o.id)}">${esc(W('gotIt'))}</button>` : ''}
    ${(!shopSide && core.canCancel(o, false)) || (boss && live) ? `<button class="btn ghost" type="button" data-action="${shopSide ? 'order-void' : 'order-cancel'}" data-id="${esc(o.id)}">${esc(W('cancelOrder'))}</button>` : ''}
    ${boss && o.channel === 'till' && o.status === 'done' ? `<button class="btn ghost" type="button" data-action="order-void" data-till="1" data-id="${esc(o.id)}">${esc(W('voidSale'))}</button>` : ''}</div>`;
}

// goods brought back: how many of each line, and how the money went back
function returnForm(o) {
  const rows = o.items.map((i, n) => ({ i, n, left: i.qty - core.returnedQty(o, n) })).filter(x => x.left > 0);
  if (!rows.length) return '';
  return `<details class="card flat"><summary>${esc(W('returns'))}</summary><form class="stack" style="margin-top:12px" data-form="return" data-id="${esc(o.id)}"><p class="small muted">${esc(W('rtHint'))}</p>
    ${rows.map(({ i, n, left }) => `<label class="row between rt-row"><span class="grow">${esc(i.name)} <span class="small muted">(${left} ${esc(W('ofN'))} ${i.qty})</span></span><input name="r_${n}" type="number" min="0" max="${left}" step="1" inputmode="numeric" value="0" aria-label="${esc(W('adjN'))}: ${esc(i.name)}"></label>`).join('')}
    <label>${esc(W('rtBy'))}<select name="method">${core.PAY.map(m => `<option value="${m}" ${m === o.pay_method ? 'selected' : ''}>${esc(W('pm_' + m))}</option>`).join('')}</select></label>
    <button class="btn primary" type="submit">${esc(W('rtDo'))}</button></form></details>`;
}
// the buyer rates the shop: five stars and a word
function reviewBox(o) {
  const r = o.my_review;
  const form = `<form class="stack" data-form="review" data-id="${esc(o.id)}"><fieldset class="plain rate"><legend class="small muted">${esc(W('rvStars'))}</legend><div class="rate-row">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${r?.stars === n ? 'checked' : ''} required><span class="st" aria-hidden="true">★</span><span class="shop-vh">${n} ${esc(W('stars'))}</span></label>`).join('')}</div></fieldset>
    <label>${esc(W('rvText'))}<textarea name="text" maxlength="500" rows="3">${esc(r?.text ?? '')}</textarea></label><button class="btn primary" type="submit">${esc(W('rvSend'))}</button></form>`;
  return r ? `<details class="card flat"><summary><span>${esc(W('yourReview'))}</span> ${starRow(r.stars)}</summary>${r.text ? `<p>${esc(r.text)}</p>` : ''}<p class="small muted">${esc(W('rvChange'))}</p>${form}</details>`
    : `<section class="card stack"><b>${esc(W('rateShop'))}</b><p class="small muted">${esc(W('rateHint'))}</p>${form}</section>`;
}

// ---------- the owner's side ----------
const shortDay = k => { const [y, m, d] = k.split('-').map(Number), e = toEthiopian(new Date(y, m - 1, d)); return { label: String(e.d), full: formatEth(e, e.wd, getLang()) }; };
export function salesChart(days) {
  const max = Math.max(...days.map(d => d.sales), 1), many = days.length > 10;
  return `<figure class="chart" role="img" aria-label="${esc(W('perDay'))}"><div class="bars ${many ? 'many' : ''}">${days.map((d, i) => {
    const s = shortDay(d.day), tip = `${s.full}: ${birr(d.sales)} · ${d.orders}`;
    return `<span class="bar" tabindex="0" data-tip="${esc(tip)}"><i style="--v:${d.sales > 0 ? Math.max(.02, d.sales / max).toFixed(3) : 0}"></i><em>${!many || i % 5 === 4 ? esc(s.label) : ''}</em></span>`; }).join('')}</div></figure>
    <details class="small"><summary>${esc(W('asTable'))}</summary><div class="table-wrap"><table><thead><tr><th>${esc(W('day'))}</th><th class="num">${esc(W('nOrders'))}</th><th class="num">${esc(W('sales'))}</th></tr></thead><tbody>${[...days].reverse().map(d => `<tr><td>${esc(shortDay(d.day).full)}</td><td class="num">${d.orders}</td><td class="num">${esc(birr(d.sales))}</td></tr>`).join('')}</tbody></table></div></details>`;
}
const splitRows = (o, pre) => { const tot = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="split"><span>${esc(W(pre + k))}</span><b>${esc(birr(v))} · ${Math.round(v / tot * 100)}%</b><i><u style="width:${Math.round(v / tot * 100)}%"></u></i></div>`).join(''); };
const stockText = p => (p.stock == null ? W('notCounted') : core.isOut(p) ? W('out') : `${p.stock} ${W('left')}`);

const TABS = [['', 'overview', 'boss'], ['orders', 'orders'], ['products', 'products', 'boss'], ['codes', 'codes', 'boss'], ['customers', 'customers', 'boss'], ['cash', 'cash'], ['staff', 'staff', 'owner'], ['settings', 'settings', 'owner']];
const may = (d, need) => !need || d.role === 'owner' || (need === 'boss' && d.role === 'manager');
async function myShopScreen(api, sub, q) {
  const me = await api.me();
  if (!me) return signInFirst;
  const d = await api.myShop();
  if (!d) return startScreen(api, me);
  let tab = TABS.find(x => x[0] === (sub === 'product' ? 'products' : sub));
  if (!tab || !may(d, tab[2])) tab = TABS[1];
  const n = d.orders.filter(o => o.channel === 'online' && !['done', 'cancelled'].includes(o.status)).length;
  const body = { '': overview, orders: shopOrders, products: sub === 'product' ? productForm : products, codes, customers, cash, staff, settings: (_a, x) => shopForm(x.shop) }[tab[0]];
  return `<div class="stack-lg myshop" ${tint(d.shop)}><div class="row between"><div class="grow"><h1>${esc(d.shop.name)}</h1><a class="small muted" href="#/shop/${esc(d.shop.handle)}">${esc(W('visit'))} →</a></div><a class="btn primary inline" href="#/till">${icon('till')} ${esc(W('till'))}</a></div>
    ${d.shop.suspended ? `<p class="banner">${esc(W('suspended'))}</p>` : ''}
    <nav class="tabs" aria-label="${esc(W('myShop'))}">${TABS.filter(x => may(d, x[2])).map(([k, w]) => `<a class="tab" aria-current="${tab[0] === k}" href="#/myshop${k ? '/' + k : ''}">${esc(W(w))}${k === 'orders' && n ? ` (${n})` : ''}</a>`).join('')}</nav>
    ${body(api, d, q)}</div>`;
}
function startScreen(api, me) {
  const can = ['seller', 'organisation'].includes(me.level);
  return `<div class="stack-lg"><div class="stack"><h1>${esc(W('start1'))}</h1><p class="muted">${esc(W('start2'))}</p></div>
    ${api.sampleShop ? `<button class="btn" type="button" data-action="shop-sample">${esc(W('trySample'))}</button>` : ''}
    ${can ? shopForm(null, me) : `<div class="card stack"><p>${esc(W('needSeller'))}</p><a class="btn primary" href="#/verify">${esc(W('getBadge'))}</a></div>`}</div>`;
}
function shopForm(s, me = {}) {
  const v = k => esc(s?.[k] ?? ''), chk = k => (s ? s[k] : true) ? 'checked' : '';
  return `<form class="stack-lg" data-form="shop"><div class="card stack">
      <label>${esc(W('shopName'))}<input name="name" type="text" required minlength="2" maxlength="60" value="${v('name')}" data-shop-name></label>
      <label>${esc(W('addr'))}<input name="handle" type="text" required minlength="3" maxlength="30" pattern="[a-z0-9]+(-[a-z0-9]+)*" autocapitalize="none" autocomplete="off" spellcheck="false" value="${v('handle')}" data-handle ${s ? 'data-touched="1"' : ''}></label>
      <p class="small muted" data-handle-note aria-live="polite">${esc(W('addrBad'))}</p>
      <label>${esc(W('tagline'))}<input name="tagline" type="text" maxlength="140" value="${v('tagline')}"></label>
      <fieldset class="plain"><legend class="small muted">${esc(W('color'))}</legend><div class="swatches">${core.COLORS.map(c => `<label data-tint="${c}"><input type="radio" name="color" value="${c}" ${(s?.color ?? 'rubric') === c ? 'checked' : ''}><span class="sign">${esc([...(s?.name ?? 'ነ')][0])}</span><em>${esc(W('c_' + c))}</em></label>`).join('')}</div></fieldset>
      <div class="two"><label>${esc(W('city'))}<input name="city" type="text" maxlength="60" value="${esc(s?.city ?? 'Addis Ababa')}"></label><label>${esc(W('area'))}<input name="area" type="text" maxlength="60" value="${v('area')}"></label></div>
      <label>${esc(W('phone'))}<input name="phone" type="tel" inputmode="tel" placeholder="09…" value="${v('phone')}"></label></div>
    <div class="card stack">${s ? `<label class="check"><input type="checkbox" name="open" ${chk('open')}> ${esc(W('isOpen'))}</label>` : '<input type="hidden" name="open" value="on">'}
      <label class="check"><input type="checkbox" name="delivers" ${chk('delivers')}> ${esc(W('weDeliver'))}</label><label class="check"><input type="checkbox" name="pickup" ${chk('pickup')}> ${esc(W('wePickup'))}</label>
      <div class="two"><label>${esc(W('fee'))}<input name="delivery_fee" type="number" min="0" step="any" inputmode="decimal" value="${esc(s?.delivery_fee ?? 0)}"></label><label>${esc(W('freeOver'))}<input name="free_over" type="number" min="0" step="any" inputmode="decimal" value="${v('free_over')}"></label></div>
      <label>${esc(W('payNote'))}<input name="pay_note" type="text" maxlength="200" placeholder="${esc(W('payNotePh'))}" value="${v('pay_note')}"></label></div>
    <fieldset class="card stack hours-set"><legend class="shop-vh">${esc(W('hours'))}</legend><b>${esc(W('hours'))}</b><p class="small muted">${esc(W('hoursHint'))}</p>
      <div class="two"><label>${esc(W('opensAt'))}<input name="h_open" type="time" step="900" value="${esc(s?.hours?.open ?? '')}"></label><label>${esc(W('closesAt'))}<input name="h_close" type="time" step="900" value="${esc(s?.hours?.close ?? '')}"></label></div>
      <span class="small muted">${esc(W('openDays'))}</span><div class="pills days">${ORDER.map(d => `<label><input type="checkbox" name="h_day" value="${d}" ${(s?.hours?.days ?? (s ? [] : [1, 2, 3, 4, 5, 6])).includes(d) ? 'checked' : ''}><span>${esc(W('dw' + d))}</span></label>`).join('')}</div></fieldset>
    <details class="card flat" ${s?.points_per_100 ? 'open' : ''}><summary>${esc(W('pointsTitle'))}</summary><div class="two" style="margin-top:12px"><label>${esc(W('per100'))}<input name="points_per_100" type="number" min="0" max="100" step="1" value="${esc(s?.points_per_100 ?? 0)}"></label><label>${esc(W('pointWorth'))}<input name="point_value" type="number" min="0.01" step="any" value="${esc(s?.point_value ?? 1)}"></label></div></details>
    <button class="btn primary" type="submit">${esc(W(s ? 'save' : 'createShop'))}</button></form>`;
}

function overview(_api, d, q) {
  const days = q.days === '30' ? 30 : 7, st = core.shopStats(d.orders, d.products, days), s = d.shop;
  const todo = [['su_shop', true, '#/myshop/settings'], ['su_product', d.products.length > 0, '#/myshop/product'], ['su_pay', !!(s.pay_note || s.delivery_fee > 0), '#/myshop/settings'], ['su_sale', d.orders.some(o => o.status === 'done'), '#/till']];
  const stat = (k, v, sub = '') => `<div class="stat"><span>${esc(W(k))}</span><b>${esc(v)}</b><small>${sub}</small></div>`;
  return `${todo.every(x => x[1]) ? '' : `<section class="card stack"><b>${esc(W('setup'))} · ${todo.filter(x => x[1]).length}/4</b>${todo.map(([k, ok, href]) => `<a class="todo ${ok ? 'ok' : ''}" href="${href}"><span aria-hidden="true">${ok ? '✓' : '○'}</span>${esc(W(k))}</a>`).join('')}</section>`}
    ${helperBox()}
    <section class="stack"><div class="row between"><h2 class="rubric">${esc(W('sales'))}</h2><div class="tabs"><a class="tab" aria-current="${days === 7}" href="#/myshop?days=7">${esc(W('d7'))}</a><a class="tab" aria-current="${days === 30}" href="#/myshop?days=30">${esc(W('d30'))}</a></div></div>
      <div class="stats">${stat('sales', birr(st.sales), st.change == null ? '' : `${st.change >= 0 ? '↑' : '↓'} ${Math.abs(st.change)}% ${esc(W('vsBefore'))}`)}${stat('nOrders', st.orders)}${stat('average', birr(st.average))}${stat('profit', st.profit == null ? '—' : birr(st.profit), esc(W(st.profit == null && st.orders ? 'addCosts' : 'profitHint')))}</div>
      <div class="card stack"><b>${esc(W('perDay'))}</b>${st.orders ? salesChart(st.days) : `<p class="muted small">${esc(W('noSales'))}</p>`}</div>
      ${d.orders.length ? `<div class="row wrap"><button class="btn inline" type="button" data-action="sales-csv">${esc(W('csv'))}</button><span class="small muted">${esc(W('csvHint'))}</span></div>` : ''}</section>
    <div class="dash">${st.orders ? `<section class="card stack"><b>${esc(W('where'))}</b>${splitRows(st.channels, 'ch_')}<hr>${splitRows(st.methods, 'pm_')}</section>
      <section class="card stack"><b>${esc(W('best'))}</b>${st.best.map(b => `<div class="row between"><span class="grow ellipsis">${esc(b.name)}</span><span class="small muted">${b.qty}×</span><b>${esc(birr(b.sales))}</b></div>`).join('')}</section>` : ''}
      <section class="card stack"><b>${esc(W('low'))}</b>${st.low.length ? st.low.slice(0, 6).map(p => lowRow(p, d.orders)).join('') : `<p class="small muted">${esc(W('lowNone'))}</p>`}</section>
      <section class="card stack sign-card"><b>${esc(W('link'))}</b><div class="print-sign"><div class="qr" data-qr="${esc(shopUrl(s.handle))}"></div><h2>${esc(s.name)}</h2><p>${esc(W('scanMe'))}</p></div><p class="small muted" style="overflow-wrap:anywhere">${esc(shopUrl(s.handle))}</p><p class="small muted">${esc(W('qrHint'))}</p>
        <div class="row wrap"><button class="btn inline" type="button" data-action="share-text" data-text="${esc(s.name)}" data-link="shop/${esc(s.handle)}">${icon('share')} ${esc(W('share'))}</button><button class="btn inline" type="button" data-action="print-sign">${esc(W('printSign'))}</button></div></section></div>`;
}
function lowRow(p, orders) {
  const n = core.daysLeft(p, orders);
  return `<div class="row between"><span class="grow ellipsis">${esc(p.name)}<span class="small ${core.isOut(p) ? 'danger-text' : 'warn-text'}" style="display:block">${esc(stockText(p))}${n ? ` · ~${n} ${esc(W('daysLeft'))}` : ''}</span></span>
    <a class="btn inline" href="#/new?dir=request&title=${encodeURIComponent(p.name)}">${esc(W('askSupplier'))}</a></div>`;
}
const helperBox = () => `<section class="card stack helper"><b>${esc(W('helper'))}</b><p class="small muted">${esc(W('helperHint'))}</p><form class="row" data-form="shop-helper"><input class="grow" name="text" type="text" maxlength="160" required autocomplete="off" placeholder="${esc(W('helperPh'))}" aria-label="${esc(W('helper'))}"><button class="btn primary inline" type="submit">${esc(W('ask'))}</button></form>
  <div class="chips">${['h1', 'h2', 'h3', 'h4'].map(k => `<button class="tab" type="button" data-action="helper-try">${esc(W(k))}</button>`).join('')}</div><div data-helper-answer aria-live="polite"></div></section>`;
export function helperAnswer(cmd, d) {
  const ask = (title, rows, act) => `<div class="answer stack"><b>${esc(title)}</b><dl class="sums">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl><div class="row"><button class="btn primary inline" type="button" data-action="helper-do" data-cmd="${esc(JSON.stringify(act))}">${esc(W('approve'))}</button><button class="btn ghost inline" type="button" data-action="helper-no">${esc(W('no'))}</button></div></div>`;
  if (cmd.kind === 'add') return ask(W('hAdd'), [[W('pName'), cmd.name], [W('price'), birr(cmd.price)], [W('stock'), cmd.stock ?? W('notCounted')]], { kind: 'add', name: cmd.name, price: cmd.price, stock: cmd.stock });
  if (cmd.kind === 'restock') return ask(W('hRestock'), [[cmd.product.name, `${cmd.product.stock ?? 0} → ${(cmd.product.stock ?? 0) + cmd.qty}`]], { kind: 'restock', id: cmd.product.id, qty: cmd.qty });
  if (cmd.kind === 'price') return ask(W('hPrice'), [[cmd.product.name, `${birr(cmd.product.price)} → ${birr(cmd.price)}`]], { kind: 'price', id: cmd.product.id, price: cmd.price });
  if (cmd.kind === 'which') return `<div class="answer">${esc(W('hWhich'))} “${esc(cmd.words)}”</div>`;
  if (cmd.kind === 'low') { const l = core.shopStats(d.orders, d.products).low; return `<div class="answer stack">${l.length ? l.slice(0, 6).map(p => lowRow(p, d.orders)).join('') : esc(W('lowNone'))}</div>`; }
  if (cmd.kind === 'best' || cmd.kind === 'sales') {
    const st = core.shopStats(d.orders, d.products, cmd.days ?? 30);
    if (!st.orders) return `<div class="answer">${esc(W('noSales'))}</div>`;
    return cmd.kind === 'best' ? `<div class="answer stack">${st.best.map(b => `<div class="row between"><span class="grow">${esc(b.name)}</span><span>${b.qty}× · ${esc(birr(b.sales))}</span></div>`).join('')}</div>`
      : `<div class="answer"><dl class="sums"><dt>${esc(W('sales'))}</dt><dd>${esc(birr(st.sales))}</dd><dt>${esc(W('nOrders'))}</dt><dd>${st.orders}</dd><dt>${esc(W('average'))}</dt><dd>${esc(birr(st.average))}</dd></dl></div>`;
  }
  return `<div class="answer">${esc(W('hUnknown'))} ${['h1', 'h2', 'h3'].map(k => `“${esc(W(k))}”`).join(' · ')}</div>`;
}

function shopOrders(_api, d) {
  const live = d.orders.filter(o => !['done', 'cancelled'].includes(o.status)), past = d.orders.filter(o => ['done', 'cancelled'].includes(o.status)).slice(0, 60);
  return `<div class="stack-lg" data-refresh="20000"><section class="stack"><h2 class="rubric">${esc(W('open'))}</h2>${live.length ? live.map(o => orderCard(o, true)).join('') : `<p class="muted small">${esc(W('noOrders'))}</p>`}</section>${past.length ? `<section class="stack"><h2 class="rubric">${esc(W('closed'))}</h2>${past.map(o => orderCard(o, true)).join('')}</section>` : ''}</div>`;
}
const sizesText = p => p.variants.map(v => `${v.name} ${v.stock ?? '—'}`).join(' · ');
function products(_api, d) {
  return `<a class="btn primary" href="#/myshop/product">+ ${esc(W('addProduct'))}</a>${d.products.length ? `<div class="stack">${d.products.map(p => `<div class="card prod-row">${tile(p, 'small')}<a class="grow" href="#/myshop/product?id=${esc(p.id)}"><b>${esc(p.name)}</b><span class="small muted" style="display:block">${esc(birr(p.price))} · <span class="${core.isLow(p) ? 'warn-text' : ''}">${esc(stockText(p))}</span>${p.published ? '' : ' · ' + esc(W('hidden'))}</span>${core.hasVariants(p) ? `<span class="small muted" style="display:block">${esc(sizesText(p))}</span>` : ''}</a>
    ${core.hasVariants(p) ? `<a class="btn inline" href="#/myshop/product?id=${esc(p.id)}">${esc(W('editSizes'))}</a>` : `<form class="row" data-form="restock" data-id="${esc(p.id)}"><input name="qty" type="number" min="1" step="1" inputmode="numeric" required placeholder="+" aria-label="${esc(W('howMany'))} ${esc(p.name)}"><button class="btn inline" type="submit">${esc(W('restock'))}</button></form>`}</div>`).join('')}</div>` : empty(W('noProducts'))}`;
}
function productForm(_api, d, q) {
  const p = d.products.find(x => x.id === q.id), v = k => esc(p?.[k] ?? ''), cats = CATEGORIES.filter(c => c.enabled && c.kind === 'goods' && c.pack !== 'tender' && !CATEGORIES.some(x => x.parent === c.slug));
  const n = (name, label, more = '') => `<label>${esc(W(label))}<input name="${name}" type="number" min="0" step="any" inputmode="decimal" value="${v(name)}" ${more}></label>`;
  const vs = p?.variants ?? [], sized = vs.length > 0;
  // the rows already there, and three empty ones; saving gives three more
  const vrow = (x, i) => `<div class="vrow"><input type="hidden" name="v_id_${i}" value="${esc(x?.id ?? '')}"><label>${esc(W('vLabel'))}<input name="v_name_${i}" type="text" maxlength="40" value="${esc(x?.name ?? '')}" placeholder="${i === 0 ? 'M' : ''}" autocomplete="off"></label>
    <label>${esc(W('stock'))}<input name="v_stock_${i}" type="number" min="0" step="1" inputmode="numeric" value="${esc(x?.stock ?? '')}"></label><label>${esc(W('vOwnPrice'))}<input name="v_price_${i}" type="number" min="0" step="any" inputmode="decimal" value="${esc(x?.price ?? '')}"></label></div>`;
  return `<form class="stack-lg" data-form="product" data-id="${esc(p?.id ?? '')}" data-rows="${vs.length + 3}"><h2>${esc(W(p ? 'editProduct' : 'addProduct'))}</h2><div class="card stack">
      <label>${esc(W('pName'))}<input name="name" type="text" required minlength="2" maxlength="120" value="${v('name')}"></label>
      <div class="two">${n('price', 'price', 'required')}${n('was_price', 'wasPrice')}</div>
      <div class="two"><label>${esc(W('stock'))}<input name="stock" type="number" step="1" inputmode="numeric" value="${v('stock')}" placeholder="${esc(W('stockHint'))}" ${sized ? 'readonly aria-readonly="true"' : ''}></label><label>${esc(W('lowAt'))}<input name="low_at" type="number" min="0" step="1" inputmode="numeric" value="${esc(p?.low_at ?? 3)}"></label></div>
      <label>${esc(W('photo'))}${p?.photo ? tile(p, 'small') : ''}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <label>${esc(W('about'))}<textarea name="description" maxlength="2000">${v('description')}</textarea></label></div>
    <details class="card flat" ${sized ? 'open' : ''}><summary>${esc(W('variants'))}${sized ? ` (${vs.length})` : ''}</summary><div class="stack" style="margin-top:12px"><p class="small muted">${esc(W('variantsHint'))}</p>
      ${[...vs, null, null, null].map(vrow).join('')}<p class="small muted">${esc(W('vRows'))}</p></div></details>
    <div class="card stack">${n('cost', 'cost')}<p class="small muted">${esc(W('costHint'))}</p><label>${esc(W('sku'))}<input name="sku" type="text" maxlength="64" autocomplete="off" value="${v('sku')}"></label>
      <label>${esc(W('category'))}<select name="category"><option value="">—</option>${cats.map(c => `<option value="${c.slug}" ${p?.category === c.slug ? 'selected' : ''}>${esc(pick(catBySlug[c.slug]))}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" name="published" ${p ? (p.published ? 'checked' : '') : 'checked'}> ${esc(W('showOnline'))}</label></div>
    <button class="btn primary" type="submit">${esc(W('save'))}</button>${p ? `<button class="btn ghost" type="button" data-action="product-archive" data-id="${esc(p.id)}">${esc(W('archive'))}</button>` : ''}</form>
    ${p ? adjustBox(p, d) : ''}`;
}
// a hand change to the stock, with its reason, and the list of earlier changes
function adjustBox(p, d) {
  const log = (d.moves ?? []).filter(m => m.product_id === p.id).slice(0, 12);
  return `<form class="card stack" data-form="adjust" data-id="${esc(p.id)}"><b>${esc(W('adjust'))}</b><p class="small muted">${esc(W('adjHint'))}</p>
    <fieldset class="plain"><legend class="small muted">${esc(W('why'))}</legend><div class="pills">${core.ADJUST.map((r, i) => `<label><input type="radio" name="reason" value="${r}" ${i ? '' : 'checked'}><span>${esc(W('aj_' + r))}</span></label>`).join('')}</div></fieldset>
    <div class="two">${core.hasVariants(p) ? `<label>${esc(W('vLabel'))}<select name="v" required><option value="">—</option>${p.variants.map(v => `<option value="${esc(v.id)}">${esc(v.name)} (${v.stock ?? '—'})</option>`).join('')}</select></label>` : ''}
      <label>${esc(W('adjN'))}<input name="n" type="number" min="0" step="1" inputmode="numeric" required></label></div>
    <label>${esc(W('note'))}<input name="note" type="text" maxlength="200"></label><button class="btn" type="submit">${esc(W('adjDo'))}</button>
    ${log.length ? `<details class="small"><summary>${esc(W('stockLog'))} (${log.length})</summary><div class="stack" style="margin-top:8px">${log.map(m => `<div class="row between"><span class="grow">${esc(W('aj_' + m.reason))} · ${esc(m.name)}${m.note ? ` · “${esc(m.note)}”` : ''}<span class="muted" style="display:block">${esc(when(m.at))}${m.by ? ' · ' + esc(m.by) : ''}</span></span><b class="${m.delta < 0 ? 'danger-text' : ''}">${m.delta > 0 ? '+' : ''}${m.delta}</b><span class="muted">→ ${m.stock}</span></div>`).join('')}</div></details>` : ''}</form>`;
}
function codes(_api, d) {
  return `<form class="card stack" data-form="promo"><b>${esc(W('newCode'))}</b><label>${esc(W('code'))}<input name="code" type="text" required pattern="[A-Za-z0-9]{3,20}" maxlength="20" autocapitalize="characters" autocomplete="off" placeholder="GENNA15"></label>
      <div class="pills"><label><input type="radio" name="kind" value="percent" checked><span>${esc(W('percent'))}</span></label><label><input type="radio" name="kind" value="fixed"><span>${esc(W('fixed'))}</span></label></div>
      <div class="two"><label>${esc(W('value'))}<input name="value" type="number" min="0.01" step="any" required inputmode="decimal"></label><label>${esc(W('minTotal'))}<input name="min_total" type="number" min="0" step="any" inputmode="decimal"></label>
      <label>${esc(W('ends'))}<input name="ends_at" type="date"></label><label>${esc(W('maxUses'))}<input name="max_uses" type="number" min="1" step="1" inputmode="numeric"></label></div><button class="btn primary" type="submit">${esc(W('save'))}</button></form>
    ${d.promos.length ? d.promos.map(c => `<div class="card row between"><span class="grow"><b>${esc(c.code)}</b> <span class="badge ${c.active ? 'ok' : ''}">${c.active ? (c.kind === 'percent' ? `−${c.value}%` : '−' + esc(birr(c.value))) : esc(W('off'))}</span>
      <span class="small muted" style="display:block">${c.uses}${c.max_uses ? '/' + c.max_uses : ''} ${esc(W('used'))}${c.min_total ? ` · ≥ ${esc(birr(c.min_total))}` : ''}${c.ends_at ? ` · → ${esc(formatEth(toEthiopian(new Date(c.ends_at)), new Date(c.ends_at).getDay(), getLang()))}` : ''}</span></span>
      <button class="btn inline" type="button" data-action="promo-toggle" data-id="${esc(c.code)}">${esc(W(c.active ? 'turnOff' : 'turnOn'))}</button></div>`).join('') : `<p class="muted small">${esc(W('noCodes'))}</p>`}`;
}
const customers = (_api, d) => (d.customers.length ? `<p class="small muted">${esc(W('privacy'))}</p><div class="stack">${d.customers.map(c => `<div class="card row between"><span class="grow"><b>${esc(c.name || c.phone)}</b><span class="small muted" style="display:block">${c.visits} ${esc(W('visits'))} · ${esc(when(c.last_at))}${c.points ? ` · ${c.points} ${esc(W('points'))}` : ''}</span></span><b>${esc(birr(c.spent))}</b><a class="btn inline" href="tel:${esc(c.phone)}" aria-label="${esc(W('call'))} ${esc(c.name || c.phone)}">${icon('phone')}</a></div>`).join('')}</div>` : empty(W('noCustomers'), 'user'));
const gap = c => { const x = core.r2(c.counted - c.expected); return x === 0 ? `<span class="badge ok">${esc(W('exact'))}</span>` : `<span class="badge ${x < 0 ? 'danger' : 'warn'}">${esc(birr(Math.abs(x)))} ${esc(W(x < 0 ? 'short' : 'over'))}</span>`; };
// the shift report: since the last close (or the start of today), by cashier and by way of paying
const zRows = (o, pre = '') => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<dt>${esc(pre ? W(pre + k) : k)}</dt><dd>${esc(birr(v))}</dd>`).join('');
export function zReport(z) {
  return `<dl class="sums"><dt>${esc(W('gross'))} · ${z.count}</dt><dd>${esc(birr(z.sales))}</dd>${z.refunds ? `<dt>${esc(W('refunds'))} · ${z.nRefunds}</dt><dd>−${esc(birr(z.refunds))}</dd>` : ''}<dt class="t">${esc(W('net'))}</dt><dd class="t">${esc(birr(z.net))}</dd></dl>
    ${z.count || z.refunds ? `<div class="two z-split"><div><b class="small">${esc(W('byCashier'))}</b><dl class="sums">${zRows(z.byCashier)}</dl></div><div><b class="small">${esc(W('byMethod'))}</b><dl class="sums">${zRows(z.byMethod, 'pm_')}</dl></div></div>` : `<p class="small muted">${esc(W('noShiftSales'))}</p>`}`;
}
const shiftLabels = () => ({ online: W('ch_online'), unknown: W('unknownCashier') });
// the server names sales without a cashier 'online' or '—'; show them in the reader's words
const relabel = z => { const L = shiftLabels(), by = {}; for (const [k, v] of Object.entries(z.byCashier ?? {})) { const n = k === 'online' ? L.online : k === '—' ? L.unknown : k; by[n] = core.r2((by[n] ?? 0) + v); } return { ...z, byCashier: by }; };
function cash(_api, d) {
  // the live server sends the open shift whole (a cashier's order list holds only the last day); the sample data works it out here
  const since = d.open_shift?.from ?? d.shifts?.[0]?.to ?? core.dayStart(), z = d.open_shift ? relabel(d.open_shift) : core.shiftReport(d.orders, since, Date.now(), shiftLabels());
  return `<section class="card stack"><div class="row between"><b>${esc(W('shift'))}</b><span class="small muted">${esc(W('shiftSince'))} ${esc(when(since))}</span></div>${zReport(z)}
    <form class="stack" data-form="shift-close"><div class="row between"><b>${esc(W('expected'))}</b><b class="big-price">${esc(birr(z.expected))}</b></div><p class="small muted">${esc(W('closeHint'))}</p>
      <label>${esc(W('counted'))}<input name="counted" type="number" min="0" step="any" required inputmode="decimal"></label><label>${esc(W('note'))}<input name="note" type="text" maxlength="300"></label><button class="btn primary" type="submit">${esc(W('closeShift'))}</button></form></section>
  <details class="card flat"><summary>${esc(W('countNow'))}</summary><form class="stack" style="margin-top:12px" data-form="cash-count"><p class="small muted">${esc(W('sinceLast'))}</p><div class="row between"><b>${esc(W('expected'))}</b><b>${esc(birr(d.expected_cash))}</b></div>
    <label>${esc(W('counted'))}<input name="counted" type="number" min="0" step="any" required inputmode="decimal"></label><label>${esc(W('note'))}<input name="note" type="text" maxlength="300"></label><button class="btn" type="submit">${esc(W('countNow'))}</button></form></details>
  ${d.shifts?.length ? `<section class="stack"><h2 class="rubric">${esc(W('pastShifts'))}</h2>${d.shifts.slice(0, 20).map(x => `<details class="card flat"><summary><span class="grow">${esc(when(x.to))} · ${esc(birr(x.net))}</span> ${gap({ counted: x.counted, expected: x.expected })}</summary><div class="stack" style="margin-top:10px">${zReport(x)}<p class="small muted">${esc(W('expected'))}: ${esc(birr(x.expected))} · ${esc(W('counted'))}: ${esc(birr(x.counted))}${x.by ? ` · ${esc(W('closedBy'))} ${esc(x.by)}` : ''}${x.note ? ` · “${esc(x.note)}”` : ''}</p></div></details>`).join('')}</section>` : ''}
  ${d.counts.length ? `<section class="stack"><h2 class="rubric">${esc(W('pastCounts'))}</h2>${d.counts.map(c => `<div class="card row between"><span class="grow">${esc(when(c.created_at))}${c.note ? `<span class="small muted" style="display:block">${esc(c.note)}</span>` : ''}</span><span>${esc(birr(c.counted))}</span>${gap(c)}</div>`).join('')}</section>` : ''}`;
}
const staff = (_api, d) => `<form class="card stack" data-form="staff"><b>${esc(W('addStaff'))}</b><label>${esc(W('tgName'))}<input name="username" type="text" required minlength="4" maxlength="33" placeholder="@name" autocapitalize="none" autocomplete="off"></label>
    <div class="pills">${['cashier', 'manager'].map((r, i) => `<label><input type="radio" name="role" value="${r}" ${i ? '' : 'checked'}><span>${esc(W('r_' + r))}</span></label>`).join('')}</div><p class="small muted">${esc(W('roleHint'))}</p><button class="btn primary" type="submit">${esc(W('addStaff'))}</button></form>
  ${d.staff.length ? d.staff.map(m => `<div class="card row between"><span class="grow"><b>${esc(m.name)}</b><span class="small muted" style="display:block">@${esc(m.username)} · ${esc(W('r_' + m.role))}</span></span><button class="btn inline" type="button" data-action="staff-remove" data-id="${esc(m.username)}">${esc(W('remove'))}</button></div>`).join('') : `<p class="muted small">${esc(W('noStaff'))}</p>`}`;

// ---------- routes: views.js asks here first; '<!--signin-->' is replaced by the sign-in screen ----------
export async function shopRoute(name, arg, q, api) {
  const R = { shops: ['home', () => shopsScreen(api, q)], shop: ['home', () => shopScreen(api, arg)], item: ['home', () => itemScreen(api, arg)], cart: ['home', () => cartScreen(api)],
    orders: ['deals', () => ordersScreen(api)], order: ['deals', () => orderScreen(api, arg)], myshop: ['me', () => myShopScreen(api, arg, q)], till: ['me', () => tillScreen(api)] }[name];
  return R && api.shops ? { html: await R[1](), tab: R[0] } : null;
}

// ---------- forms and buttons ----------
const on = (f, k) => !!f.elements[k]?.checked || f.elements[k]?.value === 'on' && f.elements[k]?.type === 'hidden';
const val = (f, k) => f.elements[k]?.value?.trim?.() ?? '';
const sure = msg => typeof globalThis.confirm !== 'function' || globalThis.confirm(msg);
const checkedDays = f => { const x = f.elements.h_day; return x ? (x.length != null ? [...x] : [x]).filter(c => c.checked).map(c => Number(c.value)) : []; };

export const shopForms = {
  'shop-search': async (f, { go }) => go(`#/shops?q=${encodeURIComponent(val(f, 'q'))}`),
  'cart-promo': async (f, { api, toast, route }) => {
    const c = getCart(), shop = f.dataset.shop, code = val(f, 'code');
    if (!code) { delete c.promos[shop]; setCart(c); return route(); }
    const p = await api.checkPromo(shop, code, Number(f.dataset.sub));
    if (p.problem) { delete c.promos[shop]; setCart(c); return toast(problemText(p.problem, p.min_total), true); }
    c.promos[shop] = { code: p.code, kind: p.kind, value: p.value, min_total: p.min_total, active: true }; setCart(c); route();
  },
  checkout: async (f, { api, toast, go, route }) => {
    const cart = getCart(), { groups } = await priceCart(api, cart), bad = []; let last = null, sent = 0;
    for (const g of groups) {
      const body = { shop: g.s.handle, items: g.lines.map(l => ({ id: l.id, ...(l.v ? { v: l.v } : {}), qty: l.qty })), promo: g.promo && !g.tot.problem ? g.promo.code : null, fulfil: g.fulfil, pay_method: g.pay,
        name: val(f, 'name'), phone: val(f, 'phone'), address: val(f, 'address'), note: val(f, 'note'), expect_total: g.tot.total };
      // the same order keeps the same id, so pressing again after a lost connection does not order twice
      const key = JSON.stringify(body), old = cart.sent[g.s.handle];
      const client_id = old?.key === key ? old.id : core.uuid();
      cart.sent[g.s.handle] = { key, id: client_id }; setCart(cart);
      try {
        last = await api.placeOrder({ ...body, client_id }); sent++;
        cart.lines = cart.lines.filter(l => l.shop !== g.s.handle); delete cart.promos[g.s.handle]; delete cart.sent[g.s.handle]; delete cart.opts[g.s.handle]; setCart(cart);
      } catch (e) { bad.push(`${g.s.name}: ${sayError(e.message)}`); }
    }
    if (bad.length) { toast(`${W('someFailed')} ${bad.join('; ')}`, true); return route(); }
    toast(W('ordered')); go(sent === 1 ? `#/order/${last}` : '#/orders');
  },
  'order-done': async (f, { api, toast, route }) => {
    const r = await api.setOrder(f.dataset.id, 'done', val(f, 'code'));
    if (r !== 'ok') throw new Error(W(r === 'locked' ? 'locked' : 'wrongCode'));
    toast(W('st_done') + ' ✓'); globalThis.document?.activeElement?.blur?.(); route();
  },
  shop: async (f, { api, toast, go }) => {
    const o = Object.fromEntries(['name', 'handle', 'tagline', 'color', 'city', 'area', 'phone', 'delivery_fee', 'free_over', 'pay_note', 'points_per_100', 'point_value'].map(k => [k, val(f, k)]));
    if (!core.handleOk(o.handle)) throw new Error(W('addrBad'));
    if (o.phone && !core.phoneKey(o.phone)) throw new Error('enter a valid phone number');
    for (const k of ['open', 'delivers', 'pickup']) o[k] = on(f, k);
    if (!o.delivers && !o.pickup) throw new Error('choose delivery or pickup');
    const hrs = core.cleanHours({ open: val(f, 'h_open'), close: val(f, 'h_close'), days: checkedDays(f) });
    if (hrs.problem) throw new Error(W(hrs.problem));
    o.hours = hrs.hours;
    await api.saveShop(o); toast(W('saved')); go('#/myshop');
  },
  product: async (f, { api, toast, go }) => {
    const o = Object.fromEntries(['name', 'price', 'was_price', 'cost', 'stock', 'low_at', 'sku', 'category', 'description'].map(k => [k, val(f, k)]));
    o.published = on(f, 'published'); if (f.dataset.id) o.id = f.dataset.id;
    const rows = Array.from({ length: Number(f.dataset.rows) || 0 }, (_, i) => ({ id: val(f, `v_id_${i}`), name: val(f, `v_name_${i}`), stock: val(f, `v_stock_${i}`), price: val(f, `v_price_${i}`) }));
    const vs = core.cleanVariants(rows); if (vs.problem) throw new Error(W(vs.problem));
    o.variants = vs.list;
    const file = f.elements.photo?.files?.[0]; if (file) checkPhotos([file]);
    await api.saveProduct(o, file ? await shrink(file, 900) : null); toast(W('saved')); go('#/myshop/products');
  },
  restock: async (f, { api, toast, route }) => { await api.changeProduct(f.dataset.id, { restock: Math.round(Number(val(f, 'qty'))) }); toast(W('saved')); globalThis.document?.activeElement?.blur?.(); route(); },
  promo: async (f, { api, toast, route }) => {
    const ends = val(f, 'ends_at');
    await api.savePromo({ code: core.codeKey(val(f, 'code')), kind: f.elements.kind.value, value: val(f, 'value'), min_total: val(f, 'min_total'), max_uses: val(f, 'max_uses'), ends_at: ends ? new Date(`${ends}T23:59:59+03:00`).toISOString() : '', active: true });
    toast(W('saved')); route();
  },
  review: async (f, { api, toast, route }) => {
    const stars = Number(f.elements.stars?.value), text = val(f, 'text'), problem = core.reviewProblem(stars, text);
    if (problem) throw new Error(W(problem));
    await api.reviewOrder(f.dataset.id, stars, text); toast(W('rvThanks')); route();
  },
  return: async (f, { api, toast, route }) => {
    const names = f.elements[Symbol.iterator] ? [...f.elements].map(e => e.name) : Object.keys(f.elements);
    const picks = names.filter(k => /^r_\d+$/.test(k ?? '')).map(k => ({ i: Number(k.slice(2)), qty: Math.round(Number(val(f, k)) || 0) })).filter(x => x.qty > 0);
    if (!picks.length) throw new Error(W('rtNone'));
    if (!sure(W('sureReturn'))) return;
    const amount = await api.returnItems(f.dataset.id, picks, f.elements.method.value);
    toast(`${birr(amount)} ${W('refunded')}`); route();
  },
  adjust: async (f, { api, toast, route }) => {
    const raw = val(f, 'n'), n = raw === '' ? NaN : Number(raw), reason = f.elements.reason?.value;
    const r = await api.adjustStock(f.dataset.id, { reason, n, v: val(f, 'v') || null, note: val(f, 'note') });
    toast(`${W('saved')} · ${W('nowIn')} ${r.stock}`); globalThis.document?.activeElement?.blur?.(); route();
  },
  'shift-close': async (f, { api, toast, route }) => {
    const z = await api.closeShift(Number(val(f, 'counted')), val(f, 'note')), x = core.r2(z.counted - z.expected);
    toast(`${W('shiftClosed')} · ${x ? `${birr(Math.abs(x))} ${W(x < 0 ? 'short' : 'over')}` : W('exact')}`); route();
  },
  'cash-count': async (f, { api, toast, route }) => { const r = await api.countCash(Number(val(f, 'counted')), val(f, 'note')), x = core.r2(r.counted - r.expected); toast(x ? `${birr(Math.abs(x))} ${W(x < 0 ? 'short' : 'over')}` : W('exact')); route(); },
  staff: async (f, { api, toast, route }) => { await api.setStaff(val(f, 'username'), f.elements.role.value); toast(W('saved')); route(); },
  'shop-helper': async (f, { api }) => { const d = await api.myShop(); f.closest('.helper').querySelector('[data-helper-answer]').innerHTML = helperAnswer(core.understand(val(f, 'text'), d.products), d); },
};
export const shopActions = {
  'cart-add': async (id, el, { api, toast, route, flyToCart }) => {
    const [p] = await api.shopProducts({ ids: [id] });
    if (!p || core.isOut(p)) throw new Error(W('out'));
    const v = core.hasVariants(p) ? el.closest?.('.item-page')?.querySelector?.('input[name="variant"]:checked')?.value ?? el.dataset?.v ?? null : null;
    if (core.hasVariants(p) && !core.variantOf(p, v)) throw new Error(W('vPick'));
    const c = getCart(), had = core.cartCount(c.lines); c.lines = core.cartAdd(c.lines, p, 1, v); setCart(c);
    note('cart', { id: p.id, category: p.category, title: p.name, price: p.price, direction: 'offer' });      // it is in the cart now: no need to suggest it, but more of its kind may help
    const more = core.cartCount(c.lines) > had; if (more) flyToCart?.(el);
    toast(more ? W('added') : `${W('onlyLeft')} ${core.stockOf(p, v)}`);
    const n = inCart(id); if (el.classList.contains('padd')) el.innerHTML = `<b>${n}</b>`; else route();
  },
  'cart-qty': async (key, el, { route }) => { const c = getCart(); c.lines = c.lines.map(l => (core.lineKey(l) === key ? { ...l, qty: l.qty + Number(el.dataset.d) } : l)).filter(l => l.qty > 0); setCart(c); route(true); },
  // a finished order back into the cart, at today's prices and stock
  'order-again': async (id, _el, { api, toast, go }) => {
    const o = await api.shopOrder(id); if (!o) throw new Error(W('againNone'));
    const ids = [...new Set(o.items.map(i => i.product_id).filter(Boolean))], ps = ids.length ? await api.shopProducts({ ids }) : [];
    const { add, missing } = core.againLines(o, ps);
    if (!add.length) throw new Error(W('againNone'));
    const c = getCart(); for (const x of add) c.lines = core.cartAdd(c.lines, x.p, x.qty, x.v); setCart(c);
    toast(missing ? W('againSome') : W('added')); go('#/cart');
  },
  'sales-csv': async (_id, _el, { api }) => {
    const d = await api.myShop(), head = ['cs_number', 'cs_date', 'cs_channel', 'cs_status', 'cashierT', 'cs_buyer', 'cs_items', 'subtotal', 'discount', 'cs_delivery', 'total', 'cs_refunded', 'net', 'cs_paid'].map(W);
    const csv = core.salesCsv(d.orders, { head, label: W }), at = core.dayKey(Date.now());
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));      // the mark at the start tells Excel the file is UTF-8, so Amharic shows
    a.download = `${d.shop.handle}-sales-${at}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  },
  'order-step': async (id, el, { api, route }) => { await api.setOrder(id, el.dataset.to); route(); },
  'order-paid': async (id, _el, { api, route }) => { await api.orderPaid(id); route(); },
  'order-void': async (id, el, { api, route }) => { if (sure(W(el.dataset.till ? 'sureVoid' : 'sureCancel'))) { await api.setOrder(id, 'cancelled'); route(); } },
  'order-cancel': async (id, _el, { api, route }) => { if (sure(W('sureCancel'))) { await api.buyerOrder(id, 'cancel'); route(); } },
  'order-got': async (id, _el, { api, route }) => { if (sure(W('sureGot'))) { await api.buyerOrder(id, 'received'); route(); } },
  'shop-sample': async (_id, _el, { api, route }) => { await api.sampleShop(); route(); },
  'product-archive': async (id, _el, { api, go }) => { if (sure(W('sureArchive'))) { await api.changeProduct(id, { archived: true }); go('#/myshop/products'); } },
  'promo-toggle': async (code, _el, { api, route }) => { const c = (await api.myShop()).promos.find(x => x.code === code); await api.savePromo({ code: c.code, kind: c.kind, value: c.value, min_total: c.min_total, ends_at: c.ends_at, max_uses: c.max_uses, active: !c.active }); route(); },
  'staff-remove': async (u, _el, { api, route }) => { await api.setStaff(u, null); route(); },
  'helper-try': async (_id, el) => { const f = el.closest('.helper').querySelector('form'); f.elements.text.value = el.textContent; f.requestSubmit(); },
  'helper-no': async (_id, el) => { el.closest('[data-helper-answer]').innerHTML = ''; },
  'helper-do': async (_id, el, { api, toast, route }) => {
    const c = JSON.parse(el.dataset.cmd);
    if (c.kind === 'add') await api.saveProduct({ name: c.name, price: c.price, stock: c.stock ?? '', low_at: 3, published: true });
    if (c.kind === 'restock') await api.changeProduct(c.id, { restock: c.qty });
    if (c.kind === 'price') await api.changeProduct(c.id, { price: c.price });
    toast(W('saved')); route();
  },
  'print-receipt': async () => printOnly('receipt'),
  'print-sign': async () => printOnly('sign'),
};
export function printOnly(what) {
  document.body.dataset.print = what;
  addEventListener('afterprint', () => { delete document.body.dataset.print; }, { once: true });
  print();
}

let qrLib;
const loadQr = () => (qrLib ??= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/qrcode/qrcode.js'; s.onload = () => res(globalThis.qrcode); s.onerror = () => { qrLib = null; rej(new Error('QR')); }; document.head.append(s); }));
// after a screen is on the page: draw QR codes
export async function mountShop(view) {
  showCartBadge();
  const on = view.querySelector('.myshop .tabs [aria-current="true"]');      // keep the open tab in sight on a phone
  if (on) on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.offsetLeft - (on.parentElement.clientWidth - on.offsetWidth) / 2;
  for (const box of view.querySelectorAll('[data-qr]')) {
    try { const q = (await loadQr())(0, 'M'); q.addData(box.dataset.qr); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); } catch (e) { console.warn(e); box.hidden = true; }
  }
}

export function bindShop(forms, actions, ctx, doc = globalThis.document) {
  const local = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(sayError(e?.message ?? '')); } };
  for (const [k, fn] of Object.entries(shopForms)) forms[k] = local(f => fn(f, ctx));
  for (const [k, fn] of Object.entries(shopActions)) actions[k] = local((id, el) => fn(id, el, ctx));
  bindTill(forms, actions, ctx, local);
  doc?.addEventListener?.('change', e => {
    const k = e.target?.dataset?.cartOpt; if (!k) return;
    const c = getCart(), s = e.target.dataset.shop; c.opts[s] = { ...c.opts[s], [k]: e.target.value }; setCart(c); e.target.blur(); ctx.route(true);
  });
  let timer;
  doc?.addEventListener?.('input', e => {
    const x = e.target;
    if (x.matches?.('[data-who]')) { const c = getCart(); c.who[x.name] = x.value; setCart(c); }
    if (x.matches?.('[data-handle]')) x.dataset.touched = '1';
    if (x.matches?.('[data-shop-name], [data-handle]')) {
      const h = x.form.elements.handle, note = x.form.querySelector('[data-handle-note]');
      if (!h.dataset.touched) h.value = core.handleFrom(x.form.elements.name.value);
      clearTimeout(timer);
      const v = h.value.trim();
      if (!core.handleOk(v)) { note.textContent = W('addrBad'); return; }
      timer = setTimeout(async () => { const free = await ctx.api.handleFree(v).catch(() => null); if (h.value.trim() === v && free != null) note.textContent = free ? `${W('addrFree')} · …?r=shop/${v}` : W('addrTaken'); }, 350);
    }
  });
}
