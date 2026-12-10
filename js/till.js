// The counter till. It must keep selling when the internet drops, so:
//   - the shop's products are kept on the phone after the first load;
//   - every sale first goes into a queue on the phone, then to the server;
//   - each sale carries its own id, so sending it twice records it once.
import { esc, birr } from './i18n.js?v=25b9bb410e';
import { icon } from './icons.js?v=25b9bb410e';
import { art, artName, paint as colour } from './art.js?v=25b9bb410e';
import { W, sayError } from './shop-text.js?v=25b9bb410e';
import { receipt } from './receipt.js?v=25b9bb410e';
import { tillTotals, pointsFor, phoneKey, uuid, isOut, r2, PAY } from './shop-core.js?v=25b9bb410e';

const CACHE = 'nekir_till_cache', QUEUE = 'nekir_till_queue';
const mem = {};
const read = k => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? mem[k] ?? null; } catch { return mem[k] ?? null; } };
// false when the phone could not keep it: the seller must know, because a sale held only in memory is lost on reload
const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

const fresh = () => ({ lines: [], off: 0, phone: '', cust: null, usePoints: false, method: 'cash', received: '', q: '', done: null });
let T = fresh(), D = null, offline = false;
export const tillState = () => T;                         // for tests
export const queue = () => read(QUEUE) ?? [];
const isNetwork = e => globalThis.navigator?.onLine === false || /fetch|network|load failed|timeout|connection/i.test(e?.message ?? '');

const totals = () => tillTotals({ lines: T.lines, off: T.off, points: T.usePoints ? T.cust?.points ?? 0 : 0, pointValue: D.shop.points_per_100 > 0 ? D.shop.point_value : 0 });
const takeStock = lines => { for (const l of lines) { const p = D.products.find(x => x.id === l.id); if (p && p.stock != null) p.stock -= l.qty; } };

export async function tillScreen(api) {
  const me = await api.me().catch(() => null);
  try {
    if (!me && globalThis.navigator?.onLine !== false) return '<!--signin-->';
    const d = await api.myShop();
    if (!d) return `<div class="stack"><h1>${esc(W('till'))}</h1><p class="muted">${esc(W('start2'))}</p><a class="btn primary" href="#/myshop">${esc(W('openYours'))}</a></div>`;
    D = { role: d.role, shop: d.shop, products: d.products.map(({ cost, ...p }) => p) };
    offline = false;
    for (const s of queue()) if (s.shop_id === D.shop.id) takeStock(s.items);     // sold, but the server does not know yet
    write(CACHE, D);
  } catch (e) {
    const kept = read(CACHE);
    if (!isNetwork(e) || !kept) throw e;
    D = kept; offline = true;
  }
  flush(api).then(changed => { if (changed) paint(); });
  return `<div class="stack till" data-tint="${esc(D.shop.color)}"><div class="row between"><h1>${esc(W('till'))}</h1>${D.role === 'cashier' ? `<a class="btn inline" href="#/myshop/orders">${esc(W('orders'))}</a>` : `<a class="btn inline" href="#/myshop">${esc(W('myShop'))}</a>`}</div><div data-till>${tillBody()}</div></div>`;
}

export function tillBody() {
  if (T.done) return `<div class="card stack done-sale">${status()}${receipt(T.done, D.shop)}
    ${T.done.cash_received > T.done.total ? `<p class="change">${esc(W('change'))} <b>${esc(birr(r2(T.done.cash_received - T.done.total)))}</b></p>` : ''}
    <button class="btn primary" type="button" data-action="till-new">${esc(W('newSale'))}</button><button class="btn" type="button" data-action="print-receipt">${esc(W('print'))}</button></div>`;
  const x = totals(), change = r2(Number(T.received || 0) - x.total);
  return `${status()}<div class="till-grid"><section class="stack">
      <form class="row" data-form="till-find"><input class="grow" name="q" type="search" autocomplete="off" placeholder="${esc(W('tillFind'))}" aria-label="${esc(W('tillFind'))}" value="${esc(T.q)}" data-till-q>${'BarcodeDetector' in globalThis ? `<button class="btn inline" type="button" data-action="till-scan">${esc(W('scan'))}</button>` : ''}</form>
      <div class="scan-box" data-scan hidden></div><div class="tkeys" data-till-keys>${keys()}</div>
      <details class="card flat"><summary>+ ${esc(W('otherItem'))}</summary><form class="row" style="margin-top:10px" data-form="till-other"><input class="grow" name="name" type="text" maxlength="120" required placeholder="${esc(W('pName'))}" aria-label="${esc(W('pName'))}"><input name="price" type="number" min="0" step="any" required inputmode="decimal" placeholder="${esc(W('price'))}" aria-label="${esc(W('price'))}" style="max-width:120px"><button class="btn inline" type="submit">+</button></form></details></section>
    <section class="card stack ticket">${T.lines.length ? T.lines.map((l, i) => `<div class="cline"><div class="grow">${esc(l.name)}<div class="small muted">${esc(birr(l.price))}</div></div><div class="stepper"><button type="button" data-action="till-qty" data-id="${i}" data-d="-1" aria-label="−1 ${esc(l.name)}">−</button><b>${l.qty}</b><button type="button" data-action="till-qty" data-id="${i}" data-d="1" aria-label="+1 ${esc(l.name)}">+</button></div><b class="cprice">${esc(birr(r2(l.price * l.qty)))}</b></div>`).join('') : `<p class="muted center">${esc(W('tillEmpty'))}</p>`}
      ${T.lines.length ? `<label>${esc(W('discount'))}<input type="number" min="0" step="any" inputmode="decimal" value="${T.off || ''}" data-till-set="off"></label>
      ${D.shop.points_per_100 > 0 ? `<form class="row" data-form="till-cust"><input class="grow" name="phone" type="tel" inputmode="tel" value="${esc(T.phone)}" placeholder="${esc(W('custPhone'))}" aria-label="${esc(W('custPhone'))}"><button class="btn inline" type="submit">✓</button></form>
        ${T.phone ? `<p class="small">${T.cust ? `<b>${esc(T.cust.name || T.phone)}</b> · ${T.cust.points} ${esc(W('hasPoints'))}` : esc(W('newCust'))}</p>${T.cust?.points && !offline ? `<label class="check"><input type="checkbox" data-till-set="usePoints" ${T.usePoints ? 'checked' : ''}> ${esc(W('usePoints'))} (−${esc(birr(tillTotals({ lines: T.lines, off: T.off, points: T.cust.points, pointValue: D.shop.point_value }).pointsOff))})</label>` : ''}` : ''}` : ''}
      <div class="pills">${PAY.map(m => `<label><input type="radio" name="till_method" value="${m}" data-till-set="method" ${T.method === m ? 'checked' : ''}><span>${esc(W('pm_' + m))}</span></label>`).join('')}</div>
      <div class="row between"><b>${esc(W('total'))}</b><b class="big-price" data-till-total>${esc(birr(x.total))}</b></div>
      ${T.method === 'cash' ? `<label>${esc(W('received'))}<input type="number" min="0" step="any" inputmode="decimal" value="${esc(T.received)}" data-till-set="received"></label><div class="chips">${notes(x.total).map(n => `<button class="tab" type="button" data-action="till-note" data-id="${n}">${esc(birr(n))}</button>`).join('')}</div>
        <p class="change" data-till-change ${T.received === '' || change < 0 ? 'hidden' : ''}>${esc(W('change'))} <b>${esc(birr(change))}</b></p>` : ''}
      <button class="btn primary" type="button" data-action="till-charge">${esc(W('charge'))} · <span data-till-total>${esc(birr(x.total))}</span></button><button class="btn ghost" type="button" data-action="till-new">${esc(W('clear'))}</button>` : ''}</section></div>`;
}
// the notes a customer is likely to hand over
export const notes = total => [...new Set([total, ...[50, 100, 200, 500, 1000].map(n => Math.ceil(total / n) * n)])].filter(n => n >= total && n > 0).sort((a, b) => a - b).slice(0, 4);
const keys = () => {
  const k = T.q.trim().toLowerCase(), list = D.products.filter(p => !p.archived && (!k || p.name.toLowerCase().includes(k) || p.sku?.toLowerCase().startsWith(k))).slice(0, 60);
  return list.map(p => `<button class="tkey ${isOut(p) ? 'low' : ''}" type="button" data-action="till-add" data-paint="${colour(p.name)}" data-id="${esc(p.id)}">${art(artName({ title: p.name, category: p.category ?? '' }))}<b>${esc(p.name)}</b><span>${esc(birr(p.price))}</span>${p.stock != null ? `<small>${p.stock}</small>` : ''}</button>`).join('') || `<p class="muted small">${esc(W('noProducts'))}</p>`;
};
const status = () => {
  const mine = queue().filter(s => s.shop_id === D.shop.id), bad = mine.filter(s => s.err), wait = mine.length - bad.length;
  return `${offline || globalThis.navigator?.onLine === false ? `<p class="banner">${esc(W('offline'))}</p>` : ''}${wait ? `<p class="banner">${wait} ${esc(W('waiting'))}</p>` : ''}
    ${bad.map(s => `<div class="banner"><span>${esc(W('notSaved'))} ${esc(birr(s.shown.total))} — ${esc(sayError(s.err))}</span><button class="btn inline" type="button" data-action="till-retry" data-id="${esc(s.client_id)}">${esc(W('tryAgain'))}</button><button class="btn ghost inline" type="button" data-action="till-discard" data-id="${esc(s.client_id)}">${esc(W('discard'))}</button></div>`).join('')}`;
};
function paint() { const box = globalThis.document?.querySelector?.('[data-till]'); if (box) box.innerHTML = tillBody(); }

// Send waiting sales, oldest first. A lost connection stops the run; a refused sale is kept and shown, never dropped.
let running = null;
export function flush(api) { return (running ??= run(api).finally(() => { running = null; })); }
async function run(api) {
  let changed = false;
  for (const s of queue()) {
    if (s.err || s.shop_id !== D?.shop.id) continue;
    const { shop_id, shown, err, ...body } = s;
    try { await api.tillSale(body); write(QUEUE, queue().filter(x => x.client_id !== s.client_id)); changed = true; }
    catch (e) {
      if (isNetwork(e)) { offline = true; break; }
      write(QUEUE, queue().map(x => (x.client_id === s.client_id ? { ...x, err: e.message || 'error' } : x))); changed = true;
    }
  }
  return changed;
}
export function addLine(p) {
  const l = p.id && T.lines.find(x => x.id === p.id);
  if (l) l.qty++; else T.lines.push({ id: p.id ?? null, name: p.name, price: Number(p.price), qty: 1 });
}
const bySku = code => D.products.find(p => p.sku && p.sku.toLowerCase() === String(code).trim().toLowerCase());

export async function charge(api) {
  const x = totals();
  if (!T.lines.length) throw new Error(W('tillEmpty'));
  if (T.method === 'cash' && T.received !== '' && Number(T.received) < x.total) throw new Error(W('tooLittle'));
  const at = new Date().toISOString(), phone = phoneKey(T.phone), received = T.method === 'cash' ? Number(T.received || x.total) : null;
  const shown = { items: T.lines.map(l => ({ ...l })), subtotal: x.subtotal, discount: x.discount, total: x.total, pay_method: T.method, cash_received: received, points_earned: phone ? pointsFor(D.shop, x.total) : 0, created_at: at };
  const kept = write(QUEUE, [...queue(), { client_id: uuid(), shop_id: D.shop.id, at, items: T.lines, off: x.discount, points: x.pointsUsed, pay_method: T.method, cash_received: received, phone: phone ?? '', name: T.cust?.name ?? '', shown }]);
  takeStock(T.lines); write(CACHE, D);
  T = { ...fresh(), done: shown };
  await flush(api);
  if (!kept && queue().length) throw new Error('This phone has no room to keep the sale. Stay on this page until the internet is back.');
}

export function bindTill(forms, actions, ctx, local) {
  const f = (k, fn) => { forms[k] = local(fn); }, a = (k, fn) => { actions[k] = local(fn); };
  f('till-find', async form => {                          // Enter, or a hand scanner that types the code and presses Enter
    const p = bySku(form.elements.q.value) ?? null;
    if (p) { addLine(p); T.q = ''; paint(); document.querySelector('[data-till-q]')?.focus(); } else if (/^\d{4,}$/.test(form.elements.q.value.trim())) throw new Error(W('notFound'));
  });
  f('till-other', async form => { addLine({ name: form.elements.name.value.trim(), price: form.elements.price.value }); paint(); });
  f('till-cust', async form => {
    const v = form.elements.phone.value;
    if (v && !phoneKey(v)) throw new Error('enter a valid phone number');
    T.phone = v ? phoneKey(v) : ''; T.usePoints = false;
    T.cust = v ? await ctx.api.tillCustomer(T.phone).catch(e => { if (isNetwork(e)) return null; throw e; }) : null; paint();
  });
  a('till-add', async id => { const p = D.products.find(x => x.id === id); if (p) { addLine(p); paint(); } });
  a('till-qty', async (i, el) => { const l = T.lines[i]; if (l) { l.qty += Number(el.dataset.d); T.lines = T.lines.filter(x => x.qty > 0); paint(); } });
  a('till-note', async n => { T.received = n; paint(); });
  a('till-new', async () => { T = fresh(); paint(); });
  a('till-charge', async () => { try { await charge(ctx.api); } finally { paint(); } globalThis.scrollTo?.(0, 0); });
  a('till-retry', async id => { write(QUEUE, queue().map(s => (s.client_id === id ? { ...s, err: undefined } : s))); await flush(ctx.api); paint(); });
  a('till-discard', async id => { if (confirm(W('sureDiscard'))) { write(QUEUE, queue().filter(s => s.client_id !== id)); ctx.route(); } });
  a('till-scan', scan);
  const doc = globalThis.document;
  doc?.addEventListener?.('input', e => {
    const x = e.target;
    if (x.matches?.('[data-till-q]')) { T.q = x.value; document.querySelector('[data-till-keys]').innerHTML = keys(); }
    const k = x.dataset?.tillSet;
    if (k === 'off' || k === 'received') {                // keep the cursor: touch only the numbers
      T[k] = k === 'off' ? Number(x.value) || 0 : x.value;
      const tot = totals().total, ch = document.querySelector('[data-till-change]');
      for (const el of document.querySelectorAll('[data-till-total]')) el.textContent = birr(tot);
      if (ch) { const c = r2(Number(T.received || 0) - tot); ch.hidden = T.received === '' || c < 0; ch.querySelector('b').textContent = birr(c); }
    }
  });
  doc?.addEventListener?.('change', e => {
    const k = e.target.dataset?.tillSet;
    if (k === 'method') { T.method = e.target.value; paint(); }
    if (k === 'usePoints') { T.usePoints = e.target.checked; paint(); }
    if (k === 'off') paint();
  });
  globalThis.addEventListener?.('online', () => { if (D && ctx.api) { offline = false; flush(ctx.api).then(paint); } });
  globalThis.addEventListener?.('offline', () => { if (D) paint(); });
}

// camera scanning, on phones whose browser can read barcodes by itself
async function scan() {
  const box = document.querySelector('[data-scan]');
  if (!box.hidden) { box.dispatchEvent(new Event('stop')); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { throw new Error(W('noCamera')); }
  const v = document.createElement('video'), det = new BarcodeDetector(); let live = true;
  v.playsInline = true; v.muted = true; v.srcObject = stream; box.replaceChildren(v); box.hidden = false; v.play().catch(() => {});
  const stop = () => { live = false; for (const t of stream.getTracks()) t.stop(); box.hidden = true; box.replaceChildren(); };
  box.addEventListener('stop', stop, { once: true });
  const look = async () => {
    if (!live) return;
    if (!document.contains(v)) return stop();             // the seller left the page
    const [hit] = await det.detect(v).catch(() => []);
    const p = hit && bySku(hit.rawValue);
    if (p) { stop(); addLine(p); paint(); return; }
    setTimeout(look, 250);
  };
  look();
}
