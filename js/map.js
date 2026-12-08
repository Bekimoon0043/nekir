// Map widget. MapLibre GL (open source) + OpenFreeMap vector tiles (free, no API key).
// The library is loaded only when a screen contains a map, so other screens stay light.
// Map data © OpenStreetMap contributors — the attribution control must stay visible.
import { placePopup, churchPopup, vehiclePopup } from './views.js';
import { t } from './i18n.js';

const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.js';
const CSS = 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.css';
const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const ADDIS = [38.7578, 9.0300];

let libPromise;
function loadLib() {
  if (globalThis.maplibregl) return Promise.resolve(globalThis.maplibregl);
  return (libPromise ??= new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = CSS; document.head.append(css);
    const s = document.createElement('script');
    s.src = LIB; s.async = true;
    s.onload = () => resolve(globalThis.maplibregl);
    s.onerror = () => { libPromise = null; reject(new Error('map library failed to load')); };
    document.head.append(s);
  }));
}

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

const pinEl = (cls, text, label) => {
  const el = document.createElement('div');
  el.className = `pin ${cls}`; el.textContent = text;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  return el;
};
const BY_CLASS = { motorbike: '🛵', bajaj: '🛺', car: '🚗', minivan: '🚐', truck: '🚚' };
const vehicleIcon = v => BY_CLASS[v.vehicle_class] ?? (v.category === 'passenger-transport' ? '🚌' : v.category === 'freight' ? '🚚' : v.mode === 'deal' ? '📦' : '🛵');

// Mounts every [data-map] element on the page. Returns a cleanup function.
export async function mountMaps(root, api) {
  const els = [...root.querySelectorAll('[data-map]')];
  if (!els.length) return () => {};
  const stops = [];
  for (const el of els) {
    try { stops.push(await mountOne(el, api)); }
    catch (e) {
      console.error(e);
      el.classList.add('map-failed');
      el.textContent = t('mapFailed');
    }
  }
  return () => stops.forEach(s => s && s());
}

async function mountOne(el, api) {
  if (!webglOk()) throw new Error('WebGL not available');
  const maplibregl = await loadLib();
  const mode = el.dataset.map;                          // 'browse' | 'pick' | 'track'
  const lat = Number(el.dataset.lat), lng = Number(el.dataset.lng);
  const start = Number.isFinite(lat) && Number.isFinite(lng) && el.dataset.lat !== '' ? [lng, lat] : ADDIS;

  const map = new maplibregl.Map({
    container: el, style: STYLE, center: start, zoom: mode === 'browse' ? 12 : 15,
    attributionControl: { compact: true }, cooperativeGestures: mode !== 'browse',
    maxPitch: 0, dragRotate: false, pitchWithRotate: false, fadeDuration: 0,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  const timers = [];
  const markers = [];
  const clear = () => { markers.splice(0).forEach(m => m.remove()); };

  await new Promise((res, rej) => { map.once('load', res); map.once('error', e => (map.loaded() ? null : rej(e.error ?? e))); });

  if (mode === 'pick') {
    // tap the map to set the place; the form reads the hidden inputs
    const form = el.closest('form');
    let marker = null;
    const set = (lngLat, fly) => {
      if (!marker) marker = new maplibregl.Marker({ element: pinEl('place mine', '★', t('locationSet')), draggable: true }).setLngLat(lngLat).addTo(map);
      else marker.setLngLat(lngLat);
      marker.on('dragend', () => write(marker.getLngLat()));
      write(lngLat);
      if (fly) map.flyTo({ center: lngLat, zoom: 16 });
    };
    const write = ll => {
      form.lat.value = (+ll.lat).toFixed(6); form.lng.value = (+ll.lng).toFixed(6);
      const s = form.querySelector('[data-picked]'); if (s) s.textContent = `✓ ${t('locationSet')} · ${(+ll.lat).toFixed(5)}, ${(+ll.lng).toFixed(5)}`;
    };
    if (form.lat.value && form.lng.value) set({ lng: +form.lng.value, lat: +form.lat.value });
    map.on('click', e => set(e.lngLat));
    el.addEventListener('nekir:locate', e => set(e.detail, true));
    return () => map.remove();
  }

  if (mode === 'route') {
    // Two points: pickup (green) and destination (red). The form holds the truth; the map only draws it.
    // Taps on the map write to the form; buttons write to the form directly (they work before the map loads).
    const form = el.closest('form');
    const pins = {};
    const draw = which => {
      const k = which === 'from' ? 'pickup' : 'dropoff';
      if (!form[k + '_lat'].value) return;
      const ll = { lat: +form[k + '_lat'].value, lng: +form[k + '_lng'].value };
      if (!pins[which]) {
        pins[which] = new maplibregl.Marker({ element: pinEl(which, '', t(which === 'from' ? 'tripFrom' : 'tripTo')), draggable: true }).setLngLat(ll).addTo(map);
        pins[which].on('dragend', () => setRoutePoint(form, which, pins[which].getLngLat()));
      } else pins[which].setLngLat(ll);
    };
    const frame = () => {
      draw('from'); draw('to');
      const pts = Object.values(pins).map(m => m.getLngLat());
      if (pts.length === 2) map.fitBounds(new maplibregl.LngLatBounds(pts[0], pts[0]).extend(pts[1]), { padding: 50, maxZoom: 15 });
      else if (pts.length === 1) map.flyTo({ center: pts[0], zoom: 15 });
    };
    frame();
    map.on('click', e => { setRoutePoint(form, form.elements.target?.value === 'to' ? 'to' : 'from', e.lngLat); });
    form.addEventListener('nekir:route', frame);
    return () => { form.removeEventListener('nekir:route', frame); map.remove(); };
  }

  if (mode === 'trip') {
    const from = [+el.dataset.fromLng, +el.dataset.fromLat], to = [+el.dataset.toLng, +el.dataset.toLat];
    new maplibregl.Marker({ element: pinEl('from', '', t('tripFrom')) }).setLngLat(from).addTo(map);
    new maplibregl.Marker({ element: pinEl('to', '', t('tripTo')) }).setLngLat(to).addTo(map);
    map.fitBounds(new maplibregl.LngLatBounds(from, from).extend(to), { padding: 50, maxZoom: 15, duration: 0 });
    let marker = null;
    const tick = async () => {
      const v = await api.tripPosition(el.dataset.trip).catch(() => null);
      if (!v) return;
      const ll = [v.lng, v.lat];
      if (!marker) {
        marker = new maplibregl.Marker({ element: pinEl('vehicle', vehicleIcon(v), v.display_name ?? '') }).setLngLat(ll).addTo(map);
        map.fitBounds(new maplibregl.LngLatBounds(from, from).extend(to).extend(ll), { padding: 50, maxZoom: 15 });   // bring the driver into view
      } else marker.setLngLat(ll);
    };
    await tick();
    timers.push(setInterval(tick, api.isDemo ? 1500 : 5000));
    return () => { timers.forEach(clearInterval); map.remove(); };
  }

  if (mode === 'track') {
    const dealId = el.dataset.deal;
    let marker = null, first = true;
    const tick = async () => {
      const v = await api.dealPosition(dealId).catch(() => null);
      const note = el.parentElement?.querySelector('[data-track-note]');
      if (!v) { if (note) note.textContent = t('trackWaiting'); return; }
      if (note) note.textContent = `${t('updatedAgo')}: ${ago(v.updated_at)}`;
      const ll = [v.lng, v.lat];
      if (!marker) marker = new maplibregl.Marker({ element: pinEl('vehicle', vehicleIcon(v), v.display_name ?? '') }).setLngLat(ll).addTo(map);
      else marker.setLngLat(ll);
      if (first) { map.jumpTo({ center: ll, zoom: 15 }); first = false; } else map.easeTo({ center: ll, duration: 800 });
    };
    await tick();
    timers.push(setInterval(tick, api.isDemo ? 2500 : 10000));
    return () => { timers.forEach(clearInterval); map.remove(); };
  }

  // ---- browse: places (clustered), churches, vehicles ----
  const layers = new Set((el.dataset.layers ?? 'places,vehicles,churches').split(','));
  const category = el.dataset.category || null;
  const [places, churches] = await Promise.all([api.mapPlaces({ category }), api.mapChurches()]);

  const fc = { type: 'FeatureCollection', features: places.map(p => ({
    type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, p.lat] }, properties: { id: p.id } })) };
  const css = getComputedStyle(document.documentElement);
  const v = (name, fb) => css.getPropertyValue(name).trim() || fb;
  const ink = v('--text', '#1f1a14'), paper = v('--bg', '#f1e6cc'), leaf = v('--surface', '#faf3e1');
  const rubric = v('--rubric', '#9b2418'), gold = v('--gold-bright', '#c8962e');
  map.addSource('places', { type: 'geojson', data: fc, cluster: true, clusterRadius: 44, clusterMaxZoom: 15 });
  map.addLayer({ id: 'clusters', type: 'circle', source: 'places', filter: ['has', 'point_count'],
    paint: { 'circle-color': ink, 'circle-stroke-color': gold, 'circle-stroke-width': 3,
             'circle-radius': ['step', ['get', 'point_count'], 16, 10, 20, 50, 26] } });
  map.addLayer({ id: 'cluster-count', type: 'symbol', source: 'places', filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 13, 'text-font': ['Noto Sans Bold'] },
    paint: { 'text-color': paper } });
  map.addLayer({ id: 'place-dot', type: 'circle', source: 'places', filter: ['!', ['has', 'point_count']],
    paint: { 'circle-color': leaf, 'circle-stroke-color': rubric, 'circle-stroke-width': 3, 'circle-radius': 8 } });

  const byId = Object.fromEntries(places.map(p => [p.id, p]));
  const popup = html => new maplibregl.Popup({ closeButton: true, maxWidth: '280px', offset: 12 }).setHTML(html);
  map.on('click', 'place-dot', e => {
    const p = byId[e.features[0].properties.id];
    if (p) popup(placePopup(p)).setLngLat([p.lng, p.lat]).addTo(map);
  });
  map.on('click', 'clusters', async e => {
    const f = e.features[0];
    const z = await map.getSource('places').getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom: z });
  });
  for (const id of ['place-dot', 'clusters']) {
    map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
  }
  if (!layers.has('places')) for (const id of ['clusters', 'cluster-count', 'place-dot']) map.setLayoutProperty(id, 'visibility', 'none');

  if (layers.has('churches')) {
    for (const c of churches) {
      markers.push(new maplibregl.Marker({ element: pinEl('church', '✝', c.name_en ?? c.name_am) })
        .setLngLat([c.lng, c.lat]).setPopup(popup(churchPopup(c))).addTo(map));
    }
  }

  if (layers.has('vehicles')) {
    const vmarkers = new Map();
    const tick = async () => {
      const list = await api.liveVehicles().catch(() => []);
      const seen = new Set();
      for (const v of list) {
        seen.add(v.profile_id);
        const ll = [v.lng, v.lat];
        const m = vmarkers.get(v.profile_id);
        if (m) { m.setLngLat(ll); m.getPopup()?.setHTML(vehiclePopup(v)); }
        else vmarkers.set(v.profile_id, new maplibregl.Marker({ element: pinEl('vehicle', vehicleIcon(v), v.title ?? '') })
          .setLngLat(ll).setPopup(popup(vehiclePopup(v))).addTo(map));
      }
      for (const [k, m] of vmarkers) if (!seen.has(k)) { m.remove(); vmarkers.delete(k); }
    };
    await tick();
    timers.push(setInterval(() => { if (!document.hidden) tick(); }, api.isDemo ? 2500 : 15000));
    markers.push({ remove: () => vmarkers.forEach(m => m.remove()) });
  }

  // Start on Addis Ababa. With a category filter, fit to the matches near the first one,
  // so one shop in another city does not zoom the whole country out.
  if (category && places.length) {
    const near = places.filter(p => Math.abs(p.lat - places[0].lat) < 0.5 && Math.abs(p.lng - places[0].lng) < 0.5);
    const b = near.reduce((bb, p) => bb.extend([p.lng, p.lat]), new maplibregl.LngLatBounds([near[0].lng, near[0].lat], [near[0].lng, near[0].lat]));
    map.fitBounds(b, { padding: 50, maxZoom: 15, duration: 0 });
  }
  return () => { timers.forEach(clearInterval); clear(); map.remove(); };
}

const ago = iso => {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  return s < 60 ? `${s}s` : `${Math.round(s / 60)} min`;
};

// Writes one route point into the trip form and announces it (fares are re-quoted, the map redraws).
export function setRoutePoint(form, which, ll, label) {
  const k = which === 'from' ? 'pickup' : 'dropoff';
  form[k + '_lat'].value = (+ll.lat).toFixed(6); form[k + '_lng'].value = (+ll.lng).toFixed(6);
  if (label && !form[k + '_label'].value) form[k + '_label'].value = label;
  if (which === 'from' && form.elements.target) form.elements.target.value = 'to';   // the next tap sets the destination
  form.dispatchEvent(new CustomEvent('nekir:route', { bubbles: true }));
}
