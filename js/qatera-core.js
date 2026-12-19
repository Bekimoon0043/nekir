// Nekir Qatera (ነኪር ቃጤራ): goods from many people share one cargo truck to another city, between agents who
// receive them in one city and hand them over in the next. This file holds the rules only: no browser, no database.
// Explained in docs/qatera.md. The database side (a Supabase migration with these same rules) is NOT written yet.
import { phoneKey } from './shop-core.js?v=6f5709da20';

export const HUB = 'Addis Ababa';
// Road distance from Addis Ababa in km, rounded, and the road each city is on. SAMPLE FIGURES: check them against
// the Ethiopian Roads Administration distance table before launch.
export const CITIES = [
  { name: 'Addis Ababa', am: 'አዲስ አበባ', km: 0, road: null },
  { name: 'Adama', am: 'አዳማ', km: 100, road: 'east' },
  { name: 'Dire Dawa', am: 'ድሬዳዋ', km: 450, road: 'east' },
  { name: 'Harar', am: 'ሐረር', km: 510, road: 'east' },
  { name: 'Hawassa', am: 'ሐዋሳ', km: 275, road: 'south' },
  { name: 'Jimma', am: 'ጅማ', km: 350, road: 'west' },
  { name: 'Bahir Dar', am: 'ባሕር ዳር', km: 490, road: 'northwest' },
  { name: 'Gondar', am: 'ጎንደር', km: 660, road: 'northwest' },
  { name: 'Dessie', am: 'ደሴ', km: 400, road: 'north' },
  { name: 'Mekelle', am: 'መቀሌ', km: 780, road: 'north' },
];
export const cityOf = name => CITIES.find(c => c.name === name) ?? null;
export const cityName = (name, lang) => { const c = cityOf(name); return c ? (lang === 'en' ? c.name : c.am) : String(name ?? ''); };

// Two cities are joined directly when one is Addis Ababa or both are on the same road out of it.
// Everything else changes trucks in Addis Ababa, as freight in Ethiopia does.
export const direct = (a, b) => { const A = cityOf(a), B = cityOf(b); return !!A && !!B && a !== b && (a === HUB || b === HUB || A.road === B.road); };
export const viaHub = (a, b) => !!cityOf(a) && !!cityOf(b) && a !== b && !direct(a, b);
export function roadKm(a, b) {
  const A = cityOf(a), B = cityOf(b);
  if (!A || !B || a === b) return 0;
  return direct(a, b) ? Math.abs(A.km - B.km) : A.km + B.km;
}
// Where goods now in one city travel next on their way to another.
export const nextStop = (at, to) => (at === to ? null : direct(at, to) ? to : HUB);

// SAMPLE PRICES, to be set by the owner before launch (docs/qatera.md).
export const RATES = { base: 40, per_kg_km: 0.012, min: 120, fragile_pct: 10, cover_pct: 1, cover_min: 20, origin_pct: 12, dest_pct: 8, hold_days: 3 };
export const LIMITS = { kg_min: 0.5, kg_max: 1000, pieces_max: 50, value_max: 500000, side_max: 300 };

const pos = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
// A light, bulky box takes a heavy box's place on the truck: charge the larger of the weight and length × width × height ÷ 5000.
export function chargeKg({ kg, l, w, h } = {}) {
  const vol = pos(l) && pos(w) && pos(h) ? (pos(l) * pos(w) * pos(h)) / 5000 : 0;
  return Math.ceil(Math.max(pos(kg), vol) * 2 - 1e-9) / 2;
}
export function daysFor(a, b) {
  const lo = Math.max(1, Math.ceil(roadKm(a, b) / 500)) + (viaHub(a, b) ? 1 : 0);
  return [lo, lo + 2];                                   // up to two more days while the truck fills
}
export function quote(p, rates = RATES) {
  const km = roadKm(p.from, p.to), kg = chargeKg(p);
  if (!km || !kg) return null;
  const freight = Math.round(Math.max(rates.min, rates.base + kg * km * rates.per_kg_km));
  const fragile = p.fragile ? Math.round(freight * rates.fragile_pct / 100) : 0;
  const value = pos(p.value), cover = p.insure && value ? Math.round(Math.max(rates.cover_min, value * rates.cover_pct / 100)) : 0;
  return { km, kg, freight, fragile, cover, total: freight + fragile + cover, days: daysFor(p.from, p.to), via_hub: viaHub(p.from, p.to) };
}
// What the two agents earn from one parcel's freight.
export const shares = (freight, rates = RATES) => ({ origin: Math.round(freight * rates.origin_pct / 100), dest: Math.round(freight * rates.dest_pct / 100) });

// ---------- a booking ----------
export function checkBooking(p) {
  if (!cityOf(p.from) || !cityOf(p.to)) return 'choose the two agents';
  if (p.from === p.to) return 'Qatera carries between cities, not inside one';
  const what = String(p.what ?? '').trim();
  if (what.length < 3 || what.length > 120) return 'say what is inside (3–120 letters)';
  const kg = Number(p.kg);
  if (!(kg >= LIMITS.kg_min && kg <= LIMITS.kg_max)) return 'weight must be between 0.5 and 1000 kg';
  for (const k of ['l', 'w', 'h']) if (p[k] != null && p[k] !== '' && !(Number(p[k]) > 0 && Number(p[k]) <= LIMITS.side_max)) return 'a side must be between 1 and 300 cm';
  const n = Number(p.pieces);
  if (!(Number.isInteger(n) && n >= 1 && n <= LIMITS.pieces_max)) return 'pieces must be between 1 and 50';
  if (String(p.to_name ?? '').trim().length < 2) return 'write the name of the person who will collect';
  if (!phoneKey(p.to_phone)) return 'the phone of the person who will collect is not right';
  if (!phoneKey(p.sender_phone)) return 'your phone number is not right';
  const value = Number(p.value || 0);
  if (!(value >= 0 && value <= LIMITS.value_max)) return 'the value must be between 0 and 500,000 birr';
  if (p.insure && !value) return 'write the value to cover';
  if (!['sender', 'receiver'].includes(p.payer)) return 'choose who pays';
  if (!p.agreed) return 'confirm that nothing forbidden is inside';
  return null;
}

// ---------- codes ----------
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';                   // no 0/O or 1/I: they are read out over the phone
export const trackCode = (rand = Math.random) => 'NQ-' + Array.from({ length: 6 }, () => ABC[Math.floor(rand() * ABC.length)]).join('');
export const pickupCode = (rand = Math.random) => String(Math.floor(rand() * 90000) + 10000);
export const cleanCode = s => { const k = String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^NQ/, ''); return k.length === 6 ? 'NQ-' + k : null; };

// ---------- the journey ----------
export const STEPS = ['booked', 'stored', 'moving', 'arrived', 'delivered'];
export const canCancel = p => p.status === 'booked';
// May this parcel go on this truck? It must be in the truck's depot, and the truck must go to the parcel's own
// agent, or (when the parcel changes trucks in Addis Ababa) to the next city on its way.
export function loadable(p, d) {
  if (p.status !== 'stored' || p.at !== d.from_agent || d.status !== 'loading') return false;
  if (d.to_city === p.to_city) return d.to_agent === p.to_agent;
  return nextStop(d.from_city, p.to_city) === d.to_city;
}
export const loadedKg = (d, parcels) => parcels.filter(p => p.dep === d.id).reduce((a, p) => a + (p.kg_final ?? p.kg), 0);
export const fillPct = (d, parcels) => Math.min(100, Math.round(loadedKg(d, parcels) * 100 / (d.capacity || 1)));
// What anyone holding the tracking code may see: where the goods are, never who sent them or who collects them.
export const publicView = (p, agents = []) => {
  const a = id => { const x = agents.find(y => y.id === id); return x ? { name: x.name, city: x.city, area: x.area, phone: x.phone, hours: x.hours } : null; };
  return { code: p.code, status: p.status, from_city: p.from_city, to_city: p.to_city, pieces: p.pieces, events: p.events.map(e => ({ at: e.at, status: e.status, city: e.city, ...(e.why ? { why: e.why } : {}) })),
    from_agent: a(p.from_agent), to_agent: a(p.to_agent), days: daysFor(p.from_city, p.to_city), via_hub: viaHub(p.from_city, p.to_city), created_at: p.created_at };
};
