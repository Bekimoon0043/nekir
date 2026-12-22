// Nekir Real Estate (ነኪር ሪል እስቴት): a person who holds land of 500 m² or more posts it and invites people to build
// on it together. Nekir checks the land papers, gathers people from the same city, the same region or nearby, and
// walks the group from gathering to a finished building. The landholder is paid in finished homes for the land; the
// members pay for the building. This file holds the rules only: no browser, no database. Explained in docs/estate.md.
// The database side has the same rules: supabase/migrations/0026_estate.sql (live methods in estate-api.js).
import { phoneKey } from './shop-core.js?v=c2c4555402';
import { CITIES, cityOf, roadKm } from './qatera-core.js?v=c2c4555402';

// The owner's rule (2026-12-21): only land of at least 500 square metres can be posted.
export const MIN_M2 = 500;

// The region (ክልል) or chartered city each city belongs to: people in one region are gathered together first.
export const REGIONS = [
  { id: 'aa', am: 'አዲስ አበባ', en: 'Addis Ababa' }, { id: 'or', am: 'ኦሮሚያ', en: 'Oromia' }, { id: 'dd', am: 'ድሬዳዋ', en: 'Dire Dawa' },
  { id: 'hr', am: 'ሐረሪ', en: 'Harari' }, { id: 'si', am: 'ሲዳማ', en: 'Sidama' }, { id: 'am', am: 'አማራ', en: 'Amhara' }, { id: 'tg', am: 'ትግራይ', en: 'Tigray' },
];
const CITY_REGION = { 'Addis Ababa': 'aa', Adama: 'or', Jimma: 'or', 'Dire Dawa': 'dd', Harar: 'hr', Hawassa: 'si', 'Bahir Dar': 'am', Gondar: 'am', Dessie: 'am', Mekelle: 'tg' };
export const regionOf = city => REGIONS.find(r => r.id === CITY_REGION[city]) ?? null;
export const NEAR_KM = 150;

// How near a project is to someone who lives in `home`: 0 same city, 1 same region, 2 within 150 km by road, 3 further.
export function nearness(home, city) {
  if (!cityOf(home) || !cityOf(city)) return 3;
  if (home === city) return 0;
  if (CITY_REGION[home] === CITY_REGION[city]) return 1;
  return roadKm(home, city) <= NEAR_KM ? 2 : 3;
}
// Projects for someone in `home` (a city, or a place inside one): nearest first, then the same sub-city, woreda or
// kebele, then the shortest road.
export const byNearness = (list, home) => {
  const H = typeof home === 'string' ? { city: home } : home ?? {};
  return [...list].sort((a, b) => nearness(H.city, a.city) - nearness(H.city, b.city) || sharedDepth(H, b) - sharedDepth(H, a) || roadKm(H.city, a.city) - roadKm(H.city, b.city) || b.created_at.localeCompare(a.created_at));
};

// ---------- where in the city: sub-city ⊃ woreda ⊃ kebele (the owner's request, 2026-12-21) ----------
// A place is { city, sub, woreda, kebele }. Each level sits inside the one above it, like a set and its subsets:
// a woreda is only the same woreda inside the same sub-city, and a kebele only inside the same woreda (or, where a
// city has kebeles straight under its sub-cities, inside the same sub-city). Woredas and kebeles are numbered.
// Cities are not all cut the same way (sources in docs/estate.md, section 3b): most have sub-cities; Harar's first level
// is its named woredas (Abadir, Shenkor…), kept in the same `sub` field and called a woreda; Dire Dawa has no level
// between the city and its kebeles.
const FIRST = { Harar: 'woreda', 'Dire Dawa': 'none' };
export const firstLevel = city => FIRST[city] ?? 'sub';
// SUBCITIES: [English, Amharic or null when no source gave the Amharic spelling, other spellings…]. Only lists a source
// supports are here; Jimma and Dessie have none yet, so their sub-cities are typed. Typed names are compared loosely
// (case, spaces, "sub-city", "ክ/ከተማ" and "woreda" ignored).
export const SUBCITIES = {
  'Addis Ababa': [['Addis Ketema', 'አዲስ ከተማ'], ['Akaky Kaliti', 'አቃቂ ቃሊቲ'], ['Arada', 'አራዳ'], ['Bole', 'ቦሌ'], ['Gullele', 'ጉለሌ'], ['Kirkos', 'ቂርቆስ'],
    ['Kolfe Keranio', 'ኮልፌ ቀራኒዮ', 'ኮልፌ ቀራንዮ'], ['Lemi Kura', 'ለሚ ኩራ'], ['Lideta', 'ልደታ'], ['Nifas Silk-Lafto', 'ንፋስ ስልክ ላፍቶ'], ['Yeka', 'የካ']],
  Hawassa: [['Addis Ketema', 'አዲስ ከተማ'], ['Bahil Adarash', 'ባህል አዳራሽ'], ['Hayk Dar', 'ሐይቅ ዳር'], ['Mehal Ketema', 'መሀል ከተማ'], ['Menaharia', 'መናኸሪያ'], ['Misrak', 'ምስራቅ'], ['Tabor', 'ታቦር'], ['Tula', 'ቱላ']],
  'Bahir Dar': [['Atse Tewodros', 'አፄ ቴዎድሮስ'], ['Belay Zeleke', 'በላይ ዘለቀ'], ['Dagmawi Minilik', 'ዳግማዊ ምኒልክ'], ['Fasilo', 'ፋሲሎ'], ['Gish Abay', 'ግሽ ዓባይ'], ['Tana', 'ጣና']],
  Gondar: [['Arada', 'አራዳ'], ['Azezo Tseda', 'አዘዞ ፀዳ', 'Azezo', 'አዘዞ'], ['Fasil', 'ፋሲል'], ['Jantekel', 'ጃንተከል'], ['Maraki', 'ማራኪ'], ['Zobel', 'ዞብል']],
  Adama: [['Aba Geda', null, 'Abbaa Gadaa'], ['Bole', 'ቦሌ'], ['Boku', null, 'Boku Shanan', 'Bokkuu Shanan'], ['Dabe', null], ['Dambala', null, 'Dembela'], ['Lugo', null]],
  Mekelle: [['Adi Haki', null], ['Ayder', null], ['Hadnet', null], ['Hawelti', null], ['Kedamay Weyane', null], ['Quiha', null], ['Semien', null]],
  Harar: [['Abadir', null], ['Aboker', null], ['Amir-Nur', null], ['Dire-Teyara', null], ['Erer', null], ['Hakim', null], ["Jin'Eala", null, 'Jinela'], ['Shenkor', null], ['Sofi', null]],
};
const squash = v => String(v ?? '').toLowerCase().replace(/ክፍለ\s*ከተማ|ክ\/ከተማ|sub[\s-]*city|kifle\s*ketema|woreda|ወረዳ/g, '').replace(/[\s\-–_.,'’/()]+/g, '');
// The official English name for a sub-city typed in either language, or the typed name tidied.
export function subOf(city, name) {
  const t = String(name ?? '').trim().replace(/\s+/g, ' ');
  if (!t) return '';
  const hit = (SUBCITIES[city] ?? []).find(names => names.some(n => n && squash(n) === squash(t)));
  return hit ? hit[0] : t;
}
const sameSub = (city, a, b) => squash(subOf(city, a)) === squash(subOf(city, b));
export const subName = (city, sub, lang) => { const hit = (SUBCITIES[city] ?? []).find(([e]) => e === sub); return hit ? (lang === 'en' ? hit[0] : hit[1] ?? hit[0]) : String(sub ?? ''); };
const numbered = v => { const t = String(v ?? '').trim(); if (!t) return null; const n = Number(t); return Number.isInteger(n) && n >= 1 && n <= 99 ? n : NaN; };
// The place in a form or a row: `cityKey` names the field that holds the city ('city', or 'home' for where someone lives).
// Levels a city does not have are dropped.
export const placeOf = (o, cityKey = 'city') => {
  const city = o?.[cityKey] ?? '', first = firstLevel(city);
  return { city, sub: first === 'none' ? '' : subOf(city, o?.sub), woreda: first === 'sub' ? numbered(o?.woreda) : null, kebele: numbered(o?.kebele) };
};
// `need`: land must say its sub-city and its woreda or kebele (in Harar its woreda and kebele, in Dire Dawa its kebele);
// a person may stop at any level.
export function checkPlace(o, need = false, cityKey = 'city') {
  const p = placeOf(o, cityKey), first = firstLevel(p.city);
  if (p.sub.length > LIMITS.sub_max) return 'the sub-city name is too long';
  if (Number.isNaN(p.woreda)) return 'the woreda is a number from 1 to 99';
  if (Number.isNaN(p.kebele)) return 'the kebele is a number from 1 to 99';
  if (first === 'none') return need && !p.kebele ? 'give the kebele of the land' : null;
  if (need && !p.sub) return first === 'woreda' ? 'choose the woreda where the land is' : 'choose the sub-city where the land is';
  if (!p.sub && (p.woreda || p.kebele)) return first === 'woreda' ? 'choose the woreda first' : 'choose the sub-city first';
  if (need && !p.woreda && !p.kebele) return first === 'woreda' ? 'give the kebele of the land' : 'give the woreda or the kebele of the land';
  return null;
}
// How deep two places agree: 0 another city, 1 the same city, 2 the same sub-city, 3 the same woreda, 4 the same kebele.
export function sharedDepth(a, b) {
  if (!a?.city || a.city !== b?.city) return 0;
  if (firstLevel(a.city) === 'none') return a.kebele && a.kebele === b.kebele ? 4 : 1;
  if (!a.sub || !sameSub(a.city, a.sub, b.sub)) return 1;
  const wa = a.woreda || null, wb = b.woreda || null;
  if (wa && wb) return wa !== wb ? 2 : a.kebele && a.kebele === b.kebele ? 4 : 3;
  return !wa && !wb && a.kebele && a.kebele === b.kebele ? 4 : 2;
}
// The words for how near a place is to someone: inside the city it says the sub-city, woreda or kebele.
export const nearKey = (home, place) => { const d = sharedDepth(home, place); return d === 4 ? 'Kebele' : d === 3 ? 'Woreda' : d === 2 ? (firstLevel(home.city) === 'woreda' ? 'Woreda' : 'Sub') : String(nearness(home?.city, place?.city)); };
// Is `p` inside `at` (a city, a sub-city, a woreda or a kebele)?
export function inside(p, at) {
  if (!p || p.city !== at.city) return false;
  if (at.sub && !sameSub(at.city, p.sub, at.sub)) return false;
  if (at.woreda && p.woreda !== at.woreda) return false;
  return !at.kebele || p.kebele === at.kebele;
}
// The places one level down inside `at`, each with the projects gathering and the people waiting in it, busiest first.
// Under a sub-city come its woredas, or its kebeles where no woreda is given; under a woreda, its kebeles.
export function placesIn(at, lands = [], people = []) {
  if (at.kebele) return [];
  const groups = new Map();
  const add = (p, field) => {
    if (!inside(p, at)) return;
    const child = !at.sub ? (firstLevel(at.city) === 'none' ? (p.kebele ? { ...at, kebele: p.kebele } : null) : p.sub ? { ...at, sub: p.sub } : null)
      : !at.woreda ? (p.woreda ? { ...at, woreda: p.woreda } : p.kebele ? { ...at, kebele: p.kebele } : null)
      : p.kebele ? { ...at, kebele: p.kebele } : null;
    if (!child) return;
    const sub = subOf(child.city, child.sub), key = [squash(sub), child.woreda ?? '', child.kebele ?? ''].join('|');
    const g = groups.get(key) ?? { at: { city: child.city, sub, woreda: child.woreda ?? null, kebele: child.kebele ?? null }, lands: 0, people: 0 };
    g[field]++; groups.set(key, g);
  };
  for (const l of lands) add(l, 'lands');
  for (const p of people) add(p, 'people');
  const order = g => g.at.woreda ? g.at.woreda : g.at.kebele ? 100 + g.at.kebele : 0;
  return [...groups.values()].sort((a, b) => b.lands + b.people - a.lands - a.people || order(a) - order(b) || String(a.at.sub).localeCompare(String(b.at.sub)));
}

export const KINDS = ['apartments', 'mixed', 'shops', 'villas'];
export const TENURES = ['lease', 'title'];      // land held on a city lease, or old holding with a certificate (ካርታ)

// SAMPLE FIGURES, to be set by the owner with an engineer and a lawyer before launch (docs/estate.md).
// cover_pct: how much of the plot the building may cover. unit_m2: the usual home or shop of each kind.
// common_pct: stairs, corridors and parking added to the homes. cost_m2: building cost per square metre in birr.
// nekir_pct: Nekir's fee on the building cost, paid in the same stages. ready_pct: share of the members' homes that
// must be taken before the group can be formed. stages: how the members pay, in parts, into the group's own bank account.
export const RATES = { cover_pct: 60, unit_m2: { apartments: 90, mixed: 80, shops: 40, villas: 160 }, common_pct: 20, cost_m2: 32000, nekir_pct: 2, ready_pct: 70,
  owner_min: 10, owner_max: 50, stages: [['forming', 10], ['foundation', 25], ['frame', 35], ['finishing', 30]] };
export const LIMITS = { m2_max: 100000, floors_max: 20, villa_floors_max: 3, units_max: 3, area_max: 100, sub_max: 40, about_max: 1000, title_no_min: 3, title_no_max: 40, reason_max: 200, open_lands_max: 3, wishes_max: 3 };

const num = v => (v === '' || v == null ? NaN : Number(v));
const roundUp = (n, to) => Math.ceil(n / to) * to;

// What can be built on a plot, how it is shared, and what one member's home costs.
export function plan({ m2, floors, kind, owner_pct }, rates = RATES) {
  const size = num(m2), F = num(floors), pct = num(owner_pct), unit = rates.unit_m2[kind];
  if (!(size >= MIN_M2) || !(F >= 1) || !unit || !(pct >= 0)) return null;
  const units = Math.floor((size * rates.cover_pct / 100) * F / (unit * (1 + rates.common_pct / 100)));
  const owner_units = pct > 0 ? Math.max(1, Math.round(units * pct / 100)) : 0, member_units = units - owner_units;
  if (member_units < 2) return { units, owner_units, member_units, built_m2: 0, cost: 0, per_unit: 0, fee: 0, ready_at: 0 };
  const built_m2 = Math.round(units * unit * (1 + rates.common_pct / 100)), cost = built_m2 * rates.cost_m2;
  const per_unit = roundUp(cost / member_units, 1000), fee = roundUp(per_unit * rates.nekir_pct / 100, 100);
  return { units, owner_units, member_units, unit_m2: unit, built_m2, cost, per_unit, fee, ready_at: Math.ceil(member_units * rates.ready_pct / 100) };
}
// One member's payments for one home, stage by stage. The fee is split in the same parts.
export const payments = (p, rates = RATES) => rates.stages.map(([stage, pct]) => ({ stage, pct, amount: roundUp((p.per_unit + p.fee) * pct / 100, 100) }));

// ---------- the landholder posts land ----------
export function checkLand(o) {
  if (!cityOf(o.city)) return 'choose the city where the land is';
  const where = checkPlace(o, true); if (where) return where;
  if (String(o.area ?? '').trim().length > LIMITS.area_max) return 'the landmark is too long (100 letters at most)';
  const m2 = num(o.m2);
  if (!(m2 >= MIN_M2)) return 'the land must be at least 500 m²';
  if (m2 > LIMITS.m2_max) return 'the land size is too large; check the number';
  if (!TENURES.includes(o.tenure)) return 'say how the land is held';
  const no = String(o.title_no ?? '').trim();
  if (no.length < LIMITS.title_no_min || no.length > LIMITS.title_no_max) return 'write the number on the land certificate';
  if (!KINDS.includes(o.kind)) return 'choose what to build';
  const F = num(o.floors), top = o.kind === 'villas' ? LIMITS.villa_floors_max : LIMITS.floors_max;
  if (!(Number.isInteger(F) && F >= 1 && F <= top)) return o.kind === 'villas' ? 'villas have 1 to 3 floors' : 'the floors must be between 1 and 20';
  const pct = num(o.owner_pct);
  if (!(Number.isInteger(pct) && pct >= RATES.owner_min && pct <= RATES.owner_max)) return 'your share of the homes must be between 10% and 50%';
  if ((plan(o)?.member_units ?? 0) < 2) return 'this plan leaves fewer than two homes for members; add floors or lower your share';
  if (String(o.about ?? '').length > LIMITS.about_max) return 'the description is too long (1000 letters at most)';
  if (!phoneKey(o.phone)) return 'your phone number is not right';
  if (!o.agreed) return 'confirm that the land is yours and free of disputes and loans';
  return null;
}

// ---------- a person who wants a home, with or without a project yet: Nekir gathers them ----------
export function checkWish(o) {
  if (!cityOf(o.city)) return 'choose the city where you want to live';
  const where = checkPlace(o); if (where) return where;
  if (!KINDS.includes(o.kind)) return 'choose what you want';
  const units = num(o.units);
  if (!(Number.isInteger(units) && units >= 1 && units <= LIMITS.units_max)) return 'you can ask for 1 to 3 homes';
  if (o.budget !== '' && o.budget != null && !(num(o.budget) >= 100000)) return 'the budget must be at least 100,000 birr';
  if (!phoneKey(o.phone)) return 'your phone number is not right';
  return null;
}
export function checkJoin(o, land) {
  const units = num(o.units);
  if (!(Number.isInteger(units) && units >= 1 && units <= LIMITS.units_max)) return 'you can take 1 to 3 homes';
  if (land && units > land.plan.member_units - takenBy(land, o.me)) return 'there are not that many homes left';
  if (land) { const bad = checkHomes(land, o.homes, units, o.me); if (bad) return bad; }
  if (!cityOf(o.home)) return 'choose the city where you live';
  const where = checkPlace(o, false, 'home'); if (where) return where;
  if (!phoneKey(o.phone)) return 'your phone number is not right';
  if (!o.agreed) return 'confirm that you understand how the money is paid';
  return null;
}
// Homes already taken by members, leaving out one person (so they can change their own number).
export const takenBy = (land, except = null) => land.members.filter(m => m.status === 'in' && m.id !== except).reduce((s, m) => s + m.units, 0);

// Why this person may not join this project, or null when they may.
export function joinProblem(land, me) {
  if (!me) return 'sign in first';
  if (land.status !== 'gathering') return 'this project is not taking members';
  if (land.owner_id === me.id) return 'this is your own land';
  if (me.admin) return 'an admin gathers people, and does not join';
  if (!me.level) return 'get your account verified first';
  return null;
}

// ---------- the journey of a project ----------
export const STEPS = ['review', 'gathering', 'forming', 'permit', 'building', 'done'];
export const NEXT = { gathering: 'forming', forming: 'permit', permit: 'building', building: 'done' };
export const isOver = l => ['done', 'rejected', 'closed'].includes(l.status);
// The group is formed only when enough of the members' homes are taken.
export function stepProblem(l) {
  const next = NEXT[l.status];
  if (!next) return 'there is no next step';
  if (next === 'forming' && takenBy(l) < l.plan.ready_at) return 'not enough members yet';
  return null;
}
// A member may leave alone while people are still being gathered; after that the group's agreement decides.
export const canLeave = l => l.status === 'gathering';

// Does this waiting person match this project? Same kind, and near enough.
export const matches = (wish, land) => wish.status === 'waiting' && wish.kind === land.kind && nearness(wish.city, land.city) <= 2;

// What everyone may see of a project: never the landholder's name or phone, the certificate number, or who the members are.
export const publicView = (l, me = null) => {
  const taken = takenBy(l), mine = me ? l.members.find(m => m.id === me.id && m.status === 'in') : null;
  return { id: l.id, code: l.code, city: l.city, sub: l.sub ?? '', woreda: l.woreda ?? null, kebele: l.kebele ?? null, area: l.area, m2: l.m2, kind: l.kind, floors: l.floors, owner_pct: l.owner_pct, tenure: l.tenure, about: l.about, status: l.status, progress: l.progress ?? 0,
    plan: { ...l.plan }, taken, left: l.plan.member_units - taken, members: l.members.filter(m => m.status === 'in').length, created_at: l.created_at, waiting: (l.waitlist ?? []).length, own: !!me && l.owner_id === me.id, mine: mine ? { units: mine.units, homes: [...(mine.homes ?? [])] } : null };
};

// ---------- which home: the homes of a plan, floor by floor (2026-12-22) ----------
// Homes are numbered floor by floor from the ground (G-1, G-2, 1-1, 1-2…); villas are numbered V1, V2… In a mixed
// building the ground floor holds the shops. The landholder's homes are spread evenly over the floors, so no floor is
// all theirs (a sample rule: the real split is written in the contract).
export const HOMES_SHOWN = 300;      // above this the picker is not shown and Nekir assigns the homes
export function homesOf(l) {
  const p = l?.plan, F = Number(l?.floors) || 1;
  if (!p?.units) return [];
  const per = Math.ceil(p.units / F), list = [];
  for (let i = 0; i < p.units; i++) {
    if (l.kind === 'villas') { list.push({ no: `V${i + 1}`, floor: null, type: 'villa' }); continue; }
    const f = Math.floor(i / per);
    list.push({ no: `${f === 0 ? 'G' : f}-${(i % per) + 1}`, floor: f, type: l.kind === 'shops' || (l.kind === 'mixed' && f === 0) ? 'shop' : 'home' });
  }
  const own = new Set(Array.from({ length: p.owner_units }, (_, i) => Math.floor((i + 0.5) * p.units / p.owner_units)));
  return list.map((h, i) => ({ ...h, owner: own.has(i) }));
}
// The homes members may take that nobody else holds (`except`: one person, so they can keep or change their own).
export const heldBy = (l, except = null) => new Set(l.members.filter(m => m.status === 'in' && m.id !== except).flatMap(m => m.homes ?? []));
export const freeHomes = (l, except = null) => { const held = heldBy(l, except); return homesOf(l).filter(h => !h.owner && !held.has(h.no)); };
// The homes chosen on the join form, as a clean list. Empty means "Nekir picks".
export const homeList = v => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[\s,]+/)).map(x => String(x).trim().toUpperCase()).filter(Boolean))];
export function checkHomes(l, chosen, units, me = null) {
  const list = homeList(chosen);
  if (!list.length) return null;
  if (list.length !== Number(units)) return 'choose as many homes as you take';
  const all = homesOf(l), held = heldBy(l, me);
  for (const no of list) {
    const h = all.find(x => x.no === no);
    if (!h || h.owner) return 'that home is not for members';
    if (held.has(no)) return 'that home is already taken';
  }
  return null;
}
// The homes a member ends up with: the ones chosen, or the ones they had, or the first free ones.
export function pickHomes(l, chosen, units, me = null, had = []) {
  const list = homeList(chosen);
  if (list.length) return list;
  const free = freeHomes(l, me).map(h => h.no), keep = had.filter(no => free.includes(no)).slice(0, units);
  return [...keep, ...free.filter(no => !keep.includes(no))].slice(0, units);
}

// ---------- the waiting list: when the homes are all taken (2026-12-22) ----------
// Someone may wait when fewer homes are left than they want. When a member leaves while people are being gathered,
// the first people on the list who fit are moved in, in the order they came.
export function waitProblem(l, me, units) {
  const no = joinProblem(l, me); if (no) return no;
  const n = Number(units);
  if (!(Number.isInteger(n) && n >= 1 && n <= LIMITS.units_max)) return 'you can take 1 to 3 homes';
  if (n <= l.plan.member_units - takenBy(l, me.id)) return 'there are homes left: take one';
  if (l.members.some(m => m.id === me.id && m.status === 'in')) return 'you are already in this project';
  return null;
}

// ---------- transferring a place after the group is formed (2026-12-22) ----------
// A member may hand their place to another verified person; an admin approves. What was paid is settled between
// the two of them, outside Nekir; the payments recorded move with the place.
export const FORMED = ['forming', 'permit', 'building'];
export function transferProblem(l, me) {
  if (!me) return 'sign in first';
  if (!FORMED.includes(l.status)) return l.status === 'gathering' ? 'before the group is formed, leave instead' : 'this project is closed';
  if (!l.members.some(m => m.id === me.id && m.status === 'in')) return 'you are not in this project';
  if ((l.transfers ?? []).some(t => t.from === me.id && t.status === 'asked')) return 'you already asked to transfer your place';
  return null;
}
// The person a place goes to: the link to their Nekir page (…#/page/u-…) or the account number on it.
export const personRef = v => { const t = String(v ?? '').trim(), m = t.match(/page\/([\w-]{3,60})/) ?? t.match(/^(u-[\w-]{1,60})$/); return m ? m[1] : null; };
export function checkTarget(l, me, to) {
  if (!to) return 'no Nekir account has this number';
  if (to.id === me.id) return 'you cannot transfer your place to yourself';
  if (!to.level) return 'the new person must have a verified account';
  if (to.admin) return 'an admin gathers people, and does not join';
  if (to.id === l.owner_id) return 'the landholder cannot take the place of a member';
  if (l.members.some(m => m.id === to.id && m.status === 'in')) return 'this person is already in this project';
  return null;
}

// ---------- the members vote (2026-12-22) ----------
// An admin, or any member, opens a proposal with 2 to 6 options and a closing day. Each member votes once and their
// vote counts once for each home they hold. Members, the landholder and admins see the results; the landholder does
// not vote (an open question for the lawyer: docs/estate.md).
export const TOPICS = ['design', 'builder', 'stage', 'other'];
export const VOTE = { q_min: 5, q_max: 200, opt_max: 80, opts_min: 2, opts_max: 6, days_min: 1, days_max: 60, open_max: 5 };
const DAY = 86400e3;
// The closing day typed on the form ("2027-01-15"): the vote closes at the end of that day.
export const closesAt = ymd => { const m = String(ymd ?? '').match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3], 23, 59); return Number.isNaN(d.getTime()) || d.getDate() !== +m[3] ? null : d.toISOString(); };
export const optionList = v => (Array.isArray(v) ? v : String(v ?? '').split('\n')).map(x => String(x).trim().replace(/\s+/g, ' ')).filter(Boolean);
export function checkVote(o, now = Date.now()) {
  if (!TOPICS.includes(o.topic)) return 'choose what the vote is about';
  const q = String(o.q ?? '').trim();
  if (q.length < VOTE.q_min || q.length > VOTE.q_max) return 'write the question (5 to 200 letters)';
  const opts = optionList(o.options);
  if (opts.length < VOTE.opts_min || opts.length > VOTE.opts_max) return 'give 2 to 6 options, one on each line';
  if (opts.some(x => x.length > VOTE.opt_max)) return 'an option is too long (80 letters at most)';
  if (new Set(opts.map(x => x.toLowerCase())).size !== opts.length) return 'two options are the same';
  const at = closesAt(o.closes), days = at ? (Date.parse(at) - now) / DAY : NaN;
  if (!(days >= VOTE.days_min && days < VOTE.days_max + 1)) return 'the vote closes 1 to 60 days from today';
  return null;
}
export const voteOpen = (v, now = Date.now()) => !v.closed_at && Date.parse(v.closes_at) > now;
export const canPropose = l => !['review', 'rejected', 'closed', 'done'].includes(l.status);
// Homes for each option, how many homes voted, and the winner (null while tied or empty).
export function tally(v) {
  const homes = v.options.map(() => 0);
  for (const b of Object.values(v.ballots ?? {})) homes[b.option] += b.homes;
  const voted = homes.reduce((s, n) => s + n, 0), top = Math.max(0, ...homes);
  return { homes, voted, people: Object.keys(v.ballots ?? {}).length, winner: top && homes.filter(n => n === top).length === 1 ? homes.indexOf(top) : null };
}
export function ballotProblem(l, v, me, option, now = Date.now()) {
  if (!me) return 'sign in first';
  if (!l.members.some(m => m.id === me.id && m.status === 'in')) return 'only members vote';
  if (!voteOpen(v, now)) return 'this vote is closed';
  if (v.ballots?.[me.id]) return 'you already voted';
  const n = Number(option);
  if (!(Number.isInteger(n) && n >= 0 && n < v.options.length)) return 'choose one of the options';
  return null;
}

// ---------- payments, member by member and stage by stage (2026-12-22) ----------
// An admin calls each stage with a day it must be paid by; the first is called when the group is formed. Members pay
// into the group's own bank account and an admin marks each payment received, with the bank receipt number.
// A called stage not paid by its day is overdue. Nekir never holds the money.
export const CALL_DAYS = 30;
export const stageOrder = s => RATES.stages.findIndex(([x]) => x === s);
export function checkCall(l, stage, due, now = Date.now()) {
  const i = stageOrder(stage);
  if (i < 0) return 'choose the stage';
  if (!FORMED.includes(l.status)) return 'payments are called after the group is formed';
  if (i > 0 && !l.calls?.[RATES.stages[i - 1][0]]) return 'call the stages in order';
  const at = closesAt(due), days = at ? (Date.parse(at) - now) / DAY : NaN;
  if (!(days >= 0 && days <= 120)) return 'the day to pay by is from today to 120 days ahead';
  return null;
}
export function schedule(l, member, now = Date.now()) {
  const rows = payments(l.plan).map(s => {
    const due_at = l.calls?.[s.stage] ?? null, paid = l.paid?.[member.id]?.[s.stage] ?? null;
    const state = paid ? 'paid' : !due_at ? 'later' : Date.parse(due_at) < now ? 'overdue' : 'due';
    return { stage: s.stage, pct: s.pct, amount: s.amount * member.units, due_at, paid_at: paid?.at ?? null, ref: paid?.ref ?? '', state };
  });
  const sum = st => rows.filter(r => st.includes(r.state)).reduce((s, r) => s + r.amount, 0);
  return { rows, total: sum(['paid', 'due', 'overdue', 'later']), paid: sum(['paid']), due: sum(['due', 'overdue']), overdue: sum(['overdue']), later: sum(['later']) };
}
export const checkRef = ref => (String(ref ?? '').trim().length > 40 ? 'the receipt number is too long (40 letters at most)' : null);

// ---------- papers and photos (2026-12-22) ----------
// The land certificate scan and the site plan are seen only by the landholder, the members and admins. Photos are
// shrunk in the browser first; a PDF is kept as it is. Kept in this browser on sample data, so sizes are small.
export const DOC_KINDS = ['certificate', 'plan', 'other'];
export const FILES = { docs_max: 8, doc_bytes: 1.4e6, name_max: 80, note_photos_max: 4, photo_bytes: 450e3 };
const dataBytes = url => Math.ceil((String(url).length - String(url).indexOf(',') - 1) * 3 / 4);
export function checkDoc(d, have = 0) {
  if (!DOC_KINDS.includes(d?.kind)) return 'say what the paper is';
  if (have >= FILES.docs_max) return 'a project keeps 8 papers at most; remove one first';
  if (!/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(String(d.url ?? ''))) return 'choose a photo or a PDF';
  if (dataBytes(d.url) > FILES.doc_bytes) return 'the file is too large (a PDF up to 1 MB)';
  if (String(d.name ?? '').length > FILES.name_max) return 'the file name is too long';
  return null;
}
export function checkNotePhotos(list = []) {
  if (list.length > FILES.note_photos_max) return 'up to 4 photos with one news';
  for (const u of list) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(String(u ?? ''))) return 'choose photos only';
    if (dataBytes(u) > FILES.photo_bytes) return 'a photo is too large';
  }
  return null;
}

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // no 0/O or 1/I: read aloud over the phone
export const landCode = (rand = Math.random) => 'NR-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
export { CITIES };
