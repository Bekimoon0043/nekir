// Home, Work and recent trip places, kept on this device only (a convenience, like a browser's history).
// Works without storage (private windows, Node tests): it then lasts until the page is closed.
import { distKm } from './geo.js?v=7c2fe26703';

const KEY = 'nekir_places';
let mem = { home: null, work: null, recent: [] };
let loaded = false;

const clean = p => p && Number.isFinite(+p.lat) && Number.isFinite(+p.lng)
  ? { lat: +(+p.lat).toFixed(6), lng: +(+p.lng).toFixed(6), label: String(p.label ?? '').slice(0, 120) } : null;

export function loadPlaces() {
  if (!loaded) {
    loaded = true;
    try { const v = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null'); if (v) mem = { home: clean(v.home), work: clean(v.work), recent: (v.recent ?? []).map(clean).filter(Boolean).slice(0, 5) }; }
    catch { /* no storage */ }
  }
  return mem;
}
const persist = () => { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(mem)); } catch { /* no storage */ } };

export function setSaved(slot, p) {
  loadPlaces();
  if (slot !== 'home' && slot !== 'work') return;
  mem[slot] = clean(p); persist();
}

export function addRecent(p) {
  loadPlaces();
  const c = clean(p);
  if (!c || !c.label) return;
  mem.recent = [c, ...mem.recent.filter(x => distKm(x, c) > 0.1)].slice(0, 5); persist();
}
