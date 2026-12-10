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

// ---------- cart: one list, many shops ----------
export const cartGroups = cart => {
  const by = new Map();
  for (const l of cart) { if (!by.has(l.shop)) by.set(l.shop, []); by.get(l.shop).push(l); }
  return [...by].map(([shop, lines]) => ({ shop, lines }));
};
export function cartAdd(cart, p, qty = 1) {
  const has = cart.find(l => l.id === p.id), max = p.stock == null ? 999 : Math.max(0, p.stock);
  const want = Math.min((has?.qty ?? 0) + qty, max);
  if (want <= 0) return cart.filter(l => l.id !== p.id);
  return has ? cart.map(l => (l.id === p.id ? { ...l, qty: want } : l)) : [...cart, { id: p.id, shop: p.shop, qty: want }];
}
export const cartCount = cart => cart.reduce((n, l) => n + l.qty, 0);

// ---------- stock ----------
export const isOut = p => p.stock != null && p.stock <= 0;
export const isLow = p => p.stock != null && p.stock <= (p.low_at ?? 0);

// ---------- reports ----------
// Days are Addis Ababa days (UTC+3), whatever the phone's clock zone says.
export const dayKey = iso => new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(0, 10);
const counts = o => (o.channel === 'till' ? o.status !== 'cancelled' : o.status === 'done');   // an online order is a sale once handed over
export function shopStats(orders, products, days = 7, now = Date.now()) {
  const keys = Array.from({ length: days }, (_, i) => dayKey(now - (days - 1 - i) * 864e5));
  const before = new Set(Array.from({ length: days }, (_, i) => dayKey(now - (2 * days - 1 - i) * 864e5)));
  const inNow = new Set(keys), at = o => dayKey(o.done_at ?? o.created_at);
  const sold = orders.filter(counts), cur = sold.filter(o => inNow.has(at(o))), prev = sold.filter(o => before.has(at(o)));
  const sum = list => r2(list.reduce((s, o) => s + Number(o.total), 0));
  const sales = sum(cur), prevSales = sum(prev);
  const best = new Map(); let cost = 0, costKnown = true;
  for (const o of cur) for (const i of o.items) {
    const b = best.get(i.product_id ?? i.name) ?? { id: i.product_id, name: i.name, qty: 0, sales: 0 };
    b.qty += i.qty; b.sales = r2(b.sales + i.qty * i.price); best.set(i.product_id ?? i.name, b);
    if (i.cost == null) costKnown = false; else cost += i.cost * i.qty;
  }
  const by = key => Object.fromEntries([...new Set(cur.map(o => o[key]))].map(k => [k, sum(cur.filter(o => o[key] === k))]));
  const goods = r2(cur.reduce((s, o) => s + Number(o.total) - Number(o.delivery_fee || 0), 0));
  return { days: keys.map(k => ({ day: k, sales: sum(cur.filter(o => at(o) === k)), orders: cur.filter(o => at(o) === k).length })),
    sales, orders: cur.length, average: cur.length ? r2(sales / cur.length) : 0,
    change: prevSales ? Math.round((sales - prevSales) / prevSales * 100) : null,
    channels: by('channel'), methods: by('pay_method'),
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
// Cash that should be in the box since the last count.
export const expectedCash = (orders, since) => r2(orders.filter(o => o.pay_method === 'cash' && o.paid && counts(o)
  && (!since || new Date(o.done_at ?? o.created_at) > new Date(since))).reduce((s, o) => s + Number(o.total), 0));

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
