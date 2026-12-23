import { navigation } from './welcome.js?v=b731c2e4cc';
// Browser entry point: routing, forms, buttons. All rendering lives in views.js.
import { createApi } from './api.js?v=b731c2e4cc';
import { render } from './views.js?v=b731c2e4cc';
import { t, setLang, getLang, birr } from './i18n.js?v=b731c2e4cc';
import { mountMaps, setRoutePoint } from './map.js?v=b731c2e4cc';
import { icon, MARK } from './icons.js?v=b731c2e4cc';
import { dayTitle, dayBanner } from './day.js?v=b731c2e4cc';
import { searchPlaces, reverse, roadRoute } from './geo.js?v=b731c2e4cc';
import { setSaved, addRecent, loadPlaces } from './places-store.js?v=b731c2e4cc';
import { tierPrice } from './filters.js?v=b731c2e4cc';
import { wireFieldPicker, fieldAttrs } from './field-picker.js?v=b731c2e4cc';
import { loadGov, govAsPlaces } from './gov.js?v=b731c2e4cc';
import { bindLearn, checkNewPost, afterCreatePost } from './learn.js?v=b731c2e4cc';
import { catBySlug } from './categories.js?v=b731c2e4cc';
import { isWorkCat, postRules, region } from './views.js?v=b731c2e4cc';
import { authForms, authActions, mountAuth, authBoot, avatar } from './auth.js?v=b731c2e4cc';
import { bindPhotos, checkPhotos, uploadPhotos } from './photos.js?v=b731c2e4cc';
import { specAttrs } from './post-fields.js?v=b731c2e4cc';
import { mountPdf } from './pdf-reader.js?v=b731c2e4cc';
import { bindShop, mountShop } from './shop.js?v=b731c2e4cc';
import { bindQatera } from './qatera.js?v=b731c2e4cc';
import { bindGlobal } from './global.js?v=b731c2e4cc';
import { bindEstate } from './estate.js?v=b731c2e4cc';
import { bindSites } from './sites.js?v=b731c2e4cc';
import { bindForYou, leavePage, thisThing, visitPage, watchPicks } from './foryou.js?v=b731c2e4cc';
import { note, use } from './taste.js?v=b731c2e4cc';
import { openFinder } from './finder.js?v=b731c2e4cc';
import { startZoom } from './zoom.js?v=b731c2e4cc';
import { jobAttrs, jobForms, jobActions, jobInput, mountJobView } from './jobs.js?v=b731c2e4cc';
import { bindCv, cvInput, cvChange } from './cv.js?v=b731c2e4cc';
import { sendReport, reasonText } from './report.js?v=b731c2e4cc';
import { calm, turn, settle, step, changeSky, startMotion, flyToCart, inkTabs } from './motion.js?v=b731c2e4cc';
import { applySite, showBanner } from './site.js?v=b731c2e4cc';
import { clearDraft, keepDraft, offerDraft, priceHint } from './draft.js?v=b731c2e4cc';
import { dropSearch, saveSearch, sw } from './searches.js?v=b731c2e4cc';

const $ = s => document.querySelector(s);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
let api;
let unmountMaps = () => {};
let refreshTimer = null;
let lastHtml = '';

// ---------- location sharing: couriers on a deal, vehicles on duty, drivers online ----------
// Works while this page is open. For sharing with the phone locked, drivers use Telegram live location (/track, /drive).
const sharing = { watch: null, dealId: null, postId: null, driving: false, last: null };
function distM(a, b) {
  const R = 6371000, r = x => x * Math.PI / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function watchPositions() {
  if (!('geolocation' in navigator)) { if (api.isDemo) return; throw new Error(t('noGeo')); }
  stopWatch();
  sharing.watch = navigator.geolocation.watchPosition(pos => {
    const c = pos.coords, now = Date.now(), here = { lat: c.latitude, lng: c.longitude };
    // send at most every 10 s, and only if moved 25 m or 60 s passed — saves data and battery
    if (sharing.last && (now - sharing.last.at < 10000 || (distM(sharing.last, here) < 25 && now - sharing.last.at < 60000))) return;
    sharing.last = { ...here, at: now };
    api.reportPosition({ lat: here.lat, lng: here.lng, heading: c.heading, speed_kmh: c.speed != null ? c.speed * 3.6 : null, accuracy_m: c.accuracy })
      .catch(e => console.warn('position not sent', e));
  }, err => {
    console.warn(err);
    if (api.isDemo) return;                       // the demo places a driver at Piassa instead
    toast(t('noGeo'), true); stopAll();
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
}
async function startSharing(kind, id) {
  await api.startSharing(kind === 'deal' ? { mode: 'deal', deal: id } : { mode: 'public', post: id });
  sharing.dealId = kind === 'deal' ? id : null; sharing.postId = kind === 'post' ? id : null; sharing.driving = false;
  api.sharing = { dealId: sharing.dealId, postId: sharing.postId };
  watchPositions(); showSharingBar();
}
async function startDriving(vehicleId) {
  await api.goOnline(vehicleId);
  sharing.driving = true; sharing.dealId = sharing.postId = null; api.sharing = null;
  watchPositions(); showSharingBar();
}
function stopWatch() { if (sharing.watch != null) navigator.geolocation.clearWatch(sharing.watch); sharing.watch = null; sharing.last = null; }
async function stopAll() {
  stopWatch();
  const wasDriving = sharing.driving;
  sharing.dealId = sharing.postId = null; sharing.driving = false; api.sharing = null;
  showSharingBar();
  await (wasDriving ? api.goOffline() : api.stopSharing()).catch(() => {});
}
function showSharingBar() {
  let bar = $('#sharing-bar');
  const on = sharing.watch != null || (api.isDemo && sharing.driving);
  if (!on) { bar?.remove(); return; }
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'sharing-bar'; bar.className = 'sharing-bar'; bar.setAttribute('role', 'status');
    bar.innerHTML = '<span></span><button class="btn inline" data-action="share-stop"></button>';
    document.body.append(bar);
  }
  bar.querySelector('span').textContent = '● ' + t(sharing.driving ? 'online' : 'sharingNow');
  bar.querySelector('button').textContent = t(sharing.driving ? 'goOffline' : 'shareStop');
}

// ---------- who is signed in: the header offers "create account" or the person's own things ----------
async function showUser() {
  const me = await api.me().catch(() => null);
  use(me?.id);                                             // whose interests are learned from now on
  savedIds = null;
  document.body.dataset.user = me ? 'in' : 'out';
  document.body.dataset.admin = me?.admin ? '1' : '';
  $('#blocked-bar').hidden = !me?.blocked;
  $('#blocked-bar').textContent = me?.blocked ? `${t('blockedYou')} ${reasonText(me.blocked)}` : '';
  $('#me-btn').innerHTML = me ? avatar(me, 40) : '';
  $('#me-btn').setAttribute('aria-label', me ? `${t('me')}: ${me.name}` : t('me'));
}
// the hearts on the cards: which posts this person has saved (asked for once, then kept until they save or sign in or out)
let savedIds = null;
async function markSaved(view) {
  const hearts = view.querySelectorAll('.card-fav');
  if (!hearts.length || document.body.dataset.user !== 'in') return;
  savedIds ??= api.favoriteIds().then(ids => new Set(ids)).catch(() => new Set());
  const ids = await savedIds;
  for (const h of hearts) { if (!h.isConnected || !ids.has(h.dataset.id)) continue; h.classList.add('on'); h.setAttribute('aria-pressed', 'true'); h.setAttribute('aria-label', h.getAttribute('aria-label').replace(t('save'), t('saved2'))); }
}
// the page that asked for an account; auth.js returns there after signing in
let lastPlace = null;
function keepNext(raw, html) {
  const asks = html.includes('data-auth-page'), own = /^\/(signin|welcome)/.test(raw);
  if (asks) { try { if (!own) sessionStorage.setItem('nekir_next', '#' + raw); else if (lastPlace) sessionStorage.setItem('nekir_next', '#' + lastPlace); } catch { /* private mode */ } }
  if (!own) lastPlace = raw;
}

// ---------- theme, language, date ----------
function applyTheme(theme) {
  const th = theme === 'mahlet' ? 'mahlet' : 'brana';
  document.documentElement.dataset.theme = th;
  $('meta[name="theme-color"]')?.setAttribute('content', th === 'mahlet' ? '#121212' : '#ffffff');
  $('#theme-btn').innerHTML = icon(th === 'mahlet' ? 'sun' : 'moon'); $('#theme-btn').setAttribute('aria-pressed', String(th === 'mahlet'));
}
function applyLang(l) {
  setLang(l);
  $('#masthead').innerHTML = navigation();

  document.documentElement.lang = getLang();
  $('#lang-btn').textContent = getLang() === 'en' ? 'አማ' : 'EN';
  $('#lang-btn').lang = getLang() === 'en' ? 'am' : 'en';
  $('#lang-btn').setAttribute('aria-label', `${$('#lang-btn').textContent} · ${t('langOther')}`);      // the spoken name starts with what is shown (WCAG 2.5.3)
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-label]')) { el.setAttribute('aria-label', t(el.dataset.label)); el.title = t(el.dataset.label); }
  $('#find-btn').setAttribute('aria-label', t('search'));
  renderDaybar();
  showBanner();
}
function renderDaybar() {
  $('#daybar').innerHTML = `<a href="#/day">${dayTitle()}</a>${dayBanner()}`;
}

const closeMenus = except => {
  for (const menu of document.querySelectorAll('#masthead details[open]')) {
    if (menu !== except) menu.open = false;
  }
};
document.addEventListener('click', e => closeMenus(e.target.closest('summary')?.parentElement));
// the skip link jumps past the strip and the menus to the page itself (a plain #view link would be taken as a route)
document.addEventListener('click', e => { if (e.target.closest('[data-skip]')) { e.preventDefault(); const v = $('#view'); const h = v.querySelector('h1'); if (h) h.tabIndex = -1; (h || v).focus(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelector('#masthead details[open] summary')?.focus();
    closeMenus();
  }
});

function toast(msg, isError = false) {
  const el = $('#toast');
  el.setAttribute('role', isError ? 'alert' : 'status');
  el.textContent = msg; el.className = 'toast' + (isError ? ' err' : '');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.add('hide'), isError ? 5000 : 2600);
}
const go = hash => { if (location.hash === hash) route(); else location.hash = hash; };

// ---------- router ----------
let navToken = 0, firstPage = true, shownPath = '';
let homePosition;

function showHomePanel(button) {
  const bar = button.parentElement;
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  for (const choice of bar.querySelectorAll('button')) choice.setAttribute('aria-pressed', choice === button);
  for (const item of bar.parentElement.querySelectorAll('.browse-panel')) item.hidden = item !== panel;
  return panel;
}

async function route(soft = false) {
  const token = ++navToken;
  clearTimeout(refreshTimer);
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs));
  const view = $('#view');
  const waiting = soft ? 0 : setTimeout(() => { document.body.dataset.loading = ''; }, 120);      // the woven band runs if the page is slow to come
  try {
    const { html, tab } = await render(path, q, api);
    if (token !== navToken) return;                      // a newer navigation won
    if (!soft) keepNext(raw, html);
    const typing = view.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    // a soft refresh only touches the page if something changed, and never while someone is typing
    if (!soft || (html !== lastHtml && !typing)) {
      unmountMaps(); unmountMaps = () => {};
      const place = soft ? null : step(raw), first = firstPage; firstPage = false;
      const put = () => {
        const selected = view.querySelector('.browse-switch [aria-pressed="true"]');
        if (selected) {
          homePosition = {
            panel: selected.getAttribute('aria-controls'),
            left: view.querySelector('.home-latest:not(.for-you) .post-list')?.scrollLeft || 0,
            mine: view.querySelector('.for-you .post-list')?.scrollLeft || 0,
          };
        }
        view.innerHTML = html; lastHtml = html;
        document.body.dataset.route = path.split('/')[1] || 'home';
        if (document.body.dataset.route === 'home' && homePosition && (soft || place?.back)) {
          const button = view.querySelector(`.browse-switch [aria-controls="${homePosition.panel}"]`);
          if (button) showHomePanel(button);
          const rail = view.querySelector('.home-latest:not(.for-you) .post-list');      // "For you" is chosen again each time, so it starts at its best
          if (rail) rail.scrollLeft = homePosition.left;
          const own = soft && view.querySelector('.for-you .post-list');      // after "not interested" the row stays where it was
          if (own) own.scrollLeft = homePosition.mine;
        }
        if (place) window.scrollTo(0, place.y);
      };
      if (soft) put(); else { await turn(view, html, put, { ...place, first }); if (token !== navToken) return; }
      const h1 = view.querySelector('h1')?.textContent?.trim();
      document.title = h1 && document.body.dataset.route !== 'home' ? `${h1} · Nekir` : 'Nekir';
      // a new page takes the keyboard to its heading, so screen readers start there (the page is not read out as a live region any more)
      if (!soft && !first && path !== shownPath && !view.contains(document.activeElement)) { const head = view.querySelector('h1') || view; if (head !== view) head.tabIndex = -1; head.focus({ preventScroll: true }); }
      shownPath = path;
      for (const bar of view.querySelectorAll('.tabs')) { const on = bar.querySelector('[aria-current="true"]'); if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 24; }      // the chosen tab is never off-screen
      mountAuth(view, authCtx);
      mountPdf(view);
      mountShop(view);
      mountMaps(view, api).then(stop => { if (token === navToken) unmountMaps = stop; else stop(); });
      for (const a of document.querySelectorAll('.nav a, .nk-links a')) {
        if (a.dataset.tab ? a.dataset.tab === tab : path === a.getAttribute('href').slice(1)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      }
      if (soft) watchPicks(view); else { settle(view, { first, back: place.back }); visitPage(view, { back: place.back }); }
      markSaved(view); inkTabs(view); mountJobView(view);
      if (!offerDraft(view)) { const pf = view.querySelector('form[data-form="post"]'); if (pf?.elements.category?.value) priceHint(api, pf); }
    }
    const every = Number(view.querySelector('[data-refresh]')?.dataset.refresh);
    if (every) refreshTimer = setTimeout(() => { if (!document.hidden) route(true); else refreshTimer = setTimeout(() => route(true), every); }, every);
  } catch (e) {
    console.error(e);
    if (soft) return;
    view.innerHTML = `<div class="empty"><p></p><p style="margin-top:12px"><button class="btn inline" data-action="retry">↻ <span></span></button></p></div>`;
    view.querySelector('p').textContent = t('errGeneric'); view.querySelector('[data-action=retry] span').textContent = t('tryAgain');
  } finally { clearTimeout(waiting); if (token === navToken) delete document.body.dataset.loading; }
}

// ---------- forms ----------
const num = v => (v === '' || v == null ? null : Number(v));
const iso = v => (v ? new Date(v).toISOString() : null);
const here = () => new Promise((res, rej) => navigator.geolocation
  ? navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), () => rej(new Error(t('noGeo'))), { enableHighAccuracy: true, timeout: 20000 })
  : rej(new Error(t('noGeo'))));

const forms = {
  search: async f => go(`#/search?q=${encodeURIComponent(f.q.value.trim())}${region() ? '&city=' + encodeURIComponent(region()) : ''}`),
  signin: async f => { await api.signIn(f.code.value.trim()); go('#/'); },

  post: async f => {
    const o = {
      direction: f.direction.value, category: f.category.value, title: f.title.value.trim(), body: f.body.value.trim() || null,
      price_min: num(f.price_min.value), city: f.city.value.trim() || null, quantity: num(f.quantity.value), unit: f.unit.value.trim() || null,
      min_order: num(f.min_order.value), sealed: f.sealed.checked, closes_at: iso(f.closes_at.value),
    };
    const tiers = [1, 2, 3].map(i => ({ from: num(f['tier_from_' + i].value), price: num(f['tier_price_' + i].value) })).filter(x => x.from && x.price != null);
    if (tiers.length) o.price_tiers = tiers.sort((a, b) => a.from - b.from);
    if (f.condition.value) o.attrs = { condition: f.condition.value };
    let R = postRules(catBySlug[o.category], o.direction);
    if (R.tender) {                                   // a tender is always sealed bids with a closing time
      o.direction = R.forceDir; R = postRules(catBySlug[o.category], o.direction);
      if (!f.tender_closes.value) throw new Error(t('tenderNeedsDate'));
      if (new Date(f.tender_closes.value) <= new Date()) throw new Error(t('tenderDatePast'));
      o.sealed = true; o.closes_at = iso(f.tender_closes.value); o.unit = null; o.quantity = null;
    }
    const sp = specAttrs(f, catBySlug[o.category]);
    if (sp) {
      if (Object.keys(sp.spec).length) o.attrs = { ...(o.attrs ?? {}), spec: sp.spec, spec_group: R.spec };
      if (sp.mode) { o.mode = sp.mode; if (sp.mode === 'rent') { o.unit = null; o.attrs = { ...(o.attrs ?? {}), pay_period: R.spec === 'vehicle' ? 'day' : 'month' }; } }
    }
    if (R.show.per && !R.show.job) { o.unit = null; o.attrs = { ...(o.attrs ?? {}), pay_period: f.pay_period.value || 'day' }; }
    if (!R.show.price) o.price_min = null;
    if (catBySlug[o.category]?.pack === 'jobs') {
      o.unit = null;
      o.attrs = { ...(o.attrs ?? {}), pay_period: f.pay_period.value || 'month',
        ...(f.job_type.value && { job_type: f.job_type.value }), ...(f.workplace.value && { workplace: f.workplace.value }), ...(f.experience.value && { experience: f.experience.value }),
        ...jobAttrs(f, o.direction === 'request') };      // vacancies, deadline, gender, education, skills… (jobs.js)
    }
    const field = isWorkCat(catBySlug[o.category]) ? fieldAttrs(f) : null;
    if (field) o.attrs = { ...(o.attrs ?? {}), ...field };
    if (f.slot_at.value && num(f.slot_capacity.value)) o.slots = [{ starts_at: iso(f.slot_at.value), capacity: num(f.slot_capacity.value), price: o.price_min }];
    if (o.sealed && !o.closes_at) throw new Error(t('closesAt'));
    checkNewPost(f);
    const photos = checkPhotos(f.photos?.files);
    const id = await api.createPost(o);
    clearDraft();                                       // posted: the kept draft is done with
    if (!R.tender) note(o.direction === 'request' ? 'need' : 'sell', { category: o.category, title: o.title, price: o.price_min });      // who asks sees offers; who sells sees who is asking
    const upWarn = (await afterCreatePost(api, id, f)) ?? (await uploadPhotos(api, id, photos));
    if (upWarn) toast(upWarn, true); else toast(t((await api.getPost(id))?.status === 'live' ? 'done' : 'posted'));
    go(`#/post/${id}`);
  },

  'cancel-deal': async f => { await api.cancelDeal(f.dataset.deal, f.reason.value); toast(t('dealCancelled')); route(true); },

  respond: async f => {
    const thread = await api.respond({
      post: f.dataset.post, type: f.dataset.type, amount: num(f.amount?.value), quantity: num(f.quantity?.value),
      note: f.note.value.trim() || null, slot: f.slot?.value || null });
    if (thisThing()?.id === f.dataset.post) note('offer', thisThing());
    toast(t('done'));
    setTimeout(() => go(`#/thread/${thread}`), api.isDemo ? 120 : 0);
  },

  reply: async f => {
    const amount = num(f.amount?.value), note = f.note.value.trim();
    if (amount == null && !note) return;
    await api.respond({ post: f.dataset.post, thread: f.dataset.thread, type: amount != null ? 'price_offer' : 'message', amount, note: note || null });
    route();
  },

  pay: async f => {
    const out = await api.pay(f.dataset.deal, { method: f.method.value, mobile: f.mobile.value.trim() });
    if (out?.mode === 'hosted' && out.checkout_url) {
      // some bank pages do not work inside the Telegram frame, so open the real browser there
      if (globalThis.Telegram?.WebApp?.openLink) globalThis.Telegram.WebApp.openLink(out.checkout_url);
      else location.href = out.checkout_url;
      return;
    }
    if (out?.mode === 'direct') { toast(out.message ?? t('done')); pollDeal(f.dataset.deal); return; }
    route();
  },

  filter: async f => {
    const base = f.dataset.base, qs = new URLSearchParams(base.split('?')[1] ?? '');
    for (const k of ['min', 'max', 'city', 'cond', 'sector', 'jtype', 'place', 'sort']) { const v = (f[k]?.value ?? '').trim(); if (v && !(k === 'sort' && v === 'new')) qs.set(k, v); else qs.delete(k); }
    if (f.ver.checked) qs.set('ver', '1'); else qs.delete('ver');
    const s = qs.toString(); go(base.split('?')[0] + (s ? '?' + s : ''));
  },
  'close-post': async f => { await api.markClosed(f.dataset.post, f.reason.value); toast(t('done')); route(); },
  'edit-post': async f => {
    await api.editPost(f.dataset.post, { title: f.title.value, body: f.body.value, price_min: f.price_min.value, city: f.city.value });
    toast(t('done')); go(`#/post/${f.dataset.post}`);
  },

  place: async f => {
    if (!f.lat.value || !f.lng.value) throw new Error(t('pickOnMap'));
    await api.savePlace({
      page_id: f.page_id.value || null, name: f.elements.name.value.trim(), kind: f.kind.value, category: f.category.value,
      lat: Number(f.lat.value), lng: Number(f.lng.value), address: f.address.value.trim(), phone: f.phone.value.trim(),
      telegram: f.telegram.value.trim(), about: f.about.value.trim(), show_on_map: true, delivers: f.delivers.checked });
    toast(t('saved')); go('#/map');
  },

  trip: async f => {
    if (!f.pickup_lat.value || !f.dropoff_lat.value) throw new Error(t('setBoth'));
    const id = await api.requestTrip({
      kind: f.kind.value, vehicle_class: f.vehicle_class.value, payment: f.payment.value, deal_id: f.deal_id.value || null,
      pickup_lat: Number(f.pickup_lat.value), pickup_lng: Number(f.pickup_lng.value), pickup_label: f.pickup_label.value.trim(),
      dropoff_lat: Number(f.dropoff_lat.value), dropoff_lng: Number(f.dropoff_lng.value), dropoff_label: f.dropoff_label.value.trim(),
      parcel_note: f.parcel_note?.value.trim() || null, recipient_phone: f.recipient_phone?.value.trim() || null,
      route_km: num(f.route_km.value), fleet: f.fleet?.checked ? 'nekir' : null });
    addRecent({ lat: f.dropoff_lat.value, lng: f.dropoff_lng.value, label: f.dropoff_label.value.trim() });
    addRecent({ lat: f.pickup_lat.value, lng: f.pickup_lng.value, label: f.pickup_label.value.trim() });
    go(`#/trip/${id}`);
  },
  vehicle: async f => {
    await api.addVehicle({ class: f.elements.class.value, plate: f.plate.value.trim().toUpperCase(),
                           make_model: f.make_model.value.trim() || null, color: f.color.value.trim() || null });
    toast(t('saved')); route();
  },
  online: async f => { await startDriving(f.vehicle.value); route(); },
  'start-trip': async f => { await api.startTrip(f.dataset.trip, f.pin.value.trim()); route(); },
  'finish-trip': async f => { await api.completeTrip(f.dataset.trip, f.code.value.trim() || null); toast(t('done')); route(); },
  'rate-trip': async f => { await api.rateTrip(f.dataset.trip, Number(f.rating.value), f.comment.value.trim()); toast(t('done')); route(); },

  handover: async f => { await api.handover(f.dataset.deal, f.code.value.trim()); toast(t('done')); route(); },
  dispute: async f => { await api.openDispute(f.dataset.deal, f.reason.value.trim()); route(); },
  review: async f => { await api.review(f.dataset.deal, Number(f.rating.value), f.comment.value.trim()); toast(t('done')); route(); },

  verify: async f => {
    await api.requestVerification({ parish: f.parish.value, level: f.level.value, idType: f.idType.value, idLast4: f.idLast4.value.trim() });
    toast(t('requestSent')); go('#/me');
  },
  report: f => sendReport(f, api),
  admin: async f => (await import('./admin.js?v=b731c2e4cc')).adminDo(f, adminCtx),
};
const adminCtx = { get api() { return api; }, toast, go, route };

// After a phone prompt, wait for the payment webhook to land, then refresh the deal screen.
function pollDeal(id, tries = 24) {
  const tick = async () => {
    if (!location.hash.includes(id)) return;
    const d = await api.getDeal(id).catch(() => null);
    if (d && d.status !== 'agreed') return route();
    if (--tries > 0) setTimeout(tick, 5000);
  };
  setTimeout(tick, 5000);
}

// When a route point changes: name it (if it came from a map tap), measure the road, draw it, price it.
async function quoteRoute(f, detail = {}) {
  if (detail.which && detail.needsLabel) {
    const k = detail.which === 'from' ? 'pickup' : 'dropoff', input = f[k + '_label'];
    const ll = { lat: +f[k + '_lat'].value, lng: +f[k + '_lng'].value };
    input.value = '…';
    reverse(ll, { lang: getLang() }).then(name => { if (input.value === '…') input.value = name; });
  }
  if (!f.pickup_lat.value || !f.dropoff_lat.value) return;
  const a = { lat: +f.pickup_lat.value, lng: +f.pickup_lng.value }, b = { lat: +f.dropoff_lat.value, lng: +f.dropoff_lng.value };
  const token = (f._quote = (f._quote ?? 0) + 1);
  const hint = f.querySelector('[data-hint]'); if (hint) hint.textContent = t('searching');
  const r = await roadRoute(a, b);
  if (token !== f._quote) return;                                     // a newer change won
  f._line = r.coords;
  f.dispatchEvent(new CustomEvent('nekir:line', { detail: r }));
  const q = await api.quoteTrip(f.kind.value, a, b, r.road ? r.km : null).catch(() => null);
  if (!q || token !== f._quote) return;
  f.route_km.value = r.road ? r.km : '';
  const km = Number(q.distance_km);
  const sum = f.querySelector('[data-summary]'); sum.hidden = false;
  sum.querySelector('[data-distance]').textContent = `${km.toFixed(1)} ${t('km')}`;
  sum.querySelector('[data-time]').textContent = `${t('aboutMin')} ${r.minutes} ${t('minutes')} · ${t(r.road ? 'roadRoute' : 'straightRoute')}`;
  const pickFare = () => { const c = f.vehicle_class.value, o = q.options.find(x => x.class === c) ?? q.options[0]; sum.querySelector('[data-total]').textContent = birr(o.fare); };
  for (const o of q.options) { const el = f.querySelector(`[data-fare="${o.class}"]`); if (el) el.textContent = birr(o.fare); }
  pickFare(); f.onchange = e => { if (e.target.name === 'vehicle_class') pickFare(); };
  if (hint) hint.hidden = true;
}

// ---------- place search boxes ----------
const sgTimers = new WeakMap();
function placeInput(input) {
  clearTimeout(sgTimers.get(input));
  const list = input.parentElement.querySelector('.suggest');
  const q = input.value.trim();
  if (q.length < 2) { list.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
  sgTimers.set(input, setTimeout(async () => {
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    list.innerHTML = `<li class="muted small">${t('searching')}</li>`;
    const saved = loadPlaces();
    const extra = [saved.home && { ...saved.home, name: t('homePlace') + ' — ' + saved.home.label }, saved.work && { ...saved.work, name: t('workPlace') + ' — ' + saved.work.label }].filter(Boolean);
    const near = sharing.last ?? null;
    const gov = govAsPlaces(await loadGov());
    const found = await searchPlaces(q, { lang: getLang(), near, extra: [...extra, ...gov] });
    if (input.value.trim() !== q) return;                              // typed on meanwhile
    list.innerHTML = '';
    if (!found.length) { const li = document.createElement('li'); li.className = 'muted small'; li.textContent = t('noPlaces'); list.append(li); return; }
    found.forEach((p, i) => {
      const li = document.createElement('li'); li.setAttribute('role', 'option'); li.id = `${list.id}-${i}`; li.tabIndex = -1;
      const name = getLang() === 'en' && p.name_en ? p.name_en : p.name;
      const b = document.createElement('b'); b.textContent = name;
      const sm = document.createElement('small'); sm.textContent = p.area || (p.source === 'known' ? (getLang() === 'en' ? p.name : p.name_en) : '');
      li.append(b, sm);
      li.addEventListener('mousedown', e => e.preventDefault());       // keep focus so the click lands
      li.addEventListener('click', () => choosePlace(input, { lat: p.lat, lng: p.lng, label: name }));
      list.append(li);
    });
  }, 300));
}
function choosePlace(input, p) {
  const which = input.dataset.place, list = input.parentElement.querySelector('.suggest');
  list.hidden = true; input.setAttribute('aria-expanded', 'false');
  input.value = p.label;
  if (which === 'from' || which === 'to') { const f = input.form; setRoutePoint(f, which, p, p.label); }
  else if (which === 'pin') input.form.querySelector('[data-map="pick"]')?.dispatchEvent(new CustomEvent('nekir:locate', { detail: p }));
  else if (which === 'fly') $('[data-map="browse"]')?.dispatchEvent(new CustomEvent('nekir:fly', { detail: p }));
}
function placeKeys(e) {
  const input = e.target, list = input.parentElement.querySelector('.suggest');
  const opts = [...list.querySelectorAll('[role="option"]')];
  if (e.key === 'Enter') { e.preventDefault(); (list.querySelector('[aria-selected="true"]') ?? opts[0])?.click(); return; }
  if (e.key === 'Escape') { list.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const at = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
  const next = opts[(at + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length];
  opts.forEach(o => o.removeAttribute('aria-selected'));
  if (next) { next.setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', next.id); }
}

// Share a short text (trip status, an item) with Telegram or the phone's share sheet.
async function shareText(text, link) {
  const url = link ? `${location.origin}${location.pathname}?r=${link}` : '';
  if (navigator.share) { try { await navigator.share({ text, ...(url && { url }) }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  const tg = `https://t.me/share/url?url=${encodeURIComponent(url || location.origin + location.pathname)}&text=${encodeURIComponent(text)}`;
  if (globalThis.Telegram?.WebApp?.openTelegramLink) globalThis.Telegram.WebApp.openTelegramLink(tg);
  else window.open(tg, '_blank', 'noopener');
}

const pointTo = (which, detail) => { const f = $('form[data-form="trip"]'); if (f) setRoutePoint(f, which, detail, detail.label); };

const sessionGet = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
// the new-post form shows only the fields its category needs (rules live in views.postRules)
function applyPostRules(f) {
  const R = postRules(catBySlug[f.category.value], f.direction.value);
  for (const el of f.querySelectorAll('[data-show]')) {
    el.hidden = !R.show[el.dataset.show];
    // a field that is no longer shown must not send a stale value
    if (el.hidden && el.dataset.show !== 'dir') for (const i of el.querySelectorAll('input, select')) { if (i.type === 'checkbox' || i.type === 'radio') i.checked = false; else if (i.tagName !== 'SELECT' || i.name === 'condition') i.value = ''; }
  }
  for (const el of f.querySelectorAll('[data-l]')) el.textContent = t(R.label[el.dataset.l]);
  for (const el of f.querySelectorAll('[data-spec]')) el.hidden = el.dataset.spec !== R.spec;   // the fields this kind of post needs
  f.title.placeholder = R.titlePhText ?? t(R.titlePh);
  // sensible defaults so a job post is mostly taps: the category sets the job type, on-site unless said otherwise
  if (R.show.job) {
    const want = f.category.value === 'job-freelance' ? 'freelance' : f.category.value === 'job-employment' ? 'full_time' : '';
    if (want && !f.job_type.value) f.job_type.value = want;
    if (!f.workplace.value) f.workplace.value = 'onsite';
    if (f.job_type.value === 'freelance' && f.pay_period.dataset.touched !== '1') f.pay_period.value = 'project';
  }
}
const actions = {
  'save-search': async (_id, el) => { saveSearch(el.dataset.q, JSON.parse(el.dataset.f || '{}')); toast(sw('saved')); route(true); },
  'drop-search': async id => { dropSearch(id); route(true); },
  // the map's "Near me": the place is asked once, rounded to about 100 m, and kept only in the address
  'map-near': async (_id, el) => {
    const en = getLang() === 'en';
    if (!navigator.geolocation) throw new Error(en ? 'This browser cannot tell where you are.' : 'ይህ መቃኛ ያሉበትን ማወቅ አይችልም።');
    const pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }))
      .catch(e => { throw new Error(e?.code === 1 ? (en ? 'Location is off for Nekir. Allow it in the browser to see what is near you.' : 'ለNekir ቦታ መፍቀድ ጠፍቷል። በአቅራቢያዎ ያለውን ለማየት በመቃኛው ይፍቀዱ።') : (en ? 'Your location could not be found. Try again.' : 'ቦታዎ አልተገኘም። እንደገና ይሞክሩ።')); });
    const [path, query = ''] = el.dataset.href.split('?'), qs = new URLSearchParams(query);
    qs.set('near', `${pos.coords.latitude.toFixed(3)},${pos.coords.longitude.toFixed(3)}`);
    go(`${path}?${qs}`);
  },
  'show-more': async (_id, el) => {                        // the next page of a list, without jumping back to the top
    const y = scrollY, n = el.closest('main, #view')?.querySelectorAll('.listing').length ?? 0;
    history.replaceState(null, '', el.dataset.href); await route(true); scrollTo(0, y);
    document.querySelectorAll('#view .listing')[n]?.querySelector('a')?.focus({ preventScroll: true });      // keyboard users land on the first new one
  },
  'draft-discard': async (_id, el) => {                    // "Start again": the form as it was first drawn, and nothing kept
    clearDraft(); const f = el.closest('form'); el.closest('.draft-note')?.remove();
    if (f) { f.reset(); f.elements.category?.dispatchEvent(new Event('change', { bubbles: true })); f.elements.title?.focus(); }
  },
  'renew-post': async id => { await api.renewPost(id); toast(t('renewed')); route(true); },
  find: async () => openFinder(api),
  'toggle-view': async () => { const list = document.documentElement.dataset.view !== 'list'; if (list) document.documentElement.dataset.view = 'list'; else delete document.documentElement.dataset.view; store.set('nekir_view', list ? 'list' : 'grid'); },
  'to-top': async () => { scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); const h = document.querySelector('#view h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } },      // the heading, not the search box: no keyboard pops up on a phone
  'to-offer': async () => { const f = $('form[data-form="respond"]'); f?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' }); f?.querySelector('input, textarea')?.focus({ preventScroll: true }); },
  accept: async id => { const deal = await api.acceptResponse(id); toast(t('done')); go(`#/deal/${deal}`); },
  decline: async id => { await api.declineResponse(id); route(); },
  confirm: async id => { await api.confirmReceipt(id); toast(t('done')); route(); },
  locate: async () => { const p = await here(); $('[data-map="pick"]')?.dispatchEvent(new CustomEvent('nekir:locate', { detail: p })); },
  'locate-from': async () => pointTo('from', await here()),
  'to-point': async (_id, el) => pointTo(el.dataset.which === 'from' ? 'from' : 'to', { lat: +el.dataset.lat, lng: +el.dataset.lng, label: el.dataset.label }),
  'swap-route': async () => {
    const f = $('form[data-form="trip"]'); if (!f) return;
    for (const k of ['lat', 'lng', 'label']) { const a = f['pickup_' + k], b = f['dropoff_' + k]; [a.value, b.value] = [b.value, a.value]; }
    f.dispatchEvent(new CustomEvent('nekir:route', { bubbles: true, detail: {} }));
  },
  'save-place': async (_id, el) => {
    const f = $('form[data-form="trip"]');
    if (!f?.dropoff_lat.value) throw new Error(t('setBoth'));
    setSaved(el.dataset.slot, { lat: f.dropoff_lat.value, lng: f.dropoff_lng.value, label: f.dropoff_label.value.trim() || t(el.dataset.slot === 'home' ? 'homePlace' : 'workPlace') });
    toast(t('saved'));
  },
  fav: async (id, el) => {
    const onCard = el.classList.contains('card-fav');      // the heart on a card's photo: no words on it, the name is in its label
    if (document.body.dataset.user !== 'in') { toast(t('saveNeedsAccount')); go('#/signin?tab=signup'); return; }
    const on = await api.toggleFavorite(id);
    savedIds = null;
    if (thisThing()?.id === id) note(on ? 'save' : 'unsave', thisThing());
    el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on));
    if (on) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }      // the heart pops when something is saved
    if (onCard) el.setAttribute('aria-label', `${t(on ? 'saved2' : 'save')}: ${el.closest('.card')?.querySelector('.card-link')?.textContent ?? ''}`);
    else el.lastChild.textContent = ' ' + t(on ? 'saved2' : 'save');
    toast(t(on ? 'saved2' : 'done'));
  },
  'share-text': async (_id, el) => shareText(el.dataset.text, el.dataset.link),
  'share-deal': async id => { await startSharing('deal', id); route(); },
  'share-post': async id => { await startSharing('post', id); route(); },
  'share-stop': async () => { await stopAll(); route(); },
  'go-offline': async () => { await stopAll(); route(); },
  'cancel-trip': async id => { await api.cancelTrip(id); route(); },
  'accept-trip': async id => { await api.acceptTrip(id); go(`#/trip/${id}`); },
  'trip-arrived': async id => { await api.tripArrived(id); route(); },
  'start-parcel': async id => { await api.startTrip(id, null); route(); },
  'finish-ride': async id => { await api.completeTrip(id, null); toast(t('done')); route(); },
  signout: async () => { await api.signOut(); lastPlace = null; go('#/'); await showUser(); },
  admin: async (_id, el) => (await import('./admin.js?v=b731c2e4cc')).adminDo(el, adminCtx),
  'open-admin': async () => { await api.logIn('admin@nekir.example', api.samplePassword); await showUser(); go('#/admin/approve'); },      // demo only
  retry: async () => route(),
};
bindLearn(forms, actions, { get api() { return api; }, toast, go, route });   // books and e-learning
bindPhotos(forms, actions, { get api() { return api; }, toast, route });   // photos on posts
bindShop(forms, actions, { get api() { return api; }, toast, go, route, flyToCart });
bindQatera(forms, actions, { get api() { return api; }, toast, go, route });   // Nekir Qatera: shared trucks between cities
bindForYou(forms, actions, { toast, route });                  // what a person is probably looking for, first
bindGlobal(forms, actions, { get api() { return api; }, toast, go, route, showUser });      // Global Sales by Nekir: ask for anything from abroad
bindEstate(forms, actions, { get api() { return api; }, toast, go, route });   // Nekir Real Estate: build together on one person's land
bindSites(forms, actions, { get api() { return api; }, toast, go, route, showUser });   // Websites by Nekir
// accounts: Telegram profile, email sign-up / log-in, linking (auth.js)
const authCtx = { get api() { return api; }, toast, go, route, t,
  setLang: l => { store.set('nekir_lang', l); applyLang(l); } };
for (const [k, fn] of Object.entries(authForms)) forms[k] = async f => { await fn(f, authCtx); await showUser(); };
for (const [k, fn] of Object.entries(jobForms)) forms[k] = f => fn(f, { api, toast, go });
bindCv(forms, actions, { toast, go, route });                  // the CV builder (cv.js)
Object.assign(actions, jobActions);
for (const [k, fn] of Object.entries(authActions)) actions[k] = async (id, el) => { await fn(id, el, authCtx); if (k === 'auth-logout') lastPlace = null; if (k !== 'auth-eye') await showUser(); };

async function guarded(el, fn) {
  if (el.dataset.busy) return;
  el.dataset.busy = '1';
  const form = el.matches('form') ? el : null;
  const btn = form ? form.querySelector('[type="submit"]') : el;
  if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
  form?.querySelector(':scope .form-err')?.remove();
  for (const bad of form?.querySelectorAll('[aria-invalid]') ?? []) bad.removeAttribute('aria-invalid');
  try { await fn(); }
  catch (e) {
    if (/^(sign in first|not signed in)$/.test(e?.message)) { go('#/signin?tab=login'); return; }      // done without an account: ask for one, then come back
    if (e?.message === 'this account is blocked') { toast(t('blockedShort'), true); await showUser(); return; }
    if (/get verified by (your|a) parish/i.test(e?.message)) { toast(t('getVerified'), true); return; }
    console.error(e);
    if (form?.isConnected) {      // the message stays by the button until the next try; the first empty or wrong field gets the keyboard
      const p = document.createElement('p'); p.className = 'form-err'; p.setAttribute('role', 'alert'); p.textContent = e?.message || t('errGeneric');
      if (btn) btn.before(p); else form.append(p);
      const bad = form.querySelector(':invalid:not(fieldset)'); if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); }
    } else toast(e?.message || t('errGeneric'), true);
  }
  finally { delete el.dataset.busy; if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
}

// ---------- start ----------
async function start() {
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
  for (const el of document.querySelectorAll('[data-mark]')) el.innerHTML = MARK;
  startMotion(); startZoom();
  applyTheme(document.documentElement.dataset.theme);
  applyLang(store.get('nekir_lang') ?? 'en');

  // Inside Telegram the Mini App is opened with #tgWebAppData=<signed initData>.
  // A form opened from a keyboard button of the bot (jobs.js) gets no initData, only #tgWebAppVersion=… and the rest.
  let initData = null, startParam = null, inTelegram = /(?:^#|&)tgWebApp/.test(location.hash);
  if (inTelegram) {
    // Telegram's script reads these from the address when it loads; this page rewrites the address below,
    // so they are kept where that script looks next (its own session key).
    try {
      const o = {};
      for (const part of location.hash.slice(1).split('&')) { const i = part.indexOf('='); if (i > 0 && part.startsWith('tgWebApp')) o[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1)); }
      sessionStorage.setItem('__telegram__initParams', JSON.stringify(o));
    } catch { /* private mode: the script still works when it loads in time */ }
  } else { try { inTelegram = !!sessionStorage.getItem('__telegram__initParams'); } catch { /* ignore */ } }
  if (location.hash.includes('tgWebAppData=')) {
    const h = new URLSearchParams(location.hash.slice(1));
    initData = h.get('tgWebAppData') || null;
    startParam = new URLSearchParams(initData ?? '').get('start_param');
  }
  if (inTelegram) globalThis.nekirTg = import('https://telegram.org/js/telegram-web-app.js').then(() => { globalThis.Telegram?.WebApp?.ready(); globalThis.Telegram?.WebApp?.expand(); }).catch(() => {});
  // links from the bot use ?r=post/<id>; Telegram deep links use start_param p_<id> / d_<id> / t_<id> / r_<code>
  const r = new URLSearchParams(location.search).get('r');
  let first = r ? `#/${r}` : null;
  if (startParam?.startsWith('p_')) first = `#/post/${startParam.slice(2)}`;
  if (startParam?.startsWith('d_')) first = `#/deal/${startParam.slice(2)}`;
  if (startParam?.startsWith('t_')) first = `#/trip/${startParam.slice(2)}`;
  if (startParam?.startsWith('s_')) first = `#/shop/${startParam.slice(2)}`;
  if (startParam?.startsWith('j_')) first = `#/tg/view?s=${startParam}`;      // a job from the channel (jobs.js)
  if (startParam?.startsWith('r_')) { try { sessionStorage.setItem('nekir_ref', startParam.slice(2)); } catch { /* ignore */ } }

  api = await createApi();
  applySite(await api.siteSettings?.().catch(() => null));      // an admin's announcement, closed sections, words and categories (site.js)
  // an area whose backend is missing keeps its links hidden (all four have one since 0024-0027)
  for (const [fn, href] of [['qtHome', '#/qatera'], ['glHome', '#/global'], ['esHome', '#/estate'], ['swHome', '#/sites']])
    if (!api[fn]) for (const a of document.querySelectorAll(`a[href="${href}"]`)) a.hidden = true;
  if (!initData) { const next = await authBoot(api); if (next) first = next; }
  if (initData && api.signInTelegram) {
    try { await api.signInTelegram(initData); } catch (e) { console.error(e); toast(e.message, true); }
  } else if (initData && api.isDemo && !(await api.me())) {      // the demo has no server to check the signature; the name only labels sample data on this phone
    try { const u = JSON.parse(new URLSearchParams(initData).get('user')); await api.signInWidget({ ...u, hash: 'demo' }); } catch (e) { console.warn(e); }
  }
  await showUser();
  if (initData || first) history.replaceState(null, '', location.pathname + (first ?? '#/'));

  addEventListener('hashchange', () => route());
  // the Filters pill follows a phone down the page; opened, the panel sits in its own place, so it is brought into view
  document.addEventListener('toggle', e => { if (e.target.matches?.('details.filters') && e.target.open && e.target.getBoundingClientRect().top < 0) e.target.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }, true);
  addEventListener('pagehide', () => leavePage());
  document.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fn = forms[f.dataset.form];
    if (fn) guarded(f, () => fn(f, e.submitter));       // the button pressed, for a form with two buttons
  });
  document.addEventListener('click', e => {
    const panelButton = e.target.closest('.browse-switch button');
    if (panelButton) {
      const panel = showHomePanel(panelButton);
      panel.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
      return;
    }
    const slide = e.target.closest('[data-slide]');
    if (slide) {
      const rail = slide.closest('.home-latest').querySelector('.post-list');
      const direction = Number(slide.dataset.slide);
      const end = rail.scrollWidth - rail.clientWidth;
      let left = rail.scrollLeft + direction * rail.clientWidth;
      if (direction > 0 && rail.scrollLeft >= end - 2) left = 0;
      if (direction < 0 && rail.scrollLeft < 2) left = end;
      rail.scrollTo({ left, behavior: calm() ? 'instant' : 'smooth' });
      return;
    }
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const fn = actions[b.dataset.action];
    if (fn) { e.preventDefault(); guarded(b, () => fn(b.dataset.id, b)); }
  });
  document.addEventListener('change', e => {
    if (e.target.dataset?.go) go(e.target.dataset.go);
    cvChange(e, { toast, route });                           // a photo or a certificate chosen on the CV (cv.js)
    if (e.target.matches?.('[data-region]')) {
      const query = e.target.form.q.value;
      store.set('nekir_city', e.target.value);
      route().then(() => {
        const input = document.querySelector('.intro input');
        if (input && !input.value) input.value = query;
      });
      return;
    }
    // the field-of-work picker appears for work and service categories
    if (e.target.name === 'pay_period') e.target.dataset.touched = '1';
    if (['category', 'direction', 'job_type'].includes(e.target.name) && e.target.form?.dataset.form === 'post') applyPostRules(e.target.form);
    if (['category', 'direction'].includes(e.target.name) && e.target.form?.dataset.form === 'post') priceHint(api, e.target.form);      // what others ask (draft.js)
    if (e.target.name === 'category' && e.target.form?.dataset.form === 'post') {
      const box = e.target.form.querySelector('[data-field-picker]');
      if (box) { box.hidden = !isWorkCat(catBySlug[e.target.value]); wireFieldPicker(box); }
    }
  });
  document.addEventListener('focusin', e => { const box = e.target.closest?.('[data-field-picker]'); if (box) wireFieldPicker(box); });
  document.addEventListener('nekir:route', e => quoteRoute(e.target, e.detail ?? {}));
  document.addEventListener('input', e => {
    if (e.target.matches?.('[data-place]')) placeInput(e.target);
    if (e.target.form?.dataset.form === 'post') keepDraft(e.target.form);      // an unfinished post is kept in this browser (draft.js)
    jobInput(e);                                             // "characters left" under a letter; hiring or seeking on the bot's job form
    cvInput(e);                                              // the CV keeps itself as it is typed (cv.js)
    const calc = e.target.closest?.('[data-calc]');
    if (calc && e.target.matches('[data-calc-qty]')) {
      const qty = Number(e.target.value) || 0, min = Number(calc.dataset.min) || 0;
      const r = tierPrice({ price_min: Number(calc.dataset.price), price_tiers: JSON.parse(calc.dataset.tiers || '[]') }, qty);
      calc.querySelector('[data-calc-unit]').textContent = birr(r?.unit);
      calc.querySelector('[data-calc-total]').textContent = birr(r?.total);
      calc.querySelector('[data-calc-warn]').hidden = !(min && qty < min);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.target.matches?.('[data-place]')) placeKeys(e);
    const typing = e.target.matches?.('input, textarea, select, [contenteditable]');
    if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openFinder(api); }
  });
  document.addEventListener('focusout', e => {
    if (e.target.matches?.('[data-place]')) setTimeout(() => { const l = e.target.parentElement?.querySelector('.suggest'); if (l) l.hidden = true; e.target.setAttribute('aria-expanded', 'false'); }, 150);
  });
  $('#theme-btn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'mahlet' ? 'brana' : 'mahlet';
    store.set('nekir_theme', next);
    changeSky($('#theme-btn'), () => applyTheme(next));
    if (document.querySelector('[data-map]')) route();   // maps re-read the colours
  });
  $('#lang-btn').addEventListener('click', () => {
    const next = getLang() === 'en' ? 'am' : 'en';
    store.set('nekir_lang', next); applyLang(next); showUser(); route();
  });
  route();
  keepForOffline();
  watchConnection();
}
// Without internet the page still opens (sw.js), but what it shows can be old and sending fails: say so plainly,
// and say when the connection is back (2026-12-22).
function watchConnection() {
  const bar = document.createElement('div');
  bar.className = 'net-bar'; bar.setAttribute('role', 'status'); bar.hidden = true;
  document.body.append(bar);
  const say = () => {
    const en = getLang() === 'en';
    if (navigator.onLine) { if (!bar.hidden) { bar.hidden = true; toast(en ? 'Back online' : 'ኢንተርኔት ተመልሷል'); route(true); } return; }
    bar.textContent = en ? 'No internet. What you see may be out of date, and sending waits until you are back online.' : 'ኢንተርኔት የለም። የሚያዩት ያረጀ ሊሆን ይችላል፤ መላክ ኢንተርኔት ሲመለስ ይቻላል።';
    bar.hidden = false;
  };
  addEventListener('online', say); addEventListener('offline', say); say();
}
// The service worker lets the app (above all the shop till) open without internet. It is an extra: if it fails, nothing else does.
async function keepForOffline() {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('sw.js');
    const sw = (await navigator.serviceWorker.ready).active;
    const send = () => sw?.postMessage({ keep: [location.origin + location.pathname, ...performance.getEntriesByType('resource').map(r => r.name)].filter(u => u.startsWith(location.origin) || u.startsWith('https://cdn.jsdelivr.net/npm/')) });
    setTimeout(send, 2500);
  } catch (e) { console.warn('offline copy not available', e); }
}
start();


