// Government offices and bureaus of Addis Ababa (web/data/gov-offices.json, built by tools/fetch-gov-offices.mjs
// from OpenStreetMap, © OpenStreetMap contributors, ODbL). Loaded only when the map or a search needs it.
export const GOV_KINDS = ['federal', 'city', 'subcity', 'woreda', 'court', 'police', 'id_immigration', 'revenue', 'public_service', 'post_office', 'embassy', 'other_gov'];
let cache = null;
export function loadGov(fetchFn = globalThis.fetch) {
  return (cache ??= fetchFn(new URL('../data/gov-offices.json', import.meta.url))
    .then(r => (r.ok ? r.json() : { offices: [] }))
    .then(d => (d.offices ?? []).filter(o => Number.isFinite(o.lat) && Number.isFinite(o.lng) && (o.name_am || o.name_en)))
    .catch(() => { cache = null; return []; }));
}
// shape used by the place search (geo.js searchKnown extra list)
export const govAsPlaces = list => list.map(o => ({ name: o.name_am || o.name_en, name_en: o.name_en || o.name_am, lat: o.lat, lng: o.lng, type: 'gov', area: o.address ?? '' }));
