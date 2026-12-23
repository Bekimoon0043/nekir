// Nekir Real Estate on sample data. Its live twin is web/js/estate-api.js over supabase/migrations/0026_estate.sql
// (docs/estate.md, section 8). Like Qatera and Global Sales it is kept in this browser (localStorage), so land posted while
// trying the app is still there after a reload. Nothing leaves the phone. Every name, plot, phone and price is a sample.
import { phoneKey } from './shop-core.js?v=b731c2e4cc';
import { PARISHES } from './categories.js?v=b731c2e4cc';
import { LIMITS, plan, checkLand, checkWish, checkJoin, joinProblem, stepProblem, NEXT, isOver, canLeave, matches, publicView, byNearness, takenBy, landCode, placeOf, placesIn, sharedDepth, nearKey, inside,
  homesOf, heldBy, pickHomes, waitProblem, transferProblem, personRef, checkTarget, FORMED, checkVote, closesAt, optionList, voteOpen, canPropose, tally, ballotProblem, VOTE,
  RATES, CALL_DAYS, checkCall, schedule, checkRef, checkDoc, checkNotePhotos, FILES } from './estate-core.js?v=b731c2e4cc';

const KEY = 'nekir_demo_estate_v3';      // v3 (2026-12-22): homes by number, waiting lists, votes, payments, papers, transfers
const HOUR = 3600e3;
const at = h => new Date(Date.now() + h * HOUR).toISOString();
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

function seed() {
  const S = { v: 3, lands: [], wishes: [], n: 100 };
  const parishOf = i => { const p = PARISHES[i % PARISHES.length]; return { am: p.am, en: p.en }; };
  let n = 0, w = 0;
  const land = (owner_id, owner_name, o, h, more = {}) => {
    const row = { id: `el-${++n}`, code: more.code ?? `NR-${'KMPQRSTW'[n % 8]}${'ABCDEFGH'[n % 8]}${String(4321 + n * 1789).slice(0, 4)}`, owner_id, owner_name, phone: '+251911000070', title_no: `AA/${1000 + n * 37}/2014`, about: '', tenure: 'lease',
      ...o, plan: plan(o), status: 'gathering', progress: 0, members: [], notes: [], waitlist: [], votes: [], calls: {}, paid: {}, docs: [], transfers: [], events: [{ at: at(h), status: 'review' }], reason: null, created_at: at(h), ...more };
    if (row.status !== 'review') row.events.push({ at: at(h + 20), status: 'gathering' });
    S.lands.push(row); return row;
  };
  let pi = 0;
  const join = (l, id, name, units, home, h, where = {}) => l.members.push({ id, name, units, home, sub: '', woreda: null, kebele: null, ...where, phone: '+251911000080', parish: parishOf(pi++), status: 'in', at: at(h), homes: pickHomes(l, [], units, id) });
  const vote = (l, by, by_name, topic, q, options, closes_h, h, ballots = {}, closed_h = null) => l.votes.push({ id: `ev-${l.votes.length + 1}-${l.id}`, by, by_name, topic, q, options, closes_at: at(closes_h), closed_at: closed_h == null ? null : at(closed_h), at: at(h), ballots });
  const ballotsOf = (l, picks) => Object.fromEntries(l.members.slice(0, picks.length).map((m, i) => [m.id, { option: picks[i], homes: m.units, at: at(-1) }]));
  const wish = (id, name, o, h, status = 'waiting') => S.wishes.push({ id: `ew-${++w}`, person_id: id, name, phone: '+251911000090', budget: null, sub: '', woreda: null, kebele: null, ...o, status, invited: [], created_at: at(h) });
  const step = (l, status, h) => l.events.push({ at: at(h), status });

  // Addis Ababa, gathering: apartments G+5 on 1,200 m²
  let l = land('u-kidus', 'ቅዱስ ትሬዲንግ', { city: 'Addis Ababa', sub: 'Kolfe Keranio', woreda: 3, kebele: null, area: 'ከአየር ጤና አደባባይ አጠገብ', m2: 1200, kind: 'apartments', floors: 6, owner_pct: 30, about: 'ዋና መንገድ ዳር፣ ውሃ እና መብራት የደረሰው። የሊዝ ውሉ ተከፍሎ አልቋል።' }, -400, { code: 'NR-KOLFE6' });
  [['u-almaz', 'አልማዝ ተስፋዬ', 2], ['u-yonas', 'ዮናስ በቀለ', 1], ['u-es-1', 'ናሙና አባል 1', 2], ['u-es-2', 'ናሙና አባል 2', 3], ['u-es-3', 'ናሙና አባል 3', 1], ['u-es-4', 'ናሙና አባል 4', 2], ['u-es-5', 'ናሙና አባል 5', 3], ['u-es-6', 'ናሙና አባል 6', 2]]
    .forEach(([id, name, u], i) => join(l, id, name, u, 'Addis Ababa', -380 + i * 20, [{ sub: 'Kolfe Keranio', woreda: 3 }, { sub: 'Kolfe Keranio', woreda: 7 }, { sub: 'Lideta' }, {}][i % 4]));
  l.notes.push({ text: 'የመጀመሪያው የአባላት ስብሰባ ሲሞላ ይጠራል። የቦታውን ካርታ ከክፍለ ከተማው መሬት ልማት ጽ/ቤት አረጋግጠናል።', at: at(-300) });
  vote(l, 'u-admin', null, 'other', 'የመጀመሪያው የአባላት ስብሰባ በየትኛው ቀን ይሁን?', ['እሑድ ከቅዳሴ በኋላ', 'ቅዳሜ ከሰዓት', 'ረቡዕ ማታ'], 24 * 9, -30, ballotsOf(l, [0, 0, 1, 0, 2]));
  // Hawassa, gathering: shops below, homes above, on 800 m²
  l = land('u-yonas', 'ዮናስ በቀለ', { city: 'Hawassa', sub: 'Tabor', woreda: null, kebele: 2, area: 'ከአዲሱ ገበያ አጠገብ', m2: 800, kind: 'mixed', floors: 4, owner_pct: 25, tenure: 'title', about: 'ከታች ሱቆች፣ ከላይ መኖሪያ ቤቶች። ከከተማው መሐል 2 ኪ.ሜ።' }, -150);
  join(l, 'u-es-7', 'ናሙና አባል 7', 2, 'Hawassa', -120); join(l, 'u-es-8', 'ናሙና አባል 8', 1, 'Adama', -90);
  // Bahir Dar, waiting for Nekir to check the papers
  land('u-dawit', 'ዳዊት ኃይሌ', { city: 'Bahir Dar', sub: 'Gish Abay', woreda: null, kebele: 14, area: 'ከጣና ሐይቅ 1 ኪ.ሜ', m2: 650, kind: 'villas', floors: 2, owner_pct: 20, tenure: 'title', about: 'ጸጥ ያለ ሰፈር። ለቤተሰብ የሚሆኑ ቪላዎች።' }, -6, { status: 'review' });
  // Adama, building: 40% done
  l = land('u-mfi', 'ናሙና ማይክሮፋይናንስ', { city: 'Adama', sub: 'Bole', woreda: null, kebele: 6, area: 'ከአዳማ ሳይንስና ቴክኖሎጂ ዩኒቨርሲቲ አጠገብ', m2: 1000, kind: 'apartments', floors: 5, owner_pct: 30 }, -4000, { status: 'building', progress: 40 });
  for (let i = 0; i < 12; i++) join(l, `u-es-b${i}`, `ናሙና አባል ${20 + i}`, i % 2 ? 1 : 2, i % 3 ? 'Adama' : 'Addis Ababa', -3900 + i * 10);      // 18 of its 19 members' homes
  step(l, 'forming', -3000); step(l, 'permit', -2500); step(l, 'building', -1500);
  join(l, 'u-dawit', 'ዳዊት ኃይሌ', 1, 'Addis Ababa', -3800, { sub: 'Bole', woreda: 3 });      // the last home: a sample account who can try paying and transferring
  l.notes.push({ text: 'መሠረቱ ተጠናቀቀ። የሁለተኛው ክፍያ ደረሰኞች በቡድኑ የባንክ ሂሳብ ተመዝግበዋል።', at: at(-800) }, { text: 'ሦስተኛው ፎቅ ኮንክሪት ተሞላ።', at: at(-100) });
  // payments: the first stage paid by all, the foundation by all but two (overdue), the frame called and paid by three
  l.calls = { forming: at(-3000 + 720), foundation: at(-1500 + 720), frame: at(-50 + 24 * 30) };
  l.members.forEach((m, i) => { l.paid[m.id] = { forming: { at: at(-2900 + i), ref: `CBE-${70412 + i}` } }; if (i !== 4 && i !== 9) l.paid[m.id].foundation = { at: at(-900 + i), ref: `CBE-${81230 + i}` }; if (i < 3) l.paid[m.id].frame = { at: at(-20 + i), ref: `CBE-${90115 + i}` }; });
  vote(l, 'u-admin', null, 'builder', 'ግንባታውን የሚሠራው ተቋራጭ የትኛው ይሁን?', ['አዋሽ ኮንስትራክሽን (ደረጃ 3)', 'ቢሾፍቱ ሕንጻ ሥራ (ደረጃ 4)'], -1600, -1900, ballotsOf(l, [0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0]), -1600);
  vote(l, 'u-es-b2', 'ናሙና አባል 22', 'design', 'የመግቢያው በር እና የደረጃው ወለል ከምን ይሁን?', ['ጠጠር ያለው ቴራዞ', 'ሴራሚክ ንጣፍ', 'ግራናይት (ተጨማሪ ወጪ)'], 24 * 6, -40, ballotsOf(l, [1, 0, 1, 1, 2]));
  // Dire Dawa, gathering and nearly full: one home is left, and one person waits for two
  l = land('u-kidus', 'ቅዱስ ትሬዲንግ', { city: 'Dire Dawa', sub: '', woreda: null, kebele: 4, area: 'ከከዚራ መናኸሪያ አጠገብ', m2: 600, kind: 'apartments', floors: 4, owner_pct: 20, about: 'ከባቡር ጣቢያው 1.5 ኪ.ሜ። ውሃ እና መብራት ደርሷል።' }, -900);
  [['u-es-d1', 'ናሙና አባል 40', 2], ['u-es-d2', 'ናሙና አባል 41', 3], ['u-es-d3', 'ናሙና አባል 42', 2], ['u-es-d5', 'ናሙና አባል 44', 2]].forEach(([id, name, u], i) => join(l, id, name, u, 'Dire Dawa', -850 + i * 30, { kebele: 4 + (i % 3) }));
  l.waitlist.push({ id: 'u-es-d6', name: 'ናሙና ፈላጊ 8', units: 2, home: 'Dire Dawa', sub: '', woreda: null, kebele: 9, phone: '+251911000091', parish: parishOf(2), at: at(-48) });

  // people who want a home and wait for Nekir to gather them
  wish('u-selam', 'ሰላም ገብሬ', { city: 'Addis Ababa', sub: 'Kolfe Keranio', woreda: 3, kind: 'apartments', units: 1, budget: 5000000 }, -50);
  wish('u-es-w5', 'ናሙና ፈላጊ 5', { city: 'Addis Ababa', sub: 'Kolfe Keranio', woreda: 7, kind: 'apartments', units: 1, budget: null }, -45);
  wish('u-es-w6', 'ናሙና ፈላጊ 6', { city: 'Addis Ababa', sub: 'Bole', woreda: 12, kind: 'apartments', units: 2, budget: 6000000 }, -40);
  wish('u-es-w7', 'ናሙና ፈላጊ 7', { city: 'Addis Ababa', sub: 'Yeka', kind: 'apartments', units: 1, budget: null }, -35);
  wish('u-es-w1', 'ናሙና ፈላጊ 1', { city: 'Adama', kind: 'apartments', units: 1, budget: 4000000 }, -70);
  wish('u-es-w2', 'ናሙና ፈላጊ 2', { city: 'Hawassa', sub: 'Tabor', kebele: 2, kind: 'mixed', units: 2, budget: null }, -30);
  wish('u-es-w3', 'ናሙና ፈላጊ 3', { city: 'Bahir Dar', kind: 'villas', units: 1, budget: 8000000 }, -20);
  wish('u-es-w4', 'ናሙና ፈላጊ 4', { city: 'Gondar', kind: 'villas', units: 1, budget: null }, -10);
  return S;
}

export function extendEstateDemo(demo, { storage = globalThis.localStorage } = {}) {
  let S = null;
  const load = () => {
    if (S) return S;
    try { S = JSON.parse(storage?.getItem(KEY) ?? 'null'); } catch { S = null; }
    if (!S || S.v !== 3) S = seed();
    return S;
  };
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); } catch { /* full or private mode */ } };
  // Saving a file can fill the browser's storage: then the change is undone and the person is told.
  const saveOr = undo => { try { storage?.setItem(KEY, JSON.stringify(S)); } catch { undo(); fail('there is no room for more files on this phone; remove some first'); } };
  const meOr = async () => { const me = (await demo.me()) ?? fail('sign in first'); if (me.blocked) fail('this account is blocked'); return me; };
  const adminOr = async () => { const me = await meOr(); return me.admin ? me : fail('admins only'); };
  const newId = p => `${p}-${(++load().n).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const now = () => new Date().toISOString();
  const byId = id => load().lands.find(l => l.id === id);
  const event = (l, status) => l.events.push({ at: now(), status });
  const isMember = (l, me) => l.members.some(m => m.id === me.id && m.status === 'in');
  const roleOf = (l, me) => (!me ? null : l.owner_id === me.id ? 'owner' : me.admin ? 'admin' : isMember(l, me) ? 'member' : null);
  const visible = l => !['review', 'rejected'].includes(l.status);
  const newest = (a, b) => b.created_at.localeCompare(a.created_at);
  const brief = l => ({ ...publicView(l), owner_name: l.owner_name });
  const parishName = me => (me?.parish ? { am: me.parish.am, en: me.parish.en } : null);
  // A member left while people are gathered: the first people waiting who fit are moved in, in order.
  const fromWaitlist = l => {
    if (l.status !== 'gathering') return;
    for (const w of [...(l.waitlist ?? [])]) {
      if (w.units > l.plan.member_units - takenBy(l)) continue;
      l.members = l.members.filter(m => !(m.id === w.id && m.status !== 'in'));
      l.members.push({ ...w, status: 'in', at: now(), from_wait: true, homes: pickHomes(l, [], w.units, w.id) });
      l.waitlist = l.waitlist.filter(x => x !== w);
    }
  };

  return Object.assign(demo, {
    // `home` is the city; `sub`, `woreda` and `kebele` narrow it, each inside the one before.
    async esHome({ home = '', sub = '', woreda = '', kebele = '' } = {}) {
      const s = load(), me = await demo.me(), city = home || me?.home_city || 'Addis Ababa';
      let at = placeOf({ city, sub, woreda, kebele });
      if (Number.isNaN(at.woreda) || Number.isNaN(at.kebele) || (!at.sub && (at.woreda || at.kebele))) at = { city, sub: '', woreda: null, kebele: null };
      const gathering = s.lands.filter(l => l.status === 'gathering'), waiting = s.wishes.filter(x => x.status === 'waiting');
      const open = byNearness(gathering, at).map(l => publicView(l, me));
      const myWishes = me ? s.wishes.filter(x => x.person_id === me.id && x.status !== 'dropped') : [];
      return { home: city, at, places: placesIn(at, gathering, waiting), here: { lands: gathering.filter(l => inside(l, at)).length, people: waiting.filter(x => inside(x, at)).length }, admin: !!me?.admin, level: me?.level ?? null, open, going: s.lands.filter(l => ['forming', 'permit', 'building'].includes(l.status)).sort(newest).map(l => publicView(l, me)),
        lands: me ? s.lands.filter(l => l.owner_id === me.id).sort(newest).map(l => publicView(l, me)) : [],
        joined: me ? s.lands.filter(l => isMember(l, me)).map(l => publicView(l, me)) : [],
        wishes: myWishes.map(clone),
        invites: myWishes.filter(x => x.status === 'waiting').flatMap(x => x.invited.map(id => byId(id)).filter(l => l && l.status === 'gathering' && !isMember(l, me)).map(l => publicView(l, me))),
        waiting: me?.admin ? s.lands.filter(l => l.status === 'review').length : 0, people: s.wishes.filter(x => x.status === 'waiting').length, done: s.lands.filter(l => l.status === 'done').length };
    },
    async esList({ home = 'Addis Ababa', kind = '' } = {}) {
      const me = await demo.me();
      return byNearness(load().lands.filter(l => l.status === 'gathering' && (!kind || l.kind === kind)), home).map(l => publicView(l, me));
    },
    // A project: everyone sees the public part; the landholder, its members and an admin see more.
    async esLand(id) {
      const me = await demo.me(), l = byId(id);
      if (!l) return null;
      const role = roleOf(l, me);
      if (!visible(l) && role !== 'owner' && role !== 'admin') return null;
      const out = { ...publicView(l, me), role, events: clone(l.events), problem: joinProblem(l, me), can_leave: role === 'member' && canLeave(l), next: NEXT[l.status] ?? null };
      if (role) Object.assign(out, { notes: clone(l.notes), reason: l.reason });
      if (role === 'owner' || role === 'admin') Object.assign(out, { title_no: l.title_no, phone: l.phone, owner_name: l.owner_name });
      const mineRow = me && l.members.find(m => m.id === me.id && m.status === 'in'), held = heldBy(l);
      out.homes = homesOf(l).map(h => ({ ...h, state: h.owner ? 'owner' : mineRow?.homes?.includes(h.no) ? 'mine' : held.has(h.no) ? 'taken' : 'free' }));
      const wpos = me ? (l.waitlist ?? []).findIndex(w => w.id === me.id) : -1;
      out.my_wait = wpos < 0 ? null : { pos: wpos + 1, units: l.waitlist[wpos].units };
      out.wait_problem = me && !out.my_wait && l.status === 'gathering' ? waitProblem(l, me, 1) : null;
      out.moved_in = !!mineRow?.from_wait;
      if (role) {
        const t = Date.now();
        Object.assign(out, {
          group: l.members.filter(m => m.status === 'in').map(m => ({ name: m.name, units: m.units, homes: [...(m.homes ?? [])], parish: m.parish ?? null, me: !!me && m.id === me.id })),
          votes: [...(l.votes ?? [])].reverse().map(v => ({ id: v.id, topic: v.topic, q: v.q, options: [...v.options], closes_at: v.closes_at, closed_at: v.closed_at, at: v.at, by_name: v.by_name, open: voteOpen(v, t), tally: tally(v),
            mine: v.ballots?.[me.id]?.option ?? null, can_vote: !ballotProblem(l, v, me, 0, t), can_close: voteOpen(v, t) && (!!me.admin || v.by === me.id) })),
          can_propose: canPropose(l) && (role === 'admin' || role === 'member'), docs: clone(l.docs ?? []), homes_all: l.plan.member_units });
      }
      if (role === 'member') Object.assign(out, { pay: schedule(l, mineRow), transfer: clone((l.transfers ?? []).find(x => x.from === me.id && x.status === 'asked') ?? null), transfer_problem: transferProblem(l, me),
        transfer_last: clone([...(l.transfers ?? [])].reverse().find(x => x.from === me.id && x.status !== 'asked') ?? null) });
      if (role === 'owner' || role === 'admin') {
        const book = l.members.filter(m => m.status === 'in').map(m => ({ id: m.id, name: m.name, units: m.units, phone: m.phone, ...schedule(l, m) }));
        Object.assign(out, { money: { total: book.reduce((s, b) => s + b.total, 0), paid: book.reduce((s, b) => s + b.paid, 0), due: book.reduce((s, b) => s + b.due, 0), overdue: book.reduce((s, b) => s + b.overdue, 0), late: book.filter(b => b.overdue).length } });
        if (role === 'admin') out.book = book;
      }
      if (role === 'admin') {
        const next = RATES.stages.find(([st]) => !l.calls?.[st]);
        Object.assign(out, { calls: clone(l.calls ?? {}), next_call: FORMED.includes(l.status) && next ? next[0] : null, waitlist: clone(l.waitlist ?? []), transfers: clone((l.transfers ?? []).filter(x => x.status === 'asked')) });
        Object.assign(out, { owner_id: l.owner_id, people: l.members.filter(m => m.status === 'in').map(clone), step_problem: stepProblem(l),
          near: load().wishes.filter(x => matches(x, l) && x.person_id !== l.owner_id && !l.members.some(m => m.id === x.person_id && m.status === 'in'))
            .sort((a, b) => sharedDepth(b, l) - sharedDepth(a, l)).map(x => ({ ...clone(x), invited: x.invited.includes(l.id), near: nearKey(x, l) })) });
      }
      return out;
    },
    async esPost(o) {
      const me = await meOr(), s = load();
      if (!me.level) fail('get your account verified first');
      const where = placeOf(o), p = { city: o.city, sub: String(o.sub ?? ''), woreda: o.woreda, kebele: o.kebele, area: clean(o.area, LIMITS.area_max), m2: Math.round(Number(o.m2)), tenure: o.tenure, title_no: clean(o.title_no, LIMITS.title_no_max), kind: o.kind, floors: Number(o.floors), owner_pct: Number(o.owner_pct),
        about: clean(o.about, LIMITS.about_max), phone: o.phone, agreed: !!o.agreed };
      const bad = checkLand({ ...p, sub: String(o.sub ?? '').trim(), area: String(o.area ?? '').trim(), about: String(o.about ?? '') }); if (bad) fail(bad);
      if (s.lands.filter(l => l.owner_id === me.id && !isOver(l)).length >= LIMITS.open_lands_max) fail('you already have three projects open');
      let code; do code = landCode(); while (s.lands.some(l => l.code === code));
      const t = now(), row = { id: newId('el'), code, owner_id: me.id, owner_name: me.name, phone: phoneKey(p.phone), title_no: p.title_no, about: p.about, tenure: p.tenure, city: p.city, sub: where.sub, woreda: where.woreda, kebele: where.kebele, area: p.area, m2: p.m2, kind: p.kind,
        floors: p.floors, owner_pct: p.owner_pct, plan: plan(p), status: 'review', progress: 0, members: [], notes: [], events: [{ at: t, status: 'review' }], reason: null, created_at: t };
      s.lands.push(row); save(); return row.id;
    },
    async esJoin(id, o) {
      const me = await meOr(), l = byId(id) ?? fail('project not found');
      const no = joinProblem(l, me) ?? checkJoin({ ...o, me: me.id }, l); if (no) fail(no);
      const had = l.members.find(m => m.id === me.id && m.status === 'in');
      const where = placeOf(o, 'home'), row = { id: me.id, name: me.name, units: Number(o.units), home: o.home, sub: where.sub, woreda: where.woreda, kebele: where.kebele, phone: phoneKey(o.phone), parish: parishName(me), status: 'in', at: now(),
        homes: pickHomes(l, o.homes, Number(o.units), me.id, had?.homes ?? []) };
      if (had) Object.assign(had, row); else l.members.push(row);       // a second join changes the number of homes
      l.waitlist = (l.waitlist ?? []).filter(w => w.id !== me.id);
      for (const x of load().wishes) if (x.person_id === me.id && x.status === 'waiting' && x.kind === l.kind) x.status = 'joined';
      save(); return true;
    },
    async esLeave(id) {
      const me = await meOr(), l = byId(id), m = l?.members.find(x => x.id === me.id && x.status === 'in');
      if (!m) fail('you are not in this project');
      if (!canLeave(l)) fail('the group is formed; leaving now follows the group agreement — talk to Nekir');
      m.status = 'left'; fromWaitlist(l); save(); return true;
    },
    // When the homes are all taken, a verified person may wait; they are moved in, in order, when homes are freed.
    async esWait(id, o) {
      const me = await meOr(), l = byId(id) ?? fail('project not found');
      const no = waitProblem(l, me, o.units) ?? checkJoin({ ...o, units: 1, me: me.id }, null); if (no) fail(no);
      if ((l.waitlist ?? []).some(w => w.id === me.id)) fail('you are already on the waiting list');
      const where = placeOf(o, 'home');
      (l.waitlist ??= []).push({ id: me.id, name: me.name, units: Number(o.units), home: o.home, sub: where.sub, woreda: where.woreda, kebele: where.kebele, phone: phoneKey(o.phone), parish: parishName(me), at: now() });
      save(); return l.waitlist.length;
    },
    async esUnwait(id) {
      const me = await meOr(), l = byId(id) ?? fail('project not found');
      if (!(l.waitlist ?? []).some(w => w.id === me.id)) fail('you are not on the waiting list');
      l.waitlist = l.waitlist.filter(w => w.id !== me.id); save(); return true;
    },

    // ----- the group: votes -----
    async esVoteOpen(id, o) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), role = roleOf(l, me);
      if (role !== 'admin' && role !== 'member') fail('only members and Nekir open a vote');
      if (!canPropose(l)) fail('this project is closed');
      const bad = checkVote(o); if (bad) fail(bad);
      if ((l.votes ?? []).filter(v => voteOpen(v)).length >= VOTE.open_max) fail('five votes are open already; wait for one to close');
      (l.votes ??= []).push({ id: newId('ev'), by: me.id, by_name: role === 'admin' ? null : me.name, topic: o.topic, q: clean(o.q, VOTE.q_max), options: optionList(o.options), closes_at: closesAt(o.closes), closed_at: null, at: now(), ballots: {} });
      save(); return l.votes.at(-1).id;
    },
    async esVote(id, voteId, option) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), v = (l.votes ?? []).find(x => x.id === voteId) ?? fail('not found');
      const no = ballotProblem(l, v, me, option); if (no) fail(no);
      const m = l.members.find(x => x.id === me.id && x.status === 'in');
      v.ballots[me.id] = { option: Number(option), homes: m.units, at: now() }; save(); return tally(v);
    },
    // An admin may close a vote early, or the one who opened it.
    async esVoteClose(id, voteId) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), v = (l.votes ?? []).find(x => x.id === voteId) ?? fail('not found');
      if (!me.admin && v.by !== me.id) fail('only Nekir or the one who opened it can close a vote');
      if (!voteOpen(v)) fail('this vote is closed');
      v.closed_at = now(); save(); return tally(v);
    },

    // ----- the group: handing a place to someone else -----
    async esTransfer(id, o) {
      const me = await meOr(), l = byId(id) ?? fail('project not found');
      const no = transferProblem(l, me); if (no) fail(no);
      const ref = personRef(o.to), to = ref ? await demo.getPage(ref).catch(() => null) : null;
      const bad = checkTarget(l, me, to && { id: to.id, level: to.level, admin: !!to.admin }); if (bad) fail(bad);
      if (!phoneKey(o.phone)) fail('the phone number of the new person is not right');
      const m = l.members.find(x => x.id === me.id && x.status === 'in');
      (l.transfers ??= []).push({ id: newId('et'), from: me.id, from_name: me.name, to: to.id, to_name: to.name, to_parish: to.parish ? { am: to.parish.am, en: to.parish.en } : null, phone: phoneKey(o.phone), units: m.units, homes: [...(m.homes ?? [])], note: clean(o.note, LIMITS.reason_max), status: 'asked', at: now() });
      save(); return true;
    },
    async esTransferCancel(id) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), t = (l.transfers ?? []).find(x => x.from === me.id && x.status === 'asked') ?? fail('not found');
      t.status = 'cancelled'; t.decided_at = now(); save(); return true;
    },
    async esWish(o) {
      const me = await meOr(), s = load();
      const bad = checkWish(o); if (bad) fail(bad);
      if (s.wishes.filter(x => x.person_id === me.id && x.status === 'waiting').length >= LIMITS.wishes_max) fail('you already wait for three homes');
      s.wishes.push({ id: newId('ew'), person_id: me.id, name: me.name, phone: phoneKey(o.phone), ...placeOf(o), kind: o.kind, units: Number(o.units), budget: o.budget === '' || o.budget == null ? null : Math.round(Number(o.budget)), status: 'waiting', invited: [], created_at: now() });
      save(); return s.wishes.at(-1).id;
    },
    async esDropWish(id) {
      const me = await meOr(), x = load().wishes.find(v => v.id === id && v.person_id === me.id) ?? fail('not found');
      x.status = 'dropped'; save(); return true;
    },

    // ----- the admin's side -----
    async esWaiting() { const me = await demo.me(); return me?.admin ? load().lands.filter(l => l.status === 'review').length : 0; },
    async esDesk() {
      await adminOr(); const s = load(), all = [...s.lands].sort(newest);
      const byCity = {};
      for (const x of s.wishes.filter(v => v.status === 'waiting')) (byCity[x.city] ??= { city: x.city, people: 0, homes: 0, kinds: {} }), byCity[x.city].people++, byCity[x.city].homes += x.units, byCity[x.city].kinds[x.kind] = (byCity[x.city].kinds[x.kind] ?? 0) + x.units;
      return { review: all.filter(l => l.status === 'review').map(brief), gathering: all.filter(l => l.status === 'gathering').map(brief), going: all.filter(l => ['forming', 'permit', 'building'].includes(l.status)).map(brief),
        done: all.filter(l => isOver(l)).map(brief),
        demand: Object.values(byCity).sort((a, b) => b.homes - a.homes).map(c => ({ ...c, subs: placesIn({ city: c.city }, [], s.wishes.filter(v => v.status === 'waiting')).map(g => ({ sub: g.at.sub, people: g.people })) })) };
    },
    // Approving says the papers were checked at the city land office; a refusal needs a reason the landholder sees.
    async esDecide(id, yes, { checked = false, reason = '' } = {}) {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      if (l.status !== 'review') fail('this land was already decided');
      if (yes && !checked) fail('check the land certificate with the city land office first');
      if (!yes && !clean(reason)) fail('say why the land is refused');
      l.status = yes ? 'gathering' : 'rejected'; l.reason = yes ? null : clean(reason, LIMITS.reason_max); event(l, l.status); save(); return true;
    },
    // Nekir gathers: a waiting person near the land is invited, and sees the invitation on their page.
    async esInvite(id, wishId) {
      await adminOr(); const l = byId(id) ?? fail('project not found'), x = load().wishes.find(v => v.id === wishId) ?? fail('not found');
      if (l.status !== 'gathering') fail('this project is not taking members');
      if (!matches(x, l)) fail('this person is not near this land, or wants something else');
      if (!x.invited.includes(id)) x.invited.push(id);
      save(); return true;
    },
    async esStep(id) {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      const no = stepProblem(l); if (no) fail(no);
      l.status = NEXT[l.status]; if (l.status === 'done') l.progress = 100;
      if (l.status === 'forming') { (l.calls ??= {}).forming ??= new Date(Date.now() + CALL_DAYS * 86400e3).toISOString(); }      // the first payment is called when the group forms
      event(l, l.status); save(); return l.status;
    },
    async esProgress(id, pct) {
      await adminOr(); const l = byId(id) ?? fail('project not found'), p = Number(pct);
      if (l.status !== 'building') fail('the building has not started');
      if (!(Number.isInteger(p) && p >= 0 && p <= 99)) fail('the progress is a number from 0 to 99');
      l.progress = p; save(); return true;
    },
    // News, with up to four photos of the building (shrunk in the browser first).
    async esNote(id, text, photos = []) {
      await adminOr(); const l = byId(id) ?? fail('project not found'), body = String(text ?? '').trim();
      if (!body || body.length > 600) fail('write the news (600 letters at most)');
      const bad = checkNotePhotos(photos); if (bad) fail(bad);
      l.notes.push({ text: body, at: now(), photos: [...photos] }); saveOr(() => l.notes.pop()); return true;
    },
    // ----- papers: the certificate scan and the site plan, for the landholder, the members and admins only -----
    async esDoc(id, d) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), role = roleOf(l, me);
      if (role !== 'owner' && role !== 'admin') fail('only the landholder or Nekir adds papers');
      if (['rejected', 'closed'].includes(l.status)) fail('this project is closed');
      const bad = checkDoc(d, (l.docs ?? []).length); if (bad) fail(bad);
      (l.docs ??= []).push({ id: newId('ed'), kind: d.kind, name: clean(d.name, FILES.name_max), type: d.url.slice(5, d.url.indexOf(';')), url: d.url, by: role, at: now() });
      saveOr(() => l.docs.pop()); return l.docs.at(-1).id;
    },
    async esDocRemove(id, docId) {
      const me = await meOr(), l = byId(id) ?? fail('project not found'), role = roleOf(l, me);
      if (role !== 'owner' && role !== 'admin') fail('only the landholder or Nekir adds papers');
      if (!(l.docs ?? []).some(d => d.id === docId)) fail('not found');
      l.docs = l.docs.filter(d => d.id !== docId); save(); return true;
    },
    // ----- money: an admin calls each stage with a day to pay by, and marks each payment received -----
    async esCall(id, stage, due) {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      const no = checkCall(l, stage, due); if (no) fail(no);
      (l.calls ??= {})[stage] = closesAt(due); save(); return true;
    },
    async esPaid(id, memberId, stage, { ref = '', undo = false } = {}) {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      const m = l.members.find(x => x.id === memberId && x.status === 'in') ?? fail('this person is not a member');
      if (!l.calls?.[stage]) fail('this stage has not been called');
      const bad = checkRef(ref); if (bad) fail(bad);
      const book = (l.paid ??= {})[m.id] ??= {};
      if (undo) delete book[stage]; else book[stage] = { at: now(), ref: clean(ref, 40) };
      save(); return true;
    },
    async esTransferDecide(id, tid, yes, reason = '') {
      await adminOr(); const l = byId(id) ?? fail('project not found'), t = (l.transfers ?? []).find(x => x.id === tid && x.status === 'asked') ?? fail('not found');
      if (!yes && !clean(reason)) fail('say why the transfer is refused');
      if (yes) {
        const m = l.members.find(x => x.id === t.from && x.status === 'in') ?? fail('this person is not a member');
        const to = await demo.getPage(t.to).catch(() => null), bad = checkTarget(l, { id: t.from }, to && { id: to.id, level: to.level, admin: !!to.admin }); if (bad) fail(bad);
        m.status = 'moved';
        l.members.push({ id: t.to, name: t.to_name, units: m.units, homes: [...(m.homes ?? [])], home: '', sub: '', woreda: null, kebele: null, phone: t.phone, parish: t.to_parish, status: 'in', at: now(), from: t.from });
        if (l.paid?.[t.from]) { l.paid[t.to] = l.paid[t.from]; delete l.paid[t.from]; }      // what was paid goes with the place
        for (const v of l.votes ?? []) if (v.ballots?.[t.from]) { v.ballots[t.to] = v.ballots[t.from]; delete v.ballots[t.from]; }
      }
      t.status = yes ? 'done' : 'refused'; t.reason = yes ? null : clean(reason, LIMITS.reason_max); t.decided_at = now(); save(); return true;
    },
    async esClose(id, reason = '') {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      if (isOver(l)) fail('this project is closed');
      if (!clean(reason)) fail('say why the project is closed');
      l.status = 'closed'; l.reason = clean(reason, LIMITS.reason_max); event(l, 'closed'); save(); return true;
    },
  });
}
