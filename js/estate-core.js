// Nekir Real Estate (ነኪር ሪል እስቴት): a person who holds land of 500 m² or more posts it and invites people to build
// on it together. Nekir checks the land papers, gathers people from the same city, the same region or nearby, and
// walks the group from gathering to a finished building. The landholder is paid in finished homes for the land; the
// members pay for the building. This file holds the rules only: no browser, no database. Explained in docs/estate.md.
// The database side (a Supabase migration with these same rules) is NOT written yet.
import { phoneKey } from './shop-core.js?v=7a436017df';
import { CITIES, cityOf, roadKm } from './qatera-core.js?v=7a436017df';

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
// Projects for someone in `home`: nearest first, then the shortest road.
export const byNearness = (list, home) => [...list].sort((a, b) => nearness(home, a.city) - nearness(home, b.city) || roadKm(home, a.city) - roadKm(home, b.city) || b.created_at.localeCompare(a.created_at));

export const KINDS = ['apartments', 'mixed', 'shops', 'villas'];
export const TENURES = ['lease', 'title'];      // land held on a city lease, or old holding with a certificate (ካርታ)

// SAMPLE FIGURES, to be set by the owner with an engineer and a lawyer before launch (docs/estate.md).
// cover_pct: how much of the plot the building may cover. unit_m2: the usual home or shop of each kind.
// common_pct: stairs, corridors and parking added to the homes. cost_m2: building cost per square metre in birr.
// nekir_pct: Nekir's fee on the building cost, paid in the same stages. ready_pct: share of the members' homes that
// must be taken before the group can be formed. stages: how the members pay, in parts, into the group's own bank account.
export const RATES = { cover_pct: 60, unit_m2: { apartments: 90, mixed: 80, shops: 40, villas: 160 }, common_pct: 20, cost_m2: 32000, nekir_pct: 2, ready_pct: 70,
  owner_min: 10, owner_max: 50, stages: [['forming', 10], ['foundation', 25], ['frame', 35], ['finishing', 30]] };
export const LIMITS = { m2_max: 100000, floors_max: 20, villa_floors_max: 3, units_max: 3, area_min: 3, area_max: 100, about_max: 1000, title_no_min: 3, title_no_max: 40, reason_max: 200, open_lands_max: 3, wishes_max: 3 };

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
  const area = String(o.area ?? '').trim();
  if (area.length < LIMITS.area_min || area.length > LIMITS.area_max) return 'say where in the city the land is (sub-city, woreda or kebele)';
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
  return { id: l.id, code: l.code, city: l.city, area: l.area, m2: l.m2, kind: l.kind, floors: l.floors, owner_pct: l.owner_pct, tenure: l.tenure, about: l.about, status: l.status, progress: l.progress ?? 0,
    plan: { ...l.plan }, taken, left: l.plan.member_units - taken, members: l.members.filter(m => m.status === 'in').length, created_at: l.created_at, own: !!me && l.owner_id === me.id, mine: mine ? { units: mine.units } : null };
};

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';      // no 0/O or 1/I: read aloud over the phone
export const landCode = (rand = Math.random) => 'NR-' + Array.from({ length: 6 }, () => ALPHA[Math.floor(rand() * ALPHA.length)]).join('');
export { CITIES };
