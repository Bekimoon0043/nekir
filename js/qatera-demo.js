// Nekir Qatera on sample data. For now this is the only backend it has: the Supabase side is not written yet (docs/qatera.md).
// Like the demo shops it is kept in this browser (localStorage), so a booking made while trying the app is still
// there after a reload. Nothing leaves the phone. Every name, phone, plate and parcel below is a sample.
import { phoneKey } from './shop-core.js?v=b731c2e4cc';
import { RATES, cityOf, quote, checkBooking, trackCode, pickupCode, cleanCode, canCancel, loadable, loadedKg, fillPct, publicView,
  depFits, etaFor, isLate, dueBy, storageFee, canClaim, checkClaim, checkDecision, checkCollector, refundMax, ledgerFor, ledgerSums } from './qatera-core.js?v=b731c2e4cc';

const KEY = 'nekir_demo_qatera_v1';
const HOUR = 3600e3;
const at = h => new Date(Date.now() + h * HOUR).toISOString();
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const clean = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

function seed() {
  const S = { v: 2, agents: [], parcels: [], deps: [], n: 100 };
  const agent = (id, owner_id, owner_name, city, name, area, phone, more = {}) => S.agents.push({ id, owner_id, owner_name, city, name, area, phone, hours: 'ሰኞ–ቅዳሜ 2:00–12:00', status: 'approved', reason: null, created_at: at(-2000), ...more });
  agent('qa-merkato', 'u-dawit', 'ዳዊት ኃይሌ', 'Addis Ababa', 'ዳዊት ቃጤራ — መርካቶ', 'መርካቶ፣ አውቶቡስ ተራ', '+251911000004');
  agent('qa-kality', 'u-qa-kality', 'ናሙና ወኪል', 'Addis Ababa', 'ቃሊቲ መናኸሪያ ቃጤራ', 'ቃሊቲ፣ መናኸሪያ አጠገብ', '+251911000011');
  agent('qa-adama', 'u-qa-adama', 'ናሙና ወኪል', 'Adama', 'አዳማ ቃጤራ', 'አዳማ፣ ፖስታ ቤት አካባቢ', '+251911000012');
  agent('qa-hawassa', 'u-qa-hawassa', 'ናሙና ወኪል', 'Hawassa', 'ሐዋሳ ቃጤራ', 'ሐዋሳ፣ አሮጌ መናኸሪያ', '+251911000013');
  agent('qa-bahirdar', 'u-qa-bahirdar', 'ናሙና ወኪል', 'Bahir Dar', 'ጣና ቃጤራ', 'ባሕር ዳር፣ ቀበሌ 04 ገበያ', '+251911000014');
  agent('qa-gondar', 'u-qa-gondar', 'ናሙና ወኪል', 'Gondar', 'ፋሲል ቃጤራ', 'ጎንደር፣ አራዳ', '+251911000015');
  agent('qa-dessie', 'u-qa-dessie', 'ናሙና ወኪል', 'Dessie', 'ደሴ ቃጤራ', 'ደሴ፣ ፒያሳ', '+251911000016');
  agent('qa-mekelle', 'u-qa-mekelle', 'ናሙና ወኪል', 'Mekelle', 'መቀሌ ቃጤራ', 'መቀሌ፣ ቀዳማይ ወያነ', '+251911000017');
  agent('qa-diredawa', 'u-qa-diredawa', 'ናሙና ወኪል', 'Dire Dawa', 'ድሬ ቃጤራ', 'ድሬዳዋ፣ ከዚራ', '+251911000018');
  agent('qa-jimma', 'u-qa-jimma', 'ናሙና ወኪል', 'Jimma', 'ጅማ ቃጤራ', 'ጅማ፣ መርካቶ', '+251911000019');
  agent('qa-harar', 'u-qa-harar', 'ሐና ተክሌ', 'Harar', 'ሐረር ጀጎል ቃጤራ', 'ሐረር፣ ሸዋ በር', '+251911000020', { status: 'pending', created_at: at(-20) });

  const dep = (id, from, to, plate, driver, capacity, status, leave, more = {}) => {
    const a = S.agents.find(x => x.id === from), b = S.agents.find(x => x.id === to);
    S.deps.push({ id, from_agent: from, to_agent: to, from_city: a.city, to_city: b.city, plate, driver, driver_phone: '+251911000030', capacity, leaves_at: at(leave), status, left_at: null, arrived_at: null, created_at: at(-60), ...more });
  };
  dep('qd-1', 'qa-merkato', 'qa-bahirdar', 'AA-3-B45210', 'ናሙና ሹፌር', 3500, 'loading', 40);
  dep('qd-2', 'qa-merkato', 'qa-hawassa', 'AA-3-A77104', 'ናሙና ሹፌር', 3000, 'moving', -5, { left_at: at(-5) });
  dep('qd-3', 'qa-bahirdar', 'qa-merkato', 'AM-3-01893', 'ናሙና ሹፌር', 5000, 'moving', -9, { left_at: at(-9) });
  dep('qd-4', 'qa-merkato', 'qa-diredawa', 'AA-3-C20318', 'ናሙና ሹፌር', 4000, 'loading', 64);

  let n = 0;
  const parcel = (sender_id, sender_name, from, to, what, kg, status, more = {}) => {
    const a = S.agents.find(x => x.id === from), b = S.agents.find(x => x.id === to), p = { from: a.city, to: b.city, kg, pieces: 1, fragile: false, value: 0, insure: false, ...more };
    const q = quote(p), h = more.h ?? -30, ev = (st, city, hh, why) => ({ at: at(hh), status: st, city, ...(why ? { why } : {}) });
    const events = [ev('booked', a.city, h)];
    if (status !== 'booked') events.push(ev('stored', a.city, h + 4));
    if (['moving', 'arrived', 'delivered'].includes(status) || more.dep) { if (status !== 'stored') events.push(ev('moving', a.city, h + 12)); }
    if (['arrived', 'delivered'].includes(status)) events.push(ev('arrived', b.city, h + 26));
    if (status === 'delivered') events.push(ev('delivered', b.city, h + 30));
    S.parcels.push({ id: `qp-${++n}`, code: more.code ?? `NQ-${'ABCDEFGH'[n % 8]}${String(2222 + n * 1373).slice(0, 4)}${'KMPQRSTW'[n % 8]}`, pin: more.pin ?? String(20000 + n * 4391).slice(0, 5), sender_id, sender_name, sender_phone: '+251911000040',
      to_name: more.to_name ?? 'ናሙና ተቀባይ', to_phone: '+251911000041', from_agent: from, to_agent: to, from_city: a.city, to_city: b.city, what, pieces: p.pieces, kg, kg_final: status === 'booked' ? null : kg,
      l: null, w: null, h: null, fragile: p.fragile, value: p.value, insure: p.insure, payer: more.payer ?? 'sender', paid: more.paid ?? (status !== 'booked' && (more.payer ?? 'sender') === 'sender'), quote: q,
      status, at: more.at ?? (status === 'stored' ? from : status === 'arrived' ? to : null), dep: more.dep ?? null, events, created_at: at(h) });
  };
  parcel('u-selam', 'ሰላም ገብሬ', 'qa-merkato', 'qa-bahirdar', '1 ካርቶን የሕትመት ሥራ', 14, 'booked', { h: -3, code: 'NQ-SELAM2', to_name: 'ገነት ገብሬ' });
  parcel('u-almaz', 'አልማዝ ተስፋዬ', 'qa-merkato', 'qa-bahirdar', '2 ካርቶን የሐበሻ ልብስ', 26, 'stored', { pieces: 2, value: 40000, insure: true });
  parcel('u-yonas', 'ዮናስ በቀለ', 'qa-merkato', 'qa-hawassa', 'ጧፍ እና እጣን — 3 ካርቶን', 45, 'stored', { pieces: 3 });
  parcel('u-kidus', 'ቅዱስ ትሬዲንግ', 'qa-merkato', 'qa-gondar', 'ሻምፖ — 10 ካርቶን', 120, 'stored', { pieces: 10 });
  for (const [what, kg, pieces] of [['የውሃ ቧንቧ እና መገጣጠሚያ', 640, 12], ['የቤት እቃ — ፍራሽ', 380, 8], ['የጽሕፈት መሣሪያ', 510, 20], ['ጫማ — 15 ካርቶን', 290, 15], ['የኤሌክትሪክ እቃ', 420, 9]])
    parcel('u-qs-' + kg, 'ናሙና ላኪ', 'qa-merkato', 'qa-bahirdar', what, kg, 'stored', { pieces, dep: 'qd-1' });
  parcel('u-kidus', 'ቅዱስ ትሬዲንግ', 'qa-merkato', 'qa-hawassa', 'የውበት እቃ — 6 ካርቶን', 85, 'moving', { pieces: 6, dep: 'qd-2', h: -20 });
  parcel('u-qs-a', 'ናሙና ላኪ', 'qa-merkato', 'qa-hawassa', 'የሞባይል መለዋወጫ', 1200, 'moving', { pieces: 30, dep: 'qd-2', h: -22 });
  parcel('u-qs-b', 'ናሙና ላኪ', 'qa-bahirdar', 'qa-merkato', 'ጤፍ — 12 ኩንታል', 1200, 'moving', { pieces: 12, dep: 'qd-3', h: -26, payer: 'receiver', paid: false });
  parcel('u-qs-c', 'ናሙና ላኪ', 'qa-bahirdar', 'qa-hawassa', 'ማር — 4 ባልዲ', 80, 'moving', { pieces: 4, dep: 'qd-3', h: -27, fragile: true });
  parcel('u-selam', 'ሰላም ገብሬ', 'qa-gondar', 'qa-merkato', 'የእጅ ሥራ ቅርጫት', 9, 'arrived', { h: -70, code: 'NQ-SELAM3', pin: '40417', payer: 'receiver', paid: false, to_name: 'ሰላም ገብሬ' });
  parcel('u-almaz', 'አልማዝ ተስፋዬ', 'qa-merkato', 'qa-dessie', '1 ካርቶን ነጠላ', 11, 'delivered', { h: -200 });
  // goods nobody has come for in nine days: they now pay for storage
  parcel('u-qs-d', 'ናሙና ላኪ', 'qa-dessie', 'qa-merkato', 'ቡና — 2 ኩንታል', 120, 'arrived', { h: -240, pieces: 2, to_name: 'ናሙና ተቀባይ' });
  parcel('u-qs-e', 'ናሙና ላኪ', 'qa-merkato', 'qa-adama', 'የመስታወት ሳህን — 2 ካርቶን', 18, 'delivered', { h: -120, pieces: 2, fragile: true });
  for (const p of S.parcels) if (p.dep && p.status === 'stored') p.at = p.from_agent;      // on a truck that is still loading: still in the depot
  for (const p of S.parcels.filter(x => x.status === 'delivered')) p.pod = { name: p.to_name, at: p.events.at(-1).at, agent: p.to_agent };
  // Nekir has already paid out the older shares
  for (const p of S.parcels.filter(x => x.from_agent === 'qa-merkato' && ['delivered', 'moving'].includes(x.status))) p.payout = { origin: at(-48) };
  // a claim waiting for an answer: one plate of the glass set came broken
  S.parcels.find(x => x.what.startsWith('የመስታወት')).claim = { kind: 'damaged', text: 'ከስድስቱ ሳህኖች ሁለቱ ተሰብረው ደረሱ። ካርቶኑ ከላይ ተጨፍልቋል።', status: 'open', at: at(-80), answer: null, refund: 0, decided_at: null };
  return S;
}

export function extendQateraDemo(demo, { storage = globalThis.localStorage } = {}) {
  let S = null;
  const load = () => {
    if (S) return S;
    try { S = JSON.parse(storage?.getItem(KEY) ?? 'null'); } catch { S = null; }
    if (!S || S.v !== 2) S = seed();
    return S;
  };
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); } catch { /* full or private mode */ } };
  const meOr = async () => { const me = (await demo.me()) ?? fail('sign in first'); if (me.blocked) fail('this account is blocked'); return me; };
  const agentBy = id => load().agents.find(a => a.id === id);
  const open = a => a?.status === 'approved';
  const pub = a => (a ? { id: a.id, city: a.city, name: a.name, area: a.area, phone: a.phone, hours: a.hours } : null);
  const newId = p => `${p}-${(++load().n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const event = (p, status, city, why) => p.events.push({ at: new Date().toISOString(), status, city, ...(why ? { why } : {}) });
  // an agent works at their own depot; an admin may open any depot's desk
  const deskOf = async as => {
    const me = await meOr();
    const a = as && me.admin ? agentBy(as) : load().agents.find(x => x.owner_id === me.id && x.status === 'approved');
    return a && a.status === 'approved' ? a : fail('you are not a Qatera agent');
  };
  const truckOf = id => { const d = id && load().deps.find(x => x.id === id); return d ? { id: d.id, plate: d.plate, from_city: d.from_city, to_city: d.to_city, leaves_at: d.leaves_at, status: d.status, left_at: d.left_at } : null; };
  const full = (p, me) => ({ ...clone(p), from: pub(agentBy(p.from_agent)), to: pub(agentBy(p.to_agent)), here: pub(agentBy(p.at)), mine: p.sender_id === me?.id, pin: p.sender_id === me?.id ? p.pin : null,
    truck: truckOf(p.want_dep), due: dueBy(p), late: isLate(p), storage: storageFee(p), can_claim: p.sender_id === me?.id && canClaim(p), refund_max: refundMax(p),
    pod: p.pod ? { ...p.pod, agent: pub(agentBy(p.pod.agent)) } : null });
  const forDesk = p => ({ id: p.id, code: p.code, what: p.what, pieces: p.pieces, kg: p.kg_final ?? p.kg, fragile: p.fragile, from_city: p.from_city, to_city: p.to_city, to_agent: p.to_agent, sender_name: p.sender_name, sender_phone: p.sender_phone,
    to_name: p.to_name, to_phone: p.to_phone, payer: p.payer, paid: p.paid, total: p.quote.total, status: p.status, dep: p.dep, want_dep: p.want_dep ?? null, created_at: p.created_at,
    storage: storageFee(p), late: isLate(p), claim: clone(p.claim ?? null), refund_max: refundMax(p), value: p.value, insure: p.insure });
  const depView = d => ({ ...clone(d), from: pub(agentBy(d.from_agent)), to: pub(agentBy(d.to_agent)), kg: loadedKg(d, load().parcels), pct: fillPct(d, load().parcels), parcels: load().parcels.filter(p => p.dep === d.id).map(forDesk) });

  return Object.assign(demo, {
    async qtHome() {
      const s = load(), me = await demo.me(), mine = me ? s.agents.find(a => a.owner_id === me.id) : null;
      return { rates: { ...RATES }, agents: s.agents.filter(open).map(pub),
        departures: s.deps.filter(d => d.status !== 'arrived').map(d => ({ id: d.id, from_agent: d.from_agent, to_agent: d.to_agent, from_city: d.from_city, to_city: d.to_city, leaves_at: d.leaves_at, status: d.status, pct: fillPct(d, s.parcels), eta: etaFor(d, d.to_city) })).sort((a, b) => a.leaves_at.localeCompare(b.leaves_at)),
        mine: me ? s.parcels.filter(p => p.sender_id === me.id).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(p => full(p, me)) : [],
        agent: mine ? { id: mine.id, status: mine.status, reason: mine.reason, name: mine.name, city: mine.city } : null, admin: !!me?.admin, verified: !!me?.level };
    },
    async qtBook(o) {
      const me = await meOr(), s = load(), a = agentBy(o.from_agent), b = agentBy(o.to_agent);
      if (!open(a) || !open(b)) fail(a && b ? 'that agent is not open' : 'choose the two agents');
      const p = { from: a.city, to: b.city, kg: Number(o.kg), l: o.l || null, w: o.w || null, h: o.h || null, pieces: Number(o.pieces || 1), fragile: !!o.fragile, value: Number(o.value || 0), insure: !!o.insure,
        what: clean(o.what, 120), to_name: clean(o.to_name), to_phone: o.to_phone, sender_phone: o.sender_phone, payer: o.payer, agreed: !!o.agreed };
      const bad = checkBooking(p); if (bad) fail(bad);
      const d = o.dep ? s.deps.find(x => x.id === o.dep) : null;
      if (o.dep && !depFits(d, a.id, b.id, b.city)) fail('that truck does not go your way');
      if (s.parcels.filter(x => x.sender_id === me.id && x.status === 'booked').length >= 10) fail('too many open bookings');
      let code; do code = trackCode(); while (s.parcels.some(x => x.code === code));
      const row = { id: newId('qp'), code, pin: pickupCode(), sender_id: me.id, sender_name: me.name, sender_phone: phoneKey(p.sender_phone), to_name: p.to_name, to_phone: phoneKey(p.to_phone), from_agent: a.id, to_agent: b.id,
        from_city: a.city, to_city: b.city, what: p.what, pieces: p.pieces, kg: p.kg, kg_final: null, l: Number(p.l) || null, w: Number(p.w) || null, h: Number(p.h) || null, fragile: p.fragile, value: p.value, insure: p.insure,
        payer: p.payer, paid: false, quote: quote(p), status: 'booked', at: null, dep: null, want_dep: d?.id ?? null, eta: d ? etaFor(d, b.city) : null, events: [], created_at: new Date().toISOString() };
      event(row, 'booked', a.city); s.parcels.push(row); save();
      return row.id;
    },
    async qtParcel(id) {
      const me = await meOr(), p = load().parcels.find(x => x.id === id), mineAgent = load().agents.find(a => a.owner_id === me.id && a.status === 'approved');
      if (!p || !(p.sender_id === me.id || me.admin || (mineAgent && [p.from_agent, p.to_agent, p.at].includes(mineAgent.id)))) return null;
      return full(p, me);
    },
    async qtTrack(code) { const k = cleanCode(code), p = k && load().parcels.find(x => x.code === k); return p ? publicView(p, load().agents) : null; },
    async qtCancel(id) {
      const me = await meOr(), p = load().parcels.find(x => x.id === id && x.sender_id === me.id) ?? fail('shipment not found');
      if (!canCancel(p)) fail('the agent already has the goods; call the agent');
      p.status = 'cancelled'; event(p, 'cancelled', p.from_city); save(); return true;
    },

    // ----- becoming an agent -----
    async qtApply(o) {
      const me = await meOr(), s = load(), had = s.agents.find(a => a.owner_id === me.id);
      if (!me.level) fail('get verified by a parish first');
      if (had && had.status !== 'refused') fail('you have already asked');
      const row = { city: o.city, name: clean(o.name), area: clean(o.area, 120), phone: phoneKey(o.phone), hours: clean(o.hours, 60) };
      if (!cityOf(row.city) || row.name.length < 3 || row.area.length < 3 || !row.phone) fail('fill in the depot name, area and phone');
      if (had) Object.assign(had, row, { status: 'pending', reason: null, created_at: new Date().toISOString() });
      else s.agents.push({ id: newId('qa'), owner_id: me.id, owner_name: me.name, ...row, status: 'pending', reason: null, created_at: new Date().toISOString() });
      save(); return true;
    },
    async qtAgentQueue() { const me = await meOr(); if (!me.admin) fail('admins only'); return load().agents.filter(a => a.status === 'pending').map(clone); },
    async qtDecideAgent(id, yes, reason = '') {
      const me = await meOr(); if (!me.admin) fail('admins only');
      const a = agentBy(id) ?? fail('shipment not found');
      Object.assign(a, { status: yes ? 'approved' : 'refused', reason: yes ? null : clean(reason, 200) || null }); save(); return true;
    },

    // ----- the agent's desk -----
    async qtDesk(as = null) {
      const a = await deskOf(as), s = load(), me = await demo.me(), ledger = ledgerFor(a.id, s.parcels), sums = ledgerSums(ledger);
      const out = s.deps.filter(d => d.from_agent === a.id && d.status === 'loading').map(depView);
      return { agent: pub(a), as: as && me.admin ? a.id : null, depots: me.admin ? s.agents.filter(open).map(pub) : [], others: s.agents.filter(x => open(x) && x.city !== a.city).map(pub),
        incoming: s.parcels.filter(p => p.status === 'booked' && p.from_agent === a.id).map(forDesk),
        stored: s.parcels.filter(p => p.status === 'stored' && p.at === a.id && !p.dep).map(forDesk),
        loading: out.map(d => ({ ...d, fits: s.parcels.filter(p => !p.dep && loadable(p, d)).map(p => p.id) })),
        arriving: s.deps.filter(d => d.to_agent === a.id && d.status === 'moving').map(depView),
        handover: s.parcels.filter(p => p.status === 'arrived' && p.at === a.id).map(forDesk),
        claims: s.parcels.filter(p => p.claim && (me.admin || p.from_agent === a.id || p.to_agent === a.id)).sort((x, y) => (x.claim.status === 'open' ? 0 : 1) - (y.claim.status === 'open' ? 0 : 1) || y.claim.at.localeCompare(x.claim.at)).map(forDesk),
        ledger, earned: sums.total, owed: sums.owed, paid_out: sums.paid, admin: !!me.admin, handled: s.parcels.filter(p => (p.from_agent === a.id && !['booked', 'cancelled'].includes(p.status)) || (p.to_agent === a.id && p.status === 'delivered')).length };
    },
    async qtReceive(id, { kg, paid = false } = {}, as = null) {
      const a = await deskOf(as), p = load().parcels.find(x => x.id === id && x.from_agent === a.id && x.status === 'booked') ?? fail('this is not waiting at your depot');
      const w = Number(kg || p.kg), q = quote({ from: p.from_city, to: p.to_city, kg: w, l: p.l, w: p.w, h: p.h, fragile: p.fragile, value: p.value, insure: p.insure });
      if (!(w >= 0.5 && w <= 1000) || !q) fail('weight must be between 0.5 and 1000 kg');
      if (p.payer === 'sender' && !paid) fail('take the payment first');
      Object.assign(p, { kg_final: w, quote: q, paid: p.payer === 'sender', status: 'stored', at: a.id }); event(p, 'stored', a.city);
      const d = p.want_dep && load().deps.find(x => x.id === p.want_dep);           // the truck the sender chose, if it still has room
      if (d && loadable(p, d) && loadedKg(d, load().parcels) + w <= d.capacity) p.dep = d.id;
      save(); return true;
    },
    async qtNewTruck(o, as = null) {
      const a = await deskOf(as), b = agentBy(o.to_agent), cap = Number(o.capacity);
      if (!open(b) || b.city === a.city) fail('choose an agent in another city');
      if (clean(o.plate, 20).length < 4 || clean(o.driver).length < 2 || !phoneKey(o.driver_phone) || !(cap >= 100 && cap <= 40000)) fail('fill in the plate, the driver and the capacity');
      const leave = new Date(o.leaves_at || Date.now() + 24 * HOUR);
      const d = { id: newId('qd'), from_agent: a.id, to_agent: b.id, from_city: a.city, to_city: b.city, plate: clean(o.plate, 20).toUpperCase(), driver: clean(o.driver), driver_phone: phoneKey(o.driver_phone), capacity: cap,
        leaves_at: (Number.isNaN(+leave) ? new Date(Date.now() + 24 * HOUR) : leave).toISOString(), status: 'loading', left_at: null, arrived_at: null, created_at: new Date().toISOString() };
      load().deps.push(d); save(); return d.id;
    },
    async qtLoad(id, depId, as = null) {
      const a = await deskOf(as), s = load(), d = s.deps.find(x => x.id === depId && x.from_agent === a.id) ?? fail('truck not found'), p = s.parcels.find(x => x.id === id) ?? fail('shipment not found');
      if (p.dep || !loadable(p, d)) fail('this parcel does not go on that truck');
      if (loadedKg(d, s.parcels) + (p.kg_final ?? p.kg) > d.capacity) fail('the truck is full');
      p.dep = d.id; save(); return true;
    },
    async qtUnload(id, as = null) {
      const a = await deskOf(as), s = load(), p = s.parcels.find(x => x.id === id && x.at === a.id && x.status === 'stored' && x.dep) ?? fail('shipment not found');
      p.dep = null; save(); return true;
    },
    async qtDepart(depId, as = null) {
      const a = await deskOf(as), s = load(), d = s.deps.find(x => x.id === depId && x.from_agent === a.id && x.status === 'loading') ?? fail('truck not found');
      const on = s.parcels.filter(p => p.dep === d.id); if (!on.length) fail('load something first');
      Object.assign(d, { status: 'moving', left_at: new Date().toISOString(), manifest: on.map(p => p.id) });
      for (const p of on) { p.status = 'moving'; p.at = null; event(p, 'moving', a.city); }
      for (const p of s.parcels.filter(x => x.want_dep === d.id && x.dep !== d.id)) { p.want_dep = null; p.eta = null; }      // left without them: the usual estimate again
      save(); return true;
    },
    async qtArrive(depId, as = null) {
      const a = await deskOf(as), s = load(), d = s.deps.find(x => x.id === depId && x.to_agent === a.id && x.status === 'moving') ?? fail('truck not found');
      Object.assign(d, { status: 'arrived', arrived_at: new Date().toISOString() });
      for (const p of s.parcels.filter(x => x.dep === d.id)) {
        const last = p.to_agent === a.id;                                 // otherwise it changes trucks here
        Object.assign(p, { status: last ? 'arrived' : 'stored', at: a.id, dep: null }); event(p, last ? 'arrived' : 'stored', a.city, last ? null : 'transit');
      }
      save(); return true;
    },
    async qtHandOver(id, pin, { paid = false, by = '' } = {}, as = null) {
      const a = await deskOf(as), p = load().parcels.find(x => x.id === id && x.at === a.id && x.status === 'arrived') ?? fail('this is not waiting at your depot');
      if (String(pin ?? '').replace(/\D/g, '') !== p.pin) fail('the code is not right');
      const who = checkCollector(by); if (who) fail(who);
      const fee = storageFee(p).fee;
      if ((!p.paid || fee) && !paid) fail('take the payment first');
      const now = new Date().toISOString();
      Object.assign(p, { status: 'delivered', paid: true, at: null, storage_paid: fee, pod: { name: clean(by), at: now, agent: a.id } }); event(p, 'delivered', a.city); save(); return true;
    },
    // the list of what is on one truck, for the agents at both ends (and the admin)
    async qtManifest(depId, as = null) {
      const me = await meOr(), s = load(), d = s.deps.find(x => x.id === depId) ?? fail('truck not found');
      const mine = s.agents.find(x => x.owner_id === me.id && x.status === 'approved');
      if (!me.admin && !(mine && [d.from_agent, d.to_agent].includes(mine.id))) fail('truck not found');
      const ids = d.manifest ?? s.parcels.filter(p => p.dep === d.id).map(p => p.id);
      const parcels = ids.map(id => s.parcels.find(p => p.id === id)).filter(Boolean).map(forDesk);
      return { ...clone(d), from: pub(agentBy(d.from_agent)), to: pub(agentBy(d.to_agent)), parcels, kg: parcels.reduce((n, p) => n + p.kg, 0), pieces: parcels.reduce((n, p) => n + p.pieces, 0), as: as && me.admin ? as : null };
    },

    // ----- claims -----
    async qtClaim(id, { kind, text } = {}) {
      const me = await meOr(), p = load().parcels.find(x => x.id === id && x.sender_id === me.id) ?? fail('shipment not found');
      const bad = checkClaim({ kind, text }, p); if (bad) fail(bad);
      p.claim = { kind, text: clean(text, 500), status: 'open', at: new Date().toISOString(), answer: null, refund: 0, decided_at: null }; save(); return true;
    },
    async qtDecideClaim(id, { accept = false, refund = 0, answer = '' } = {}, as = null) {
      const me = await meOr(), s = load(), p = s.parcels.find(x => x.id === id) ?? fail('shipment not found');
      if (!me.admin) { const a = await deskOf(null); if (![p.from_agent, p.to_agent].includes(a.id)) fail('shipment not found'); }
      const d = { accept: !!accept, refund: accept ? Number(refund || 0) : 0, answer };
      const bad = checkDecision(d, p); if (bad) fail(bad);
      Object.assign(p.claim, { status: d.accept ? 'accepted' : 'refused', refund: d.refund, answer: clean(answer, 300), decided_at: new Date().toISOString(), by: me.admin ? 'admin' : 'agent' }); save(); return true;
    },

    // ----- paying agents their shares (admin) -----
    async qtPayout(agentId, key = null) {
      const me = await meOr(); if (!me.admin) fail('admins only');
      const s = load(), rows = ledgerFor(agentId, s.parcels).filter(r => !r.paid_at && (!key || r.key === key));
      if (!rows.length) fail('nothing to mark paid');
      const now = new Date().toISOString();
      for (const r of rows) { const p = s.parcels.find(x => x.id === r.parcel); p.payout = { ...p.payout, [r.role]: now }; }
      save(); return rows.length;
    },
  });
}
