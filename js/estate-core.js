// Nekir Real Estate (ነኪር ሪል እስቴት): a person who holds land of 500 m² or more posts it and invites people to build
// on it together. Nekir checks the land papers, gathers people from the same city, the same region or nearby, and
// walks the group from gathering to a finished building. The landholder is paid in finished homes for the land; the
// members pay for the building. This file holds the rules only: no browser, no database. Explained in docs/estate.md.
// The database side (a Supabase migration with these same rules) is NOT written yet.
import { phoneKey } from './shop-core.js?v=d502d5f605';
import { CITIES, cityOf, roadKm } from './qatera-core.js?v=d502d5f605';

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
    plan: { ...l.plan }, taken, left: l.plan.member_units - taken, members: l.members.filter(m => m.status === 'in').length, created_at: l.created_at, own: !!me && l.owner_id === me.id, mine: mine ? { units: mine.units } : null };
};

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // no 0/O or 1/I: read aloud over the phone
export const landCode = (rand = Math.random) => 'NR-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
export { CITIES };
