// Places and roads, free and keyless.
//  - Search:  a built-in list of well-known Addis Ababa areas and Ethiopian towns (instant, works offline),
//             merged with Photon (photon.komoot.io), a search-as-you-type geocoder over all of OpenStreetMap —
//             every shop, church, street and neighbourhood mapped in Ethiopia.
//  - Reverse: Photon reverse (what is at this point?), falling back to the nearest known area.
//  - Roads:   OSRM (router.project-osrm.org) driving route: real road distance, time and the line to draw.
//             If it is unreachable, the straight line x 1.3 is used and the line is drawn straight.
// Both public servers are free "fair use" services: results are cached and requests are only sent after the
// person stops typing. For large traffic, run your own Photon and OSRM (both open source) and change URLS.
// Map data © OpenStreetMap contributors.

export const URLS = {
  photon: 'https://photon.komoot.io',
  osrm: 'https://router.project-osrm.org',
};
export const PRICE_PER_KM = 100;          // ETB, every vehicle class — must match the 'fares' setting in the database
export const MIN_FARE = 100;
export const ROAD_FACTOR = 1.3;
const ETHIOPIA_BBOX = '32.9,3.3,48.1,15.0';     // minLon,minLat,maxLon,maxLat

// fare shown to the customer: distance x 100 birr, rounded to 10, at least 100
export const fareFor = km => Math.max(MIN_FARE, Math.round((PRICE_PER_KM * km) / 10) * 10);

// ---------- well-known places (approximate centres) ----------
// [Amharic, English, lat, lng, type]  type: area | landmark | church | city
export const KNOWN = [
  ['ፒያሳ', 'Piassa', 9.0353, 38.7520, 'area'], ['መርካቶ', 'Merkato', 9.0300, 38.7400, 'area'],
  ['አውቶቡስ ተራ', 'Autobus Tera', 9.0390, 38.7360, 'area'], ['ሰባተኛ', 'Sebategna', 9.0330, 38.7330, 'area'],
  ['ቦሌ', 'Bole', 8.9960, 38.7890, 'area'], ['ቦሌ አየር ማረፊያ', 'Bole International Airport', 8.9779, 38.7993, 'landmark'],
  ['ቦሌ ሚካኤል', 'Bole Michael', 8.9800, 38.7700, 'area'], ['ቦሌ ቡልቡላ', 'Bole Bulbula', 8.9450, 38.7900, 'area'],
  ['ኤድና ሞል', 'Edna Mall', 9.0000, 38.7840, 'landmark'], ['አትላስ', 'Atlas', 9.0010, 38.7790, 'area'],
  ['ሃያ ሁለት ማዞሪያ', '22 Mazoria', 9.0130, 38.7880, 'area'], ['ኡራኤል', 'Urael', 9.0130, 38.7780, 'area'],
  ['ወሎ ሰፈር', 'Wello Sefer', 9.0000, 38.7700, 'area'], ['መገናኛ', 'Megenagna', 9.0198, 38.8015, 'area'],
  ['ሾላ ገበያ', 'Shola Market', 9.0270, 38.8030, 'landmark'], ['ጉርድ ሾላ', 'Gurd Shola', 9.0150, 38.8150, 'area'],
  ['ላምበረት', 'Lamberet', 9.0350, 38.8150, 'area'], ['የካ', 'Yeka', 9.0450, 38.8000, 'area'],
  ['ሲኤምሲ', 'CMC', 9.0225, 38.8430, 'area'], ['ሰሚት', 'Summit', 9.0050, 38.8500, 'area'],
  ['አያት', 'Ayat', 9.0390, 38.8790, 'area'], ['ኮተቤ', 'Kotebe', 9.0300, 38.8550, 'area'],
  ['ገርጂ', 'Gerji', 8.9990, 38.8200, 'area'], ['ካዛንቺስ', 'Kazanchis', 9.0180, 38.7660, 'area'],
  ['መስቀል አደባባይ', 'Meskel Square', 9.0106, 38.7613, 'landmark'], ['ስታዲየም', 'Stadium', 9.0120, 38.7570, 'landmark'],
  ['ለገሃር', 'Legehar', 9.0120, 38.7500, 'area'], ['ሜክሲኮ', 'Mexico', 9.0105, 38.7448, 'area'],
  ['ቂርቆስ', 'Kirkos', 9.0080, 38.7550, 'area'], ['ልደታ', 'Lideta', 9.0130, 38.7360, 'area'],
  ['ጦር ኃይሎች', 'Tor Hailoch', 9.0110, 38.7200, 'area'], ['ኮልፌ', 'Kolfe', 9.0200, 38.7000, 'area'],
  ['አስኮ', 'Asko', 9.0640, 38.6880, 'area'], ['ሳርቤት', 'Sarbet', 8.9990, 38.7340, 'area'],
  ['ጎፋ', 'Gofa', 8.9900, 38.7400, 'area'], ['መካኒሳ', 'Mekanisa', 8.9900, 38.7200, 'area'],
  ['ቄራ', 'Kera', 8.9960, 38.7470, 'area'], ['ጎተራ', 'Gotera', 8.9890, 38.7550, 'area'],
  ['ሳሪስ', 'Saris', 8.9600, 38.7620, 'area'], ['ቃሊቲ', 'Kality', 8.9150, 38.7650, 'area'],
  ['ለቡ', 'Lebu', 8.9550, 38.7180, 'area'], ['ጀሞ', 'Jemo', 8.9700, 38.7050, 'area'],
  ['አራት ኪሎ', 'Arat Kilo', 9.0333, 38.7614, 'area'], ['ስድስት ኪሎ', 'Sidist Kilo', 9.0450, 38.7610, 'area'],
  ['ሽሮ ሜዳ', 'Shiro Meda', 9.0640, 38.7640, 'area'], ['ጉለሌ', 'Gulele', 9.0600, 38.7400, 'area'],
  ['አዲሱ ገበያ', 'Addisu Gebeya', 9.0580, 38.7470, 'area'], ['እንጦጦ', 'Entoto', 9.0850, 38.7600, 'area'],
  ['አዲስ አበባ ዩኒቨርሲቲ', 'Addis Ababa University', 9.0450, 38.7620, 'landmark'],
  ['ጥቁር አንበሳ ሆስፒታል', 'Black Lion Hospital', 9.0190, 38.7490, 'landmark'],
  ['ቅዱስ ጳውሎስ ሆስፒታል', "St Paul's Hospital", 9.0490, 38.7270, 'landmark'],
  ['አንድነት ፓርክ', 'Unity Park', 9.0200, 38.7620, 'landmark'], ['ብሔራዊ ቴአትር', 'National Theatre', 9.0150, 38.7530, 'landmark'],
  ['ቅዱስ ጊዮርጊስ ካቴድራል', "St George's Cathedral", 9.0378, 38.7517, 'church'],
  ['ቅድስት ሥላሴ ካቴድራል', 'Holy Trinity Cathedral', 9.0306, 38.7636, 'church'],
  ['ቦሌ መድኃኔዓለም ካቴድራል', 'Bole Medhane Alem Cathedral', 8.9955, 38.7905, 'church'],
  ['እንጦጦ ማርያም', 'Entoto Maryam', 9.0915, 38.7620, 'church'],
  ['አዳማ', 'Adama', 8.5400, 39.2700, 'city'], ['ቢሾፍቱ', 'Bishoftu', 8.7500, 38.9800, 'city'],
  ['ሰበታ', 'Sebeta', 8.9100, 38.6200, 'city'], ['ቡራዩ', 'Burayu', 9.0700, 38.6600, 'city'],
  ['ሱሉልታ', 'Sululta', 9.1900, 38.7500, 'city'], ['ደብረ ብርሃን', 'Debre Birhan', 9.6800, 39.5300, 'city'],
  ['ሀዋሳ', 'Hawassa', 7.0600, 38.4760, 'city'], ['ባሕር ዳር', 'Bahir Dar', 11.5936, 37.3908, 'city'],
  ['ጎንደር', 'Gondar', 12.6000, 37.4667, 'city'], ['ላሊበላ', 'Lalibela', 12.0317, 39.0475, 'city'],
  ['አክሱም', 'Axum', 14.1211, 38.7233, 'city'], ['መቀሌ', 'Mekelle', 13.4967, 39.4753, 'city'],
  ['ደሴ', 'Dessie', 11.1333, 39.6333, 'city'], ['ደብረ ማርቆስ', 'Debre Markos', 10.3333, 37.7167, 'city'],
  ['ድሬ ዳዋ', 'Dire Dawa', 9.6000, 41.8667, 'city'], ['ሐረር', 'Harar', 9.3100, 42.1200, 'city'],
  ['ጅማ', 'Jimma', 7.6667, 36.8333, 'city'], ['አርባ ምንጭ', 'Arba Minch', 6.0333, 37.5500, 'city'],
].map(([am, en, lat, lng, type]) => ({ name: am, name_en: en, lat, lng, type, source: 'known' }));

export function distKm(a, b) {
  const R = 6371, r = x => x * Math.PI / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Amharic letters carry the vowel in the same glyph; compare on lower-case, spaces removed.
const norm = s => String(s ?? '').toLowerCase().replace(/[\s'’.\-_,]/g, '');

export function searchKnown(q, extra = [], limit = 6) {
  const s = norm(q);
  if (!s) return [];
  const score = p => {
    const a = norm(p.name), e = norm(p.name_en);
    if (a === s || e === s) return 0;
    if (a.startsWith(s) || e.startsWith(s)) return 1;
    if (a.includes(s) || e.includes(s)) return 2;
    return 9;
  };
  return [...extra, ...KNOWN].map(p => [score(p), p]).filter(([n]) => n < 9)
    .sort((x, y) => x[0] - y[0]).slice(0, limit).map(([, p]) => p);
}

export function nearestKnown(ll, maxKm = 2.5) {
  let best = null, bd = Infinity;
  for (const p of KNOWN) { const d = distKm(ll, p); if (d < bd) { bd = d; best = p; } }
  return best && bd <= maxKm ? best : null;
}

// ---------- Photon ----------
const cache = new Map();
const remember = (k, v) => { if (cache.size > 200) cache.delete(cache.keys().next().value); cache.set(k, v); return v; };

function photonPlace(f) {
  const p = f.properties ?? {}, [lng, lat] = f.geometry?.coordinates ?? [];
  const area = [p.street && p.housenumber ? `${p.street} ${p.housenumber}` : p.street, p.district ?? p.locality, p.city ?? p.county, p.state]
    .filter(Boolean).filter((x, i, a) => a.indexOf(x) === i && x !== p.name);
  return { name: p.name ?? area.shift() ?? '', area: area.slice(0, 2).join(', '), lat, lng,
           type: p.osm_value ?? p.type ?? 'place', source: 'osm' };
}

export async function searchOnline(q, { near, lang, fetchFn = globalThis.fetch } = {}) {
  const term = String(q ?? '').trim();
  if (term.length < 2 || !fetchFn) return [];
  const key = `s|${term}|${lang}|${near ? near.lat.toFixed(2) + ',' + near.lng.toFixed(2) : ''}`;
  if (cache.has(key)) return cache.get(key);
  const u = new URL('/api/', URLS.photon);
  u.searchParams.set('q', term); u.searchParams.set('limit', '8'); u.searchParams.set('bbox', ETHIOPIA_BBOX);
  if (lang === 'en') u.searchParams.set('lang', 'en');
  const c = near ?? { lat: 9.03, lng: 38.75 };                       // prefer results near the person (or Addis)
  u.searchParams.set('lat', String(c.lat)); u.searchParams.set('lon', String(c.lng));
  const res = await fetchFn(u.toString());
  if (!res.ok) throw new Error(`place search ${res.status}`);
  const out = ((await res.json()).features ?? []).map(photonPlace).filter(p => p.name && Number.isFinite(p.lat));
  return remember(key, out);
}

// Known places first (instant), then OpenStreetMap results that are not duplicates.
export async function searchPlaces(q, opts = {}) {
  const local = searchKnown(q, opts.extra ?? []);
  let online = [];
  try { online = await searchOnline(q, opts); } catch { /* offline or rate-limited: the known list still answers */ }
  const out = [...local];
  for (const p of online) if (!out.some(x => distKm(x, p) < 0.15 && norm(x.name_en ?? x.name) === norm(p.name)) && out.length < 10) out.push(p);
  return out;
}

export async function reverse(ll, { lang, fetchFn = globalThis.fetch } = {}) {
  const key = `r|${ll.lat.toFixed(4)},${ll.lng.toFixed(4)}|${lang}`;
  if (cache.has(key)) return cache.get(key);
  const fallback = () => { const k = nearestKnown(ll); return k ? (lang === 'en' ? k.name_en : k.name) : `${ll.lat.toFixed(4)}, ${ll.lng.toFixed(4)}`; };
  try {
    const u = new URL('/reverse', URLS.photon);
    u.searchParams.set('lat', String(ll.lat)); u.searchParams.set('lon', String(ll.lng)); u.searchParams.set('limit', '1');
    if (lang === 'en') u.searchParams.set('lang', 'en');
    const res = await fetchFn(u.toString());
    if (!res.ok) throw new Error(String(res.status));
    const f = (await res.json()).features?.[0];
    if (!f) return remember(key, fallback());
    const p = photonPlace(f);
    return remember(key, [p.name, p.area.split(', ')[0]].filter(Boolean).join(', ').slice(0, 120) || fallback());
  } catch { return fallback(); }
}

// ---------- OSRM roads ----------
// Returns { km, minutes, coords: [[lng,lat],...], road: true|false }
export async function roadRoute(a, b, { fetchFn = globalThis.fetch } = {}) {
  const key = `o|${a.lat.toFixed(5)},${a.lng.toFixed(5)}|${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;
  if (cache.has(key)) return cache.get(key);
  const straight = () => {
    const km = Math.round(distKm(a, b) * ROAD_FACTOR * 100) / 100;
    return { km, minutes: Math.max(3, Math.round(km / 20 * 60)), coords: [[a.lng, a.lat], [b.lng, b.lat]], road: false };
  };
  try {
    if (!fetchFn) return straight();
    const u = `${URLS.osrm}/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson&alternatives=false&steps=false`;
    const res = await fetchFn(u);
    if (!res.ok) throw new Error(String(res.status));
    const r = (await res.json()).routes?.[0];
    if (!r) throw new Error('no route');
    // OSRM times assume empty roads; Addis traffic is slower, so add 40%
    return remember(key, { km: Math.round(r.distance / 10) / 100, minutes: Math.max(2, Math.round(r.duration / 60 * 1.4)),
                           coords: r.geometry.coordinates, road: true });
  } catch { return straight(); }
}

// minutes for a driver at `from` to reach `to` through town (no request, ~20 km/h average)
export const etaMinutes = (from, to) => Math.max(1, Math.round(distKm(from, to) * ROAD_FACTOR / 20 * 60));
