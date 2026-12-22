// Shops: the rules, with no screens and no network, so they can be tested and shared by the demo,
// the till (which must work offline) and the live app. The database repeats the ones that matter
// (supabase/migrations/0014_shops.sql): it never trusts a total worked out in the browser.

export const COLORS = ['rubric', 'indigo', 'green', 'gold', 'ink'];
export const PAY = ['cash', 'telebirr', 'bank', 'card'];
export const STATUSES = ['new', 'accepted', 'ready', 'out', 'done', 'cancelled'];
export const ROLES = ['manager', 'cashier'];
const RESERVED = ['nekir', 'admin', 'shop', 'shops', 'cart', 'order', 'orders', 'till', 'help', 'support', 'me', 'api'];

export const r2 = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const uuid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16)));

// ---------- the shop's address ----------
export const handleOk = h => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(h) && h.length >= 3 && h.length <= 30 && !RESERVED.includes(h);
// Ethiopic letters sit in rows of eight (one consonant, its vowels in order), so a name like ሰላም can be spelled out as "selam"
const CONS = { 0x1200: 'h', 0x1208: 'l', 0x1210: 'h', 0x1218: 'm', 0x1220: 's', 0x1228: 'r', 0x1230: 's', 0x1238: 'sh', 0x1240: 'q', 0x1260: 'b', 0x1268: 'v', 0x1270: 't',
  0x1278: 'ch', 0x1280: 'h', 0x1290: 'n', 0x1298: 'gn', 0x12a0: '', 0x12a8: 'k', 0x12b8: 'h', 0x12c8: 'w', 0x12d0: '', 0x12d8: 'z', 0x12e0: 'zh', 0x12e8: 'y', 0x12f0: 'd',
  0x1300: 'j', 0x1308: 'g', 0x1320: 't', 0x1328: 'ch', 0x1330: 'p', 0x1338: 'ts', 0x1340: 'ts', 0x1348: 'f', 0x1350: 'p' };
const VOW = ['e', 'u', 'i', 'a', 'e', '', 'o', 'wa'];
export function latin(s) {
  return [...String(s ?? '')].map(ch => {
    const c = ch.codePointAt(0), row = c & ~7, i = c & 7;
    if (!(row in CONS)) return ch;
    const cons = CONS[row];
    return cons ? cons + VOW[i] : (['a', 'u', 'i', 'a', 'e', 'e', 'o', 'a'][i]);
  }).join('');
}
export const handleFrom = name => latin(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '');

// ---------- phone numbers: 0911…, 911…, +251 911… are one customer ----------
export function phoneKey(v) {
  const d = String(v ?? '').replace(/\D/g, '');
  const m = /^(?:251|0)?([79]\d{8})$/.exec(d);
  return m ? '+251' + m[1] : null;
}

// ---------- discount codes ----------
// p = { code, kind: 'percent'|'fixed', value, min_total, ends_at, max_uses, uses, active }
export function promoProblem(p, subtotal, now = Date.now()) {
  if (!p || !p.active) return 'badCode';
  if (p.ends_at && new Date(p.ends_at).getTime() <= now) return 'codeEnded';
  if (p.max_uses && p.uses >= p.max_uses) return 'codeUsedUp';
  if (p.min_total && subtotal < p.min_total) return 'codeMin';
  return null;
}
export const promoOff = (p, subtotal) => Math.min(subtotal, r2(p.kind === 'percent' ? subtotal * p.value / 100 : p.value));
export const codeKey = s => String(s ?? '').trim().toUpperCase();

// ---------- totals ----------
export const subtotalOf = lines => r2(lines.reduce((s, l) => s + Number(l.price) * l.qty, 0));
export function deliveryFee(shop, subtotal, fulfil) {
  if (fulfil !== 'delivery') return 0;
  return shop.free_over != null && shop.free_over !== '' && subtotal >= Number(shop.free_over) ? 0 : r2(shop.delivery_fee || 0);
}
export function orderTotals({ shop, lines, promo = null, fulfil = 'pickup', now }) {
  const subtotal = subtotalOf(lines);
  const problem = promo ? promoProblem(promo, subtotal, now) : null;
  const discount = promo && !problem ? promoOff(promo, subtotal) : 0;
  const delivery = deliveryFee(shop, subtotal - discount, fulfil);
  return { subtotal, discount, delivery, total: r2(subtotal - discount + delivery), problem };
}
// the till: a hand-given discount and points come off; nothing goes below zero
export function tillTotals({ lines, off = 0, points = 0, pointValue = 0 }) {
  const subtotal = subtotalOf(lines);
  const discount = Math.min(subtotal, Math.max(0, r2(off)));
  const usable = pointValue > 0 ? Math.min(Math.max(0, Math.floor(points)), Math.floor((subtotal - discount) / pointValue)) : 0;
  return { subtotal, discount, pointsUsed: usable, pointsOff: r2(usable * pointValue), total: r2(subtotal - discount - usable * pointValue) };
}
export const pointsFor = (shop, total) => Math.floor(Number(total) / 100) * (Number(shop.points_per_100) || 0);

// ---------- order steps ----------
export function nextSteps(o) {
  if (o.status === 'new') return ['accepted'];
  if (o.status === 'accepted') return ['ready'];
  if (o.status === 'ready') return o.fulfil === 'delivery' ? ['out'] : ['done'];
  if (o.status === 'out') return ['done'];
  return [];
}
export const canCancel = (o, byShop) => (byShop ? ['new', 'accepted', 'ready', 'out'].includes(o.status) : o.status === 'new');

// ---------- variants: sizes or colours, each with its own stock and, if it differs, its own price ----------
// p.variants = [{ id, name, stock (null = not counted), price (null = the product's price) }]
export const MAX_VARIANTS = 30;
const blankish = v => v == null || String(v).trim() === '';
export function cleanVariants(rows = []) {
  const list = [], seen = new Set();
  for (const r of rows) {
    const name = String(r?.name ?? '').trim().replace(/\s+/g, ' ');
    if (!name && blankish(r?.stock) && blankish(r?.price)) continue;          // an empty row on the form
    if (name.length < 1 || name.length > 40) return { problem: 'vName' };
    if (seen.has(name.toLowerCase())) return { problem: 'vSame' };
    const stock = blankish(r.stock) ? null : Number(r.stock), price = blankish(r.price) ? null : Number(r.price);
    if (stock != null && !(Number.isInteger(stock) && stock >= 0)) return { problem: 'vStock' };
    if (price != null && !(Number.isFinite(price) && price >= 0)) return { problem: 'vPrice' };
    seen.add(name.toLowerCase());
    list.push({ id: r.id && /^[\w-]{1,40}$/.test(r.id) ? r.id : 'v' + uuid().slice(0, 8), name, stock, price });
  }
  if (list.length > MAX_VARIANTS) return { problem: 'vMany' };
  return { list, problem: null };
}
export const hasVariants = p => !!p?.variants?.length;
export const variantOf = (p, v) => (v && p?.variants?.find(x => x.id === v)) || null;
export const priceOf = (p, v) => { const x = variantOf(p, v); return x && x.price != null ? x.price : p.price; };
export const stockOf = (p, v) => { const x = variantOf(p, v); return x ? x.stock : p.stock; };
// the product's stock is the sum of its variants (not counted if any variant is not counted)
export const totalStock = vs => (vs.some(x => x.stock == null) ? null : vs.reduce((n, x) => n + x.stock, 0));
export const lineKey = l => (l.v ? `${l.id}~${l.v}` : String(l.id));
export const splitKey = k => { const [id, v = null] = String(k).split('~'); return { id, v }; };

// ---------- cart: one list, many shops; a line is one product in one size or colour ----------
export const cartGroups = cart => {
  const by = new Map();
  for (const l of cart) { if (!by.has(l.shop)) by.set(l.shop, []); by.get(l.shop).push(l); }
  return [...by].map(([shop, lines]) => ({ shop, lines }));
};
export function cartAdd(cart, p, qty = 1, v = null) {
  const same = l => l.id === p.id && (l.v ?? null) === (v ?? null);
  const has = cart.find(same), st = stockOf(p, v), max = st == null ? 999 : Math.max(0, st);
  const want = Math.min((has?.qty ?? 0) + qty, max);
  if (want <= 0) return cart.filter(l => !same(l));
  return has ? cart.map(l => (same(l) ? { ...l, qty: want } : l)) : [...cart, { id: p.id, ...(v ? { v } : {}), shop: p.shop, qty: want }];
}
export const cartCount = cart => cart.reduce((n, l) => n + l.qty, 0);
// "Buy again": what of an old order can go back into the cart today, at today's stock
export function againLines(order, products) {
  const add = []; let missing = 0;
  for (const i of order.items ?? []) {
    const p = products.find(x => x.id === i.product_id), v = i.variant_id ?? null;
    if (!p || (v && !variantOf(p, v)) || (!v && hasVariants(p))) { missing++; continue; }
    const st = stockOf(p, v), qty = st == null ? i.qty : Math.min(i.qty, st);
    if (qty <= 0) { missing++; continue; }
    add.push({ p, v, qty });
  }
  return { add, missing };
}

// ---------- stock ----------
export const isOut = p => p.stock != null && p.stock <= 0;
export const isLow = p => p.stock != null && p.stock <= (p.low_at ?? 0);
// a hand change to the stock, always with a reason: a count sets it, damage or loss takes some away
export const ADJUST = ['counted', 'damaged', 'lost'];
export function stockAfter(stock, reason, n) {
  if (!ADJUST.includes(reason)) return { problem: 'adjReason' };
  if (!(Number.isInteger(n) && n >= 0)) return { problem: 'adjNumber' };
  if (reason === 'counted') return { stock: n, delta: n - (stock ?? 0) };
  if (n < 1) return { problem: 'adjNumber' };
  if (stock == null) return { problem: 'adjNotCounted' };
  if (n > stock) return { problem: 'adjTooMany' };
  return { stock: stock - n, delta: -n };
}

// ---------- opening hours (Addis Ababa time) ----------
// hours = { days: [0..6] (0 = Sunday), open: 'HH:MM', close: 'HH:MM' }, or null when the shop did not say
const hm = s => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(s ?? '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
export function cleanHours(h) {
  const days = [...new Set((h?.days ?? []).map(Number))].filter(d => Number.isInteger(d) && d >= 0 && d <= 6).sort();
  if (!days.length && !h?.open && !h?.close) return { hours: null, problem: null };
  const o = hm(h?.open), c = hm(h?.close);
  if (o == null || c == null || c <= o) return { problem: 'hoursBad' };
  if (!days.length) return { problem: 'hoursDays' };
  return { hours: { days, open: h.open, close: h.close }, problem: null };
}
// { open: true, closes } or { open: false, opens, inDays (0 today, 1 tomorrow, …), day }; null when no hours
export function openState(hours, now = Date.now()) {
  if (!hours?.days?.length) return null;
  const t = new Date(now + 3 * 3600e3), day = t.getUTCDay(), min = t.getUTCHours() * 60 + t.getUTCMinutes(), o = hm(hours.open), c = hm(hours.close);
  if (o == null || c == null) return null;
  if (hours.days.includes(day) && min >= o && min < c) return { open: true, closes: hours.close };
  if (hours.days.includes(day) && min < o) return { open: false, opens: hours.open, inDays: 0, day };
  for (let i = 1; i <= 7; i++) { const d = (day + i) % 7; if (hours.days.includes(d)) return { open: false, opens: hours.open, inDays: i, day: d }; }
  return null;
}
// 08:30 is 2:30 in the morning by the Ethiopian clock, which starts at six
export function ethClock(hhmm) {
  const m = hm(hhmm); if (m == null) return null;
  const h = Math.floor(m / 60), part = h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  return { h: ((h + 6) % 12) || 12, m: String(m % 60).padStart(2, '0'), part, h12: (h % 12) || 12, am: h < 12 };
}

// ---------- reviews ----------
export function reviewProblem(stars, text) {
  if (!(Number.isInteger(stars) && stars >= 1 && stars <= 5)) return 'rvStars';
  if (String(text ?? '').trim().length > 500) return 'rvLong';
  return null;
}
export const ratingOf = rs => (rs?.length ? { avg: Math.round(rs.reduce((s, r) => s + r.stars, 0) / rs.length * 10) / 10, count: rs.length } : null);
export const canReview = o => o.channel === 'online' && o.status === 'done';

// ---------- payments: one method, or split across two ----------
export const paysOf = o => (o.payments?.length ? o.payments : [{ method: o.pay_method, amount: Number(o.total) }]);
export function splitProblem(total, payments) {
  if (payments.length !== 2) return 'spTwo';
  const [a, b] = payments;
  if (!PAY.includes(a.method) || !PAY.includes(b.method) || a.method === b.method) return 'spSame';
  if (!(a.amount > 0 && b.amount > 0)) return 'spSum';
  return Math.abs(r2(a.amount + b.amount) - r2(total)) > 0.001 ? 'spSum' : null;
}

// ---------- returns ----------
export const returnedQty = (o, i) => (o.returns ?? []).reduce((n, r) => n + r.items.filter(x => x.i === i).reduce((m, x) => m + x.qty, 0), 0);
export const refundedOf = o => r2((o.returns ?? []).reduce((s, r) => s + Number(r.amount), 0));
export const netOf = o => r2(Number(o.total) - refundedOf(o));
// picks = [{ i: line number, qty }]. Each line gives back what was really paid for it: its share after the discount and points.
export function refundFor(o, picks) {
  if (o.status !== 'done') return { problem: 'rtNotDone' };
  const goods = Number(o.total) - Number(o.delivery_fee || 0), ratio = o.subtotal > 0 ? Math.max(0, goods) / o.subtotal : 0;
  const items = []; let amount = 0;
  for (const { i, qty } of picks) {
    if (!qty) continue;
    const it = o.items[i];
    if (!it || !Number.isInteger(qty) || qty < 0) return { problem: 'rtBad' };
    if (qty > it.qty - returnedQty(o, i)) return { problem: 'rtTooMany' };
    const a = r2(it.price * qty * ratio); items.push({ i, qty, amount: a }); amount += a;
  }
  if (!items.length) return { problem: 'rtNone' };
  return { items, amount: Math.min(r2(amount), netOf(o)), problem: null };
}

// ---------- reports ----------
// Days are Addis Ababa days (UTC+3), whatever the phone's clock zone says.
export const dayKey = iso => new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(0, 10);
const counts = o => (o.channel === 'till' ? o.status !== 'cancelled' : o.status === 'done');   // an online order is a sale once handed over
export function shopStats(orders, products, days = 7, now = Date.now()) {
  const keys = Array.from({ length: days }, (_, i) => dayKey(now - (days - 1 - i) * 864e5));
  const before = new Set(Array.from({ length: days }, (_, i) => dayKey(now - (2 * days - 1 - i) * 864e5)));
  const inNow = new Set(keys), at = o => dayKey(o.done_at ?? o.created_at);
  const sold = orders.filter(counts), cur = sold.filter(o => inNow.has(at(o))), prev = sold.filter(o => before.has(at(o)));
  const sum = list => r2(list.reduce((s, o) => s + netOf(o), 0));            // what was given back no longer counts
  const sales = sum(cur), prevSales = sum(prev);
  const best = new Map(); let cost = 0, costKnown = true;
  for (const o of cur) o.items.forEach((i, n) => {
    const q = i.qty - returnedQty(o, n), key = i.product_id ?? i.name;
    const b = best.get(key) ?? { id: i.product_id, name: i.name, qty: 0, sales: 0 };
    b.qty += q; b.sales = r2(b.sales + q * i.price); best.set(key, b);
    if (i.cost == null) costKnown = false; else cost += i.cost * q;
  });
  const by = key => Object.fromEntries([...new Set(cur.map(o => o[key]))].map(k => [k, sum(cur.filter(o => o[key] === k))]));
  const methods = {};
  for (const o of cur) {
    for (const p of paysOf(o)) methods[p.method] = r2((methods[p.method] ?? 0) + Number(p.amount));
    for (const r of o.returns ?? []) methods[r.method] = r2((methods[r.method] ?? 0) - Number(r.amount));
  }
  const goods = r2(cur.reduce((s, o) => s + netOf(o) - Number(o.delivery_fee || 0), 0));
  return { days: keys.map(k => ({ day: k, sales: sum(cur.filter(o => at(o) === k)), orders: cur.filter(o => at(o) === k).length })),
    sales, orders: cur.length, average: cur.length ? r2(sales / cur.length) : 0,
    change: prevSales ? Math.round((sales - prevSales) / prevSales * 100) : null,
    channels: by('channel'), methods: Object.fromEntries(Object.entries(methods).filter(([, v]) => v > 0)),
    best: [...best.values()].sort((a, b) => b.sales - a.sales).slice(0, 5),
    profit: cur.length && costKnown ? r2(goods - cost) : null,
    open: orders.filter(o => o.channel === 'online' && !['done', 'cancelled'].includes(o.status)).length,
    low: products.filter(p => !p.archived && isLow(p)).sort((a, b) => a.stock - b.stock) };
}
// How many days the stock lasts at the pace of the last two weeks.
export function daysLeft(product, orders, now = Date.now()) {
  if (product.stock == null) return null;
  const from = now - 14 * 864e5;
  const sold = orders.filter(o => counts(o) && new Date(o.done_at ?? o.created_at).getTime() >= from)
    .reduce((n, o) => n + o.items.filter(i => i.product_id === product.id).reduce((m, i) => m + i.qty, 0), 0);
  return sold ? Math.max(0, Math.floor(product.stock / (sold / 14))) : null;
}
// Cash that should be in the box since the last count: cash taken in, less cash given back.
const cashIn = o => paysOf(o).filter(p => p.method === 'cash').reduce((s, p) => s + Number(p.amount), 0);
export function expectedCash(orders, since, until = Infinity) {
  const inside = at => { const t = new Date(at).getTime(); return (!since || t > new Date(since).getTime()) && t <= until; };
  let sum = 0;
  for (const o of orders) {
    if (o.paid && counts(o) && inside(o.done_at ?? o.created_at)) sum += cashIn(o);
    for (const r of o.returns ?? []) if (r.method === 'cash' && inside(r.at)) sum -= Number(r.amount);
  }
  return r2(sum);
}
// The start of today in Addis Ababa.
export const dayStart = (now = Date.now()) => new Date(Date.parse(dayKey(now) + 'T00:00:00+03:00')).toISOString();
// The shift report ("Z report"): what was sold since the last close, by cashier and by way of paying, and the cash due.
export function shiftReport(orders, since, until = Date.now(), labels = {}) {
  const inside = at => { const t = new Date(at).getTime(); return (!since || t > new Date(since).getTime()) && t <= until; };
  const sold = orders.filter(o => counts(o) && o.paid && inside(o.done_at ?? o.created_at));
  const byCashier = {}, byMethod = {}; let sales = 0, refunds = 0, nRefunds = 0;
  const add = (m, k, v) => { m[k] = r2((m[k] ?? 0) + v); };
  for (const o of sold) {
    sales += Number(o.total);
    add(byCashier, o.cashier_name || (o.channel === 'online' ? labels.online ?? 'online' : labels.unknown ?? '—'), Number(o.total));
    for (const p of paysOf(o)) add(byMethod, p.method, Number(p.amount));
  }
  for (const o of orders) for (const r of o.returns ?? []) if (inside(r.at)) {
    refunds += Number(r.amount); nRefunds++;
    add(byMethod, r.method, -Number(r.amount)); add(byCashier, r.by || o.cashier_name || labels.unknown || '—', -Number(r.amount));
  }
  return { from: since, to: new Date(until).toISOString(), count: sold.length, sales: r2(sales), refunds: r2(refunds), nRefunds, net: r2(sales - refunds), byCashier, byMethod, expected: expectedCash(orders, since, until) };
}

// ---------- the owner's sales file (CSV, opens in Excel or Google Sheets) ----------
// A cell that starts with = + - @ would run as a formula in a spreadsheet, so it is kept as text.
const cell = v => { let s = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const addisTime = iso => new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
export function salesCsv(orders, { head, label = k => k } = {}) {
  const cols = head ?? ['number', 'date', 'channel', 'status', 'cashier', 'buyer', 'items', 'subtotal', 'discount', 'delivery', 'total', 'refunded', 'net', 'paid with'];
  const rows = [...orders].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).map(o => [o.number, addisTime(o.done_at ?? o.created_at), label('ch_' + o.channel), label('st_' + o.status), o.cashier_name ?? '', o.buyer_name ?? '',
    o.items.map(i => `${i.qty}× ${i.name}`).join('; '), o.subtotal, o.discount, o.delivery_fee || 0, o.total, refundedOf(o), o.status === 'cancelled' ? 0 : netOf(o),
    paysOf(o).map(p => `${label('pm_' + p.method)} ${p.amount}`).join('; ')]);
  return [cols, ...rows].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

// ---------- the shop helper ----------
// Understands short sentences in Amharic or English about products, stock, prices and sales. It is a set
// of fixed patterns, not an AI model: it runs on the phone, costs nothing, sends nothing anywhere, and
// never changes the shop by itself. It returns what it understood, and the owner approves it.
const NUM = '(\\d[\\d,]*(?:\\.\\d+)?)';
const toNum = s => Number(String(s).replace(/,/g, ''));
const clean = s => s.replace(/["“”«»]/g, '').replace(/[\s,፣፤:፦.።-]+$/g, '').replace(/^[\s,፣፤:፦-]+/g, '').trim();
export function findProduct(products, words) {
  const w = clean(String(words ?? '')).toLowerCase().replace(/^the\s+/, '').replace(/ን$/, '');
  if (w.length < 2) return null;
  const live = products.filter(p => !p.archived), n = p => p.name.toLowerCase();
  const exact = live.filter(p => n(p) === w || (p.sku && p.sku.toLowerCase() === w));
  if (exact.length === 1) return exact[0];
  const part = live.filter(p => n(p).includes(w) || w.includes(n(p)));
  return part.length === 1 ? part[0] : null;            // two candidates: do not guess
}
export function understand(text, products) {
  const s = String(text ?? '').trim().replace(/\s+/g, ' ');
  let m;
  if (!s) return { kind: 'unknown' };
  // add a product: "add leather bag 1200 24 in stock" / "ጨምር የቆዳ ቦርሳ 1200 ብር 24 ፍሬ"
  m = new RegExp(`^(?:add|new|create)(?: a)?(?: new)?(?: product| item)?[:\\s]+(.+?)[,\\s]+(?:at |for |price )?(?:etb |birr )?${NUM}\\s*(?:etb|birr)?(?:[,\\s]+(?:stock |qty )?${NUM}\\s*(?:in stock|pcs|pieces|units)?)?$`, 'i').exec(s)
    ?? new RegExp(`^(?:አዲስ(?: እቃ)?|ጨምር|እቃ ጨምር)[፦:\\s]+(.+?)[፣,\\s]+(?:በ)?${NUM}\\s*(?:ብር)?(?:[፣,\\s]+${NUM}\\s*(?:ፍሬ|ብዛት)?)?$`).exec(s);
  if (m && !/^(to|stock)\b/i.test(m[1])) {
    const name = clean(m[1]);
    if (name.length >= 2 && /\D/.test(name)) return { kind: 'add', name, price: toNum(m[2]), stock: m[3] ? Math.round(toNum(m[3])) : null };
  }
  // stock came in: "16 more leather bag" / "restock leather bag 16" / "የቆዳ ቦርሳ 16 ገባ"
  m = new RegExp(`^(?:got |received )?${NUM}\\s+more\\s+(.+?)(?:\\s+(?:came in|arrived|in stock))?$`, 'i').exec(s);
  let hit = m && { q: m[1], n: m[2] };
  if (!hit && (m = new RegExp(`^(?:restock|received)\\s+(.+?)\\s+(?:by |with |\\+)?${NUM}$`, 'i').exec(s))) hit = { q: m[2], n: m[1] };
  if (!hit && (m = new RegExp(`^(.+?)\\s+${NUM}\\s*(?:ፍሬ\\s*)?(?:ገባ|ገብቷል|ተጨመረ)$`).exec(s))) hit = { q: m[2], n: m[1] };
  if (hit) { const p = findProduct(products, hit.n); return p ? { kind: 'restock', product: p, qty: Math.round(toNum(hit.q)) } : { kind: 'which', words: clean(hit.n) }; }
  // new price: "leather bag price 990" / "change leather bag to 990" / "የቆዳ ቦርሳ ዋጋ 990"
  m = new RegExp(`^(?:change|set|drop|raise|update)?\\s*(?:the )?(?:price (?:of|for) )?(.+?)\\s+(?:price )?(?:to|at|=)\\s*(?:etb |birr )?${NUM}\\s*(?:etb|birr)?$`, 'i').exec(s)
    ?? new RegExp(`^(.+?)\\s+price\\s+(?:etb |birr )?${NUM}$`, 'i').exec(s) ?? new RegExp(`^(?:የ)?(.+?)\\s+ዋጋ(?:ው|ውን)?\\s+(?:ወደ\\s+)?${NUM}\\s*(?:ብር)?(?:\\s*(?:አድርግ|ይሁን))?$`).exec(s);
  if (m) {
    const words = m[1].replace(/\s+price$/i, ''), p = findProduct(products, words) ?? findProduct(products, 'የ' + words);
    return p ? { kind: 'price', product: p, price: toNum(m[2]) } : { kind: 'which', words: clean(words) };
  }
  // questions
  if (/low|restock|run(ning)? out|reorder|እያለቀ|ያለቀ|ሊያልቅ|ማዘዝ/i.test(s)) return { kind: 'low' };
  if (/best|top|popular|selling|በብዛት|የተሸጠ/i.test(s)) return { kind: 'best' };
  if (/today|ዛሬ/i.test(s)) return { kind: 'sales', days: 1 };
  if (/month|30|ወር/i.test(s)) return { kind: 'sales', days: 30 };
  if (/sales|sold|week|how much|ሽያጭ|ሳምንት|ስንት/i.test(s)) return { kind: 'sales', days: 7 };
  return { kind: 'unknown' };
}
