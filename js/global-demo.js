// Global Sales by Nekir on sample data. Its live twin is web/js/global-api.js over supabase/migrations/0025_global.sql
// (docs/global.md); keep the two answering alike. Like Qatera it is kept in this browser (localStorage), so a request made while trying the
// app is still there after a reload. Nothing leaves the phone. Every name, phone, price and request below is a sample.
import { phoneKey } from './shop-core.js?v=c2c4555402';
import { FEES, LIMITS, PHOTOS, checkRequest, checkOffer, priceOffer, advanceOf, cleanLink, refCode, NEXT, isOver, canCancel, canStep, bidProblem, needsAnswer, boardView,
  checkPics, asPic, validUntil, isExpired, checkShipment, checkRating, canRate, reputation } from './global-core.js?v=c2c4555402';

const KEY = 'nekir_demo_global_v2';
// What each sample seller already had on Nekir before Global Sales (the same figures as the sample people in demo.js).
const REP = { 'u-almaz': { rating: 4.9, reviews: 31, deals: 44 }, 'u-dawit': { rating: 4.6, reviews: 12, deals: 17 }, 'u-yonas': { rating: 4.5, reviews: 9, deals: 14 },
  'u-me': { rating: 4.8, reviews: 6, deals: 9 }, 'u-kidus': { rating: 4.7, reviews: 58, deals: 120 } };
const HOUR = 3600e3;
const at = h => new Date(Date.now() + h * HOUR).toISOString();
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

function seed() {
  const S = { v: 2, reqs: [], ratings: [], n: 100 };
  let n = 0, k = 0;
  const req = (owner_id, owner_name, title, h, more = {}) => {
    const r = { id: `gr-${++n}`, code: more.code ?? `NG-${'KMPQRSTW'[n % 8]}${String(3111 + n * 1789).slice(0, 4)}${'ABCDEFGH'[n % 8]}`, owner_id, owner_name, owner_verified: true, phone: '+251911000050', title, details: '', kind: 'other', qty: 1, source: 'any',
      budget: null, show_budget: true, link: null, city: 'Addis Ababa', need_by: null, open_bids: true, status: 'open', advance_paid: false, offers: [], messages: [], events: [{ at: at(h), status: 'open' }],
      photos: [], shipment: null, rating: null, seen_owner: at(0), seen_admin: at(0), close_reason: null, created_at: at(h), ...more };
    S.reqs.push(r); return r;
  };
  const say = (r, from, text, h) => r.messages.push({ id: `gm-${++k}`, from, text, photos: [], at: at(h) });
  const offer = (r, kind, o, h, by = null) => r.offers.push({ id: `go-${++k}`, kind, by_id: by?.[0] ?? null, by_name: by?.[1] ?? null, by_level: by?.[2] ?? null, source: o.source, days: o.days, note: o.note ?? '', ...priceOffer(o, kind),
    status: o.status ?? 'live', valid_until: at(h + (o.valid ?? 7) * 24), created_at: at(h) });
  const rate = (r, seller, stars, text, h) => { r.rating = { stars, text, at: at(h) }; S.ratings.push({ req: r.id, seller, stars, text, by_name: r.owner_name, at: at(h) }); };
  const step = (r, status, h) => r.events.push({ at: at(h), status });
  const YONAS = ['u-yonas', 'ዮናስ በቀለ', 'seller'], ALMAZ = ['u-almaz', 'አልማዝ ተስፋዬ', 'seller'], DAWIT = ['u-dawit', 'ዳዊት ኃይሌ', 'seller'];

  // Selam's phone: Nekir has answered and quoted, one seller has bid. She has not chosen yet.
  let r = req('u-selam', 'ሰላም ገብሬ', 'iPhone 15 Pro 256GB — Natural Titanium', -30, { code: 'NG-SELAM4', kind: 'phone', details: 'አዲስ፣ ያልተከፈተ። ሁለት ሲም (physical dual SIM) ቢሆን እመርጣለሁ።', budget: 190000, source: 'ae', seen_owner: at(-27), photos: ['img/phone.webp'] });
  say(r, 'owner', 'ሰላም፣ ሁለት ሲም ያለው ማግኘት ይቻላል?', -29);
  say(r, 'nekir', 'ሰላም ሰላም። አዎ፣ ከዱባይ የሚመጣው ሁለት ፊዚካል ሲም አለው። ሙሉ ዋጋውን ከታች ልኬልዎታለሁ፤ በ12 ቀን ይደርሳል።', -26);
  offer(r, 'nekir', { source: 'ae', days: 12, item: 148000, shipping: 4500, duty: 21000, note: 'አዲስ፣ የታሸገ፣ የ1 ዓመት ዋስትና ያለው።' }, -26);
  offer(r, 'bid', { source: 'cn', days: 20, price: 179000, note: 'ከሆንግ ኮንግ፣ ሁለት ሲም። ደረሰኝ አለው።' }, -10, DAWIT);
  offer(r, 'bid', { source: 'ae', days: 10, price: 172000, note: 'ለአንድ ቀን ብቻ የሚቆይ ዋጋ።', valid: 1 }, -28, YONAS);      // stood for one day only: now past its date
  // nobody has answered these two yet: they wait on the admin's desk
  req('u-gs-1', 'ናሙና ጠያቂ', 'Singer Heavy Duty 4423 የልብስ ስፌት ማሽን', -5, { kind: 'machine', qty: 3, details: 'ለልብስ ስፌት ቤት። 220V መሆን አለበት።', budget: 75000, city: 'Hawassa' });
  r = req('u-gs-2', 'ናሙና ጠያቂ', 'Lenovo ThinkPad T14 Gen 4 — 16GB / 512GB', -2, { kind: 'computer', open_bids: false, link: 'https://www.lenovo.com/thinkpad-t14', budget: 120000, show_budget: false, city: 'Bahir Dar' });
  say(r, 'owner', 'የአማርኛ ኪቦርድ ስቲከር አብሮ ቢመጣ ደስ ይለኛል።', -2);
  // an open request where two sellers compete
  r = req('u-gs-3', 'ናሙና ጠያቂ', 'Toyota Vitz 2008 የፍሬን ሸራ እና ዲስክ — የፊት', -50, { kind: 'parts', qty: 4, details: 'ኦሪጅናል (Toyota genuine) ብቻ።', budget: 30000, source: 'ae', city: 'Adama' });
  say(r, 'nekir', 'ጥያቄዎን አይተናል። ዋጋ እያጣራን ነው፤ የተረጋገጡ ሻጮችም ዋጋ አቅርበዋል።', -44);
  offer(r, 'bid', { source: 'ae', days: 14, price: 27500, note: 'Toyota genuine፣ ከዱባይ።' }, -40, DAWIT);
  offer(r, 'bid', { source: 'cn', days: 25, price: 21000, note: 'OEM ጥራት፣ ኦሪጅናል አይደለም።' }, -33, YONAS);
  // agreed and on its way
  r = req('u-almaz', 'አልማዝ ተስፋዬ', 'የሠርግ ልብስ ዳንቴል ጨርቅ — 50 ሜትር፣ ነጭ', -400, { kind: 'clothes', qty: 50, source: 'tr', budget: 95000, status: 'shipped', advance_paid: true });
  say(r, 'owner', 'ናሙናውን በፎቶ ማየት እችላለሁ?', -396); say(r, 'nekir', 'ፎቶውን በቴሌግራም ልከንልዎታል። ከኢስታንቡል ነው።', -390);
  offer(r, 'nekir', { source: 'tr', days: 18, item: 62000, shipping: 6000, duty: 14500, status: 'accepted' }, -389);
  step(r, 'agreed', -380); step(r, 'advance', -370); step(r, 'ordered', -360); step(r, 'shipped', -120);
  r.shipment = { carrier: 'Ethiopian Airlines Cargo', tracking: 'ET-071-48213366', eta: at(72).slice(0, 10), at: at(-120) };
  // finished, bought through a seller's bid, and rated
  r = req('u-yonas', 'ዮናስ በቀለ', 'የነሐስ ጽና — 20', -900, { kind: 'church', qty: 20, source: 'eu', status: 'delivered', advance_paid: true });
  offer(r, 'bid', { source: 'eu', days: 30, price: 88000, note: 'ከግሪክ፣ በእጅ የተሠራ።', status: 'accepted' }, -880, ALMAZ);
  step(r, 'agreed', -870); step(r, 'advance', -860); step(r, 'ordered', -850); step(r, 'shipped', -500); step(r, 'arrived', -200); step(r, 'delivered', -180);
  r.shipment = { carrier: 'DHL Express', tracking: '4417 2290 61', eta: at(-210).slice(0, 10), at: at(-500) };
  rate(r, 'u-almaz', 5, 'ጽናዎቹ በጣም ያማሩ ናቸው፤ በቃሏ መሠረት በሰዓቱ ደረሱ።', -170);
  // Almaz's sewing machine parts: received, waiting for her rating
  r = req('u-almaz', 'አልማዝ ተስፋዬ', 'Juki DDL-8700 የስፌት ማሽን መለዋወጫ — መርፌ እና ቦቢን', -700, { kind: 'parts', qty: 2, source: 'cn', status: 'delivered', advance_paid: true, details: 'ለኢንዱስትሪ ስፌት ማሽን። 100 መርፌ (DBx1 መጠን 14) እና 20 ቦቢን።', budget: 9000 });
  offer(r, 'bid', { source: 'cn', days: 21, price: 7800, note: 'ኦሪጅናል Organ መርፌ።', status: 'accepted' }, -690, DAWIT);
  step(r, 'agreed', -680); step(r, 'advance', -676); step(r, 'ordered', -670); step(r, 'shipped', -600); step(r, 'arrived', -230); step(r, 'delivered', -220);
  r.shipment = { carrier: 'Aramex', tracking: 'AX 3301 7745 902', eta: at(-240).slice(0, 10), at: at(-600) };
  say(r, 'nekir', 'እቃዎ አዲስ አበባ ደርሷል። ቦሌ ከሚገኘው ቢሮአችን መውሰድ ይችላሉ።', -230);
  return S;
}

export function extendGlobalDemo(demo, { storage = globalThis.localStorage } = {}) {
  let S = null;
  const load = () => {
    if (S) return S;
    try { S = JSON.parse(storage?.getItem(KEY) ?? 'null'); } catch { S = null; }
    if (!S || S.v !== 2) S = seed();
    return S;
  };
  // false when the phone's storage is full (photos are the heavy part): the caller takes the change back and says so
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } };
  const savePics = undo => { if (!save()) { undo(); fail('this phone has no room for more photos'); } };
  const pics = async list => Promise.all([...(list ?? [])].map(asPic));
  const meOr = async () => { const me = (await demo.me()) ?? fail('sign in first'); if (me.blocked) fail('this account is blocked'); return me; };
  const adminOr = async () => { const me = await meOr(); return me.admin ? me : fail('admins only'); };
  const newId = p => `${p}-${(++load().n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const now = () => new Date().toISOString();
  const byId = id => load().reqs.find(r => r.id === id);
  const roleOf = (r, me) => (r.owner_id === me.id ? 'owner' : me.admin ? 'admin' : null);
  const unread = (r, role) => r.messages.filter(m => (role === 'owner' ? m.from === 'nekir' && m.at > r.seen_owner : m.from === 'owner' && m.at > r.seen_admin)).length;
  const live = r => r.offers.filter(o => o.status === 'live');
  const won = r => r.offers.find(o => o.status === 'accepted') ?? null;
  const event = (r, status) => r.events.push({ at: now(), status });
  const shipOf = o => ({ carrier: clean(o.carrier, 60), tracking: clean(o.tracking, 40).toUpperCase(), eta: String(o.eta).slice(0, 10), at: now() });
  const brief = (r, role) => ({ id: r.id, code: r.code, title: r.title, kind: r.kind, city: r.city, status: r.status, budget: r.budget, offers: live(r).filter(o => !isExpired(o)).length, rate: role === 'owner' && canRate(r), total: won(r)?.total ?? null, unread: unread(r, role), needs: needsAnswer(r),
    created_at: r.created_at, last_at: r.messages.at(-1)?.at ?? r.created_at, ...(role === 'admin' ? { owner_name: r.owner_name } : {}) });
  // a seller's standing, with the newest words a Global Sales buyer wrote about them
  const repOf = seller => {
    const mine = load().ratings.filter(x => x.seller === seller).sort((a, b) => b.at.localeCompare(a.at));
    const deals = load().reqs.filter(r => r.status === 'delivered' && r.offers.some(o => o.status === 'accepted' && (o.by_id ?? 'nekir') === seller)).length;
    return { ...reputation(REP[seller] ?? null, mine.map(x => x.stars), deals), last: mine.find(x => x.text) ? { stars: mine.find(x => x.text).stars, text: mine.find(x => x.text).text } : null };
  };
  // a seller sees their own name on an offer; the buyer and the admin see every seller's
  const offerView = (o, me) => ({ ...clone(o), mine: o.kind === 'bid' && o.by_id === me.id, expired: isExpired(o), rep: repOf(o.by_id ?? 'nekir') });

  return Object.assign(demo, {
    async glHome() {
      const s = load(), me = await demo.me(), newest = (a, b) => b.created_at.localeCompare(a.created_at);
      return { fees: { ...FEES }, admin: !!me?.admin, level: me?.level ?? null,
        mine: me ? s.reqs.filter(r => r.owner_id === me.id).sort(newest).map(r => brief(r, 'owner')) : [],
        board: s.reqs.filter(r => r.status === 'open' && r.open_bids).sort(newest).slice(0, 6).map(r => boardView(r, me)),
        waiting: me?.admin ? s.reqs.filter(needsAnswer).length : 0, done: s.reqs.filter(r => r.status === 'delivered').length };
    },
    async glAsk(o) {
      const me = await meOr(), s = load();
      const p = { title: clean(o.title, 100), details: clean(o.details, 1000), kind: o.kind, qty: Number(o.qty || 1), source: o.source || 'any', budget: o.budget === '' || o.budget == null ? null : Math.round(Number(o.budget)),
        show_budget: o.show_budget !== false, link: clean(o.link, 300), city: o.city, phone: o.phone, need_by: o.need_by || null, open_bids: o.open_bids !== false, agreed: !!o.agreed };
      const bad = checkRequest({ ...p, title: String(o.title ?? '').trim(), details: String(o.details ?? '') }); if (bad) fail(bad);
      const photos = await pics(o.photos), badPic = checkPics(photos, PHOTOS.request_max); if (badPic) fail(badPic);
      if (s.reqs.filter(r => r.owner_id === me.id && r.status === 'open').length >= LIMITS.open_max) fail('you already have five open requests');
      let code; do code = refCode(); while (s.reqs.some(r => r.code === code));
      const t = now(), row = { id: newId('gr'), code, owner_id: me.id, owner_name: me.name, owner_verified: !!me.level, phone: phoneKey(p.phone), title: p.title, details: p.details, kind: p.kind, qty: p.qty, source: p.source, budget: p.budget,
        show_budget: p.show_budget, link: cleanLink(p.link), city: p.city, need_by: p.need_by, open_bids: p.open_bids, status: 'open', advance_paid: false, offers: [], messages: [], events: [{ at: t, status: 'open' }],
        photos, shipment: null, rating: null, seen_owner: t, seen_admin: t, close_reason: null, created_at: t };
      s.reqs.push(row); savePics(() => s.reqs.pop()); return row.id;
    },
    // the whole request, for the person who asked and for an admin. Opening it marks the chat as read.
    async glRequest(id) {
      const me = await meOr(), r = byId(id), role = r && roleOf(r, me);
      if (!role) return null;
      const key = role === 'owner' ? 'seen_owner' : 'seen_admin';
      if (unread(r, role)) { r[key] = now(); save(); }
      const w = won(r);
      return { id: r.id, code: r.code, role, title: r.title, details: r.details, kind: r.kind, qty: r.qty, source: r.source, budget: r.budget, show_budget: r.show_budget, link: r.link, city: r.city, need_by: r.need_by, open_bids: r.open_bids,
        status: r.status, advance_paid: r.advance_paid, close_reason: r.close_reason, created_at: r.created_at, events: clone(r.events), phone: r.phone,
        photos: [...(r.photos ?? [])], shipment: clone(r.shipment ?? null), rating: clone(r.rating ?? null), can_rate: role === 'owner' && canRate(r) && !!w,
        ...(role === 'admin' ? { owner_name: r.owner_name, owner_id: r.owner_id, owner_verified: r.owner_verified } : {}),
        offers: r.offers.filter(o => o.status !== 'withdrawn').map(o => offerView(o, me)).sort((a, b) => (a.status === 'accepted' ? -1 : b.status === 'accepted' ? 1 : a.expired !== b.expired ? (a.expired ? 1 : -1) : a.total - b.total)),
        messages: r.messages.map(m => ({ ...m, photos: [...(m.photos ?? [])], mine: (m.from === 'owner') === (role === 'owner') })),
        accepted: w ? offerView(w, me) : null, advance: w ? advanceOf(w.total) : null, can_cancel: role === 'owner' && canCancel(r), can_step: role === 'admin' && canStep(r), next: NEXT[r.status] ?? null };
    },
    // a message: words, photos, or both
    async glSay(id, text, photos = []) {
      const me = await meOr(), r = byId(id), role = r && roleOf(r, me), body = String(text ?? '').trim();
      if (!role) fail('request not found');
      if (r.status === 'cancelled') fail('this request is closed');
      const list = await pics(photos);
      if ((!body && !list.length) || body.length > LIMITS.msg_max) fail('write a message (1000 letters at most)');
      const badPic = checkPics(list, PHOTOS.msg_max) ?? checkPics(list, PHOTOS.chat_max, r.messages.reduce((a, m) => a + (m.photos?.length ?? 0), 0)); if (badPic) fail(badPic);
      if (r.messages.length >= LIMITS.msgs_max) fail('this chat is full; call Nekir');
      const t = now(), key = role === 'owner' ? 'seen_owner' : 'seen_admin', was = r[key];
      r.messages.push({ id: newId('gm'), from: role === 'owner' ? 'owner' : 'nekir', text: body, photos: list, at: t });
      r[key] = t; savePics(() => { r.messages.pop(); r[key] = was; }); return true;
    },
    async glAccept(id, offerId) {
      const me = await meOr(), r = byId(id);
      if (!r || r.owner_id !== me.id) fail('request not found');
      if (r.status !== 'open') fail('you have already chosen an offer');
      const o = r.offers.find(x => x.id === offerId && x.status === 'live') ?? fail('that offer is no longer there');
      if (isExpired(o)) fail('this offer has expired; ask for a new price in the chat');
      for (const x of live(r)) x.status = x === o ? 'accepted' : 'lost';
      r.status = 'agreed'; event(r, 'agreed'); save(); return true;
    },
    async glCancel(id) {
      const me = await meOr(), r = byId(id);
      if (!r || r.owner_id !== me.id) fail('request not found');
      if (!canCancel(r)) fail('the advance is paid; talk to Nekir in the chat');
      for (const x of r.offers) if (x.status === 'live' || x.status === 'accepted') x.status = 'lost';
      r.status = 'cancelled'; event(r, 'cancelled'); save(); return true;
    },
    async glReceived(id) {
      const me = await meOr(), r = byId(id);
      if (!r || r.owner_id !== me.id) fail('request not found');
      if (r.status !== 'arrived') fail('it has not arrived yet');
      r.status = 'delivered'; event(r, 'delivered'); save(); return true;
    },
    // after receiving, the buyer rates whoever brought it: the seller who won, or Nekir. Once.
    async glRate(id, o = {}) {
      const me = await meOr(), r = byId(id);
      if (!r || r.owner_id !== me.id) fail('request not found');
      if (r.status !== 'delivered') fail('rate it after you have received it');
      if (r.rating) fail('you have already rated this');
      const bad = checkRating(o); if (bad) fail(bad);
      const w = won(r) ?? fail('request not found'), rating = { stars: Number(o.stars), text: clean(o.text, LIMITS.note_max), at: now() };
      r.rating = rating; load().ratings.push({ req: r.id, seller: w.by_id ?? 'nekir', ...rating, by_name: r.owner_name }); save(); return true;
    },

    // ----- the bid board -----
    async glBoard({ kind = '' } = {}) {
      const me = await demo.me(), open = load().reqs.filter(r => r.status === 'open' && r.open_bids).sort((a, b) => b.created_at.localeCompare(a.created_at));
      return { kinds: [...new Set(open.map(r => r.kind))], items: open.filter(r => !kind || r.kind === kind).map(r => boardView(r, me)) };
    },
    async glBoardItem(id) { const me = await demo.me(), r = byId(id); return r && r.status === 'open' && r.open_bids ? { ...boardView(r, me), problem: bidProblem(r, me), fees: { ...FEES } } : null; },
    async glBid(id, o) {
      const me = await meOr(), r = byId(id) ?? fail('request not found');
      const no = bidProblem(r, me) ?? checkOffer(o, 'bid'); if (no) fail(no);
      const had = r.offers.find(x => x.kind === 'bid' && x.by_id === me.id && x.status === 'live');
      if (!had && live(r).length >= LIMITS.offers_max) fail('this request has enough offers');
      const row = { kind: 'bid', by_id: me.id, by_name: me.name, by_level: me.level, source: o.source, days: Number(o.days), note: clean(o.note, 300), ...priceOffer(o, 'bid'), status: 'live', valid_until: validUntil(o.valid), created_at: now() };
      if (had) Object.assign(had, row); else r.offers.push({ id: newId('go'), ...row });      // one bid each: a new price replaces the old one
      save(); return (had ?? r.offers.at(-1)).id;
    },
    // a seller takes back their own bid; an admin may remove any offer while the request is still open
    async glWithdraw(id, offerId) {
      const me = await meOr(), r = byId(id) ?? fail('request not found'), o = r.offers.find(x => x.id === offerId && x.status === 'live') ?? fail('that offer is no longer there');
      if (!(me.admin || (o.kind === 'bid' && o.by_id === me.id))) fail('that offer is no longer there');
      if (r.status !== 'open') fail('you have already chosen an offer');
      o.status = 'withdrawn'; save(); return true;
    },
    async glMyBids() {
      const me = await meOr();
      return load().reqs.flatMap(r => r.offers.filter(o => o.kind === 'bid' && o.by_id === me.id).map(o => ({ id: o.id, request: r.id, title: r.title, qty: r.qty, city: r.city, total: o.total, keeps: o.keeps, days: o.days, source: o.source, status: isExpired(o) ? 'expired' : o.status,
        open: r.status === 'open' && r.open_bids, request_status: r.status, created_at: o.created_at }))).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },

    // ----- the admin's side -----
    async glDesk() {
      await adminOr();
      const all = load().reqs.map(r => brief(r, 'admin')).sort((a, b) => b.last_at.localeCompare(a.last_at));
      return { wait: all.filter(r => r.needs), open: all.filter(r => r.status === 'open' && !r.needs), go: all.filter(r => !r.needs && !['open', 'delivered', 'cancelled'].includes(r.status)), done: all.filter(r => ['delivered', 'cancelled'].includes(r.status)) };
    },
    async glWaiting() { const me = await demo.me(); return me?.admin ? load().reqs.filter(needsAnswer).length : 0; },
    async glQuote(id, o) {
      await adminOr(); const r = byId(id) ?? fail('request not found');
      if (r.status !== 'open') fail('you have already chosen an offer');
      const bad = checkOffer(o, 'nekir'); if (bad) fail(bad);
      if (live(r).filter(x => x.kind === 'nekir').length >= LIMITS.nekir_offers_max) fail('three Nekir offers at most; remove one first');
      r.offers.push({ id: newId('go'), kind: 'nekir', by_id: null, by_name: null, by_level: null, source: o.source, days: Number(o.days), note: clean(o.note, 300), ...priceOffer(o, 'nekir'), status: 'live', valid_until: validUntil(o.valid), created_at: now() });
      save(); return r.offers.at(-1).id;
    },
    async glAdvance(id) {
      await adminOr(); const r = byId(id) ?? fail('request not found');
      if (r.status !== 'agreed' || r.advance_paid) fail('there is no advance to record');
      r.advance_paid = true; event(r, 'advance'); save(); return true;
    },
    // one step on. Marking it shipped needs the carrier, the tracking number and the expected date.
    async glStep(id, ship = null) {
      await adminOr(); const r = byId(id) ?? fail('request not found');
      if (r.status === 'agreed' && !r.advance_paid) fail('record the advance first');
      if (!canStep(r)) fail('there is no next step');
      if (NEXT[r.status] === 'shipped') { const bad = checkShipment(ship); if (bad) fail(bad); r.shipment = shipOf(ship); }
      r.status = NEXT[r.status]; event(r, r.status); save(); return r.status;
    },
    // the carrier changed its date, or the tracking number was wrong
    async glShipment(id, ship) {
      await adminOr(); const r = byId(id) ?? fail('request not found');
      if (r.status !== 'shipped') fail('it is not on the way');
      const bad = checkShipment(ship); if (bad) fail(bad);
      r.shipment = shipOf(ship); save(); return true;
    },
    async glClose(id, reason = '') {
      await adminOr(); const r = byId(id) ?? fail('request not found');
      if (isOver(r)) fail('this request is closed');
      for (const x of r.offers) if (x.status === 'live' || x.status === 'accepted') x.status = 'lost';
      Object.assign(r, { status: 'cancelled', close_reason: clean(reason, 200) || null }); event(r, 'cancelled'); save(); return true;
    },
  });
}
