// Nekir Real Estate on sample data. For now this is the only backend it has: the Supabase side is not written yet
// (docs/estate.md). Like Qatera and Global Sales it is kept in this browser (localStorage), so land posted while
// trying the app is still there after a reload. Nothing leaves the phone. Every name, plot, phone and price is a sample.
import { phoneKey } from './shop-core.js?v=5d1df4fb3f';
import { LIMITS, plan, checkLand, checkWish, checkJoin, joinProblem, stepProblem, NEXT, isOver, canLeave, matches, publicView, byNearness, takenBy, landCode, placeOf, placesIn, sharedDepth, nearKey, inside } from './estate-core.js?v=5d1df4fb3f';

const KEY = 'nekir_demo_estate_v2';      // v2 (2026-12-21): land and people carry sub-city, woreda and kebele
const HOUR = 3600e3;
const at = h => new Date(Date.now() + h * HOUR).toISOString();
const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
const clean = (v, n = 100) => String(v ?? '').trim().slice(0, n);
const fail = m => { throw new Error(m); };

function seed() {
  const S = { v: 2, lands: [], wishes: [], n: 100 };
  let n = 0, w = 0;
  const land = (owner_id, owner_name, o, h, more = {}) => {
    const row = { id: `el-${++n}`, code: more.code ?? `NR-${'KMPQRSTW'[n % 8]}${'ABCDEFGH'[n % 8]}${String(4321 + n * 1789).slice(0, 4)}`, owner_id, owner_name, phone: '+251911000070', title_no: `AA/${1000 + n * 37}/2014`, about: '', tenure: 'lease',
      ...o, plan: plan(o), status: 'gathering', progress: 0, members: [], notes: [], events: [{ at: at(h), status: 'review' }], reason: null, created_at: at(h), ...more };
    if (row.status !== 'review') row.events.push({ at: at(h + 20), status: 'gathering' });
    S.lands.push(row); return row;
  };
  const join = (l, id, name, units, home, h, where = {}) => l.members.push({ id, name, units, home, sub: '', woreda: null, kebele: null, ...where, phone: '+251911000080', status: 'in', at: at(h) });
  const wish = (id, name, o, h, status = 'waiting') => S.wishes.push({ id: `ew-${++w}`, person_id: id, name, phone: '+251911000090', budget: null, sub: '', woreda: null, kebele: null, ...o, status, invited: [], created_at: at(h) });
  const step = (l, status, h) => l.events.push({ at: at(h), status });

  // Addis Ababa, gathering: apartments G+5 on 1,200 m²
  let l = land('u-kidus', 'ቅዱስ ትሬዲንግ', { city: 'Addis Ababa', sub: 'Kolfe Keranio', woreda: 3, kebele: null, area: 'ከአየር ጤና አደባባይ አጠገብ', m2: 1200, kind: 'apartments', floors: 6, owner_pct: 30, about: 'ዋና መንገድ ዳር፣ ውሃ እና መብራት የደረሰው። የሊዝ ውሉ ተከፍሎ አልቋል።' }, -400, { code: 'NR-KOLFE6' });
  [['u-almaz', 'አልማዝ ተስፋዬ', 2], ['u-yonas', 'ዮናስ በቀለ', 1], ['u-es-1', 'ናሙና አባል 1', 2], ['u-es-2', 'ናሙና አባል 2', 3], ['u-es-3', 'ናሙና አባል 3', 1], ['u-es-4', 'ናሙና አባል 4', 2], ['u-es-5', 'ናሙና አባል 5', 3], ['u-es-6', 'ናሙና አባል 6', 2]]
    .forEach(([id, name, u], i) => join(l, id, name, u, 'Addis Ababa', -380 + i * 20, [{ sub: 'Kolfe Keranio', woreda: 3 }, { sub: 'Kolfe Keranio', woreda: 7 }, { sub: 'Lideta' }, {}][i % 4]));
  l.notes.push({ text: 'የመጀመሪያው የአባላት ስብሰባ ሲሞላ ይጠራል። የቦታውን ካርታ ከክፍለ ከተማው መሬት ልማት ጽ/ቤት አረጋግጠናል።', at: at(-300) });
  // Hawassa, gathering: shops below, homes above, on 800 m²
  l = land('u-yonas', 'ዮናስ በቀለ', { city: 'Hawassa', sub: 'Tabor', woreda: null, kebele: 2, area: 'ከአዲሱ ገበያ አጠገብ', m2: 800, kind: 'mixed', floors: 4, owner_pct: 25, tenure: 'title', about: 'ከታች ሱቆች፣ ከላይ መኖሪያ ቤቶች። ከከተማው መሐል 2 ኪ.ሜ።' }, -150);
  join(l, 'u-es-7', 'ናሙና አባል 7', 2, 'Hawassa', -120); join(l, 'u-es-8', 'ናሙና አባል 8', 1, 'Adama', -90);
  // Bahir Dar, waiting for Nekir to check the papers
  land('u-dawit', 'ዳዊት ኃይሌ', { city: 'Bahir Dar', sub: 'Gish Abay', woreda: null, kebele: 14, area: 'ከጣና ሐይቅ 1 ኪ.ሜ', m2: 650, kind: 'villas', floors: 2, owner_pct: 20, tenure: 'title', about: 'ጸጥ ያለ ሰፈር። ለቤተሰብ የሚሆኑ ቪላዎች።' }, -6, { status: 'review' });
  // Adama, building: 40% done
  l = land('u-mfi', 'ናሙና ማይክሮፋይናንስ', { city: 'Adama', sub: 'Bole', woreda: null, kebele: 6, area: 'ከአዳማ ሳይንስና ቴክኖሎጂ ዩኒቨርሲቲ አጠገብ', m2: 1000, kind: 'apartments', floors: 5, owner_pct: 30 }, -4000, { status: 'building', progress: 40 });
  for (let i = 0; i < 12; i++) join(l, `u-es-b${i}`, `ናሙና አባል ${20 + i}`, i % 2 ? 1 : 2, i % 3 ? 'Adama' : 'Addis Ababa', -3900 + i * 10);      // 18 of its 19 members' homes
  step(l, 'forming', -3000); step(l, 'permit', -2500); step(l, 'building', -1500);
  l.notes.push({ text: 'መሠረቱ ተጠናቀቀ። የሁለተኛው ክፍያ ደረሰኞች በቡድኑ የባንክ ሂሳብ ተመዝግበዋል።', at: at(-800) }, { text: 'ሦስተኛው ፎቅ ኮንክሪት ተሞላ።', at: at(-100) });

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
    if (!S || S.v !== 2) S = seed();
    return S;
  };
  const save = () => { try { storage?.setItem(KEY, JSON.stringify(S)); } catch { /* full or private mode */ } };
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
      if (role === 'admin') {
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
      const where = placeOf(o, 'home'), row = { id: me.id, name: me.name, units: Number(o.units), home: o.home, sub: where.sub, woreda: where.woreda, kebele: where.kebele, phone: phoneKey(o.phone), status: 'in', at: now() };
      if (had) Object.assign(had, row); else l.members.push(row);       // a second join changes the number of homes
      for (const x of load().wishes) if (x.person_id === me.id && x.status === 'waiting' && x.kind === l.kind) x.status = 'joined';
      save(); return true;
    },
    async esLeave(id) {
      const me = await meOr(), l = byId(id), m = l?.members.find(x => x.id === me.id && x.status === 'in');
      if (!m) fail('you are not in this project');
      if (!canLeave(l)) fail('the group is formed; leaving now follows the group agreement — talk to Nekir');
      m.status = 'left'; save(); return true;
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
      l.status = NEXT[l.status]; if (l.status === 'done') l.progress = 100; event(l, l.status); save(); return l.status;
    },
    async esProgress(id, pct) {
      await adminOr(); const l = byId(id) ?? fail('project not found'), p = Number(pct);
      if (l.status !== 'building') fail('the building has not started');
      if (!(Number.isInteger(p) && p >= 0 && p <= 99)) fail('the progress is a number from 0 to 99');
      l.progress = p; save(); return true;
    },
    async esNote(id, text) {
      await adminOr(); const l = byId(id) ?? fail('project not found'), body = String(text ?? '').trim();
      if (!body || body.length > 600) fail('write the news (600 letters at most)');
      l.notes.push({ text: body, at: now() }); save(); return true;
    },
    async esClose(id, reason = '') {
      await adminOr(); const l = byId(id) ?? fail('project not found');
      if (isOver(l)) fail('this project is closed');
      if (!clean(reason)) fail('say why the project is closed');
      l.status = 'closed'; l.reason = clean(reason, LIMITS.reason_max); event(l, 'closed'); save(); return true;
    },
  });
}
