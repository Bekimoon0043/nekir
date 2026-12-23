// Demo version of the shop functions. Same rules as supabase/migrations/0014_shops.sql, in simplified form.
// Unlike the rest of the demo it is kept in this browser (localStorage), so a shop someone sets up while
// trying the app is still there after a reload. Nothing leaves the phone.
import { handleOk, phoneKey, orderTotals, tillTotals, pointsFor, promoProblem, codeKey, nextSteps, canCancel, expectedCash, uuid, r2,
  cleanVariants, totalStock, variantOf, priceOf, stockOf, hasVariants, cleanHours, reviewProblem, ratingOf, canReview, refundFor, splitProblem, stockAfter, shiftReport, dayStart } from './shop-core.js?v=b731c2e4cc';

const KEY = 'nekir_demo_shops_v1';
const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
const num = v => (v === '' || v == null ? null : Number(v));
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));

const SHOP = { tagline: '', color: 'rubric', city: 'Addis Ababa', area: '', phone: '', open: true, delivers: true, pickup: true, delivery_fee: 0, free_over: null,
  pay_note: '', points_per_100: 0, point_value: 1, level: 'seller', next_no: 1, hours: null };
const PRODUCT = { description: '', category: null, was_price: null, cost: null, sku: '', stock: null, low_at: 3, photo: null, published: true, archived: false, variants: [] };
const WEEK = [1, 2, 3, 4, 5, 6], ALL = [0, 1, 2, 3, 4, 5, 6];

const img = name => `img/${name}.webp`;                  // real photos, free licences: web/js/credits.js
const V = (...rows) => rows.map(([name, stock, price = null], i) => ({ id: 'v' + (i + 1), name, stock, price }));
// what the sample shops' buyers wrote
const REVIEWS = {
  'almaz-tibeb': [['ሰላም ገብሬ', 5, 'ጥልፉ በጣም ያምራል፤ በሰዓቱ ደረሰ።', 30], ['ሄለን አበበ', 5, 'ለጥምቀት የገዛሁት ቀሚስ ልክ ሆነልኝ።', 200], ['ዳዊት ኃይሌ', 4, 'ጥሩ ጥራት። ማድረሱ ትንሽ ዘገየ።', 420]],
  'yonas-newaye': [['መቅደስ ታደሰ', 5, 'ንጹሕ እጣን፣ ትክክለኛ ዋጋ።', 50], ['ተክሌ ወልዴ', 4, '', 300]],
  'kidus-trading': [['ብርቱካን ሙሉጌታ', 4, 'ጀበናው ጥሩ ነው፤ በደንብ ተጠቅልሎ መጣ።', 90]],
  'selam-crafts': [['ሰላም ገብሬ', 5, 'ቦርሳው በእጅ የተሠራ መሆኑ ያስታውቃል። አመሰግናለሁ!', 20], ['ዳዊት ኃይሌ', 5, 'ፈጣን አገልግሎት።', 70], ['ሄለን አበበ', 4, 'ሻርፑ ያምራል፤ ቀለሙ ከፎቶው ትንሽ ይለያል።', 150], ['ቤዛ ተፈራ', 5, '', 260]],
};
const reviewsFor = h => (REVIEWS[h] ?? []).map(([name, stars, text, hours], i) => ({ id: `rv-${h}-${i + 1}`, shop: h, order_id: null, buyer_id: null, name, stars, text, created_at: ago(hours) }));
// the sizes and colours of the sample goods, also given to an older visit's copy
const VARIANTS = {
  'pr-almaz-tibeb-1': V(['S', 1], ['M', 2], ['L', 1], ['XL', 1, 7200]),
  'pr-almaz-tibeb-3': V(['መካከለኛ', 5], ['ትልቅ', 4, 3300]),
  'pr-mine-2': V(['ነጭ', 14], ['ቢጫ', 12], ['አረንጓዴ', 12]),
  'pr-mine-5': V(['90 ሳ.ሜ', 2], ['110 ሳ.ሜ', 1, 600]),
};
const HOURS = { 'almaz-tibeb': { days: WEEK, open: '08:30', close: '19:00' }, 'yonas-newaye': { days: ALL, open: '06:30', close: '20:00' }, 'kidus-trading': { days: WEEK, open: '08:00', close: '18:30' } };

function seed() {
  const s = { v: 3, shops: [], products: [], orders: [], promos: [], customers: [], counts: [], staff: [], reviews: [], shifts: [], moves: [], mine: null };
  const shop = (handle, o, items) => {
    s.shops.push({ ...SHOP, id: 'sh-' + handle, handle, owner_id: 'u-' + handle, created_at: ago(900), hours: HOURS[handle] ?? null, ...o });
    items.forEach(([name, price, category, more = {}], i) => {
      const id = `pr-${handle}-${i + 1}`, variants = clone(VARIANTS[id] ?? []);
      s.products.push({ ...PRODUCT, id, shop: handle, name, price, cost: Math.round(price * .65), category, stock: 12, created_at: ago(100 + i), ...more, variants, ...(variants.length && { stock: totalStock(variants) }) });
    });
    s.reviews.push(...reviewsFor(handle));
  };
  shop('almaz-tibeb', { name: 'አልማዝ ጥበብ', tagline: 'የእጅ ጥልፍ የሐበሻ ልብስ', color: 'rubric', area: 'ሽሮ ሜዳ', owner_id: 'u-almaz', phone: '+251911000001', delivery_fee: 150, free_over: 5000, points_per_100: 1, pay_note: 'Telebirr 0911 000 001 (ማሳያ)' }, [
    ['የሐበሻ ቀሚስ — ጥልፍ', 6800, 'goods-clothing', { photo: img('kemis'), stock: 5, was_price: 7500, description: 'በእጅ የተሸመነ፣ ባህላዊ ጥለት።' }],
    ['ነጠላ — የበዓል', 1450, 'goods-clothing', { photo: img('netela'), stock: 22 }],
    ['ጋቢ — ባለ 4 ድርብ', 2900, 'goods-clothing', { photo: img('gabi'), stock: 9 }],
    ['የሕፃናት ቀሚስ', 1800, 'goods-clothing', { photo: img('kids-dress'), stock: 0 }]]);
  shop('yonas-newaye', { name: 'ዮናስ ንዋየ ቅድሳት', tagline: 'ጧፍ፣ እጣን፣ መስቀል', color: 'gold', area: 'ፒያሳ', owner_id: 'u-yonas', phone: '+251911000002', delivery_fee: 120 }, [
    ['ጧፍ — የንብ ሰም፣ 10 ፍሬ', 220, 'goods-church', { photo: img('candles'), stock: 140 }],
    ['እጣን — ነጭ፣ 250 ግራም', 380, 'goods-church', { photo: img('incense'), stock: 48 }],
    ['የአንገት መስቀል — ብር', 1250, 'goods-church', { photo: img('neck-cross'), stock: 35 }],
    ['የእጅ መስቀል — ነሐስ', 1900, 'goods-church', { photo: img('hand-cross'), stock: 6 }]]);
  shop('kidus-trading', { name: 'ቅዱስ ትሬዲንግ', tagline: 'የቤት እና የውበት እቃዎች', color: 'indigo', area: 'መርካቶ', owner_id: 'u-kidus', level: 'organisation', phone: '+251911000003', delivers: true, delivery_fee: 100, free_over: 2000 }, [
    ['ሻምፖ 400 ሚሊ', 450, 'goods-cosmetics', { photo: img('shampoo'), stock: 80 }],
    ['የፀጉር ቅባት', 320, 'goods-cosmetics', { photo: img('hair-oil'), stock: 64 }],
    ['ጀበና — ጥቁር ሸክላ', 350, null, { photo: img('jebena'), stock: 18 }],
    ['የቡና ስኒ — 6 ፍሬ', 540, null, { photo: img('cups'), stock: 26, was_price: 620 }]]);
  s.promos.push({ shop: 'almaz-tibeb', code: 'SELAM10', kind: 'percent', value: 10, min_total: 1000, ends_at: null, max_uses: null, uses: 3, active: true, created_at: ago(90) });
  const CASHIERS = { 'almaz-tibeb': ['አልማዝ ተስፋዬ', 'ሕይወት በቀለ'], 'yonas-newaye': ['ዮናስ መንግሥቱ'], 'kidus-trading': ['ቅዱስ አለሙ', 'ሳምራዊት ግርማ'] };
  for (const x of s.shops) trade(s, x.handle, s.products.filter(p => p.shop === x.handle), x.delivery_fee, x.handle, CASHIERS[x.handle]);
  return s;
}
// what an older visit kept on this phone: give its sample goods their photos, sizes and hours, and its sample shops their orders and reviews
export function refresh(s) {
  if (s.v >= 3) return s;
  const f = seed();
  if (s.v !== 2) {
    for (const p of s.products ?? []) { const n = f.products.find(x => x.id === p.id) ; if (n && !p.photo) p.photo = n.photo; if (n && p.id === 'pr-yonas-newaye-3') { p.name = n.name; p.price = n.price; } }
    for (const k of ['orders', 'customers', 'counts']) for (const x of f[k]) if (!(s[k] ??= []).some(y => y.shop === x.shop && !f[k].includes(y))) s[k].push(x);
  }
  for (const p of s.products ?? []) if (!p.variants?.length && VARIANTS[p.id]) { p.variants = clone(VARIANTS[p.id]); p.stock = totalStock(p.variants); }
  for (const x of s.shops ?? []) { if (x.hours === undefined) x.hours = HOURS[x.handle] ?? null; }
  s.reviews ??= []; for (const r of f.reviews) if (s.shops.some(x => x.handle === r.shop) && !s.reviews.some(y => y.id === r.id)) s.reviews.push(r);
  s.shifts ??= []; s.moves ??= []; s.staff ??= [];
  s.v = 3;
  return s;
}

// A shop that has been trading for a month, so the reports have something to say.
function sampleShop(s, me) {
  const h = 'selam-crafts';
  s.shops = s.shops.filter(x => x.owner_id !== me.id && x.handle !== h);
  s.shops.unshift({ ...SHOP, id: 'sh-mine', handle: h, owner_id: me.id, name: 'ሰላም የእጅ ሥራ', tagline: 'ቆዳ፣ ሸክላ እና ሽመና — በእጅ የተሠራ', color: 'green', area: 'ቦሌ', phone: '+251911000009',
    delivery_fee: 120, free_over: 3000, points_per_100: 2, point_value: 1, pay_note: 'Telebirr 0911 000 009 (ማሳያ)', created_at: ago(24 * 40), hours: { days: WEEK, open: '09:00', close: '19:30' } });
  s.mine = h;
  const P = [['የቆዳ ቦርሳ', 1200, 700, 14, '600100'], ['የጥጥ ሻርፕ', 450, 240, 38, '600101'], ['ሙዳይ — የስንደዶ', 680, 350, 2, '600102'], ['ጀበና', 1250, 800, 21, '600103'],
    ['የቆዳ ቀበቶ', 550, 300, 3, '600104'], ['የሸክላ ድስት', 900, 520, 0, '600105']]
    .map(([name, price, cost, stock, sku], i) => { const id = `pr-mine-${i + 1}`, variants = clone(VARIANTS[id] ?? []);
      return { ...PRODUCT, id, photo: img(['leather-bag', 'scarf', 'basket', 'jebena-clay', 'belt', 'clay-pots'][i]), shop: h, name, price, cost, stock, sku, created_at: ago(24 * 39 - i), variants, ...(variants.length && { stock: totalStock(variants) }) }; });
  s.products = [...P, ...s.products.filter(p => p.shop !== h)];
  s.staff = [{ shop: h, username: 'betty_tadesse', name: 'ቤተልሔም ታደሰ', role: 'cashier' }, ...s.staff.filter(x => x.shop !== h)];
  s.orders = s.orders.filter(o => o.shop !== h);
  s.reviews = [...reviewsFor(h), ...(s.reviews ?? []).filter(r => r.shop !== h)];
  s.shifts = (s.shifts ?? []).filter(x => x.shop !== h); s.moves = (s.moves ?? []).filter(x => x.shop !== h);
  trade(s, h, P, 120, 'mine', [me.name || 'ሰላም', 'ቤተልሔም ታደሰ']);
  s.promos = [{ shop: h, code: 'GENNA15', kind: 'percent', value: 15, min_total: 1000, ends_at: new Date(Date.now() + 30 * 864e5).toISOString(), max_uses: 100, uses: 12, active: true, created_at: ago(60) }, ...s.promos.filter(c => c.shop !== h)];
}
// thirty days of sales, two orders waiting, customers and a discount code
function trade(s, h, P, shipping, key = 'mine', cashiers = ['ሰላም']) {
  const t = Date.now();
  let no = 1, rnd = 7; const r = n => { rnd = (rnd * 1103515245 + 12345) % 2147483648; return rnd % n; };
  const who = [['ሰላም ገብሬ', '+251911222333'], ['ዳዊት ኃይሌ', '+251911444555'], ['ሄለን አበበ', '+251922666777']];
  const line = (p, qty) => { const v = p.variants?.[0]; return { product_id: p.id, ...(v && { variant_id: v.id }), name: v ? `${p.name} — ${v.name}` : p.name, price: v?.price ?? p.price, cost: p.cost, qty }; };
  const order = (at, channel, items, o = {}) => {
    const subtotal = r2(items.reduce((x, i) => x + i.price * i.qty, 0)), fee = o.fulfil === 'delivery' ? shipping : 0;
    s.orders.unshift({ id: `o-${key}-` + no, shop: h, number: no++, channel, status: 'done', buyer_id: null, buyer_name: null, phone: null, address: null, note: null, fulfil: 'pickup', pay_method: 'cash', paid: true,
      subtotal, discount: 0, promo_code: null, points_used: 0, points_earned: 0, delivery_fee: fee, total: subtotal + fee, cash_received: null, created_at: new Date(at).toISOString(), done_at: new Date(at).toISOString(), items, code: '4321', ...o });
  };
  for (let d = 29; d >= 0; d--) for (let k = 0, n = 1 + r(4); k < n; k++) {
    const at = t - d * 864e5 - (1 + r(5)) * 3600e3, online = r(3) === 0, w = who[r(3)];
    order(at, online ? 'online' : 'till', [line(P[r(4)], 1 + r(2)), ...(r(3) === 0 ? [line(P[1], 1)] : [])],
      { pay_method: ['cash', 'cash', 'telebirr'][r(3)], ...(online ? { buyer_name: w[0], phone: w[1], fulfil: 'delivery', address: 'ቦሌ፣ አዲስ አበባ' } : { cashier_name: cashiers[r(cashiers.length)] }) });
  }
  order(t - 50 * 60e3, 'online', [line(P[0], 1), line(P[1], 2)], { status: 'new', paid: false, done_at: null, buyer_name: who[0][0], phone: who[0][1], fulfil: 'delivery', address: 'ቦሌ መድኃኔዓለም አጠገብ፣ ሕንጻ 4', note: 'ከ11 ሰዓት በኋላ' });
  order(t - 3 * 3600e3, 'online', [line(P[3], 1)], { status: 'ready', paid: false, done_at: null, buyer_name: who[1][0], phone: who[1][1], pay_method: 'telebirr' });
  s.customers = [...who.map(([name, phone], i) => ({ shop: h, phone, name, points: 140 - i * 45, spent: 9400 - i * 2600, visits: 8 - i * 2, last_at: ago(20 + i * 30) })), ...s.customers.filter(c => c.shop !== h)];
  s.counts = [{ shop: h, expected: 4250, counted: 4250, note: null, created_at: ago(26) }, ...s.counts.filter(c => c.shop !== h)];
}

export function extendShopDemo(demo, { storage = globalThis.localStorage } = {}) {
  const fail = m => { throw new Error(m); };
  let S = null;
  const load = () => {
    if (S) return S;
    try { S = JSON.parse(storage?.getItem(KEY) ?? 'null'); } catch { S = null; }
    return (S = S?.shops ? refresh(S) : seed());
  };
  // photos can fill the browser's small store; the demo then simply forgets on reload
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); } catch { /* full or private mode */ } };
  const meOr = async () => { const me = (await demo.me()) ?? fail('sign in first'); if (me.blocked) fail('this account is blocked'); return me; };
  const shopBy = h => load().shops.find(x => x.handle === h);
  const shopName = p => ({ ...p, shop_name: shopBy(p.shop)?.name ?? '' });
  const pub = p => { const { cost, sku, low_at, published, archived, ...o } = shopName(p); return clone(o); };
  const shown = p => p.published && !p.archived;
  const openShop = s => !!s && s.open && !s.suspended && !demo.hides?.(s.owner_id);      // closed by its owner, by an admin, or with its owner's badge
  const own = async () => { const me = await meOr(); return load().shops.find(x => x.owner_id === me.id) ?? fail('you have no shop'); };
  const ownOrder = async id => { const sh = await own(); return load().orders.find(o => o.id === id && o.shop === sh.handle) ?? fail('order not found'); };
  const brief = h => { const s = shopBy(h) ?? {}; return { handle: s.handle, name: s.name, phone: s.phone, pay_note: s.pay_note, area: s.area, city: s.city }; };
  // a variant's stock moves, and the product's total follows it
  const moveStock = (pid, d, vid = null) => {
    const p = load().products.find(x => x.id === pid); if (!p) return;
    const v = variantOf(p, vid);
    if (v) { if (v.stock != null) v.stock += d; p.stock = totalStock(p.variants); } else if (!hasVariants(p) && p.stock != null) p.stock += d;
  };
  const rating = h => ratingOf(load().reviews.filter(r => r.shop === h));
  const reviewOut = r => ({ name: r.name, stars: r.stars, text: r.text, created_at: r.created_at });
  const customer = (handle, phone, name, total, points) => {
    let c = load().customers.find(x => x.shop === handle && x.phone === phone);
    if (!c) { c = { shop: handle, phone, name: null, points: 0, spent: 0, visits: 0 }; S.customers.push(c); }
    Object.assign(c, { name: name || c.name, points: Math.max(0, c.points + points), spent: r2(c.spent + total), visits: c.visits + 1, last_at: new Date().toISOString() });
  };
  const finish = o => {
    o.points_earned = pointsFor(shopBy(o.shop), o.total - o.delivery_fee);
    Object.assign(o, { status: 'done', done_at: new Date().toISOString(), paid: o.paid || o.pay_method === 'cash' });
    if (o.phone) customer(o.shop, o.phone, o.buyer_name, o.total, o.points_earned);
  };
  const undo = o => {
    for (const i of o.items) moveStock(i.product_id, i.qty, i.variant_id);
    const c = S.promos.find(x => x.shop === o.shop && x.code === o.promo_code); if (c) c.uses = Math.max(0, c.uses - 1);
    if (o.status === 'done' && o.phone) {
      const k = S.customers.find(x => x.shop === o.shop && x.phone === o.phone);
      if (k) Object.assign(k, { points: Math.max(0, k.points - o.points_earned + o.points_used), spent: Math.max(0, r2(k.spent - o.total)), visits: Math.max(0, k.visits - 1) });
    }
    o.status = 'cancelled';
  };
  // the sample shops answer by themselves: accepted, ready, on the way — a few seconds apart
  const advance = o => {
    if (!o.auto || ['done', 'cancelled', 'out'].includes(o.status)) return;
    const sec = (Date.now() - new Date(o.created_at)) / 1000, steps = ['new', 'accepted', 'ready', ...(o.fulfil === 'delivery' ? ['out'] : [])];
    const at = sec > 36 ? 3 : sec > 22 ? 2 : sec > 9 ? 1 : 0, want = Math.min(at, steps.length - 1);
    if (want > steps.indexOf(o.status)) { o.status = steps[want]; save(); }
  };
  const myReview = o => { const r = load().reviews.find(x => x.order_id === o.id); return r ? { stars: r.stars, text: r.text } : null; };
  const nextNo = sh => { const n = Math.max(0, ...load().orders.filter(o => o.shop === sh.handle).map(o => o.number)) + 1; return n; };

  return Object.assign(demo, {
    async shops(q = '') {
      const k = q.trim().toLowerCase();
      return load().shops.filter(s => openShop(s) && (!k || [s.name, s.tagline, s.area, s.city].join(' ').toLowerCase().includes(k))).map(s => {
        const ps = S.products.filter(p => p.shop === s.handle && shown(p));
        return clone({ ...s, count: ps.length, photos: ps.filter(p => p.photo).slice(0, 3).map(p => p.photo), rating: rating(s.handle) });
      });
    },
    async shopView(handle) {
      const s = shopBy(String(handle).toLowerCase()), me = await demo.me();
      if (!s || (!openShop(s) && s.owner_id !== me?.id)) return null;
      const ps = S.products.filter(p => p.shop === s.handle && shown(p)).map(pub);
      const rs = S.reviews.filter(r => r.shop === s.handle).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return clone({ ...s, mine: s.owner_id === me?.id, products: [...ps.filter(p => p.stock !== 0), ...ps.filter(p => p.stock === 0)], rating: ratingOf(rs), reviews: rs.slice(0, 6).map(reviewOut) });
    },
    async shopProducts({ q = '', ids = null, limit = 12 } = {}) {
      const k = q.trim().toLowerCase();
      return load().products.filter(p => shown(p) && openShop(shopBy(p.shop)) && (ids ? ids.includes(p.id) : p.stock == null || p.stock > 0)
        && (!k || `${p.name} ${p.description}`.toLowerCase().includes(k))).slice(0, ids ? 100 : limit).map(pub);
    },
    async checkPromo(handle, code, subtotal) {
      const c = load().promos.find(x => x.shop === handle && x.code === codeKey(code)), problem = promoProblem(c, subtotal);
      return problem ? { problem, min_total: problem === 'codeMin' ? c.min_total : null } : clone(c);
    },
    async placeOrder(p) {
      const me = await meOr(), s = shopBy(p.shop);
      const twice = load().orders.find(o => o.client_id === p.client_id); if (twice) return twice.id;
      if (!openShop(s)) fail('this shop is closed');
      if (s.owner_id === me.id) fail('this is your own shop');
      const phone = phoneKey(p.phone); if (!phone) fail('enter a valid phone number');
      if ((p.name ?? '').trim().length < 2) fail('enter your name');
      if (p.fulfil === 'delivery' && (p.address ?? '').trim().length < 4) fail('enter the delivery address');
      if (p.pay_method !== 'cash' && !s.pay_note) fail('this shop does not take that payment');
      if (!p.items?.length) fail('the cart is empty');
      const items = p.items.map(i => {
        const x = S.products.find(y => y.id === i.id && y.shop === s.handle && shown(y)) ?? fail('an item is no longer sold');
        const v = variantOf(x, i.v);
        if (hasVariants(x) !== !!v) fail(hasVariants(x) ? 'vPick' : 'an item is no longer sold');
        if (!(Number.isInteger(i.qty) && i.qty >= 1)) fail('bad quantity');
        const st = stockOf(x, i.v), name = v ? `${x.name} — ${v.name}` : x.name;
        if (st != null && st < i.qty) fail(`not enough stock: ${name}`);
        return { product_id: x.id, ...(v && { variant_id: v.id }), name, price: priceOf(x, i.v), cost: x.cost, qty: i.qty };
      });
      const promo = p.promo ? S.promos.find(c => c.shop === s.handle && c.code === codeKey(p.promo)) ?? { active: false } : null;
      const tot = orderTotals({ shop: s, lines: items, promo, fulfil: p.fulfil });
      if (tot.problem) fail('this discount code cannot be used');
      if (p.expect_total != null && Math.abs(p.expect_total - tot.total) > 0.01) fail('a price changed, please check the cart again');
      for (const i of items) moveStock(i.product_id, -i.qty, i.variant_id);
      if (promo) promo.uses++;
      const o = { id: uuid(), client_id: p.client_id, shop: s.handle, number: nextNo(s), channel: 'online', status: 'new', buyer_id: me.id, buyer_name: p.name.trim(), phone,
        address: p.fulfil === 'delivery' ? p.address.trim() : null, note: p.note?.trim() || null, fulfil: p.fulfil, pay_method: p.pay_method, paid: false,
        subtotal: tot.subtotal, discount: tot.discount, promo_code: promo?.code ?? null, points_used: 0, points_earned: 0, delivery_fee: tot.delivery, total: tot.total,
        cash_received: null, created_at: new Date().toISOString(), done_at: null, items, code: String(Math.floor(Math.random() * 10000)).padStart(4, '0'), auto: true };
      S.orders.unshift(o); save();
      return o.id;
    },
    async myOrders() {
      const me = await demo.me();
      return load().orders.filter(o => o.buyer_id && o.buyer_id === me?.id).map(o => { advance(o); return clone({ ...o, code: null, shop: brief(o.shop), my_review: myReview(o) }); });
    },
    async shopOrder(id) {
      const me = await demo.me(), o = load().orders.find(x => x.id === id);
      if (!me || !o) return null;
      const buyer = o.buyer_id === me.id, staff = shopBy(o.shop)?.owner_id === me.id;
      if (!buyer && !staff) return null;
      advance(o);
      return clone({ ...o, items: o.items.map(({ cost, ...i }) => i), shop: brief(o.shop), role: buyer ? 'buyer' : 'shop', staff_role: staff ? 'owner' : null,
        code: buyer ? o.code : null, demo_code: staff ? o.code : null, my_review: buyer ? myReview(o) : null });
    },
    // the buyer rates the shop once the order is in their hands; rating again changes their earlier rating
    async reviewOrder(id, stars, text = '') {
      const me = await meOr(), o = load().orders.find(x => x.id === id && x.buyer_id === me.id) ?? fail('order not found');
      if (!canReview(o)) fail('rvNotYet');
      const problem = reviewProblem(stars, text); if (problem) fail(problem);
      let r = S.reviews.find(x => x.order_id === o.id);
      if (!r) { r = { id: uuid(), shop: o.shop, order_id: o.id, buyer_id: me.id }; S.reviews.unshift(r); }
      Object.assign(r, { name: o.buyer_name || me.name, stars, text: String(text ?? '').trim(), created_at: new Date().toISOString() });
      save();
    },
    async buyerOrder(id, what) {
      const me = await meOr(), o = load().orders.find(x => x.id === id && x.buyer_id === me.id) ?? fail('order not found');
      if (what === 'cancel') { if (!canCancel(o, false)) fail('the shop already accepted this order; call them'); undo(o); }
      else { if (!['ready', 'out'].includes(o.status)) fail('this order is not on its way yet'); finish(o); }
      save();
    },

    async myShop() {
      const me = await demo.me(), s = me && load().shops.find(x => x.owner_id === me.id);
      if (!s) return null;
      const h = x => x.shop === s.handle, orders = S.orders.filter(h);
      return clone({ role: 'owner', shop: s, products: S.products.filter(p => h(p) && !p.archived).map(shopName), orders, promos: S.promos.filter(h), customers: S.customers.filter(h).sort((a, b) => b.spent - a.spent),
        staff: S.staff.filter(h), counts: S.counts.filter(h), expected_cash: expectedCash(orders, S.counts.find(h)?.created_at),
        shifts: S.shifts.filter(h), moves: S.moves.filter(h).slice(0, 200), rating: rating(s.handle), me: { id: me.id, name: me.name } });
    },
    async handleFree(handle) { const me = await demo.me(), s = shopBy(handle); return handleOk(handle) && (!s || s.owner_id === me?.id); },
    async saveShop(p) {
      const me = await meOr();
      if (!['seller', 'organisation'].includes(me.level)) fail('a seller badge is needed to open a shop');
      const handle = String(p.handle ?? '').trim().toLowerCase(), other = shopBy(handle);
      if (!handleOk(handle) || (other && other.owner_id !== me.id)) fail('this address is taken');
      if (!p.delivers && !p.pickup) fail('choose delivery or pickup');
      const hrs = cleanHours(p.hours); if (hrs.problem) fail(hrs.problem);
      p = { ...p, hours: hrs.hours };
      let s = S.shops.find(x => x.owner_id === me.id);
      if (!s) { s = { ...SHOP, id: uuid(), owner_id: me.id, level: me.level, created_at: new Date().toISOString() }; S.shops.unshift(s); }
      const old = s.handle;
      Object.assign(s, p, { suspended: !!s.suspended, handle, name: p.name.trim(), phone: phoneKey(p.phone), delivery_fee: num(p.delivery_fee) ?? 0, free_over: num(p.free_over), points_per_100: num(p.points_per_100) ?? 0, point_value: num(p.point_value) || 1 });
      if (old && old !== handle) for (const k of ['products', 'orders', 'promos', 'customers', 'counts', 'staff']) for (const x of S[k]) if (x.shop === old) x.shop = handle;
      S.mine = handle; save();
      return handle;
    },
    // for the admin page
    allShops() {
      const recent = o => o.status === 'done' && Date.now() - new Date(o.created_at) < 30 * 864e5;
      return load().shops.map(s => {
        const os = S.orders.filter(o => o.shop === s.handle && recent(o));
        return clone({ id: s.id, handle: s.handle, name: s.name, area: s.area, city: s.city, phone: s.phone, open: s.open, suspended: !!s.suspended, owner_id: s.owner_id, created_at: s.created_at,
          products: S.products.filter(p => p.shop === s.handle && shown(p)).length, orders: os.length, sales: r2(os.reduce((n, o) => n + o.total, 0)) });
      });
    },
    suspendShop(id, on) { const s = load().shops.find(x => x.id === id); if (s) { s.suspended = on; save(); } return s; },
    async sampleShop() { const me = await meOr(); load(); sampleShop(S, me); save(); },
    async resetShops() { S = seed(); save(); },
    async saveProduct(p, photo = null) {
      const s = await own();
      if (!(p.name ?? '').trim() || !(num(p.price) >= 0)) fail('enter a name and a price');
      if (p.sku && S.products.some(x => x.shop === s.handle && !x.archived && x.id !== p.id && x.sku?.toLowerCase() === p.sku.toLowerCase())) fail('another product has this code');
      let x = p.id ? S.products.find(y => y.id === p.id && y.shop === s.handle) ?? fail('not your product') : null;
      const vs = cleanVariants(p.variants ?? []); if (vs.problem) fail(vs.problem);
      if (!x) { x = { ...PRODUCT, id: uuid(), shop: s.handle, created_at: new Date().toISOString() }; S.products.unshift(x); }
      Object.assign(x, { name: p.name.trim(), description: p.description ?? '', category: p.category || null, price: num(p.price), was_price: num(p.was_price), cost: num(p.cost), sku: p.sku || '', stock: num(p.stock), low_at: num(p.low_at) ?? 3, published: p.published !== false,
        variants: vs.list, ...(vs.list.length && { stock: totalStock(vs.list) }) });
      if (photo) x.photo = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(photo); });
      save();
      return x.id;
    },
    async changeProduct(id, p) {
      const s = await own(), x = S.products.find(y => y.id === id && y.shop === s.handle) ?? fail('not your product');
      if (p.restock != null) {
        if (!(Number.isInteger(p.restock) && p.restock >= 1)) fail('bad quantity');
        if (hasVariants(x)) { const v = variantOf(x, p.v) ?? fail('vPick'); v.stock = (v.stock ?? 0) + p.restock; x.stock = totalStock(x.variants); } else x.stock = (x.stock ?? 0) + p.restock;
      }
      for (const k of ['price', 'published', 'archived']) if (p[k] != null) x[k] = p[k];
      save();
    },
    // a hand change to the stock with its reason; kept in a list the owner can read back
    async adjustStock(id, { reason, n, v = null, note = '' }) {
      const s = await own(), me = await meOr(), x = S.products.find(y => y.id === id && y.shop === s.handle) ?? fail('not your product');
      const vv = variantOf(x, v); if (hasVariants(x) && !vv) fail('vPick');
      const r = stockAfter(vv ? vv.stock : x.stock, reason, n); if (r.problem) fail(r.problem);
      if (vv) { vv.stock = r.stock; x.stock = totalStock(x.variants); } else x.stock = r.stock;
      S.moves.unshift({ shop: s.handle, product_id: x.id, name: vv ? `${x.name} — ${vv.name}` : x.name, reason, delta: r.delta, stock: r.stock, note: String(note ?? '').trim().slice(0, 200) || null, by: me.name, at: new Date().toISOString() });
      save();
      return r;
    },
    // goods brought back: chosen lines go back into stock and the money given back is written down
    async returnItems(id, picks, method) {
      const o = await ownOrder(id), me = await meOr();
      if (!['cash', 'telebirr', 'bank', 'card'].includes(method)) fail('rtMethod');
      const r = refundFor(o, picks); if (r.problem) fail(r.problem);
      for (const it of r.items) { const i = o.items[it.i]; moveStock(i.product_id, it.qty, i.variant_id); }
      (o.returns ??= []).push({ at: new Date().toISOString(), items: r.items, amount: r.amount, method, by: me.name });
      const c = o.phone && S.customers.find(x => x.shop === o.shop && x.phone === o.phone); if (c) c.spent = Math.max(0, r2(c.spent - r.amount));
      save();
      return r.amount;
    },
    // closing the shift: the report since the last close, with the cash counted; the cash count starts again too
    async closeShift(counted, note = '') {
      const s = await own(), me = await meOr();
      if (!(Number(counted) >= 0) || counted === '' || counted == null) fail('enter the cash you counted');
      const since = S.shifts.find(x => x.shop === s.handle)?.to ?? dayStart(), rep = shiftReport(S.orders.filter(o => o.shop === s.handle), since);
      const z = { shop: s.handle, ...rep, counted: Number(counted), note: String(note ?? '').trim() || null, by: me.name, created_at: rep.to };
      S.shifts.unshift(z);
      S.counts.unshift({ shop: s.handle, expected: expectedCash(S.orders.filter(o => o.shop === s.handle), S.counts.find(x => x.shop === s.handle)?.created_at), counted: Number(counted), note: z.note, created_at: rep.to });
      save();
      return clone(z);
    },
    async setOrder(id, status, code = null) {
      const o = await ownOrder(id);
      if (status === 'cancelled') { if (o.status === 'cancelled' || (o.channel === 'online' && o.status === 'done')) fail('this order is closed'); if (o.returns?.length) fail('rtVoid'); undo(o); }
      else {
        if (!nextSteps(o).includes(status)) fail(`the order cannot go from ${o.status} to ${status}`);
        if (status === 'done') { if (String(code ?? '').trim() !== o.code) return 'wrong code'; finish(o); } else o.status = status;
      }
      save();
      return 'ok';
    },
    async orderPaid(id) { (await ownOrder(id)).paid = true; save(); },
    async savePromo(p) {
      const s = await own(), code = codeKey(p.code);
      if (!/^[A-Z0-9]{3,20}$/.test(code)) fail('a code has 3–20 letters or digits');
      if (!(num(p.value) > 0) || (p.kind === 'percent' && num(p.value) > 100)) fail('check the discount');
      let c = S.promos.find(x => x.shop === s.handle && x.code === code);
      if (!c) { c = { shop: s.handle, code, uses: 0, created_at: new Date().toISOString() }; S.promos.unshift(c); }
      Object.assign(c, { kind: p.kind, value: num(p.value), min_total: num(p.min_total), ends_at: p.ends_at || null, max_uses: num(p.max_uses), active: p.active !== false });
      save();
    },
    async tillSale(p) {
      const s = await own(), me = await meOr();
      const twice = S.orders.find(o => o.client_id === p.client_id); if (twice) return twice.id;
      if (!p.items?.length) fail('the sale is empty');
      const phone = phoneKey(p.phone), c = S.customers.find(x => x.shop === s.handle && x.phone === phone);
      const items = p.items.map(i => { const x = S.products.find(y => y.id === i.id), v = variantOf(x, i.v);
        return { product_id: i.id ?? null, ...(v && { variant_id: v.id }), name: i.name, price: i.price, qty: i.qty, cost: x?.cost ?? null }; });
      const tot = tillTotals({ lines: items, off: p.off, points: Math.min(p.points || 0, c?.points ?? 0), pointValue: s.point_value });
      const earned = phone ? pointsFor(s, tot.total) : 0, at = p.at ?? new Date().toISOString();
      let payments = null;
      if (p.payments?.length) {
        payments = p.payments.map(x => ({ method: x.method, amount: r2(Number(x.amount)) }));
        if (splitProblem(tot.total, payments)) fail('spSum');
      }
      const method = payments ? [...payments].sort((a, b) => b.amount - a.amount)[0].method : p.pay_method, cashPart = payments ? payments.find(x => x.method === 'cash')?.amount ?? null : method === 'cash' ? tot.total : null;
      const o = { id: uuid(), client_id: p.client_id, shop: s.handle, number: nextNo(s), channel: 'till', status: 'done', buyer_id: null, buyer_name: p.name || null, phone, address: null, note: null, fulfil: 'pickup',
        pay_method: method, payments, paid: true, subtotal: tot.subtotal, discount: tot.discount, promo_code: null, points_used: tot.pointsUsed, points_earned: earned, delivery_fee: 0, total: tot.total,
        cash_received: cashPart != null ? Math.max(num(p.cash_received) ?? 0, cashPart) : null, created_at: at, done_at: at, items,
        cashier_id: me.id, cashier_name: me.name || null };
      for (const i of items) moveStock(i.product_id, -i.qty, i.variant_id);
      if (phone) customer(s.handle, phone, p.name, tot.total, earned - tot.pointsUsed);
      S.orders.unshift(o); save();
      return o.id;
    },
    async tillCustomer(phone) { const s = await own(), c = S.customers.find(x => x.shop === s.handle && x.phone === phoneKey(phone)); return c ? { phone: c.phone, name: c.name, points: c.points } : null; },
    async countCash(counted, note) {
      const d = await this.myShop();
      S.counts.unshift({ shop: d.shop.handle, expected: d.expected_cash, counted: Number(counted), note: note || null, created_at: new Date().toISOString() }); save();
      return { expected: d.expected_cash, counted: Number(counted) };
    },
    async setStaff(username, role) {
      const s = await own(), u = String(username).trim().replace(/^@/, '');
      if (!/^\w{4,32}$/.test(u)) fail('nobody on Nekir has that Telegram name');
      S.staff = S.staff.filter(x => !(x.shop === s.handle && x.username.toLowerCase() === u.toLowerCase()));
      if (role) S.staff.push({ shop: s.handle, username: u, name: u, role });
      save();
    },
  });
}
