// Websites by Nekir on sample data. The live twin is sites-api.js (supabase/migrations/0027_sites.sql), not yet run on a
// live project (docs/sites.md). Kept in this browser (localStorage) like Qatera and Global Sales; nothing leaves the phone.
// Every business, phone, price and address below is a sample (example.com is a reserved name, never a real site).
import { phoneKey } from './shop-core.js?v=b731c2e4cc';
import { LIMITS, EXTRAS, LANGS, estimate, advanceOf, checkOrder, checkQuote, canCancel, NEXT, launchProblem, needsAnswer, isOver, refCode, cleanLink,
  cleanBrief, CONTENT, checkContent, canSendContent, CARE, checkTicket, checkReview, addYear, addMonth, isLive, asPic } from './sites-core.js?v=b731c2e4cc';

const KEY = 'nekir_demo_sites_v2';
const HOUR = 3600e3;
const at = h => new Date(Date.now() + h * HOUR).toISOString();
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

function seed() {
  const S = { v: 2, orders: [], n: 100 };
  let n = 0, k = 0;
  const order = (owner_id, owner_name, o, h, more = {}) => {
    const r = { id: `ws-${++n}`, code: more.code ?? `NW-${'KMPQRSTW'[n % 8]}${'ABCDEFGH'[n % 8]}${String(5310 + n * 1789).slice(0, 4)}`, owner_id, owner_name, phone: '+251911000060', examples: [], shop: '', budget: null, need_by: null,
      logo: false, writing: false, domain: true, langs: ['am', 'en'], brief: cleanBrief(null), ...o, estimate: estimate({ domain: true, langs: ['am', 'en'], ...o }), quote: null, status: 'asked', advance_paid: false, rest_paid: false, approved: false, rounds: 0, preview: null, url: null, showcase: false,
      content: [], menu_text: '', care: null, domain_until: null, tickets: [], review: null,
      messages: [], events: [{ at: at(h), status: 'asked' }], seen_owner: at(0), seen_team: at(0), close_reason: null, created_at: at(h), ...more };
    S.orders.push(r); return r;
  };
  const pic = (r, kind, src, h) => r.content.push({ id: `wc-${++k}`, kind, src, at: at(h) });
  const day = h => at(h).slice(0, 10);
  const say = (r, from, text, h) => r.messages.push({ id: `wm-${++k}`, from, text, at: at(h) });
  const quote = (r, price, days, scope, h) => { r.quote = { price, days, scope, at: at(h) }; r.status = 'quoted'; r.events.push({ at: at(h), status: 'quoted' }); };
  const step = (r, status, h) => { r.status = status; r.events.push({ at: at(h), status }); };

  // Selam's café: the team has answered and priced it; she has not accepted yet
  let r = order('u-selam', 'ሰላም ገብሬ', { name: 'ሰላም ቡና', about: 'ቡና እና ቁርስ ቤት፤ ሳሪስ። ዝርዝር ምግብ፣ ስልክ፣ ካርታ እና ቴሌግራም ይኑረው።', pkg: 'page', logo: true,
    brief: { style: 'heritage', colours: ['brown', 'gold'], pages: ['home', 'menu', 'contact'], sections: ['telegram', 'call', 'map', 'hours'] } }, -30,
    { code: 'NW-SELAM5', seen_owner: at(-28), menu_text: 'ቡና — 40 ብር\nማኪያቶ — 50 ብር\nፍርፍር — 120 ብር\nእንቁላል ፍርፍር — 140 ብር' });
  pic(r, 'photo', 'img/cups.webp', -29); pic(r, 'photo', 'img/jebena.webp', -29);
  say(r, 'owner', 'የምግብ ዝርዝሩን በፎቶ መላክ እችላለሁ?', -29);
  say(r, 'nekir', 'አዎ፣ እዚሁ ወይም በቴሌግራም ይላኩልን። ሎጎውንም ሦስት አማራጭ አዘጋጅተን እናሳይዎታለን።', -27);
  quote(r, 12500, 8, 'አንድ ገጽ (አማርኛ እና እንግሊዝኛ)፣ የምግብ ዝርዝር፣ ካርታ፣ የቴሌግራም ቁልፍ፣ ሎጎ (3 አማራጭ)፣ የአንድ ዓመት .com አድራሻ።', -27);
  // two new orders waiting for the team
  order('u-ws-1', 'ናሙና ደንበኛ', { name: 'ናሙና የሕንጻ መሣሪያ መደብር', about: 'ሲሚንቶ፣ ብረት እና የቧንቧ እቃ በጅምላ። ዋጋችንን እና ስልካችንን ደንበኞች እንዲያዩ እንፈልጋለን።', pkg: 'business', langs: ['am', 'en', 'om'] }, -4);
  r = order('u-ws-2', 'ናሙና ሰንበት ት/ቤት', { name: 'ናሙና ሰንበት ት/ቤት', about: 'የሰንበት ትምህርት ቤታችን መርሐ ግብር፣ ማስታወቂያዎች እና የመዝሙር ግጥሞች።', pkg: 'parish', domain: false }, -2);
  say(r, 'owner', 'የቤተ ክርስቲያኑ ፎቶዎች አሉን። ዋጋው ስንት ይሆናል?', -2);
  // Almaz's dress shop: agreed, advance paid, being built
  r = order('u-almaz', 'አልማዝ ተስፋዬ', { name: 'አልማዝ የሀበሻ ልብስ', about: 'የሀበሻ ቀሚስ እና ነጠላ። ደንበኞች በስልክ ዘዴ (ቴሌብር) ከፍለው እንዲያዝዙ።', pkg: 'store', shop: '#/shop/u-almaz', writing: true,
    brief: { style: 'classic', colours: ['white', 'gold', 'green'], pages: ['home', 'products', 'gallery', 'about', 'contact'], sections: ['order', 'pay', 'telegram', 'reviews'] } }, -500, { advance_paid: true });
  for (const p of ['img/kemis.webp', 'img/netela.webp', 'img/kemis-detail.webp', 'img/dress-shop.webp']) pic(r, 'photo', p, -460);
  quote(r, 64000, 30, 'የኦንላይን መደብር እስከ 10 ገጽ፣ ቴሌብር እና ቻፓ ክፍያ፣ ከነኪር ሱቅዎ ጋር የተገናኙ እቃዎች፣ የ1 ዓመት .com አድራሻ።', -490);
  step(r, 'agreed', -480); r.events.push({ at: at(-470), status: 'advance' }); step(r, 'design', -470); step(r, 'build', -300);
  // finished and shown in the portfolio
  r = order('u-parish', 'ናሙና ደብር', { name: 'ናሙና ደብር ቅድስት ማርያም', about: 'የቅዳሴ ሰዓት፣ የበዓላት ማስታወቂያ እና በስልክ የሚሰጥ ስጦታ።', pkg: 'parish' }, -1500, { advance_paid: true, rest_paid: true, approved: true, showcase: true, url: 'https://parish.example.com', preview: 'https://preview.example.com/parish' });
  quote(r, 15000, 10, 'የደብር ድረ-ገጽ፦ 5 ገጽ፣ አማርኛ እና እንግሊዝኛ፣ የስጦታ ገጽ።', -1490);
  step(r, 'agreed', -1480); step(r, 'design', -1470); step(r, 'build', -1400); step(r, 'review', -1300); step(r, 'live', -1250);
  r.domain_until = day(365 * 24 - 1250);
  r.review = { stars: 5, text: 'ምእመናን የቅዳሴ ሰዓቱን እና ማስታወቂያውን በስልካቸው ያያሉ። ቡድኑ በትዕግሥት ሠራልን።', public: true, at: at(-1200) };
  // Almaz's first site, a year old: on the monthly care plan, its address renews soon, one update done and one waiting
  r = order('u-almaz', 'አልማዝ ተስፋዬ', { name: 'አልማዝ ጥልፍ ሥራ', about: 'በእጅ የሚሠራ ጥልፍ ለቀሚስ እና ለነጠላ፤ ትዕዛዝ በስልክ እና በቴሌግራም።', pkg: 'page',
    brief: { style: 'heritage', colours: ['white', 'green'], pages: ['home'], sections: ['telegram', 'call', 'map'] } }, -8000,
    { code: 'NW-TILF26', advance_paid: true, rest_paid: true, approved: true, url: 'https://tilf.example.com', preview: 'https://preview.example.com/tilf' });
  quote(r, 9500, 6, 'አንድ ገጽ፣ አማርኛ እና እንግሊዝኛ፣ የቴሌግራም እና የስልክ ቁልፍ፣ ካርታ፣ የአንድ ዓመት .com አድራሻ።', -7990);
  step(r, 'agreed', -7980); step(r, 'design', -7970); step(r, 'build', -7900); step(r, 'review', -7850); step(r, 'live', -7800); step(r, 'care', -7800);
  pic(r, 'logo', 'img/kemis-detail-s.webp', -7960); pic(r, 'photo', 'img/netela.webp', -7960);
  r.care = { since: at(-7800), paid_until: day(9 * 24) }; r.domain_until = day(18 * 24);
  r.tickets.push({ id: `wt-${++k}`, text: 'አዲሱን የዋጋ ዝርዝር ጨምሩልኝ፦ ጥልፍ ለቀሚስ ከ2,500 ብር፣ ለነጠላ ከ1,200 ብር።', status: 'done', at: at(-400), answer: 'ተጨምሯል። በገጹ ታችኛው ክፍል ይታያል።', done_at: at(-380) });
  r.tickets.push({ id: `wt-${++k}`, text: 'ስልክ ቁጥሩን ወደ 0911 46 72 19 ቀይሩልኝ።', status: 'open', at: at(-6), answer: null, done_at: null });
  r.events.push({ at: at(-400), status: 'ticket' }, { at: at(-380), status: 'ticket_done' }, { at: at(-6), status: 'ticket' });
  return S;
}

export function extendSitesDemo(demo, { storage = globalThis.localStorage } = {}) {
  let S = null;
  const load = () => {
    if (S) return S;
    try { S = JSON.parse(storage?.getItem(KEY) ?? 'null'); } catch { S = null; }
    if (!S || S.v !== 2) S = seed();
    return S;
  };
  // false when the phone's storage is full (photos are the heavy part): the caller takes the change back and says so
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } };
  const meOr = async () => { const me = (await demo.me()) ?? fail('sign in first'); if (me.blocked) fail('this account is blocked'); return me; };
  const adminOr = async () => { const me = await meOr(); return me.admin ? me : fail('admins only'); };
  const newId = p => `${p}-${(++load().n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const now = () => new Date().toISOString();
  const byId = id => load().orders.find(r => r.id === id);
  const roleOf = (r, me) => (r.owner_id === me.id ? 'owner' : me.admin ? 'team' : null);
  const unread = (r, role) => r.messages.filter(m => (role === 'owner' ? m.from === 'nekir' && m.at > r.seen_owner : m.from === 'owner' && m.at > r.seen_team)).length;
  const event = (r, status) => r.events.push({ at: now(), status });
  const total = r => r.quote?.price ?? r.estimate?.total ?? null;
  const latest = r => [r.messages.at(-1)?.at, r.events.at(-1)?.at].filter(Boolean).sort().at(-1);
  const brief = (r, role) => ({ id: r.id, code: r.code, name: r.name, pkg: r.pkg, status: r.status, total: total(r), quoted: !!r.quote, unread: unread(r, role), needs: needsAnswer(r), created_at: r.created_at,
    last_at: latest(r), tickets: (r.tickets ?? []).filter(t => t.status === 'open').length, ...(role === 'team' ? { owner_name: r.owner_name } : {}) });
  const ownerOr = async id => { const me = await meOr(), r = byId(id); if (!r || r.owner_id !== me.id) fail('order not found'); return r; };
  const teamOr = async id => { await adminOr(); return byId(id) ?? fail('order not found'); };

  return Object.assign(demo, {
    async swHome() {
      const s = load(), me = await demo.me();
      return { extras: { ...EXTRAS }, admin: !!me?.admin, mine: me ? s.orders.filter(r => r.owner_id === me.id).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(r => brief(r, 'owner')) : [],
        showcase: s.orders.filter(r => isLive(r) && r.showcase).map(r => ({ id: r.id, name: r.name, pkg: r.pkg, url: r.url, about: r.about, review: r.review?.public ? { stars: r.review.stars, text: r.review.text } : null })),
        waiting: me?.admin ? s.orders.filter(needsAnswer).length : 0, done: s.orders.filter(r => r.status === 'live').length };
    },
    async swOrder(o) {
      const me = await meOr(), s = load();
      const langs = (o.langs ?? []).filter(l => LANGS.includes(l)), examples = (o.examples ?? []).map(x => String(x).trim()).filter(Boolean);
      const bad = checkOrder({ ...o, langs, examples }); if (bad) fail(bad);
      const wish = cleanBrief(o.brief);
      if (s.orders.filter(r => r.owner_id === me.id && !isOver(r)).length >= LIMITS.open_max) fail('you already have three orders open');
      let code; do code = refCode(); while (s.orders.some(r => r.code === code));
      const t = now(), p = { pkg: o.pkg, langs, logo: !!o.logo, writing: !!o.writing, domain: !!o.domain };
      const row = { id: newId('ws'), code, owner_id: me.id, owner_name: me.name, phone: phoneKey(o.phone), name: clean(o.name, LIMITS.name_max), about: clean(o.about, LIMITS.about_max), ...p, examples: examples.map(cleanLink),
        shop: /^#\/shop\//.test(String(o.shop ?? '').trim()) ? String(o.shop).trim() : cleanLink(o.shop) ?? '', budget: o.budget === '' || o.budget == null ? null : Math.round(Number(o.budget)), need_by: o.need_by || null,
        estimate: estimate(p), quote: null, status: 'asked', advance_paid: false, rest_paid: false, approved: false, rounds: 0, preview: null, url: null, showcase: false,
        brief: wish, content: [], menu_text: '', care: null, domain_until: null, tickets: [], review: null,
        messages: [], events: [{ at: t, status: 'asked' }], seen_owner: t, seen_team: t, close_reason: null, created_at: t };
      s.orders.push(row); save(); return row.id;
    },
    // the whole order, for the member who ordered it and for the team. Opening it marks the chat as read.
    async swGet(id) {
      const me = await meOr(), r = byId(id), role = r && roleOf(r, me);
      if (!role) return null;
      if (unread(r, role)) { r[role === 'owner' ? 'seen_owner' : 'seen_team'] = now(); save(); }
      const sum = total(r);
      return { ...clone(r), role, total: sum, advance: sum ? advanceOf(sum) : null, can_cancel: role === 'owner' && canCancel(r), next: NEXT[r.status] ?? null, rounds_left: EXTRAS.rounds - r.rounds,
        messages: r.messages.map(m => ({ ...m, mine: (m.from === 'owner') === (role === 'owner') })), ...(role === 'owner' ? { owner_id: undefined } : {}) };
    },
    async swSay(id, text) {
      const me = await meOr(), r = byId(id), role = r && roleOf(r, me), body = String(text ?? '').trim();
      if (!role) fail('order not found');
      if (r.status === 'cancelled') fail('this order is closed');
      if (!body || body.length > LIMITS.msg_max) fail('write a message (1000 letters at most)');
      if (r.messages.length >= LIMITS.msgs_max) fail('this chat is full; call Nekir');
      const t = now(); r.messages.push({ id: newId('wm'), from: role === 'owner' ? 'owner' : 'nekir', text: body, at: t });
      r[role === 'owner' ? 'seen_owner' : 'seen_team'] = t; save(); return true;
    },
    async swAccept(id) {
      const r = await ownerOr(id);
      if (r.status !== 'quoted') fail('there is no price to accept');
      r.status = 'agreed'; event(r, 'agreed'); save(); return true;
    },
    async swCancel(id) {
      const r = await ownerOr(id);
      if (!canCancel(r)) fail('the advance is paid; talk to Nekir in the chat');
      r.status = 'cancelled'; event(r, 'cancelled'); save(); return true;
    },
    // In review the member either asks for changes (two rounds are included) or approves the site.
    async swChanges(id, text) {
      const r = await ownerOr(id), body = String(text ?? '').trim();
      if (r.status !== 'review') fail('the site is not in review');
      if (r.rounds >= EXTRAS.rounds) fail('the two rounds of changes are used; ask the team for a price');
      if (body.length < 5 || body.length > LIMITS.msg_max) fail('say what to change');
      r.rounds++; r.messages.push({ id: newId('wm'), from: 'owner', text: body, at: now() }); r.seen_owner = now();
      r.status = 'build'; event(r, 'changes'); save(); return true;
    },
    async swApprove(id, { showcase = false } = {}) {
      const r = await ownerOr(id);
      if (r.status !== 'review') fail('the site is not in review');
      r.approved = true; r.showcase = !!showcase; event(r, 'approved'); save(); return true;
    },

    // ----- the member's content: a logo, photos, the menu or price list -----
    async swContent(id, kind, files = []) {
      const r = await ownerOr(id);
      if (!canSendContent(r)) fail('this order is closed');
      const list = await Promise.all([...files].map(asPic)), have = r.content.filter(c => c.kind === kind).length;
      const bad = checkContent(kind, list, have); if (bad) fail(bad);
      const before = r.content.slice(), t = now();
      if (kind === 'logo') r.content = r.content.filter(c => c.kind !== 'logo');            // a new logo replaces the old one
      r.content.push(...list.map(src => ({ id: newId('wc'), kind, src, at: t })));
      if (!save()) { r.content = before; fail('this phone has no room for more photos'); }
      return true;
    },
    async swContentRemove(id, cid) {
      const r = await ownerOr(id);
      if (!canSendContent(r)) fail('this order is closed');
      if (!r.content.some(c => c.id === cid)) fail('that photo is no longer there');
      r.content = r.content.filter(c => c.id !== cid); save(); return true;
    },
    async swMenuText(id, text) {
      const r = await ownerOr(id), body = String(text ?? '').trim();
      if (!canSendContent(r)) fail('this order is closed');
      if (body.length > CONTENT.text_max) fail('the menu is too long (3000 letters at most)');
      r.menu_text = body; save(); return true;
    },

    // ----- after launch: the care plan, update requests, the member's review -----
    async swCareStart(id) {
      const r = await ownerOr(id);
      if (r.status !== 'live') fail('the site is not live');
      r.status = 'care'; r.care = { since: now(), paid_until: null }; event(r, 'care'); save(); return true;
    },
    async swCareStop(id) {
      const r = await ownerOr(id);
      if (r.status !== 'care') fail('there is no care plan');
      if (r.tickets.some(t => t.status === 'open')) fail('wait until your update requests are answered');
      r.status = 'live'; event(r, 'care_off'); save(); return true;
    },
    async swTicket(id, text) {
      const r = await ownerOr(id), body = String(text ?? '').trim();
      if (r.status !== 'care') fail('updates come with the care plan');
      const bad = checkTicket(body); if (bad) fail(bad);
      if (r.tickets.filter(t => t.status === 'open').length >= CARE.tickets_open_max) fail('three update requests are already waiting');
      r.tickets.push({ id: newId('wt'), text: body, status: 'open', at: now(), answer: null, done_at: null }); event(r, 'ticket'); save(); return r.tickets.at(-1).id;
    },
    async swReview(id, o = {}) {
      const r = await ownerOr(id);
      if (!isLive(r)) fail('review the team after the site is live');
      if (r.review) fail('you have already reviewed the team');
      const bad = checkReview(o); if (bad) fail(bad);
      r.review = { stars: Number(o.stars), text: clean(o.text, 400), public: !!o.public && !!String(o.text ?? '').trim(), at: now() };
      if (r.review.public) r.showcase = true;                  // showing the words means showing the site they are about
      save(); return true;
    },

    // ----- the team's side (admins) -----
    async swWaiting() { const me = await demo.me(); return me?.admin ? load().orders.filter(needsAnswer).length : 0; },
    async swDesk() {
      await adminOr();
      const all = load().orders.map(r => brief(r, 'team')).sort((a, b) => b.last_at.localeCompare(a.last_at));
      return { wait: all.filter(r => r.needs), price: all.filter(r => !r.needs && ['asked', 'quoted', 'agreed'].includes(r.status)), work: all.filter(r => !r.needs && ['design', 'build', 'review'].includes(r.status)),
        care: all.filter(r => !r.needs && r.status === 'care'), done: all.filter(r => isOver(r)) };
    },
    async swTicketDone(id, tid, answer) {
      const r = await teamOr(id), t = r.tickets.find(x => x.id === tid && x.status === 'open') ?? fail('that update request is already answered'), body = String(answer ?? '').trim();
      if (body.length < 5 || body.length > LIMITS.msg_max) fail('say what was done (5–1000 letters)');
      Object.assign(t, { status: 'done', answer: body, done_at: now() }); event(r, 'ticket_done'); save(); return true;
    },
    async swCarePaid(id) {
      const r = await teamOr(id);
      if (r.status !== 'care') fail('there is no care plan');
      r.care.paid_until = addMonth(r.care.paid_until); event(r, 'care_paid'); save(); return r.care.paid_until;
    },
    async swDomainRenew(id) {
      const r = await teamOr(id);
      if (!isLive(r) || !r.domain_until) fail('this site has no address to renew');
      r.domain_until = addYear(r.domain_until); event(r, 'domain'); save(); return r.domain_until;
    },
    async swQuote(id, o) {
      const r = await teamOr(id);
      if (!['asked', 'quoted'].includes(r.status)) fail('the price is already agreed');
      const bad = checkQuote(o); if (bad) fail(bad);
      r.quote = { price: Number(o.price), days: Number(o.days), scope: clean(o.scope, LIMITS.scope_max), at: now() };      // a new price replaces the old one
      r.status = 'quoted'; event(r, 'quoted'); save(); return true;
    },
    async swAdvance(id) {
      const r = await teamOr(id);
      if (r.status !== 'agreed' || r.advance_paid) fail('there is no advance to record');
      r.advance_paid = true; event(r, 'advance'); r.status = 'design'; event(r, 'design'); save(); return true;
    },
    async swStep(id, { preview = '' } = {}) {
      const r = await teamOr(id), next = NEXT[r.status] ?? fail('there is no next step');
      if (next === 'review') { const link = cleanLink(preview); if (!link) fail('give the preview link first'); r.preview = link; }
      r.status = next; event(r, next); save(); return next;
    },
    async swLaunch(id, o = {}) {
      const r = await teamOr(id), no = launchProblem(r, o); if (no) fail(no);
      Object.assign(r, { rest_paid: true, url: cleanLink(o.url), status: 'live', domain_until: r.domain ? addYear(null) : null }); event(r, 'live');
      if (o.care) { r.status = 'care'; r.care = { since: now(), paid_until: null }; event(r, 'care'); }      // the member asked for the monthly care plan from the start
      save(); return true;
    },
    async swClose(id, reason = '') {
      const r = await teamOr(id);
      if (isOver(r)) fail('this order is closed');
      Object.assign(r, { status: 'cancelled', close_reason: clean(reason, 200) || null }); event(r, 'cancelled'); save(); return true;
    },
  });
}
