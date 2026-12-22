// Shops: storefronts, one cart for many shops, orders, and the owner's side (reports, products, codes,
// customers, staff, cash). The counter till is in till.js; the rules are in shop-core.js.
// Screens return HTML strings like views.js; all user text goes through esc().
import { esc, birr, when, pick, getLang, t } from './i18n.js?v=5d1df4fb3f';
import { accent } from './welcome.js?v=5d1df4fb3f';
import { icon } from './icons.js?v=5d1df4fb3f';
import { emptyIcon, noPhoto, small } from './pics.js?v=5d1df4fb3f';
import { CATEGORIES, catBySlug } from './categories.js?v=5d1df4fb3f';
import { toEthiopian, formatEth } from './calendar.js?v=5d1df4fb3f';
import { shrink, checkPhotos } from './photos.js?v=5d1df4fb3f';
import { W, sayError } from './shop-text.js?v=5d1df4fb3f';
import { tillScreen, bindTill } from './till.js?v=5d1df4fb3f';
import { receipt } from './receipt.js?v=5d1df4fb3f';
import { reportBox } from './report.js?v=5d1df4fb3f';
import * as core from './shop-core.js?v=5d1df4fb3f';
import { aboutGoods } from './foryou.js?v=5d1df4fb3f';
import { note } from './taste.js?v=5d1df4fb3f';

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

export function productCard(p, withShop = false) {
  const n = getCart().lines.find(l => l.id === p.id)?.qty ?? 0, sold = core.isOut(p);
  const off = p.was_price > p.price ? Math.round((1 - p.price / p.was_price) * 100) : 0;      // a real price cut, from the shop's own "was" price
  return `<article class="pcard ${sold ? 'sold' : ''}" data-morph="${esc(p.id)}"><a href="#/item/${esc(p.id)}">${tile(p)}${off >= 1 ? `<span class="psale">−${off}%</span>` : ''}<span class="pname">${esc(p.name)}</span></a>
    ${withShop ? `<a class="small muted ellipsis" href="#/shop/${esc(p.shop)}">${esc(p.shop_name)}</a>` : ''}
    <div class="prow"><span>${price(p)}</span>${sold ? `<span class="small muted">${esc(W('out'))}</span>`
      : `<button class="padd" type="button" data-action="cart-add" data-id="${esc(p.id)}" aria-label="${esc(W('addToCart'))}: ${esc(p.name)}">${n ? `<b>${n}</b>` : '+'}</button>`}</div></article>`;
}
const cover = (s, ps) => { const list = ps.filter(p => p.shop === s.handle && p.photo).slice(0, 3); return `<span class="cover n${list.length}" aria-hidden="true">${list.map(p => `<img src="${esc(small(p.photo))}" alt="" loading="lazy">`).join('') || `<span class="sign big">${esc([...s.name][0])}</span>`}</span>`; };
const shopCard = (s, ps = []) => `<a class="front" ${tint(s)} href="#/shop/${esc(s.handle)}">${cover(s, ps)}<span class="front-t"><b>${esc(s.name)}</b><span class="muted">${esc(s.tagline || [s.area, s.city].filter(Boolean).join(' · '))}</span>
  <span class="small muted">${s.level ? `<span class="ok-t">${icon('check')} ${esc(W('verified'))}</span> · ` : ''}${s.count} ${esc(W('items'))}${s.area ? ' · ' + esc(s.area) : ''}</span></span></a>`;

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
      <p class="small muted">${[s.level ? '✓ ' + W('verified') : '', s.area, s.city].filter(Boolean).map(esc).join(' · ')}</p></div></header>
    ${s.suspended ? `<p class="banner">${esc(W('suspended'))}</p>` : s.open ? '' : `<p class="banner">${esc(W('onlyYou'))}</p>`}
    <div class="row wrap"><span class="small muted ships">${esc(ships)}</span>
      ${s.phone ? `<a class="btn inline" href="tel:${esc(s.phone)}">${icon('phone')} ${esc(W('call'))}</a>` : ''}
      <button class="btn inline" type="button" data-action="share-text" data-text="${esc(s.name)}" data-link="shop/${esc(s.handle)}">${icon('share')} ${esc(W('share'))}</button>
      ${s.mine ? `<a class="btn primary inline" href="#/myshop">${esc(W('myShop'))}</a>` : ''}</div>
    ${s.products.length ? `<div class="pgrid">${s.products.map(p => productCard(p)).join('')}</div>` : empty(W('noProducts'))}${s.mine ? '' : reportBox('shop', s.id)}</div>`;
}

async function itemScreen(api, id) {
  const [p] = await api.shopProducts({ ids: [id] });
  if (!p) return `<div class="stack">${back('#/shops')}${empty(W('noProducts'))}</div>`;
  const s = await api.shopView(p.shop), n = getCart().lines.find(l => l.id === p.id)?.qty ?? 0, more = (s?.products ?? []).filter(x => x.id !== p.id).slice(0, 6);
  return `<div class="stack-lg" ${tint(s)}>${back('#/shop/' + esc(p.shop), p.shop_name)}
    <div class="item-page" ${s?.mine ? '' : aboutGoods(p)}><div class="item-pic" data-morph-hero="${esc(p.id)}">${tile(p, 'large')}</div><div class="stack"><h1>${esc(p.name)}</h1><p class="big-price">${price(p)}</p>
      ${core.isOut(p) ? `<p><span class="badge danger">${esc(W('out'))}</span></p>` : `${p.stock != null && p.stock <= 5 ? `<p class="small warn-text">${p.stock} ${esc(W('left'))}</p>` : ''}
        <button class="btn primary" type="button" data-action="cart-add" data-id="${esc(p.id)}">${icon('bag')} ${esc(W('addToCart'))}${n ? ` (${n})` : ''}</button>${n ? `<a class="btn" href="#/cart">${esc(W('cart'))} →</a>` : ''}`}
      ${p.description ? `<p style="white-space:pre-line">${esc(p.description)}</p>` : ''}<a class="card flat scard" href="#/shop/${esc(p.shop)}"><span class="sign" aria-hidden="true">${esc([...p.shop_name][0])}</span><span class="grow"><b>${esc(p.shop_name)}</b><span class="small muted">${esc([s?.area, s?.city].filter(Boolean).join(' · '))}</span></span></a></div></div>
    ${more.length ? `<section class="stack"><h2 class="rubric">${esc(W('moreFrom'))} ${esc(p.shop_name)}</h2><div class="pstrip">${more.map(x => productCard(x)).join('')}</div></section>` : ''}</div>`;
}

// The cart with today's prices: what a line costs always comes from the shop, never from the phone.
export async function priceCart(api, cart) {
  const ids = cart.lines.map(l => l.id), ps = ids.length ? await api.shopProducts({ ids }) : [];
  const lines = cart.lines.map(l => ({ l, p: ps.find(p => p.id === l.id) })).filter(x => x.p && !core.isOut(x.p))
    .map(({ l, p }) => ({ ...p, qty: p.stock == null ? l.qty : Math.min(l.qty, p.stock) }));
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
  const line = l => `<div class="cline">${tile(l, 'small')}<div class="grow"><a href="#/item/${esc(l.id)}">${esc(l.name)}</a><div class="small muted">${esc(birr(l.price))}${l.stock != null && l.qty >= l.stock ? ` · ${l.stock} ${esc(W('left'))}` : ''}</div></div>
    <div class="stepper"><button type="button" data-action="cart-qty" data-id="${esc(l.id)}" data-d="-1" aria-label="${esc(W(l.qty > 1 ? 'qty' : 'remove'))} −1">−</button><b>${l.qty}</b><button type="button" data-action="cart-qty" data-id="${esc(l.id)}" data-d="1" ${l.stock != null && l.qty >= l.stock ? 'disabled' : ''} aria-label="${esc(W('qty'))} +1">+</button></div>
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
    <div class="card stack">${o.items.map(i => `<div class="row between"><span class="grow">${i.qty} × ${esc(i.name)}</span><span>${esc(birr(i.price * i.qty))}</span></div>`).join('')}${sums({ ...o, pointsOff: core.r2(o.subtotal - o.discount + o.delivery_fee - o.total) })}
      <p class="small">${esc(W('pm_' + o.pay_method))} · <b>${esc(W(o.paid ? 'paid' : 'notPaid'))}</b></p>${boss && !o.paid && o.pay_method !== 'cash' && o.status !== 'cancelled' ? `<button class="btn" type="button" data-action="order-paid" data-id="${esc(o.id)}">${esc(W('markPaid'))}</button>` : ''}</div>
    ${o.address || o.note || (shopSide && o.phone) ? `<div class="card stack">${o.address ? `<p>${icon('pin')} ${esc(o.address)}</p>` : ''}${o.note ? `<p class="muted">“${esc(o.note)}”</p>` : ''}${shopSide && o.phone ? `<a class="btn inline" href="tel:${esc(o.phone)}">${icon('phone')} ${esc(o.phone)}</a>` : ''}</div>` : ''}
    ${!shopSide && o.shop.phone ? `<a class="btn" href="tel:${esc(o.shop.phone)}">${icon('phone')} ${esc(W('call'))} · ${esc(o.shop.name)}</a>` : ''}
    ${o.status === 'done' ? `<details class="card flat"><summary>${esc(W('receipt'))}</summary>${receipt(o, o.shop)}<button class="btn" type="button" data-action="print-receipt">${esc(W('print'))}</button></details>` : ''}
    ${!shopSide && ['ready', 'out'].includes(o.status) ? `<button class="btn" type="button" data-action="order-got" data-id="${esc(o.id)}">${esc(W('gotIt'))}</button>` : ''}
    ${(!shopSide && core.canCancel(o, false)) || (boss && live) ? `<button class="btn ghost" type="button" data-action="${shopSide ? 'order-void' : 'order-cancel'}" data-id="${esc(o.id)}">${esc(W('cancelOrder'))}</button>` : ''}
    ${boss && o.channel === 'till' && o.status === 'done' ? `<button class="btn ghost" type="button" data-action="order-void" data-till="1" data-id="${esc(o.id)}">${esc(W('voidSale'))}</button>` : ''}</div>`;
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
      <div class="card stack"><b>${esc(W('perDay'))}</b>${st.orders ? salesChart(st.days) : `<p class="muted small">${esc(W('noSales'))}</p>`}</div></section>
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
function products(_api, d) {
  return `<a class="btn primary" href="#/myshop/product">+ ${esc(W('addProduct'))}</a>${d.products.length ? `<div class="stack">${d.products.map(p => `<div class="card prod-row">${tile(p, 'small')}<a class="grow" href="#/myshop/product?id=${esc(p.id)}"><b>${esc(p.name)}</b><span class="small muted" style="display:block">${esc(birr(p.price))} · <span class="${core.isLow(p) ? 'warn-text' : ''}">${esc(stockText(p))}</span>${p.published ? '' : ' · ' + esc(W('hidden'))}</span></a>
    <form class="row" data-form="restock" data-id="${esc(p.id)}"><input name="qty" type="number" min="1" step="1" inputmode="numeric" required placeholder="+" aria-label="${esc(W('howMany'))} ${esc(p.name)}"><button class="btn inline" type="submit">${esc(W('restock'))}</button></form></div>`).join('')}</div>` : empty(W('noProducts'))}`;
}
function productForm(_api, d, q) {
  const p = d.products.find(x => x.id === q.id), v = k => esc(p?.[k] ?? ''), cats = CATEGORIES.filter(c => c.enabled && c.kind === 'goods' && c.pack !== 'tender' && !CATEGORIES.some(x => x.parent === c.slug));
  const n = (name, label, more = '') => `<label>${esc(W(label))}<input name="${name}" type="number" min="0" step="any" inputmode="decimal" value="${v(name)}" ${more}></label>`;
  return `<form class="stack-lg" data-form="product" data-id="${esc(p?.id ?? '')}"><h2>${esc(W(p ? 'editProduct' : 'addProduct'))}</h2><div class="card stack">
      <label>${esc(W('pName'))}<input name="name" type="text" required minlength="2" maxlength="120" value="${v('name')}"></label>
      <div class="two">${n('price', 'price', 'required')}${n('was_price', 'wasPrice')}</div>
      <div class="two"><label>${esc(W('stock'))}<input name="stock" type="number" step="1" inputmode="numeric" value="${v('stock')}" placeholder="${esc(W('stockHint'))}"></label><label>${esc(W('lowAt'))}<input name="low_at" type="number" min="0" step="1" inputmode="numeric" value="${esc(p?.low_at ?? 3)}"></label></div>
      <label>${esc(W('photo'))}${p?.photo ? tile(p, 'small') : ''}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <label>${esc(W('about'))}<textarea name="description" maxlength="2000">${v('description')}</textarea></label></div>
    <div class="card stack">${n('cost', 'cost')}<p class="small muted">${esc(W('costHint'))}</p><label>${esc(W('sku'))}<input name="sku" type="text" maxlength="64" autocomplete="off" value="${v('sku')}"></label>
      <label>${esc(W('category'))}<select name="category"><option value="">—</option>${cats.map(c => `<option value="${c.slug}" ${p?.category === c.slug ? 'selected' : ''}>${esc(pick(catBySlug[c.slug]))}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" name="published" ${p ? (p.published ? 'checked' : '') : 'checked'}> ${esc(W('showOnline'))}</label></div>
    <button class="btn primary" type="submit">${esc(W('save'))}</button>${p ? `<button class="btn ghost" type="button" data-action="product-archive" data-id="${esc(p.id)}">${esc(W('archive'))}</button>` : ''}</form>`;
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
const cash = (_api, d) => `<form class="card stack" data-form="cash-count"><p class="small muted">${esc(W('sinceLast'))}</p><div class="row between"><b>${esc(W('expected'))}</b><b class="big-price">${esc(birr(d.expected_cash))}</b></div>
    <label>${esc(W('counted'))}<input name="counted" type="number" min="0" step="any" required inputmode="decimal"></label><label>${esc(W('note'))}<input name="note" type="text" maxlength="300"></label><button class="btn primary" type="submit">${esc(W('countNow'))}</button></form>
  ${d.counts.length ? `<section class="stack"><h2 class="rubric">${esc(W('pastCounts'))}</h2>${d.counts.map(c => `<div class="card row between"><span class="grow">${esc(when(c.created_at))}${c.note ? `<span class="small muted" style="display:block">${esc(c.note)}</span>` : ''}</span><span>${esc(birr(c.counted))}</span>${gap(c)}</div>`).join('')}</section>` : ''}`;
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
      const body = { shop: g.s.handle, items: g.lines.map(l => ({ id: l.id, qty: l.qty })), promo: g.promo && !g.tot.problem ? g.promo.code : null, fulfil: g.fulfil, pay_method: g.pay,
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
    await api.saveShop(o); toast(W('saved')); go('#/myshop');
  },
  product: async (f, { api, toast, go }) => {
    const o = Object.fromEntries(['name', 'price', 'was_price', 'cost', 'stock', 'low_at', 'sku', 'category', 'description'].map(k => [k, val(f, k)]));
    o.published = on(f, 'published'); if (f.dataset.id) o.id = f.dataset.id;
    const file = f.elements.photo?.files?.[0]; if (file) checkPhotos([file]);
    await api.saveProduct(o, file ? await shrink(file, 900) : null); toast(W('saved')); go('#/myshop/products');
  },
  restock: async (f, { api, toast, route }) => { await api.changeProduct(f.dataset.id, { restock: Math.round(Number(val(f, 'qty'))) }); toast(W('saved')); globalThis.document?.activeElement?.blur?.(); route(); },
  promo: async (f, { api, toast, route }) => {
    const ends = val(f, 'ends_at');
    await api.savePromo({ code: core.codeKey(val(f, 'code')), kind: f.elements.kind.value, value: val(f, 'value'), min_total: val(f, 'min_total'), max_uses: val(f, 'max_uses'), ends_at: ends ? new Date(`${ends}T23:59:59+03:00`).toISOString() : '', active: true });
    toast(W('saved')); route();
  },
  'cash-count': async (f, { api, toast, route }) => { const r = await api.countCash(Number(val(f, 'counted')), val(f, 'note')), x = core.r2(r.counted - r.expected); toast(x ? `${birr(Math.abs(x))} ${W(x < 0 ? 'short' : 'over')}` : W('exact')); route(); },
  staff: async (f, { api, toast, route }) => { await api.setStaff(val(f, 'username'), f.elements.role.value); toast(W('saved')); route(); },
  'shop-helper': async (f, { api }) => { const d = await api.myShop(); f.closest('.helper').querySelector('[data-helper-answer]').innerHTML = helperAnswer(core.understand(val(f, 'text'), d.products), d); },
};
export const shopActions = {
  'cart-add': async (id, el, { api, toast, route, flyToCart }) => {
    const [p] = await api.shopProducts({ ids: [id] });
    if (!p || core.isOut(p)) throw new Error(W('out'));
    const c = getCart(), had = core.cartCount(c.lines); c.lines = core.cartAdd(c.lines, p); setCart(c);
    note('cart', { id: p.id, category: p.category, title: p.name, price: p.price, direction: 'offer' });      // it is in the cart now: no need to suggest it, but more of its kind may help
    const more = core.cartCount(c.lines) > had; if (more) flyToCart?.(el);
    toast(more ? W('added') : `${W('onlyLeft')} ${p.stock}`);
    const n = c.lines.find(l => l.id === id)?.qty; if (el.classList.contains('padd')) el.innerHTML = `<b>${n}</b>`; else route();
  },
  'cart-qty': async (id, el, { route }) => { const c = getCart(); c.lines = c.lines.map(l => (l.id === id ? { ...l, qty: l.qty + Number(el.dataset.d) } : l)).filter(l => l.qty > 0); setCart(c); route(true); },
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
