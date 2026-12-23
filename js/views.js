import { welcome, accent, REGIONS } from './welcome.js?v=b731c2e4cc';
export { REGIONS };
import { dayInfo } from './calendar.js?v=b731c2e4cc';
// Screens. Every function returns an HTML string and touches no DOM, so they can be tested in Node.
// All user-supplied text goes through esc().
import { DOORS, CATEGORIES, catBySlug, cardFor } from './categories.js?v=b731c2e4cc';
import { t, pick, esc, birr, when, dateTime, getLang } from './i18n.js?v=b731c2e4cc';
import { DOOR_PHOTO, CAT_PHOTO, catArt, catIcon, art, emptyIcon, noPhoto, photo, small, VEHICLE_ICON } from './pics.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { loadPlaces } from './places-store.js?v=b731c2e4cc';
import { readFilters, hasFilters, CONDITIONS, tierPrice, JOB_TYPES, WORKPLACES, EXPERIENCE, PAY_PERIODS } from './filters.js?v=b731c2e4cc';
import { SECTORS } from './taxonomy-sectors.js?v=b731c2e4cc';
import { postExtras, lessonScreen, lessonEditor, newPostExtras, myLearning } from './learn.js?v=b731c2e4cc';
import { authRoutes, profileHeader, A as authT } from './auth.js?v=b731c2e4cc';
import { dayScreen, todayCard } from './day.js?v=b731c2e4cc';
import { qateraRoute, qateraBand } from './qatera.js?v=b731c2e4cc';
import { Q as qT } from './qatera-text.js?v=b731c2e4cc';
import { globalRoute, globalBand } from './global.js?v=b731c2e4cc';
import { G as gT } from './global-text.js?v=b731c2e4cc';
import { estateRoute, estateBand } from './estate.js?v=b731c2e4cc';
import { R as esT } from './estate-text.js?v=b731c2e4cc';
import { sitesRoute, sitesBand } from './sites.js?v=b731c2e4cc';
import { W as swT } from './sites-text.js?v=b731c2e4cc';
import { coverImg, gallery, photoField } from './photos.js?v=b731c2e4cc';
import { startHtml } from './finder.js?v=b731c2e4cc';
import { shopRoute, shopStrip, productStrip, ordersSection } from './shop.js?v=b731c2e4cc';
import { servicesBento } from './bento.js?v=b731c2e4cc';
import { footer } from './footer.js?v=b731c2e4cc';
import { dateText } from './job-core.js?v=b731c2e4cc';
import { markSeen, saveButton, savedSearchList, withNews } from './searches.js?v=b731c2e4cc';
import { privacyScreen } from './privacy.js?v=b731c2e4cc';
import { aboutDoor, aboutPost, aboutSearch, enough, forYouRail, forYouScreen, picksFor, recentFor, recentRail, Y as fyT } from './foryou.js?v=b731c2e4cc';
import { mine as myTaste, topCats } from './taste.js?v=b731c2e4cc';
import { W as shopT } from './shop-text.js?v=b731c2e4cc';
import { reportBox, reasonText } from './report.js?v=b731c2e4cc';
import { GROUPS, groupFor, specFields, specTable, specLine, say } from './post-fields.js?v=b731c2e4cc';
import { isOpen, sectionOf, closedPage } from './site.js?v=b731c2e4cc';
import { jobExtraFields, jobSection, jobBodyTitle, applyForm, tgScreen } from './jobs.js?v=b731c2e4cc';
import { cvRoute } from './cv.js?v=b731c2e4cc';
import { rolesRoute, deskTiles, desksTitle, workStrip } from './roles.js?v=b731c2e4cc';

const GEEZ = ['፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];

const verifiedBadge = a => a?.level
  ? `<span class="badge verified" title="${esc(t('verifiedBy'))}">✓ ${esc(t('level_' + a.level))}</span>` : '';
// job posts speak the language of hiring, not of buying and selling
const dirLabel = p => (catBySlug[p.category]?.pack === 'tender' ? t('tenderTag') : catBySlug[p.category]?.pack === 'jobs' ? t(p.direction === 'request' ? 'jobHiring' : 'jobSeeking') : t(p.direction));
const dirBadge = p => `<span class="badge ${catBySlug[p.category]?.pack === 'tender' ? 'request' : p.direction}${p.direction === 'offer' && dirLabel(p) !== t('offer') ? ' says' : ''}">${esc(dirLabel(p))}</span>`;
const stars = n => (n ? `<span class="stars" role="img" aria-label="${esc(n)} / 5">★</span> ${esc(Number(n).toFixed(1))}` : '');
const perOf = p => (PAY_PERIODS.includes(p.attrs?.pay_period) ? t('per_' + p.attrs.pay_period) : p.unit);
const priceOf = p => (p.price_min != null ? `<span class="price">${esc(birr(p.price_min))}${perOf(p) ? ' / ' + esc(perOf(p)) : ''}</span>` : '');
// a lower price than before: the old one, struck, so a buyer sees the drop at a glance
const wasPrice = p => (p.attrs?.was_price > p.price_min ? `<span class="badge ok">${esc(t('priceDown'))}</span><s class="was small muted">${esc(birr(p.attrs.was_price))}</s>` : '');
// full-time / remote / senior … on a job post
const jobBadges = p => [
  JOB_TYPES.includes(p.attrs?.job_type) ? `<span class="badge">${esc(t('jt_' + p.attrs.job_type))}</span>` : '',
  WORKPLACES.includes(p.attrs?.workplace) ? `<span class="badge ${p.attrs.workplace === 'onsite' ? '' : 'ok'}">${esc(t('wp_' + p.attrs.workplace))}</span>` : '',
  EXPERIENCE.includes(p.attrs?.experience) ? `<span class="badge">${esc(t('xp_' + p.attrs.experience))}</span>` : ''].join('');
// a row of tap-to-choose pills (radio buttons underneath)
const PILL_LABEL = { job_type: 'jobType', workplace: 'workplace', experience: 'experience' };
const pills = (name, values, key, chosen = '') => `<div class="pills" role="radiogroup" aria-label="${esc(t(PILL_LABEL[name] ?? key))}">${values.map(v =>
  `<label><input type="radio" name="${name}" value="${v}" ${chosen === v ? 'checked' : ''}><span>${esc(t(key + v))}</span></label>`).join('')}</div>`;
const empty = (msg, extra = '', ic = 'search') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const emptyCta = (href, label) => `<p class="empty-cta"><a class="btn primary inline" href="${href}">${esc(label)}</a></p>`;
const backLink = (href = '#/') => `<a class="back small muted" href="${href}">← ${esc(t('back'))}</a>`;

// the picture of a post: its first photo, or the line icon of its section
// a post with several photos says how many, in the corner of its picture
const photoCount = p => (p.photos?.length > 1 ? `<span class="pic-count"><span aria-hidden="true">${icon('camera')}</span>${p.photos.length}<span class="sr-only"> ${getLang() === 'en' ? 'photos' : 'ፎቶዎች'}</span></span>` : '');
export const picture = (p, cls = '') => `<span class="pic ${cls}" data-tone="${esc(catBySlug[p.category]?.door ?? 'market')}">${coverImg(p) || noPhoto(p.category)}${coverImg(p) ? photoCount(p) : ''}</span>`;
// a headline with one word set apart: "… your parish *knows*"

const arrowDisc = icon('arrow');
export function postCard(p) {
  const cat = catBySlug[p.category];
  // The card is not itself a link: its title is, stretched over the whole card (css/craft.css), so a real button
  // (the save heart) can sit on the photo, and a screen reader hears the title as the link's name, not the whole card.
  return `<article class="card post listing" data-morph="${esc(p.id)}">
    ${picture(p)}
    ${p.mine ? '' : `<button class="card-fav" type="button" data-action="fav" data-id="${esc(p.id)}" aria-pressed="false" aria-label="${esc(t('save'))}: ${esc(p.title)}">${icon('heart')}</button>`}
    <div class="post-main">
    <div class="row between head"><a class="title grow card-link" href="#/post/${esc(p.id)}">${esc(p.title)}</a>${priceOf(p)}</div>
    <div class="meta">
      ${dirBadge(p)}${wasPrice(p)}
      ${p.boosted ? `<span class="badge">${esc(t('boosted'))}</span>` : ''}
      ${p.sealed ? `<span class="badge warn">${esc(t('sealed'))}</span>` : ''}
      ${cat?.pack === 'tender' && p.closes_at ? `<span class="badge ${new Date(p.closes_at) > new Date() ? 'ok' : 'danger'}">${esc(t(new Date(p.closes_at) > new Date() ? 'tenderCloses' : 'tenderClosed'))} ${esc(dateTime(p.closes_at))}</span>` : ''}
      ${p.mode === 'rent' ? `<span class="badge">${esc(t('mode_rent'))}</span>` : ''}
      ${p.attrs?.condition ? `<span class="badge">${esc(t('cond_' + p.attrs.condition))}</span>` : ''}
      ${jobBadges(p)}${fieldBadge(p)}
      ${p.status === 'closed' ? `<span class="badge danger">${esc(t('closedPost'))}</span>` : p.status === 'pending_review' ? `<span class="badge warn">${esc(t('waitsAdmin'))}</span>` : p.status === 'removed' ? `<span class="badge danger">${esc(t('takenDown'))}</span>` : ''}
    </div>
    ${specLine(p) ? `<div class="sub facts">${esc(specLine(p))}</div>` : ''}
    ${p.body ? `<div class="desc">${esc(String(p.body).slice(0, 110))}</div>` : ''}
    <div class="sub place"><span class="loc">${icon('pin')}</span><span class="ellipsis">${[pick(cat), p.city, when(p.created_at)].filter(Boolean).map(esc).join(' · ')}</span></div>
    <div class="meta by"><span class="ellipsis">${esc(p.author?.name)}</span>${verifiedBadge(p.author)}${p.author?.rating ? `<span>${stars(p.author.rating)}</span>` : ''}</div>
    </div>
  </article>`;
}

// Every list of items is a photo grid, on every screen.
const postList = (posts, emptyHtml, grid = false) => (posts.length ? `<div class="stack post-list grid">${posts.map(postCard).join('')}</div>` : emptyHtml);

// Rides and parcel delivery are built but not open yet. Set `rides: true` in js/config.js to open them.
// the "Me" page links in three named groups of tiles (2026-12-22), instead of one long list
const ME = { buy: ['ግዢ እና ሽያጭ', 'Buying and selling'], nekir: ['የነኪር አገልግሎቶች', 'Nekir services'], acct: ['መለያ', 'Account'] };
function meMenu(m) {
  const L = k => ME[k][getLang() === 'en' ? 1 : 0];
  const tile = ([href, a, label]) => `<a href="${esc(href)}"><span class="me-i">${icon(a)}</span><b>${esc(label)}</b>${icon('chev')}</a>`;
  const group = (k, list) => `<section class="me-group" aria-labelledby="me-${k}"><h2 id="me-${k}">${esc(L(k))}</h2><nav class="me-tiles" aria-labelledby="me-${k}">${list.map(tile).join('')}</nav></section>`;
  return `<div class="me-menu">${m.admin ? `<a class="me-admin" href="#/admin">${icon('shield')}<b>${esc(t('admin'))}</b>${icon('chev')}</a>` : ''}
    <section class="me-group" aria-labelledby="me-desks"><h2 id="me-desks">${esc(desksTitle())}</h2><nav class="me-tiles" aria-labelledby="me-desks">${deskTiles().map(tile).join('')}</nav></section>
    ${group('buy', [['#/myshop', 'shop', shopT('myShop')], ['#/orders', 'box', shopT('myOrders')], ['#/deals', 'deals', t('deals')], ['#/saved', 'heart', t('savedItems')], ['#/learning', 'book', getLang() === 'en' ? 'My learning' : 'የእኔ ትምህርት'], ['#/page/' + m.id, 'user', t('myPage')], ...(ridesOn() ? [['#/drive', 'steer', t('driverMode')]] : [])])}
    ${group('nekir', [['#/qatera', 'truck', qT('name')], ['#/global', 'globe', gT('name')], ['#/estate', 'home', esT('name')], ['#/sites', 'laptop', swT('name')]])}
    ${group('acct', [['#/account', 'shield', authT('account')], ...(m.level && m.level !== 'organisation' ? [['#/verify', 'star', `${t('level')} ↑`]] : [])])}</div>`;
}
export const ridesOn = () => isOpen('rides');
const soonTag = () => (ridesOn() ? '' : `<small class="soon-tag">${esc(t('soonTag'))}</small>`);
export const ridesSoon = () => `<div class="stack">${backLink()}<section class="card banded soon">${emptyIcon('car')}
  <h1>${esc(t('ridesSoonTitle'))}</h1><p class="muted" style="margin-top:6px">${esc(t('ridesSoonBody'))}</p>
  <p class="empty-cta" style="margin-top:16px"><a class="btn primary inline" href="#/door/market">${esc(t('browseMarket'))}</a></p></section></div>`;

// The region chosen beside the search ("All Ethiopia" when empty). Kept on the phone; it narrows the home page and the search.

export const region = () => { try { const v = globalThis.localStorage?.getItem('nekir_city') ?? ''; return REGIONS.some(r => r[0] === v) ? v : ''; } catch { return ''; } };

// ---------- home ----------
export async function home(api, now = new Date()) {
  const city = region(), inCity = city ? `&city=${encodeURIComponent(city)}` : '';
  const who = api.me();
  const [newest, prices, me, picks, recent] = await Promise.all([api.listPosts({ limit: 22, filters: city ? readFilters({ city }) : null }), api.prices(), who,
    who.then(m => picksFor(api, m, { city, now })).catch(e => { console.error(e); return []; }),
    who.then(m => recentFor(api, m)).catch(e => { console.error(e); return []; })]);      // suggestions never keep the home page from opening
  // what is already in "For you" is not repeated right under it
  const above = new Set(enough(picks) ? picks.map(x => x.it.id) : []), latest = newest.filter(p => !above.has(p.id)).slice(0, 10);
  const en = getLang() === 'en';
  // three things people look for, as a picture to tap, beside the list of sections: this person's own first
  const freq = [...new Set([...topCats(myTaste(), +now), 'goods-clothing', 'goods-electronics', 'vehicles'])].slice(0, 3).map(s => catBySlug[s]).filter(c => c?.enabled).map(c => `<a class="freq-tile" href="#/door/${esc(c.door)}?cat=${esc(c.slug)}${esc(inCity)}"><b>${esc(pick(c))}</b><small>${esc(pick(DOORS.find(d => d.id === c.door)))}</small>${photo(CAT_PHOTO[c.slug] ?? DOOR_PHOTO[c.door], { soon: true })}</a>`).join('');
  // what people look for most, as pictures to tap: the first thing under the search on a phone
  const cats = `<a class="cat-post" href="#/new"><span class="cat-plus">${icon('plus')}</span><span>${esc(t('postAd'))}</span></a><a href="#/shops">${art('shop')}<span>${esc(shopT('shops'))}</span></a>${api.qtHome ? `<a href="#/qatera">${art('truck')}<span>${esc(qT('name'))}</span></a>` : ''}${api.glHome ? `<a href="#/global">${art('globe')}<span>${esc(gT('back'))}</span></a>` : ''}${api.esHome ? `<a href="#/estate">${art('home')}<span>${esc(esT('name'))}</span></a>` : ''}${api.swHome ? `<a href="#/sites">${art('laptop')}<span>${esc(swT('name'))}</span></a>` : ''}` + CATEGORIES.filter(c => c.enabled && CAT_PHOTO[c.slug] && !CAT_PHOTO[c.parent]).slice(0, 14 - [api.qtHome, api.glHome, api.esHome, api.swHome].filter(Boolean).length).map(c => `<a href="#/door/${esc(c.door)}?cat=${esc(c.slug)}${esc(inCity)}">${catArt(c.slug)}<span>${esc(pick(c))}</span></a>`).join('');
  const bento = await servicesBento(api, prices).catch(e => { console.error(e); return ''; });      // never keeps the home page from opening
  const faq = [1, 2, 3, 4].map(n => `<details><summary>${esc(t('faq' + n))}</summary><p>${esc(t('faq' + n + 'A'))}</p></details>`).join('');
  return `<div class="home">
    ${todayCard(now)}
    ${welcome(city)}
    <div class="browse-switch" role="group" aria-label="${t('sections')}">
      ${[['latest', t('latest')], ['categories', en ? 'Categories' : 'ምድቦች'], ['shops', t('shopsTitle')], ['services', en ? 'Services' : 'አገልግሎቶች'], ['help', en ? 'Help' : 'እገዛ']].map(([key,label]) =>
        `<button type="button" aria-controls="panel-${key}" aria-pressed="${key === 'latest'}">${esc(label)}</button>`).join('')}
    </div>
    <div class="browse-panel" id="panel-latest">
    ${forYouRail(picks, postCard)}
    ${recentRail(recent, postCard)}
    <section class="home-latest">
      <div class="section-head"><h2>${en ? 'Latest listings' : 'አዳዲስ ማስታወቂያዎች'}</h2><a href="#/door/market${inCity ? '?' + esc(inCity.slice(1)) : ''}">${esc(t('seeAll'))} ${icon('arrow')}</a><button class="view-btn" type="button" data-action="toggle-view" aria-label="${esc(t('viewToggle'))}" title="${esc(t('viewToggle'))}">${icon('list')}${icon('grid')}</button>
        ${latest.length > 1 ? `<div class="rail-controls"><button type="button" data-slide="-1" aria-label="${en ? 'Previous listings' : 'ያለፉት'}">${icon('chev')}</button><button type="button" data-slide="1" aria-label="${en ? 'Next listings' : 'ቀጣይ'}">${icon('chev')}</button></div>` : ''}</div>
      ${me ? '' : `<div class="join"><span>${esc(t('needAccount'))}</span><a class="btn primary inline" href="#/signin?tab=signup">${esc(t('createAccount'))}</a></div>`}
      ${postList(latest, empty(t('nothing')), true)}
    </section>
    ${bento}
    </div>
    <div class="browse-panel" id="panel-categories" hidden>
    <nav class="cats" aria-label="${esc(t('sections'))}">${cats}</nav>
    <div class="home-top">
      <nav class="doors" aria-label="${esc(t('sections'))}">${DOORS.map(d => `<a class="door" href="#/door/${d.id}">${photo(DOOR_PHOTO[d.id], { soon: true })}
        <span class="door-t"><b>${esc(pick(d))}</b><span>${esc(en ? d.hint_en : d.hint_am)}</span></span><span class="go">${icon('chev')}</span></a>`).join('')}</nav>
      <div class="freq">${freq}</div>
      <a class="promo" href="#/myshop">${photo('dress-shop', { large: true, soon: true })}<span class="promo-t"><b>${accent(t('openTitle'))}</b><span>${esc(t('openSub'))}</span><span class="btn primary inline">${esc(t('openShop'))}</span></span></a>
    </div>
    </div>
    <div class="browse-panel" id="panel-shops" hidden>
    ${await shopStrip(api)}
    <section class="open-shop"><div class="open-in"><div><h2>${accent(t('openTitle'))}</h2><p>${esc(t('openSub'))}</p>
        <a class="btn primary cta" href="#/myshop">${esc(t('openShop'))}${arrowDisc}</a></div>
      <ol>${['openStep1', 'openStep2', 'openStep3'].map(k => `<li>${esc(t(k))}</li>`).join('')}</ol></div></section>
    </div>
    <div class="browse-panel" id="panel-services" hidden>
    <nav class="quick" aria-label="${esc(t('home'))}">
      ${dayInfo(now).fast ? `<a href="#/map?layers=places&cat=restaurants">${icon('food')}<span>${en ? 'Fast day' : 'የጾም ቀን'} · ${esc(t('fastFood'))}</span></a>` : ''}
      ${[['#/go?kind=ride', 'car', 'qRide'], ['#/go?kind=parcel', 'box', 'qSend'], ['#/new?dir=request', 'need', 'qNeed'], ['#/map', 'map', 'qMap']].map(([href, a, k]) => `<a href="${href}">${icon(a)}<span>${esc(t(k))}</span>${href.startsWith('#/go') ? soonTag() : ''}</a>`).join('')}
    </nav>
    ${api.qtHome ? qateraBand() : ''}
    ${api.glHome ? globalBand() : ''}
    ${api.esHome ? estateBand() : ''}
    ${api.swHome ? sitesBand() : ''}
    <section class="stack home-prices">
      <div class="section-head"><h2>${esc(t('priceBoard'))}</h2><a href="#/prices">${esc(t('seeAll'))} ${icon('arrow')}</a></div>
      <div class="card flat">${priceTable(prices.slice(0, 5), true)}</div>
    </section>
    </div>
    <div class="browse-panel" id="panel-help" hidden>
    <section class="trust" aria-label="${esc(t('trustTitle').replace(/\*/g, ''))}"><div class="trust-grid">${[['shield', 1], ['money', 2], ['star', 3]].map(([a, n]) => `<div class="trust-card"><span class="trust-art">${icon(a === 'money' ? 'bank' : a)}</span><div><h3>${esc(t('trust' + n))}</h3><p>${esc(t('trust' + n + 'Sub'))}</p></div></div>`).join('')}</div></section>
    <section class="faq"><h2>${accent(t('faqTitle'))}</h2><div class="faq-list">${faq}</div></section>
    </div>
    ${footer(api, { now, rides: ridesOn() })}
  </div>`;
}

// ---------- door / search ----------
const FKEYS = ['min', 'max', 'city', 'cond', 'sector', 'jtype', 'place', 'ver', 'sort'];
const keepFilters = q => Object.fromEntries(FKEYS.filter(k => q[k] != null && q[k] !== '').map(k => [k, q[k]]));
// Jiji-style filters. The form is turned into URL parameters, so a filtered list can be shared as a link.
function filterBar(f, base, work = false) {
  const n = [f.min != null || f.max != null, !!f.city, !!f.cond, !!f.sector, !!f.jtype, !!f.place, f.ver, f.sort !== 'new'].filter(Boolean).length;
  return `<details class="card flat filters" ${n ? 'open' : ''}><summary>${icon('filter')} ${esc(t('filters'))}${n ? ` <span class="badge request">${n}</span>` : ''}</summary>
    <form class="stack" style="margin-top:12px" data-form="filter" data-base="${esc(base)}">
      <div class="seg">
        <label>${esc(t('priceFrom'))}<input name="min" type="number" min="0" step="any" inputmode="decimal" value="${esc(f.min ?? '')}"></label>
        <label>${esc(t('priceTo'))}<input name="max" type="number" min="0" step="any" inputmode="decimal" value="${esc(f.max ?? '')}"></label>
      </div>
      <div class="seg">
        <label>${esc(t('city'))}<input name="city" type="text" maxlength="40" value="${esc(f.city)}"></label>
        <label>${esc(t('condition'))}<select name="cond"><option value="">${esc(t('cond_any'))}</option>${CONDITIONS.map(c => `<option value="${c}" ${f.cond === c ? 'selected' : ''}>${esc(t('cond_' + c))}</option>`).join('')}</select></label>
      </div>
      ${work ? `<div class="seg">
        <label>${esc(t('jobType'))}<select name="jtype"><option value="">${esc(t('cond_any'))}</option>${JOB_TYPES.map(v => `<option value="${v}" ${f.jtype === v ? 'selected' : ''}>${esc(t('jt_' + v))}</option>`).join('')}</select></label>
        <label>${esc(t('workplace'))}<select name="place"><option value="">${esc(t('cond_any'))}</option>${WORKPLACES.map(v => `<option value="${v}" ${f.place === v ? 'selected' : ''}>${esc(t('wp_' + v))}</option>`).join('')}</select></label>
      </div>` : ''}
      ${work ? `<label>${esc(t('fieldOfWork'))}<select name="sector"><option value="">${esc(t('cond_any'))}</option>${SECTORS.map(s => `<option value="${s.code}" ${f.sector === s.code ? 'selected' : ''}>${esc(pick(s))}</option>`).join('')}</select></label>` : `<input type="hidden" name="sector" value="${esc(f.sector)}">`}
      <label>${esc(t('sortBy'))}<select name="sort">${['new', 'cheap', 'dear'].map(x => `<option value="${x}" ${f.sort === x ? 'selected' : ''}>${esc(t('sort_' + x))}</option>`).join('')}</select></label>
      <label class="row"><input type="checkbox" name="ver" value="1" ${f.ver ? 'checked' : ''} style="width:auto;min-height:0"> <span>${esc(t('verifiedOnly'))}</span></label>
      <div class="row"><button class="btn primary inline" type="submit">${esc(t('apply'))}</button>
        ${n ? `<a class="btn ghost inline" href="${esc(base)}">${esc(t('clear'))}</a>` : ''}</div>
    </form></details>`;
}
// Long lists come 40 at a time; "Show more" asks for the next 40 and keeps the place on the page (main.js 'show-more').
const PAGE = 40, MAX_SHOWN = 400;
const shownCount = q => Math.min(MAX_SHOWN, Math.max(PAGE, Math.round(Number(q.n) / PAGE) * PAGE || PAGE));
const moreButton = href => `<div class="more-wrap"><button type="button" class="btn more-btn" data-action="show-more" data-href="${esc(href)}">${esc(getLang() === 'en' ? 'Show more' : 'ተጨማሪ አሳይ')}</button></div>`;

export async function door(api, doorId, q) {
  const d = DOORS.find(x => x.id === doorId);
  if (!d) return notFound();
  const dir = q.dir === 'offer' || q.dir === 'request' ? q.dir : '';
  const learn = doorId === 'learn';
  const cats = CATEGORIES.filter(c => c.door === doorId && c.enabled && (learn ? c.parent === 'courses' : !c.parent));
  const cat = catBySlug[q.cat]?.door === doorId ? q.cat : '';
  const f = readFilters(q);
  const n = shownCount(q);
  const got = (await api.listPosts({ door: doorId, direction: dir || undefined, category: cat || undefined, filters: hasFilters(f) ? f : null, limit: n + 1 }))
    .filter(p => catBySlug[p.category]?.enabled !== false);
  const more = got.length > n && n < MAX_SHOWN, posts = got.slice(0, n);
  const link = (o, keep = true) => { const s = new URLSearchParams({ ...(dir && { dir }), ...(cat && { cat }), ...(keep ? keepFilters(q) : {}), ...o }); [...s].forEach(([k, v]) => v === '' && s.delete(k)); const qs = s.toString(); return `#/door/${doorId}${qs ? '?' + qs : ''}`; };
  return `<div class="stack" ${aboutDoor(cat)}>
    ${backLink()}
    <header class="door-head"><img src="img/${DOOR_PHOTO[d.id]}.webp" alt=""><div><h1>${esc(pick(d))}</h1><p class="muted">${esc(getLang() === 'en' ? d.hint_en : d.hint_am)}<span class="count"> · ${esc(posts.length)}${more ? '+' : ''} ${esc(t('adsCount'))}</span></p></div></header>
    ${learn ? soonCard() : ''}
    ${learn ? `<h2 class="rubric">${esc(t('otherCourses'))}</h2>` : ''}
    ${doorId === 'tender' ? `<p class="muted small">${esc(t('tenderIntro'))}</p>` : ''}
    ${doorId === 'work' ? workStrip() : ''}
    <div class="tabs seg" aria-label="${esc(getLang() === 'en' ? 'Offered or wanted' : 'የቀረበ ወይስ የተፈለገ')}" ${doorId === 'tender' ? 'hidden' : ''}>
      <a class="tab" aria-current="${!dir}" href="${link({ dir: '' })}">${esc(t('all'))}</a>
      <a class="tab" aria-current="${dir === 'offer'}" href="${link({ dir: 'offer' })}">${esc(t('offers'))}</a>
      <a class="tab" aria-current="${dir === 'request'}" href="${link({ dir: 'request' })}">${esc(t('requests'))}</a>
    </div>
    <div class="tabs cat-chips" aria-label="${esc(t('sections'))}">
      <a class="tab" aria-current="${!cat}" href="${link({ cat: '' })}">${icon('grid')}${esc(t('all'))}</a>
      ${cats.map(c => `<a class="tab" aria-current="${cat === c.slug}" href="${link({ cat: c.slug })}">${icon(catIcon(c.slug))}${esc(pick(c))}</a>`).join('')}
    </div>
    ${doorId === 'market' && !cat && !dir && !hasFilters(f) ? await productStrip(api) : ''}
    ${filterBar(f, link({}, false), doorId === 'work')}
    ${postList(posts, empty(t('nothing'), `<p style="margin-top:14px"><a class="btn primary inline" href="#/new?dir=request${cat ? '&cat=' + cat : ''}">${esc(t('iNeed'))}</a></p>`), ['market', 'supply', 'places', 'tender'].includes(doorId))}
    ${more ? moreButton(link({ n: n + PAGE })) : ''}
  </div>`;
}

export async function search(api, q) {
  const term = (q.q ?? '').trim().slice(0, 80);
  const f = readFilters(q);
  const n = shownCount(q), got = term ? await api.listPosts({ q: term, filters: hasFilters(f) ? f : null, limit: n + 1 }) : [];
  const more = got.length > n && n < MAX_SHOWN, posts = got.slice(0, n);
  if (term) markSeen(term, keepFilters(q));                // a saved search opened: what is here now is not new any more
  const inShops = term ? await productStrip(api, term) : '';
  return `<div class="stack" ${aboutSearch(term, posts)}>
    ${backLink()}
    <form class="search" data-form="search" role="search">
      <input name="q" type="text" value="${esc(term)}" placeholder="${esc(t('searchPh'))}" aria-label="${esc(t('search'))}" autocomplete="off">
      <button class="btn primary inline" type="submit">${esc(t('search'))}</button>
    </form>
    ${inShops}
    ${term ? `${filterBar(f, `#/search?q=${encodeURIComponent(term)}`)}<div class="save-search-row">${saveButton(term, keepFilters(q))}</div>` : `<div class="search-start">${startHtml()}</div>`}
    ${postList(posts, term
      // an empty search becomes a request with one tap
      ? empty(t('askForIt'), `<p style="margin-top:14px"><a class="btn primary inline" href="#/new?dir=request&title=${encodeURIComponent(term)}">${esc(t('postAsNeed'))}</a></p>`)
      : '')}
    ${more ? moreButton(`#/search?${new URLSearchParams({ q: term, ...keepFilters(q), n: n + PAGE })}`) : ''}
  </div>`;
}

// ---------- post detail ----------
const fieldBadge = p => (p.attrs?.field_en ? `<span class="badge offer" title="${esc(p.attrs.field_path ?? '')}">${esc(getLang() === 'en' ? p.attrs.field_en : (p.attrs.field_am || p.attrs.field_en))}</span>` : '');
const condBadge = p => (p.attrs?.condition ? `<span class="badge ${p.attrs.condition === 'new' ? 'ok' : ''}">${esc(t('cond_' + p.attrs.condition))}</span>` : '');

// Alibaba-style quantity calculator: shows the unit price for the tier reached and the total.
function calculator(p) {
  const tiers = Array.isArray(p.price_tiers) ? p.price_tiers.filter(x => x && x.from != null && x.price != null) : [];
  if (p.price_min == null || (!tiers.length && p.min_order == null)) return '';
  const start = Math.max(1, Number(p.min_order) || 1);
  const r = tierPrice(p, start);
  return `<div class="card flat stack" data-calc data-price="${esc(p.price_min)}" data-min="${esc(p.min_order ?? '')}" data-tiers="${esc(JSON.stringify(tiers))}">
    <h3>${esc(t('tierPrices'))}</h3>
    ${tiers.length ? `<div class="table-wrap"><table><tbody>
      <tr><td>1${p.unit ? ' ' + esc(p.unit) : ''} +</td><td class="num price">${esc(birr(p.price_min))}</td></tr>
      ${[...tiers].sort((a, b) => a.from - b.from).map(x => `<tr><td>${esc(x.from)}${p.unit ? ' ' + esc(p.unit) : ''} +</td><td class="num price">${esc(birr(x.price))}</td></tr>`).join('')}
    </tbody></table></div>` : ''}
    <label>${esc(t('calcTitle'))}<input type="number" min="1" step="any" inputmode="decimal" value="${esc(start)}" data-calc-qty></label>
    <div class="row between"><span class="small muted">${esc(t('unitPrice'))}: <b data-calc-unit>${esc(birr(r?.unit))}</b></span>
      <span>${esc(t('total'))}: <b class="price" data-calc-total>${esc(birr(r?.total))}</b></span></div>
    <p class="small warn-text" data-calc-warn hidden>${esc(t('belowMin'))} (${esc(p.min_order ?? '')})</p>
  </div>`;
}

const safetyCard = () => `<details class="card flat safety"><summary>${icon('shield')} ${esc(t('safetyTitle'))}</summary>
  <ul class="small">${['safety1', 'safety2', 'safety3', 'safety4'].map(k => `<li>${esc(t(k))}</li>`).join('')}</ul></details>`;

// For the author of a request: every quote side by side, cheapest first (Alibaba RFQ "compare").
function compareQuotes(threads) {
  const priced = threads.filter(th => th.card?.amount != null).sort((a, b) => a.card.amount - b.card.amount);
  if (priced.length < 2) return '';
  const low = priced[0].card.amount;
  return `<div class="card flat stack"><h3>${esc(t('compareQuotes'))}</h3><div class="table-wrap"><table>
    <thead><tr><th>${esc(t('supplier'))}</th><th></th><th class="num">${esc(t('price'))}</th></tr></thead><tbody>
    ${priced.map(th => `<tr><td><a href="#/thread/${esc(th.id)}">${esc(th.other.name)}</a></td>
      <td>${verifiedBadge(th.other)}${th.other.rating ? ` <span class="small">${stars(th.other.rating)}</span>` : ''}</td>
      <td class="num price">${esc(birr(th.card.amount))}${th.card.amount === low ? ` <span class="badge ok">${esc(t('bestPrice'))}</span>` : ''}</td></tr>`).join('')}
    </tbody></table></div></div>`;
}

// the author's own tools: correct the post, and bring it back to the top once a day
const RENEW_AFTER = 86400e3;
function ownerTools(p) {
  if (!['live', 'pending_review'].includes(p.status)) return '';
  const wait = RENEW_AFTER - (Date.now() - new Date(p.created_at));
  return `<div class="card flat stack owner-tools">
    <div class="row wrap"><a class="btn inline" href="#/edit/${esc(p.id)}">${icon('tool')} ${esc(t('editPost'))}</a>
      ${p.status === 'live' ? (wait <= 0 ? `<button class="btn inline" type="button" data-action="renew-post" data-id="${esc(p.id)}">${icon('arrow')} ${esc(t('renewPost'))}</button>`
        : `<span class="small muted">${esc(t('renewLater'))} ${esc(Math.ceil(wait / 3600e3))} ${esc(t('hoursWord'))}</span>`) : ''}</div>
    <p class="small muted">${esc(t('renewHint'))}${p.attrs?.renewed ? ` · ${esc(t('renewedTimes'))}: ${esc(p.attrs.renewed)}` : ''}</p>
  </div>`;
}
export async function editPost(api, id) {
  const [p, me] = await Promise.all([api.getPost(id), api.me()]);
  if (!me) return signIn(api);
  if (!p || !p.mine || !['live', 'pending_review'].includes(p.status)) return notFound();
  return `<form class="stack-lg" data-form="edit-post" data-post="${esc(p.id)}">
    <div class="stack">${backLink(`#/post/${esc(p.id)}`)}<h1>${esc(t('editPost'))}</h1><p class="muted small">${esc(pick(catBySlug[p.category]))}</p></div>
    <label>${esc(t('title'))}<input name="title" type="text" minlength="3" maxlength="140" required value="${esc(p.title)}"></label>
    <label>${esc(t('details'))}<textarea name="body" maxlength="2000" rows="6">${esc(p.body ?? '')}</textarea></label>
    <div class="seg">
      <label>${esc(t('price'))}<input name="price_min" type="number" min="0" step="any" inputmode="decimal" value="${p.price_min ?? ''}"></label>
      <label>${esc(t('city'))}<input name="city" type="text" maxlength="60" value="${esc(p.city ?? '')}"></label>
    </div>
    <p class="small muted">${esc(t('priceDownHint'))}</p>
    <button class="btn primary" type="submit">${esc(t('saveChanges'))}</button>
  </form>`;
}
const closeForm = p => `<details class="card flat"><summary>${esc(t('markSold'))}</summary>
  <form class="stack" style="margin-top:12px" data-form="close-post" data-post="${esc(p.id)}">
    <select name="reason" aria-label="${esc(t('markSold'))}">${['sold_here', 'sold_elsewhere', 'filled', 'not_available'].map(r => `<option value="${r}">${esc(t('reason_' + r))}</option>`).join('')}</select>
    <button class="btn" type="submit">${esc(t('markSold'))}</button></form></details>`;

// in the demo the visitor is also the admin: one tap to the other side
const demoAdmin = api => (api.isDemo && api.samples ? `<button class="btn inline" type="button" data-action="open-admin">${esc(t('openAdmin'))}</button>` : '');
const reviewNote = (p, api) => (p.status === 'pending_review' ? `<div class="card flat stack"><b>${esc(t('waitsAdmin'))}</b>${p.mine ? `<p>${esc(t('waitsAdmin2'))}</p>${demoAdmin(api)}` : ''}</div>`
  : p.status === 'removed' ? `<div class="card flat stack"><b class="warn-text">${esc(t(p.mine && p.review_note ? 'takenDown2' : 'takenDown'))}</b>${p.review_note ? `<p>${esc(reasonText(p.review_note))}</p>` : ''}</div>` : '');

export async function post(api, id) {
  const [p, me] = await Promise.all([api.getPost(id), api.me()]);
  if (!p) return notFound();
  const cat = catBySlug[p.category];
  const card = cardFor(p);
  const slots = p.slots?.length ? `<div class="card flat stack"><h3>${esc(t('slotDate'))}</h3>${p.slots.map(s =>
      `<div class="row between small"><span>${esc(dateTime(s.starts_at))}</span><span class="muted">${esc(s.capacity - s.booked)} ${esc(t('left'))}</span><span class="price">${esc(birr(s.price))}</span></div>`).join('')}</div>` : '';
  const typical = p.typical ? `<p class="small muted">${esc(t('typicalPrice'))}: <b>${esc(p.typical.item)}</b> — ${esc(birr(p.typical.median_7d ?? p.typical.latest_price))} / ${esc(p.typical.unit)}</p>` : '';
  const similar = (await api.listPosts({ category: p.category, limit: 6 })).filter(x => x.id !== p.id && !x.mine).slice(0, 4);
  const isJob = cat?.pack === 'jobs';
  // "Jobs posted" beside the employer's name: how many jobs this person has on Nekir now
  const jobCount = isJob ? Math.max(1, (await api.listPosts({ limit: 200 })).filter(x => x.author?.id === p.author?.id && catBySlug[x.category]?.pack === 'jobs').length) : 0;

  let action;
  if (p.mine) {
    action = onDutyBlock(p, api.sharing) + ownerTools(p) + (p.status === 'live' ? closeForm(p) : '') + compareQuotes(p.threads ?? [])
      + `<section class="stack"><h2 class="rubric">${esc(t('responses'))}</h2>${p.threads?.length ? p.threads.map(th => `
      <a class="card post" href="#/thread/${esc(th.id)}">
        <div class="row between"><span class="title">${esc(th.other.name)}</span>${th.card?.amount != null ? `<span class="price">${esc(birr(th.card.amount))}</span>` : ''}</div>
        <div class="meta">${verifiedBadge(th.other)}${th.card ? `<span class="badge">${esc(t('card_' + th.card.type))}</span>` : ''}<span>${esc(when(th.last_at))}</span></div>
      </a>`).join('') : empty(t('nothing'))}</section>`;
  } else if (p.status !== 'live') {
    action = '';
  } else if (!me) {
    action = `<div class="card stack"><h2>${esc(t('card_' + card))}</h2><p class="muted">${esc(t('needAccount'))}</p><a class="btn primary" href="#/signin?tab=signup">${esc(t('createAccount'))}</a><a class="btn ghost" href="#/signin?tab=login">${esc(t('signIn'))}</a></div>`;
  } else if (!me.level) {
    action = `<div class="card flat stack"><p>${esc(t('notVerified'))}</p><a class="btn primary" href="#/verify">${esc(t('getVerified'))}</a></div>`;
  } else {
    action = isJob && card === 'application' ? applyForm(p) : responseForm(p, card);      // a job takes a cover letter and links, not a price
  }
  const shareText = `${p.title}${p.price_min != null ? ' — ' + birr(p.price_min) : ''}`;

  const open = !p.mine && p.status === 'live' && me?.level;
  // on a phone the price and the next step stay at hand while reading (2026-12-22: also before signing in, and before being verified)
  const canAct = !p.mine && p.status === 'live';
  const barGo = open ? `<button class="btn primary inline" type="button" data-action="to-offer">${esc(t('card_' + card))}</button>`
    : canAct && !me ? `<a class="btn primary inline" href="#/signin?tab=signup">${esc(t('card_' + card))}</a>`
      : canAct && !me.level ? `<a class="btn primary inline" href="#/verify">${esc(t('getVerified'))}</a>` : '';
  return `<div class="stack-lg">
    ${backLink(`#/door/${cat.door}`)}
    <div class="post-page" ${aboutPost(p)}>
      <div class="post-pic" data-morph-hero="${esc(p.id)}">${gallery(p)}${p.photos?.length ? '' : picture(p, 'big')}</div>
      <aside class="stack post-side">
        <div class="row wrap">${dirBadge(p)}<span class="badge">${esc(pick(cat))}</span>${condBadge(p)}${jobBadges(p)}${fieldBadge(p)}
          ${p.status === 'closed' ? `<span class="badge danger">${esc(t('closedPost'))}${p.attrs?.closed_reason ? ' · ' + esc(t('reason_' + p.attrs.closed_reason)) : ''}</span>` : ''}
          ${p.sealed ? `<span class="badge warn">${esc(t('sealed'))}${p.closes_at ? ' · ' + esc(dateTime(p.closes_at)) : ''}</span>` : ''}
          ${p.mode === 'rent' ? `<span class="badge">${esc(t('mode_rent'))}</span>` : ''}</div>
        <h1>${esc(p.title)}</h1>
        ${reviewNote(p, api)}
        <div class="row between big-price"><span class="row wrap">${priceOf(p)}${wasPrice(p)}</span>${p.negotiable && p.price_min != null ? `<span class="small muted">${esc(t('negotiable'))}</span>` : ''}</div>
        ${typical}
        <div class="row wrap small muted">
          ${p.city ? `<span>${esc(p.city)}</span>` : ''}
          ${p.quantity != null ? `<span>· ${esc(t('inStock'))}: ${esc(p.quantity)}${p.unit ? ' ' + esc(p.unit) : ''}</span>` : ''}
          ${p.min_order != null ? `<span>· ${esc(t('minOrder'))}: ${esc(p.min_order)}</span>` : ''}
          <span>· ${esc(when(p.created_at))}</span>
        </div>
        <div class="row wrap">
          ${!p.mine ? `<button class="btn inline ${p.saved ? 'on' : ''}" type="button" data-action="fav" data-id="${esc(p.id)}" aria-pressed="${p.saved ? 'true' : 'false'}">${icon('heart')} ${esc(t(p.saved ? 'saved2' : 'save'))}</button>` : ''}
          <button class="btn ghost inline" type="button" data-action="share-text" data-text="${esc(shareText)}" data-link="post/${esc(p.id)}">${icon('share')} ${esc(t('share'))}</button>
          ${me?.admin && !p.mine ? `<a class="btn ghost inline" href="#/admin/people?id=${esc(p.author.id)}">${icon('shield')} ${esc(t('admin'))}</a>` : ''}
        </div>
        <a class="card flat row seller" href="#/page/${esc(p.author.id)}"><span class="avatar" aria-hidden="true">${esc([...String(p.author.name ?? '?')][0])}</span>
          <div class="grow"><b>${esc(p.author.name)}</b>
            <div class="small muted">${p.author.level ? esc(t('verifiedBy')) : ''}${p.author.parish ? ` · ${esc(pick(p.author.parish))}` : ''}</div></div>
          ${verifiedBadge(p.author)}${p.author.rating ? `<span class="small">${stars(p.author.rating)}</span>` : ''}
        </a>
      </aside>
      ${p.mine ? '' : `<div class="post-act">${action}</div>`}
      <div class="stack post-more">
        ${isJob ? jobSection(p, jobCount) : ''}
        ${p.body ? `${isJob ? jobBodyTitle(p) : ''}<p class="post-body">${esc(p.body)}</p>` : ''}
        ${specTable(p)}${calculator(p)}${slots}
        ${await postExtras(api, p, me)}
        ${p.mine ? action : safetyCard() + reportBox('post', p.id)}
      </div>
    </div>
    ${similar.length ? `<section class="stack"><h2 class="rubric">${esc(t('similar'))}</h2>${postList(similar, '', true)}</section>` : ''}
    ${barGo ? `<div class="act-bar" data-act-bar>${priceOf(p) || '<span></span>'}${barGo}</div>` : ''}
  </div>`;
}

function responseForm(p, card) {
  const slotPick = card === 'booking_request' && p.slots?.length
    ? `<label>${esc(t('slotDate'))}<select name="slot" required>${p.slots.map(s =>
        `<option value="${esc(s.id)}">${esc(dateTime(s.starts_at))} — ${esc(birr(s.price))} (${esc(s.capacity - s.booked)} ${esc(t('left'))})</option>`).join('')}</select></label>
       <label>${esc(t('seats'))}<input name="quantity" type="number" min="1" value="1" inputmode="numeric" required></label>` : '';
  const amount = ['price_offer', 'quote', 'bid'].includes(card)
    ? `<label>${esc(t('yourPrice'))}<input name="amount" type="number" min="0" step="any" inputmode="decimal" value="${p.direction === 'offer' && p.price_min != null ? esc(p.price_min) : ''}" required></label>` : '';
  const existing = p.myThread ? `<a class="btn ghost" href="#/thread/${esc(p.myThread)}">${esc(t('inbox'))} →</a>` : '';
  return `<form class="card stack" data-form="respond" data-post="${esc(p.id)}" data-type="${esc(card)}">
    <h2>${esc(t('card_' + card))}</h2>
    ${slotPick}${amount}
    <label>${esc(t('note'))}<textarea name="note" maxlength="1000"></textarea></label>
    <button class="btn primary" type="submit">${esc(t('send'))}</button>
    ${existing}
  </form>`;
}

// ---------- new post ----------
// Field of work (profession / service) from the worldwide taxonomy: type to search, or browse sector → category → service.
// The data (67 KB) loads only when someone touches the picker (main.js). Shown for work and service categories.
export const isWorkCat = c => !!c && (c.door === 'work' || c.kind === 'work' || c.kind === 'service');
export function fieldPicker(cat) {
  return `<fieldset class="card flat stack field-picker" data-field-picker ${isWorkCat(cat) ? '' : 'hidden'}>
    <legend class="small"><b>${esc(t('fieldOfWork'))}</b> · <span class="muted">${esc(t('fieldHint'))}</span></legend>
    <div class="place-field">${icon('search')}<input type="search" data-field-search placeholder="${esc(t('fieldSearch'))}" aria-label="${esc(t('fieldSearch'))}" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sg-field"><ul class="suggest" id="sg-field" role="listbox" hidden></ul></div>
    <div class="seg">
      <label>${esc(t('sector'))}<select data-field-sector><option value="">—</option>${SECTORS.map(s => `<option value="${s.code}">${esc(pick(s))}</option>`).join('')}</select></label>
      <label>${esc(t('fieldCategory'))}<select data-field-cat disabled><option value="">—</option></select></label>
    </div>
    <label>${esc(t('fieldService'))}<select data-field-item disabled><option value="">—</option></select></label>
    <p class="small" data-field-chosen></p>
    <input type="hidden" name="field_sector"><input type="hidden" name="field_cat"><input type="hidden" name="field_item">
    <input type="hidden" name="field_en"><input type="hidden" name="field_am"><input type="hidden" name="field_path">
  </fieldset>`;
}
// Which fields a new post needs, by category and direction. Pure, so the screen and the change handler agree.
export function postRules(cat, dir) {
  const goods = cat?.kind === 'goods' && cat.pack !== 'library', job = cat?.pack === 'jobs';
  const spec = groupFor(cat), def = GROUPS[spec], tender = cat?.pack === 'tender';
  return {
    spec, tender,
    forceDir: tender ? (cat.kind === 'goods' ? 'offer' : 'request') : null,   // a car tender sells; a project tender buys work
    titlePhText: def?.titlePh ? say(def.titlePh) : null,
    show: {
      job, hire: job && dir === 'request', per: job || !!def?.per, price: !def?.noPrice, tender, dir: !tender,
      unit: !cat || spec === 'goods' || spec === 'wholesale',
      qty: !cat || spec === 'goods' || spec === 'wholesale',
      cond: !cat || (goods && cat.pack !== 'wholesale' && !tender),
      whole: goods && cat.pack !== 'property' && dir === 'offer' && !tender,
      slot: cat?.kind === 'booking' && cat.slug !== 'elearning',
      sealed: dir === 'request' && cat?.kind !== 'finance' && !job && !tender,
    },
    label: {
      price: job ? 'pay' : dir === 'request' ? 'budget' : (def?.price ?? 'price'),
      unit: job ? 'payPer' : 'unit',
      have: job ? 'jobSeekingMe' : 'iHave',
      need: job ? 'jobHiringMe' : 'iNeed',
    },
    titlePh: job ? (dir === 'request' ? 'titlePhJob' : 'titlePhSeek') : 'titlePh',
  };
}

export async function newPost(api, q) {
  const me = await api.me();
  if (!me) return signIn(api);
  const dir = q.dir === 'request' ? 'request' : 'offer';
  const leaf = CATEGORIES.filter(c => c.enabled && !CATEGORIES.some(x => x.parent === c.slug));
  const selected = catBySlug[q.cat] ? q.cat : '';
  const R = postRules(catBySlug[selected], dir), hid = k => (R.show[k] ? '' : 'hidden');
  return `<form class="stack-lg" data-form="post">
    <div class="stack">${backLink()}<h1>${esc(t('newPost'))}</h1></div>
    <div class="seg" role="radiogroup" aria-label="${esc(t('what'))}" data-show="dir" ${hid('dir')}>
      <label><input type="radio" name="direction" value="offer" ${dir === 'offer' ? 'checked' : ''}><span data-l="have">${esc(t(R.label.have))}</span></label>
      <label><input type="radio" name="direction" value="request" ${dir === 'request' ? 'checked' : ''}><span data-l="need">${esc(t(R.label.need))}</span></label>
    </div>
    <label>${esc(t('category'))}
      <select name="category" required><option value="">—</option>
        ${DOORS.map(d => `<optgroup label="${esc(pick(d))}">${leaf.filter(c => c.door === d.id).map(c =>
          `<option value="${c.slug}" ${selected === c.slug ? 'selected' : ''}>${esc(pick(c))}</option>`).join('')}</optgroup>`).join('')}
      </select></label>
    <div class="card flat stack job-box" data-show="job" ${hid('job')}>
      <div class="stack" style="gap:6px"><span class="small muted">${esc(t('jobType'))}</span>${pills('job_type', JOB_TYPES, 'jt_', selected === 'job-freelance' ? 'freelance' : selected === 'job-employment' ? 'full_time' : '')}</div>
      <div class="stack" style="gap:6px"><span class="small muted">${esc(t('workplace'))}</span>${pills('workplace', WORKPLACES, 'wp_', 'onsite')}</div>
      <div class="stack" style="gap:6px"><span class="small muted">${esc(t('experience'))}</span>${pills('experience', EXPERIENCE, 'xp_')}</div>
      ${jobExtraFields(dir === 'request')}
    </div>
    ${fieldPicker(catBySlug[selected])}
    <label>${esc(t('title'))}<input name="title" type="text" minlength="3" maxlength="140" required placeholder="${esc(R.titlePhText ?? t(R.titlePh))}" value="${esc(q.title ?? '')}"></label>
    <div class="card flat stack tender-box" data-show="tender" ${hid('tender')}>
      <p class="small muted">${esc(t('tenderFormHint'))}</p>
      <label>${esc(t('tenderClosesAt'))}<input name="tender_closes" type="datetime-local"></label>
    </div>
    ${specFields(catBySlug[selected])}
    <label>${esc(t('details'))}<textarea name="body" maxlength="2000"></textarea></label>
    ${photoField()}
    <div class="seg">
      <label data-show="price" ${hid('price')}><em class="lbl" data-l="price">${esc(t(R.label.price))}</em><input name="price_min" type="number" min="0" step="any" inputmode="decimal"></label>
      <label data-show="unit" ${hid('unit')}><em class="lbl" data-l="unit">${esc(t(R.label.unit))}</em><input name="unit" type="text" maxlength="20"></label>
      <label data-show="per" ${hid('per')}>${esc(t('payPer'))}<select name="pay_period">${PAY_PERIODS.map(v => `<option value="${v}" ${v === (selected === 'job-freelance' ? 'project' : R.show.job ? 'month' : 'day') ? 'selected' : ''}>${esc(t('per_' + v))}</option>`).join('')}</select></label>
    </div>
    <div class="seg">
      <label data-show="qty" ${hid('qty')}>${esc(t('quantity'))}<input name="quantity" type="number" min="0" step="any" inputmode="decimal"></label>
      <label data-show="cond" ${hid('cond')}>${esc(t('condition'))}<select name="condition"><option value="">—</option>${CONDITIONS.map(c => `<option value="${c}">${esc(t('cond_' + c))}</option>`).join('')}</select></label>
    </div>
    <label>${esc(t('city'))}<input name="city" type="text" value="Addis Ababa"></label>
    <details class="card flat" data-show="whole" ${hid('whole')}><summary>${esc(t('wholesaleOpt'))}</summary>
      <div class="stack" style="margin-top:12px">
        <label>${esc(t('minOrder'))}<input name="min_order" type="number" min="0" step="any" inputmode="decimal"></label>
        ${[1, 2, 3].map(i => `<div class="seg">
          <label>${esc(t('tierN'))} ${i} · ${esc(t('tierQty'))}<input name="tier_from_${i}" type="number" min="0" step="any" inputmode="decimal"></label>
          <label>${esc(t('tierPrice'))}<input name="tier_price_${i}" type="number" min="0" step="any" inputmode="decimal"></label>
        </div>`).join('')}
      </div></details>
    <details class="card flat" data-show="slot" ${hid('slot')}><summary>${esc(t('slotDate'))} / ${esc(t('capacity'))}</summary>
      <div class="seg" style="margin-top:12px">
        <label>${esc(t('slotDate'))}<input name="slot_at" type="datetime-local"></label>
        <label>${esc(t('capacity'))}<input name="slot_capacity" type="number" min="1" inputmode="numeric"></label>
      </div></details>
    <details class="card flat" data-show="sealed" ${hid('sealed')}><summary>${esc(t('sealed'))}</summary>
      <div class="stack" style="margin-top:12px">
        <label class="row"><input type="checkbox" name="sealed" style="width:auto;min-height:0"> <span>${esc(t('sealedOpt'))}</span></label>
        <label>${esc(t('closesAt'))}<input name="closes_at" type="datetime-local"></label>
      </div></details>
    ${newPostExtras(selected)}
    ${me.level ? '' : `<div class="card flat stack"><p>${esc(t('needVerify'))}</p><a class="btn inline" href="#/verify">${esc(t('getVerified'))}</a></div>`}
    <button class="btn primary" type="submit">${esc(t('publish'))}</button>
  </form>`;
}

// ---------- inbox / thread ----------
// When each conversation was last opened on this device, so the inbox can mark what is new (2026-12-22).
// Kept in this browser only; at most 200 conversations are remembered.
const READ_KEY = 'nekir_read_threads';
const readTimes = () => { try { return JSON.parse(globalThis.localStorage?.getItem(READ_KEY) ?? '{}') || {}; } catch { return {}; } };
function markRead(id) {
  try {
    const all = { ...readTimes(), [id]: new Date().toISOString() };
    const keep = Object.entries(all).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 200);
    globalThis.localStorage?.setItem(READ_KEY, JSON.stringify(Object.fromEntries(keep)));
  } catch { /* private mode: nothing kept */ }
}
export const isUnread = (th, read = readTimes()) => !th.last_mine && !!th.last_at && (!read[th.id] || th.last_at > read[th.id]);

export async function inbox(api) {
  if (!(await api.me())) return signIn(api);
  const [threads, notices] = await Promise.all([api.listThreads(), api.myNotices?.().catch(() => []) ?? []]);
  const en = getLang() === 'en', fromNekir = en ? 'From Nekir' : 'ከNekir';      // an admin's notices (#/admin/notices) come first
  const noticeHtml = (notices ?? []).filter(n => n.am || n.en).map(n => `<div class="notice-card">${icon('horn')}<div class="grow"><b>${esc(fromNekir)} · ${esc(when(n.created_at))}</b><p>${esc(en ? n.en || n.am : n.am || n.en)}</p></div></div>`).join('');
  const read = readTimes(), unread = threads.filter(th => isUnread(th, read)).length, newWord = en ? 'New' : 'አዲስ';
  return `<div class="stack"><h1>${esc(t('inbox'))}${unread ? ` <span class="badge request" aria-label="${esc(en ? `${unread} unread` : `${unread} ያልተነበቡ`)}">${unread}</span>` : ''}</h1>${noticeHtml ? `<section class="notice-list" aria-label="${esc(fromNekir)}">${noticeHtml}</section>` : ''}${threads.length ? threads.map(th => `
    <a class="card post${isUnread(th, read) ? ' unread' : ''}" href="#/thread/${esc(th.id)}">
      <div class="row between"><span class="title ellipsis grow">${isUnread(th, read) ? `<span class="dot-new" title="${esc(newWord)}"></span><span class="sr-only">${esc(newWord)}: </span>` : ''}${esc(th.other.name)}</span>
        ${th.open_cards ? `<span class="badge request">${esc(th.open_cards)}</span>` : ''}<span class="small muted">${esc(when(th.last_at))}</span></div>
      <div class="meta"><span class="ellipsis">${esc(th.post_title)}</span></div>
      <div class="small muted ellipsis">${th.last_type !== 'message' ? esc(t('card_' + th.last_type)) + ' · ' : ''}${esc(/^\d+(\.\d+)?$/.test(String(th.last_text ?? '')) && th.last_type !== 'message' ? birr(Number(th.last_text)) : th.last_text)}</div>
    </a>`).join('') : empty(t('noThreads'), emptyCta('#/', t('browse')), 'chat')}</div>`;
}

export async function thread(api, id) {
  if (!(await api.me())) return signIn(api);
  const th = await api.getThread(id);
  if (!th) return notFound();
  markRead(th.id);
  const bubble = r => {
    if (r.type === 'message') {
      return `<div class="bubble ${r.mine ? 'mine' : ''}"><div style="white-space:pre-wrap">${esc(r.note)}</div><div class="when">${esc(when(r.created_at))}</div></div>`;
    }
    const canAct = !r.mine && r.status === 'sent';
    const state = r.status === 'accepted' ? `<span class="badge ok">${esc(t('accepted'))}</span>`
      : r.status === 'declined' ? `<span class="badge danger">${esc(t('declined'))}</span>` : '';
    return `<div class="bubble offer-card ${r.mine ? 'mine' : ''} stack">
      <div class="row between"><span class="kind">${esc(t('card_' + r.type))}</span>${state}</div>
      ${r.amount != null ? `<div class="price" style="font-size:1.2rem">${esc(birr(r.amount))}</div>` : ''}
      ${r.quantity ? `<div class="small muted">${esc(t('quantity'))}: ${esc(r.quantity)}</div>` : ''}
      ${r.note ? `<div style="white-space:pre-wrap">${esc(r.note)}</div>` : ''}
      ${canAct ? `<div class="row"><button class="btn primary inline" data-action="accept" data-id="${esc(r.id)}">${esc(t('accept'))}</button>
                   <button class="btn ghost inline" data-action="decline" data-id="${esc(r.id)}">${esc(t('decline'))}</button></div>` : ''}
      ${r.deal ? `<a class="btn inline" href="#/deal/${esc(r.deal)}">${esc(t('deals'))} →</a>` : ''}
      <div class="when">${esc(when(r.created_at))}</div></div>`;
  };
  const counter = th.iAmAuthor || th.post.direction === 'offer'
    ? `<label>${esc(t('yourPrice'))}<input name="amount" type="number" min="0" step="any" inputmode="decimal"></label>` : '';
  return `<div class="stack">
    ${backLink('#/inbox')}
    <a class="card flat" href="#/post/${esc(th.post.id)}"><b>${esc(th.post.title)}</b>
      <div class="small muted">${esc(t('with'))} ${esc(th.other.name)}</div></a>
    <div class="stack">${th.responses.map(bubble).join('') || empty(t('nothing'))}</div>
    <form class="card stack" data-form="reply" data-post="${esc(th.post.id)}" data-thread="${esc(th.id)}">
      ${counter}
      <label>${esc(t('message'))}<textarea name="note" maxlength="1000"></textarea></label>
      <button class="btn primary" type="submit">${esc(t('send'))}</button>
    </form>
    ${reportBox('person', th.other.id)}
  </div>`;
}

// ---------- deals ----------
const statusBadge = s => `<span class="badge ${s === 'settled' ? 'ok' : s === 'disputed' ? 'danger' : s === 'paid' ? 'warn' : ''}">${esc(t('st_' + s))}</span>`;

export async function deals(api) {
  if (!(await api.me())) return signIn(api);
  const [list, trips] = await Promise.all([api.listDeals(), api.listTrips()]);
  const tripsHtml = trips.length ? `<section class="stack"><h2 class="rubric">${esc(t('myTrips'))}</h2>${trips.map(tripCard).join('')}</section>` : '';
  return `<div class="stack-lg">${await ordersSection(api)}${tripsHtml}<div class="stack"><h1>${esc(t('deals'))}</h1>${list.length ? list.map(d => `
    <a class="card post" href="#/deal/${esc(d.id)}">
      <div class="row between"><span class="title grow">${esc(d.title)}</span>${d.amount != null ? `<span class="price">${esc(birr(d.amount))}</span>` : ''}</div>
      <div class="meta">${statusBadge(d.status)}<span>${esc(t(d.role === 'payer' ? 'youPay' : 'youReceive'))}</span><span>· ${esc(d.other.name)}</span><span>· ${esc(when(d.created_at))}</span></div>
    </a>`).join('') : empty(t('noDeals'), emptyCta('#/door/market', t('browse')), 'deals')}</div></div>`;
}

// the day protected money is released, as a date to read: the Ethiopian date first in Amharic (job-core.js)
const releaseText = (iso, key) => {
  const at = new Date(iso), days = Math.max(0, Math.ceil((at - Date.now()) / 86400e3)), en = getLang() === 'en';
  const ymd = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
  return t(key).replace('%d', dateText(ymd, en ? 'en' : 'am')).replace('%n', days);
};
const CANCEL_REASONS = ['changed_mind', 'found_elsewhere', 'no_reply', 'price', 'not_available', 'other'];
// before anything is paid either side can step back; what accepting took is given back (cancel_deal, 0018)
const cancelBox = d => `<details class="card flat deal-cancel"><summary>${esc(t('cancelDeal'))}</summary>
    <form class="stack" data-form="cancel-deal" data-deal="${esc(d.id)}">
      <p class="small muted">${esc(t('cancelDealHint'))}</p>
      <label>${esc(t('cancelWhy'))}<select name="reason"><option value="">—</option>${CANCEL_REASONS.map(r => `<option value="${r}">${esc(t('cr_' + r))}</option>`).join('')}</select></label>
      <button class="btn danger" type="submit">${esc(t('cancelSure'))}</button></form></details>`;

export async function deal(api, id) {
  if (!(await api.me())) return signIn(api);
  const d = await api.getDeal(id);
  if (!d) return notFound();
  const order = ['agreed', 'paid', 'delivered', 'settled'];
  const at = Math.max(order.indexOf(d.status), d.status === 'disputed' ? 1 : 0);
  const steps = d.payment_mode === 'protected'
    ? `<div class="steps">${order.map((s, i) => `<div class="step ${i <= at ? 'done' : ''}">${esc(t('step_' + s))}</div>`).join('')}</div>` : '';
  const payer = d.role === 'payer';
  const total = Number(d.amount ?? 0) + Number(d.platform_fee ?? 0);

  let body = '';
  if (d.payment_mode === 'protected' && d.status === 'agreed' && payer) {
    body = `<form class="card stack" data-form="pay" data-deal="${esc(d.id)}">
      <h2>${esc(t('protected'))}</h2><p class="small muted">${esc(t('protectedHint'))}</p>
      <div class="row between small"><span>${esc(d.title)}</span><span>${esc(birr(d.amount))}</span></div>
      <div class="row between small muted"><span>${esc(t('fee'))}</span><span>${esc(birr(d.platform_fee))}</span></div>
      <div class="row between"><b>${esc(t('total'))}</b><b class="price">${esc(birr(total))}</b></div>
      <label>${esc(t('payMethod'))}<select name="method">
        <option value="telebirr">telebirr</option><option value="mpesa">M-Pesa</option><option value="cbebirr">CBE Birr</option>
        <option value="">${esc(t('otherMethods'))}</option></select></label>
      <label>${esc(t('phone'))}<input name="mobile" type="tel" inputmode="numeric" pattern="(09|07)[0-9]{8}" placeholder="0911234567"></label>
      <button class="btn primary" type="submit">${esc(t('payNow'))} · ${esc(birr(total))}</button>
    </form>`;
  } else if (d.payment_mode === 'protected' && d.status === 'agreed') {
    body = `<div class="card flat"><p class="muted">${esc(t('st_agreed'))} — ${esc(t('protectedHint'))}</p></div>`;
  } else if (d.status === 'paid' && payer) {
    body = `<div class="card stack">
      <p class="small muted">${esc(t('handoverCode'))}</p><div class="code">${esc(d.code ?? '······')}</div>
      ${d.pickup ? `<p class="small muted">${esc(t('pickup'))}: ${esc(pick(d.pickup))}</p>` : ''}
      <button class="btn primary" data-action="confirm" data-id="${esc(d.id)}">${esc(t('iReceived'))}</button>
      ${d.release_at ? `<p class="small muted release-note">${esc(releaseText(d.release_at, 'releaseBuyer'))}</p>` : ''}
      <details><summary class="small muted">${esc(t('problem'))}</summary>
        <form class="stack" style="margin-top:10px" data-form="dispute" data-deal="${esc(d.id)}">
          <p class="small muted">${esc(t('disputeHint'))}</p>
          <label>${esc(t('disputeReason'))}<textarea name="reason" required minlength="5" maxlength="1000"></textarea></label>
          <button class="btn danger" type="submit">${esc(t('openDispute'))}</button></form></details>
    </div>`;
  } else if (d.status === 'paid') {
    body = `<form class="card stack" data-form="handover" data-deal="${esc(d.id)}">
      <p class="small muted">${esc(t('st_paid'))}</p>
      <label>${esc(t('enterCode'))}<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label>
      <button class="btn primary" type="submit">${esc(t('confirmHandover'))}</button>
      <p class="small muted">${esc(t('payoutNote'))}</p>${d.release_at ? `<p class="small muted release-note">${esc(releaseText(d.release_at, 'releaseSeller'))}</p>` : ''}</form>`;
  } else if (d.payment_mode !== 'protected' && d.status === 'agreed') {
    body = `<div class="card stack">
      <h2>${esc(t(d.payment_mode === 'direct' ? 'direct' : 'noPayment'))}</h2>
      ${d.payment_mode === 'direct' ? `<p class="small muted">${esc(t('directHint'))}</p>` : ''}
      ${payer ? `<button class="btn primary" data-action="confirm" data-id="${esc(d.id)}">${esc(t('done'))} ✓</button>` : ''}</div>`;
  } else if (d.status === 'settled') {
    body = d.reviewed ? `<div class="card flat"><p class="muted">${esc(t('reviewed'))} ✓</p></div>`
      : `<form class="card stack" data-form="review" data-deal="${esc(d.id)}">
          <h2>${esc(t('review'))}</h2>
          <div class="star-pick" role="radiogroup" aria-label="${esc(t('review'))}">${[1, 2, 3, 4, 5].map(n =>
            `<label><input type="radio" name="rating" value="${n}" ${n === 5 ? 'checked' : ''}><span>${n}★</span></label>`).join('')}</div>
          <label>${esc(t('comment'))}<textarea name="comment" maxlength="500"></textarea></label>
          <button class="btn primary" type="submit">${esc(t('send'))}</button></form>`;
  } else if (d.status === 'cancelled') {
    body = `<div class="card flat stack"><b>${esc(t('dealCancelled'))}</b><p class="small muted">${esc(t(d.cancelled_by_me ? 'cancelledByMe' : 'cancelledByThem'))}${d.cancel_reason ? ` · ${esc(CANCEL_REASONS.includes(d.cancel_reason) ? t('cr_' + d.cancel_reason) : d.cancel_reason)}` : ''}</p></div>`;
  } else if (d.status === 'disputed') {
    body = `<div class="card flat stack"><p>${esc(t('st_disputed'))}</p><p class="small muted">${esc(d.dispute?.reason === 'account_blocked' ? reasonText(d.dispute.reason) : t('disputeHint'))}</p></div>`;
  }

  return `<div class="stack-lg">
    ${backLink('#/deals')}
    <div class="stack"><div class="row wrap">${statusBadge(d.status)}<span class="badge">${esc(t(d.payment_mode === 'protected' ? 'protected' : d.payment_mode === 'direct' ? 'direct' : 'noPayment'))}</span></div>
      <h1>${esc(d.title)}</h1>
      <div class="row between"><a class="muted" href="#/page/${esc(d.other.id)}">${esc(d.other.name)} →</a>${d.amount != null ? `<span class="price">${esc(birr(d.amount))}</span>` : ''}</div>
    </div>
    ${steps}${d.dispute?.outcome ? `<div class="card flat stack"><b>${esc(t('disputeDone'))}: ${esc(t('do_' + d.dispute.outcome))}${d.dispute.refund_amount ? ` (${esc(birr(d.dispute.refund_amount))})` : ''}</b>${d.dispute.resolution_note ? `<p>${esc(d.dispute.resolution_note)}</p>` : ''}</div>` : ''}${body}
    ${d.status === 'agreed' ? cancelBox(d) : ''}
    ${deliveryButton(d)}
    ${trackingBlock(d, api.sharing)}
  </div>`;
}

// ---------- price board ----------
// the latest price against the middle price of the last 7 days: up, down, or about the same (within 1%)
export function trendOf(r) {
  const a = Number(r.latest_price), m = Number(r.median_7d);
  if (!(a > 0 && m > 0)) return null;
  const pct = Math.round(((a - m) / m) * 1000) / 10;
  return { pct, dir: pct >= 1 ? 'up' : pct <= -1 ? 'down' : 'flat' };
}
const trendTag = r => {
  const tr = trendOf(r); if (!tr) return '';
  const en = getLang() === 'en', word = { up: en ? 'up' : 'ጨምሯል', down: en ? 'down' : 'ቀንሷል', flat: en ? 'about the same' : 'ተመሳሳይ' }[tr.dir];
  const mark = { up: '▲', down: '▼', flat: '≈' }[tr.dir];
  return `<span class="trend ${tr.dir}" title="${esc(en ? 'Against the 7-day middle price' : 'ከ7 ቀን መካከለኛ ዋጋ ጋር ሲነጻጸር')}"><span aria-hidden="true">${mark}</span> ${tr.dir === 'flat' ? '' : esc(Math.abs(tr.pct) + '%')}<span class="sr-only"> ${esc(word)}</span></span>`;
};
function priceTable(rows, compact = false) {
  if (!rows.length) return empty(t('nothing'));
  return `<div class="table-wrap"><table>
    <thead><tr><th>${esc(t('item'))}</th><th class="num">${esc(t('latestPrice'))}</th>${compact ? '' : `<th class="num">${esc(t('median7'))}</th>`}</tr></thead>
    <tbody>${rows.map(r => `<tr><td>${compact ? esc(r.item) : `<a href="#/search?q=${esc(encodeURIComponent(String(r.item).replace(/\s*\(.*\)\s*/g, ' ').trim()))}">${esc(r.item)}</a>`}<div class="small muted">${[r.unit, compact ? '' : r.market].filter(Boolean).map(esc).join(' · ')}</div></td>
      <td class="num price">${esc(birr(r.latest_price))}${compact ? '' : `<div>${trendTag(r)}</div>`}</td>
      ${compact ? '' : `<td class="num muted">${esc(birr(r.median_7d))}</td>`}</tr>`).join('')}</tbody></table></div>`;
}
export async function prices(api) {
  const rows = await api.prices();
  const groups = [...new Set(rows.map(r => r.category))];
  const latest = rows.map(r => r.observed_on).filter(Boolean).sort().pop(), en = getLang() === 'en';
  return `<div class="stack-lg">${backLink()}<div class="stack"><h1>${esc(t('priceBoard'))}</h1>
    ${latest ? `<p class="small muted">${esc(en ? 'Updated' : 'የተዘመነው')} ${esc(dateText(latest, en ? 'en' : 'am'))} · ${esc(en ? '▲ ▼ against the middle price of the last 7 days. Tap an item to find sellers.' : '▲ ▼ ካለፉት 7 ቀናት መካከለኛ ዋጋ ጋር ሲነጻጸር። ሻጮችን ለማግኘት ዕቃውን ይንኩ።')}</p>` : ''}</div>
    ${groups.map(g => `<section class="stack"><h2>${esc(pick(catBySlug[g]))}</h2><div class="card flat">${priceTable(rows.filter(r => r.category === g))}</div></section>`).join('') || empty(t('nothing'))}
  </div>`;
}

export async function savedScreen(api) {
  if (!(await api.me())) return signIn(api);
  const [list, searches] = await Promise.all([api.favorites(), withNews(api, readFilters)]);
  return `<div class="stack">${backLink('#/me')}<h1>${esc(t('savedItems'))}</h1>${savedSearchList(searches)}${postList(list, empty(t('noSaved'), emptyCta('#/door/market', t('browse')), 'heart'))}</div>`;
}

// ---------- me / page / verify / sign in ----------
// What a new person still has to do before others trust them and they can do everything: shown until all is done.
export function setupSteps(m, posts = []) {
  const a = m.account ?? {};
  return [
    { k: 'name', done: !!(m.name && String(m.name).trim().length >= 2), href: '#/account' },
    { k: 'city', done: !!a.city, href: '#/account' },
    { k: 'telegram', done: !!a.telegramLinked, href: '#/account' },
    { k: 'verify', done: !!m.level, href: '#/verify' },
    { k: 'post', done: posts.length > 0, href: '#/new' },
  ];
}
const STEP = { name: ['ስምዎን ያስገቡ', 'Add your name'], city: ['ከተማዎን ያስገቡ', 'Add your city'], telegram: ['ቴሌግራምን ያገናኙ', 'Link Telegram'],
  verify: ['በደብርዎ ይረጋገጡ', 'Get verified by your parish'], post: ['የመጀመሪያ ማስታወቂያዎን ይለጥፉ', 'Post your first ad'] };
function setupCard(m, posts) {
  const steps = setupSteps(m, posts), done = steps.filter(x => x.done).length, en = getLang() === 'en';
  if (done === steps.length) return '';
  return `<section class="card stack setup-card" aria-labelledby="setup-h">
    <div class="row between"><h2 id="setup-h" class="rubric">${esc(en ? 'Finish setting up' : 'ማዋቀሩን ይጨርሱ')}</h2><span class="small muted">${done} / ${steps.length}</span></div>
    <div class="setup-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${done}"><span style="width:${Math.round(done / steps.length * 100)}%"></span></div>
    <ul class="setup-steps">${steps.map(x => `<li class="${x.done ? 'done' : ''}">${x.done
      ? `<span aria-hidden="true">✓</span><span>${esc(STEP[x.k][en ? 1 : 0])}</span><span class="sr-only"> (${en ? 'done' : 'ተጠናቋል'})</span>`
      : `<a href="${esc(x.href)}"><span aria-hidden="true">○</span><span>${esc(STEP[x.k][en ? 1 : 0])}</span>${icon('chev')}</a>`}</li>`).join('')}</ul>
  </section>`;
}

export async function me(api) {
  const m = await api.me();
  if (!m) return signIn(api);
  const mine = await api.listPosts({ authorId: m.id });
  return `<div class="stack-lg">
    <div class="card stack">
      <div class="row between">${profileHeader(m)}${verifiedBadge(m)}</div>
      ${m.level ? `<p class="small muted">${esc(t('verifiedBy'))}</p>`
        : m.pendingVerification ? `<p>${esc(t('pendingAdmin'))}</p>${demoAdmin(api)}`
        : `${m.refused ? `<p class="warn-text">${esc(t('refusedWhy'))} ${esc(m.refused === true ? '' : reasonText(m.refused))}</p>` : ''}<p class="muted">${esc(t('notVerifiedWhy'))}</p>
           <a class="btn primary" href="#/verify">${esc(t('getVerified'))}</a>`}
    </div>
    ${setupCard(m, mine)}
    ${meMenu(m)}
    <section class="stack"><h2 class="rubric">${esc(t('myPosts'))}</h2>${postList(mine, empty(t('nothing'), emptyCta('#/new', t('newPost')), 'plus'))}</section>
    <div class="row wrap">
      <button class="btn ghost inline" data-action="signout">${esc(t('signOut'))}</button></div>
  </div>`;
}

// "Member since Meskerem 2017" style, in the European calendar for English
const sinceText = iso => { const d = new Date(iso); return Number.isNaN(+d) ? '' : d.toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'am-ET', { month: 'long', year: 'numeric' }); };
const replyText = h => (h == null ? '' : h <= 1 ? t('replyHour') : h <= 3 ? t('replyHours') : t('replyDay'));
// facts that help someone decide to trust a person: parish, how long they have been here, how fast they answer
export const trustFacts = p => [
  p.parish ? `<span>${icon('shield')} ${esc(pick(p.parish))}</span>` : '',
  p.joined ? `<span>${esc(t('memberSince'))} ${esc(sinceText(p.joined))}</span>` : '',
  p.reply_h != null ? `<span>${esc(replyText(p.reply_h))}</span>` : '',
].filter(Boolean).join('');
function starBars(list) {
  if (list.length < 2) return '';
  const n = [5, 4, 3, 2, 1].map(s => [s, list.filter(r => Number(r.rating) === s).length]);
  return `<div class="star-bars" aria-label="${esc(t('reviews'))}">${n.map(([s, c]) => `<div><span>${s} ★</span><i><b style="width:${Math.round(c / list.length * 100)}%"></b></i><span class="small muted">${c}</span></div>`).join('')}</div>`;
}
export async function page(api, id) {
  const [p, me, shops] = await Promise.all([api.getPage(id), api.me(), api.shops?.().catch(() => []) ?? []]);
  if (!p) return notFound();
  const shop = (shops ?? []).find(s => s.owner_id === p.id);
  const posts = p.posts ?? [], live = posts.filter(x => x.status === 'live'), offers = live.filter(x => x.direction === 'offer'), asks = live.filter(x => x.direction === 'request');
  const closed = posts.filter(x => x.status === 'closed'), list = p.reviewList ?? [];
  const block = (title, items) => (items.length ? `<section class="stack"><h2 class="rubric">${esc(title)} <span class="muted small">(${items.length})</span></h2>${postList(items, '')}</section>` : '');
  return `<div class="stack-lg">
    ${backLink()}
    <div class="card stack seller-head">
      <div class="row between"><div class="row"><span class="avatar big" aria-hidden="true">${esc([...String(p.name ?? '?')][0])}</span><h1>${esc(p.name)}</h1></div>${verifiedBadge(p)}</div>
      ${p.level ? `<p class="small muted">${esc(t('verifiedBy'))}</p>` : ''}
      <div class="row wrap small">${p.rating ? `<span>${stars(p.rating)} (${esc(p.reviews)})</span>` : ''}<span class="muted">${esc(t('dealsDone'))}: ${esc(p.deals ?? 0)}</span></div>
      <div class="row wrap small muted trust-facts">${trustFacts(p)}</div>
      ${shop ? `<a class="btn inline" href="#/shop/${esc(shop.handle)}">${icon('shop')} ${esc(t('seeShop'))}: ${esc(shop.name)}</a>` : ''}
    </div>
    ${block(t('offers'), offers)}${block(t('requests'), asks)}
    ${!offers.length && !asks.length ? `<section class="stack"><h2 class="rubric">${esc(t('offers'))} / ${esc(t('requests'))}</h2>${empty(t('nothing'))}</section>` : ''}
    <section class="stack"><h2 class="rubric">${esc(t('reviews'))}${list.length ? ` <span class="muted small">(${list.length})</span>` : ''}</h2>${starBars(list)}${list.length ? list.map(r =>
      `<div class="card flat stack-s"><div class="row between"><span class="stars" role="img" aria-label="${esc(Number(r.rating) || 0)} / 5">${'★'.repeat(Math.max(0, Math.min(5, Number(r.rating) || 0)))}</span><span class="small muted">${esc(when(r.at))}</span></div>
        ${r.comment ? `<p>${esc(r.comment)}</p>` : ''}
        <p class="small muted">${esc([r.by, t(r.role === 'payer' ? 'asBuyer' : 'asSeller'), r.title].filter(Boolean).join(' · '))}</p></div>`).join('') : empty(t('nothing'))}</section>
    ${block(t('closedPosts'), closed)}
    ${me?.id === p.id ? '' : reportBox('person', p.id)}
  </div>`;
}

const LEVELS = ['member', 'seller', 'organisation'];
// what each level may do, so people choose knowingly (the rules are in demo.js createPost and the database)
const levelGuide = (current, upgradeTo) => `<ol class="level-guide">${LEVELS.map(l => `<li class="${l === current ? 'is-now' : ''}${l === upgradeTo ? ' is-asked' : ''}">
    <b>${esc(t('lvl_' + l))}</b><span class="small muted">${esc(t('lvlCan_' + l))}</span>
    ${l === current ? `<span class="badge verified">✓ ${esc(t('lvlYours'))}</span>` : l === upgradeTo ? `<span class="badge warn">${esc(t('lvlWaiting'))}</span>` : ''}</li>`).join('')}</ol>`;
export async function verify(api) {
  const m = await api.me();
  if (!m) return signIn(api);
  const head = `<div class="stack">${backLink('#/me')}<h1>${esc(t('getVerified'))}</h1><p class="muted">${esc(t('verifyIntro'))}</p></div>`;
  // one request at a time: while it waits there is nothing to fill in
  if (m.pendingVerification) {
    return `<div class="stack-lg">${head}<div class="card flat stack"><b>${esc(t(m.upgradeTo ? 'upgradeWaiting' : 'pendingAdmin'))}</b>${demoAdmin(api)}</div>${levelGuide(m.level, m.upgradeTo)}</div>`;
  }
  const higher = LEVELS.filter(l => !m.level || LEVELS.indexOf(l) > LEVELS.indexOf(m.level));
  if (!higher.length) return `<div class="stack-lg">${head}<div class="card flat"><b>${esc(t('lvlTop'))}</b></div>${levelGuide(m.level)}</div>`;
  const parishes = await api.parishes();
  return `<form class="stack-lg" data-form="verify">
    ${head}
    ${m.upgradeRefused ? `<p class="warn-text">${esc(t('upgradeRefused'))}${m.upgradeRefused === true ? '' : ' ' + esc(reasonText(m.upgradeRefused))}</p>` : ''}
    ${levelGuide(m.level)}
    <label>${esc(t('parish'))}<select name="parish" required>${parishes.map(p => `<option value="${esc(p.id)}" ${m.parish?.id === p.id ? 'selected' : ''}>${esc(pick(p))}</option>`).join('')}</select></label>
    <label>${esc(t(m.level ? 'levelUp' : 'level'))}<select name="level">
      ${higher.map(l => `<option value="${l}">${esc(t('lvl_' + l))}</option>`).join('')}</select></label>
    <div class="seg">
      <label>${esc(t('idType'))}<select name="idType"><option value="fayda">Fayda</option><option value="kebele">Kebele</option><option value="passport">Passport</option><option value="tin">TIN</option></select></label>
      <label>${esc(t('idLast4'))}<input name="idLast4" type="text" maxlength="4" autocomplete="off"></label>
    </div>
    <label class="row"><input type="checkbox" name="consent" required style="width:auto;min-height:0"> <span>${esc(t('consentParish'))}</span></label>
    <button class="btn primary" type="submit">${esc(t('send'))}</button>
  </form>`;
}

// sign-in now lives in auth.js (Telegram, email + password, or a bot code)
export async function signIn(api) { return authRoutes.signin(api, { gate: true }); }

// ---------- map ----------
// Popups are built here (not in map.js) so they can be tested and are always escaped.
const telLink = p => String(p).replace(/[^\d+]/g, '');
export function placePopup(p) {
  const cat = catBySlug[p.category];
  return `<div class="popup stack">
    <div><b>${esc(p.name)}</b>${p.verified_level ? ` <span class="badge verified">✓ ${esc(t('level_' + p.verified_level))}</span>` : ''}</div>
    <div class="small muted">${cat ? esc(pick(cat)) : ''}${p.avg_rating ? ` · ★ ${esc(Number(p.avg_rating).toFixed(1))}` : ''}${p.live_posts ? ` · ${esc(p.live_posts)} ${esc(t('livePosts'))}` : ''}</div>
    ${p.address ? `<div class="small">${esc(p.address)}</div>` : ''}
    ${p.delivers ? `<div class="small"><span class="badge ok">${esc(t('nekirDelivery'))}</span></div>` : ''}
    ${p.about ? `<div class="small muted">${esc(String(p.about).slice(0, 160))}</div>` : ''}
    <div class="row wrap">
      ${p.phone ? `<a class="btn primary inline" href="tel:${esc(telLink(p.phone))}">${esc(t('call'))}</a>` : ''}
      ${p.telegram ? `<a class="btn inline" href="https://t.me/${esc(p.telegram)}" target="_blank" rel="noopener">${esc(t('telegram'))}</a>` : ''}
      <a class="btn ghost inline" href="geo:${esc(p.lat)},${esc(p.lng)}?q=${esc(p.lat)},${esc(p.lng)}">${esc(t('directions'))}</a>
      <a class="btn ghost inline" href="#/page/${esc(p.owner_id)}">${esc(t('open'))} →</a>
    </div></div>`;
}
export const churchPopup = c => `<div class="popup stack"><b>✝ ${esc(getLang() === 'en' ? (c.name_en ?? c.name_am) : c.name_am)}</b>
  ${c.pickup_am ? `<div class="small muted">${esc(t('pickup'))}: ${esc(getLang() === 'en' ? (c.pickup_en ?? c.pickup_am) : c.pickup_am)}</div>` : ''}</div>`;
export const govPopup = o => `<div class="popup stack">
  <b>${esc(getLang() === 'en' ? (o.name_en || o.name_am) : (o.name_am || o.name_en))}</b>
  ${o.name_am && o.name_en ? `<div class="small muted">${esc(getLang() === 'en' ? o.name_am : o.name_en)}</div>` : ''}
  <div class="small"><span class="badge offer">${esc(t('gov_' + (o.kind ?? 'other_gov')))}</span></div>
  ${o.address ? `<div class="small">${esc(o.address)}</div>` : ''}
  ${o.hours ? `<div class="small muted">${esc(o.hours)}</div>` : ''}
  <div class="row wrap">
    ${o.phone ? `<a class="btn primary inline" href="tel:${esc(telLink(o.phone))}">${esc(t('call'))}</a>` : ''}
    ${/^https?:\/\//.test(o.website ?? '') ? `<a class="btn inline" href="${esc(o.website)}" target="_blank" rel="noopener">${esc(t('open'))} ↗</a>` : ''}
    <a class="btn ghost inline" href="geo:${esc(o.lat)},${esc(o.lng)}?q=${esc(o.lat)},${esc(o.lng)}">${esc(t('directions'))}</a>
  </div>
  <div class="small muted">${esc(t('govNote'))}</div></div>`;
export const vehiclePopup = v => `<div class="popup stack"><b>${esc(v.title ?? v.display_name ?? '')}</b>
  <div class="small muted">${esc(v.display_name ?? '')}${v.speed_kmh != null ? ` · ${esc(Math.round(v.speed_kmh))} km/h` : ''} · ${esc(when(v.updated_at))}</div>
  ${v.post_id ? `<a class="btn inline" href="#/post/${esc(v.post_id)}">${esc(t('open'))} →</a>` : ''}</div>`;

// straight-line distance in km between two points, for "near me" on the map
export function kmBetween(a, b) {
  const r = x => (x * Math.PI) / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
// "near=9.012,38.761" from the address; only a point inside Ethiopia's box is taken
export function readNear(v) {
  const [lat, lng] = String(v ?? '').split(',').map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) && lat > 3 && lat < 15.5 && lng > 32.5 && lng < 48.5 ? { lat, lng } : null;
}
const kmText = km => (km < 0.975 ? `${Math.max(50, Math.round(km * 1000 / 50) * 50)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`);

export async function mapScreen(api, q) {
  const layers = (q.layers ?? 'places,vehicles,churches,gov').split(',').filter(x => ['places', 'vehicles', 'churches', 'gov'].includes(x));
  const cat = catBySlug[q.cat] ? q.cat : '', near = readNear(q.near), en = getLang() === 'en';
  const [found, all, m] = await Promise.all([api.mapPlaces({ category: cat || null }), api.mapPlaces({}), api.me()]);
  const places = near ? found.map(p => ({ ...p, km: kmBetween(near, p) })).sort((a, b) => a.km - b.km) : found;
  const keep = o => { const qs = new URLSearchParams({ ...(q.layers && { layers: q.layers }), ...(cat && { cat }), ...(near && { near: `${near.lat},${near.lng}` }), ...o }); [...qs].forEach(([k, v]) => v === '' && qs.delete(k)); return `#/map?${qs}`; };
  // the sections that have places on the map, most places first
  const counts = all.reduce((c, p) => { const k = catBySlug[p.category]?.parent && catBySlug[catBySlug[p.category].parent] ? catBySlug[p.category].parent : p.category; c[k] = (c[k] ?? 0) + 1; return c; }, {});
  const chips = Object.entries(counts).filter(([k]) => catBySlug[k]).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const toggle = name => {
    const on = layers.includes(name);
    const next = on ? layers.filter(x => x !== name) : [...layers, name];
    const qs = new URLSearchParams({ ...(next.length ? { layers: next.join(',') } : { layers: 'none' }), ...(cat && { cat }), ...(near && { near: `${near.lat},${near.lng}` }) });
    return `<a class="tab" aria-current="${on}" href="#/map?${qs}">${esc(t('layer' + name[0].toUpperCase() + name.slice(1)))}</a>`;
  };
  const mine = m ? places.find(p => p.owner_id === m.id) : null;
  return `<div class="stack">
    <div class="row between"><h1>${esc(t('map'))}</h1>
      ${m ? `<a class="btn primary inline" href="#/place/edit">${esc(t(mine ? 'editPlace' : 'addPlace'))}</a>` : ''}</div>
    <p class="small muted">${esc(t('mapIntro'))}</p>
    ${placeField('fly', 'mapq', t('findPlace'))}
    <div class="row wrap map-tools"><div class="tabs">${toggle('places')}${toggle('vehicles')}${toggle('churches')}${toggle('gov')}</div>
      ${near ? `<a class="btn ghost inline" href="${esc(keep({ near: '' }))}">${esc(en ? 'Not near me' : 'ቅርበት አጥፋ')} ×</a>` : `<button type="button" class="btn inline" data-action="map-near" data-href="${esc(keep({}))}">${icon('pin')}${esc(en ? 'Near me' : 'በአቅራቢያዬ')}</button>`}</div>
    ${chips.length > 1 ? `<div class="tabs cat-chips" aria-label="${esc(t('sections'))}"><a class="tab" aria-current="${!cat}" href="${esc(keep({ cat: '' }))}">${icon('grid')}${esc(t('all'))}</a>${chips.map(([k, n]) => `<a class="tab" aria-current="${cat === k}" href="${esc(keep({ cat: k }))}">${icon(catIcon(k))}${esc(pick(catBySlug[k]))} <span class="muted">${n}</span></a>`).join('')}</div>` : ''}
    <div class="map" data-map="browse" data-layers="${esc(layers.join(','))}" data-category="${esc(cat)}"${near ? ` data-lat="${near.lat}" data-lng="${near.lng}"` : ''}></div>
    ${near ? `<p class="small muted">${esc(en ? 'Nearest first, in a straight line from where you are.' : 'ቅርብ ያሉት መጀመሪያ፣ ካሉበት ቦታ በቀጥታ መስመር።')}</p>` : ''}
    <section class="stack">${places.length ? places.map(p => `
      <div class="card flat row">
        <div class="grow"><b>${esc(p.name)}</b>
          <div class="small muted">${esc(pick(catBySlug[p.category]))}${p.address ? ' · ' + esc(p.address) : ''}${p.km != null ? ` · <b>${esc(kmText(p.km))}</b>` : ''}</div></div>
        ${p.phone ? `<a class="btn inline" href="tel:${esc(telLink(p.phone))}" aria-label="${esc(t('call'))}">☎</a>` : ''}
        ${p.telegram ? `<a class="btn inline" href="https://t.me/${esc(p.telegram)}" target="_blank" rel="noopener" aria-label="${esc(t('telegram'))}">✈</a>` : ''}
      </div>`).join('') : empty(t('nothing'))}</section>
  </div>`;
}

export async function placeForm(api) {
  const m = await api.me();
  if (!m) return signIn(api);
  const mine = (await api.mapPlaces({ mine: true }))[0] ?? null;
  const leaf = CATEGORIES.filter(c => c.enabled && !CATEGORIES.some(x => x.parent === c.slug));
  const v = k => esc(mine?.[k] ?? '');
  return `<form class="stack-lg" data-form="place">
    <div class="stack">${backLink('#/map')}<h1>${esc(t(mine ? 'editPlace' : 'addPlace'))}</h1></div>
    ${m.level ? '' : `<div class="card flat stack"><p>${esc(t('needVerify'))}</p><a class="btn inline" href="#/verify">${esc(t('getVerified'))}</a></div>`}
    <input type="hidden" name="page_id" value="${v('id')}">
    <input type="hidden" name="lat" value="${v('lat')}"><input type="hidden" name="lng" value="${v('lng')}">
    <label>${esc(t('placeName'))}<input name="name" type="text" required maxlength="80" value="${v('name')}"></label>
    <div class="seg">
      <label><input type="radio" name="kind" value="business" ${mine?.kind !== 'place' ? 'checked' : ''}><span>${esc(t('kind_business'))}</span></label>
      <label><input type="radio" name="kind" value="place" ${mine?.kind === 'place' ? 'checked' : ''}><span>${esc(t('kind_place'))}</span></label>
    </div>
    <label>${esc(t('category'))}<select name="category" required><option value="">—</option>
      ${DOORS.map(d => `<optgroup label="${esc(pick(d))}">${leaf.filter(c => c.door === d.id).map(c =>
        `<option value="${c.slug}" ${mine?.category === c.slug ? 'selected' : ''}>${esc(pick(c))}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="stack">
      <p class="small muted">${esc(t('pickOnMap'))}</p>
      ${placeField('pin', 'place_q', t('findPlace'))}
      <div class="map map-pick" data-map="pick" data-lat="${v('lat')}" data-lng="${v('lng')}"></div>
      <div class="row between"><span class="small" data-picked>${mine ? '✓ ' + esc(t('locationSet')) : ''}</span>
        <button class="btn inline" type="button" data-action="locate">${esc(t('useMyLocation'))}</button></div>
    </div>
    <label>${esc(t('address'))}<input name="address" type="text" maxlength="200" value="${v('address')}"></label>
    <div class="seg">
      <label>${esc(t('phonePublic'))} *<input name="phone" type="tel" inputmode="tel" pattern="\\+?[0-9 ]{7,16}" required value="${v('phone')}"></label>
      <label>${esc(t('telegramUser'))}<input name="telegram" type="text" pattern="@?[A-Za-z0-9_]{4,32}" value="${v('telegram')}"></label>
    </div>
    <label>${esc(t('about'))}<textarea name="about" maxlength="500">${v('about')}</textarea></label>
    <label class="card flat row check"><input type="checkbox" name="delivers" ${mine?.delivers ? 'checked' : ''} style="width:auto;min-height:0">
      <span class="stack" style="gap:2px"><b>${icon('box')} ${esc(t('weDeliver'))}</b><span class="small muted">${esc(t('weDeliverHint'))}</span></span></label>
    <p class="small muted">${esc(t('placeRequired'))}</p>
    <button class="btn primary" type="submit">${esc(t('send'))}</button>
  </form>`;
}

// Tracking block on the deal screen: the buyer watches, the seller/driver shares.
export function trackingBlock(d, sharing) {
  if (!['agreed', 'paid'].includes(d.status) || !['goods', 'service'].includes(d.kind)) return '';
  if (d.role === 'payer') {
    return `<section class="card stack"><h2>${esc(t('trackTitle'))}</h2>
      <div class="map map-small" data-map="track" data-deal="${esc(d.id)}"></div>
      <p class="small muted" data-track-note>${esc(t('trackWaiting'))}</p></section>`;
  }
  const on = sharing?.dealId === d.id;
  return `<section class="card stack"><h2>${esc(t('trackTitle'))}</h2>
    ${on ? `<p><span class="badge ok">● ${esc(t('sharingNow'))}</span></p>
            <button class="btn" data-action="share-stop">${esc(t('shareStop'))}</button>`
         : `<button class="btn primary" data-action="share-deal" data-id="${esc(d.id)}">${esc(t('shareStart'))}</button>`}
    <p class="small muted">${esc(t('shareHint'))}</p></section>`;
}

export function onDutyBlock(p, sharing) {
  const cat = catBySlug[p.category];
  if (!p.mine || p.direction !== 'offer' || p.status !== 'live' || !['delivery', 'transport'].includes(cat?.pack)) return '';
  const on = sharing?.postId === p.id;
  return `<section class="card stack">
    ${on ? `<p><span class="badge ok">● ${esc(t('sharingNow'))}</span></p><button class="btn" data-action="share-stop">${esc(t('shareStop'))}</button>`
         : `<button class="btn primary" data-action="share-post" data-id="${esc(p.id)}">${esc(t('onDuty'))}</button>`}
    <p class="small muted">${esc(t('onDutyHint'))} ${esc(t('shareHint'))}</p></section>`;
}

// ---------- learn ----------
export function soonCard() {
  return `<section class="card banded soon">
    ${emptyIcon('book')}
    <h2 class="serif">${esc(t('soonTitle'))}</h2>
    <p class="muted" style="margin-top:6px">${esc(t('soonBody'))}</p>
    <ul>${t('soonItems').split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  </section>`;
}

// ---------- rides and delivery ----------
const ride = cls => (VEHICLE_ICON[cls] ? icon(VEHICLE_ICON[cls]) : '');
const ACTIVE = ['requested', 'accepted', 'arrived', 'in_progress'];

export const tripCard = tr => `<a class="card post" href="#/trip/${esc(tr.id)}">
  <div class="row between"><span class="title grow">${ride(tr.vehicle_class)} ${esc(tr.pickup_label || t('tripFrom'))} → ${esc(tr.dropoff_label || t('tripTo'))}</span><span class="price">${esc(birr(tr.fare))}</span></div>
  <div class="meta"><span class="badge ${tr.status === 'completed' ? 'ok' : ACTIVE.includes(tr.status) ? 'warn' : ''}">${esc(t('st_' + tr.status))}</span>
    <span>${esc(t(tr.kind === 'ride' ? 'kindRide' : 'kindParcel'))}</span><span>· ${esc(when(tr.requested_at))}</span></div></a>`;

export function deliveryButton(d) {
  if (d.kind !== 'goods' || !['agreed', 'paid'].includes(d.status) || d.payment_mode === 'none') return '';
  if (d.trip) return `<a class="card flat row" href="#/trip/${esc(d.trip.id)}"><span class="grow">${ride(d.trip.vehicle_class)} ${esc(t('st_' + d.trip.status))}</span><span>→</span></a>`;
  if (!ridesOn()) return '';
  return `<a class="btn" href="#/go?kind=parcel&deal=${esc(d.id)}">${icon('box')} ${esc(t(d.nekir_delivery ? 'nekirDelivery' : 'requestDelivery'))}</a>`;
}

// A search box for places: type a name, pick from the list (known areas + OpenStreetMap).
// which: 'from' | 'to' (trip form), 'pin' (place form), 'fly' (map screen)
export const placeField = (which, name, ph, value = '') => `<div class="place-field" data-place-field="${which}">
  ${which === 'from' || which === 'to' ? `<span class="dot ${which}" aria-hidden="true"></span>` : icon('search')}
  <input name="${name}" type="search" maxlength="120" placeholder="${esc(ph)}" aria-label="${esc(ph)}" value="${esc(value)}" autocomplete="off" enterkeyhint="search"
    data-place="${which}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sg-${which}">
  <ul class="suggest" id="sg-${which}" role="listbox" hidden></ul>
</div>`;

const chip = (which, p, text) => p ? `<button class="chip-btn" type="button" data-action="to-point" data-which="${which}" data-lat="${esc(p.lat)}" data-lng="${esc(p.lng)}" data-label="${esc(p.label ?? p.name ?? '')}">${text}</button>` : '';

export async function goScreen(api, q) {
  const m = await api.me();
  if (!m) return signIn(api);
  const kind = q.kind === 'parcel' ? 'parcel' : 'ride';
  const active = await api.activeTrip();
  if (active) return tripScreen(api, active.id);
  const [parishes, mine] = await Promise.all([api.parishes(), api.mapPlaces({ mine: true })]);
  const church = parishes.find(p => p.id === m.parish?.id) ?? parishes[0];
  const deal = q.deal ? await api.getDeal(q.deal) : null;
  const classes = kind === 'ride' ? ['bajaj', 'car', 'minivan'] : ['motorbike', 'bajaj', 'car', 'truck'];
  const from = deal && deal.role === 'provider' ? mine[0] : null;
  const saved = loadPlaces();
  const shortName = s => esc(String(s ?? '').split(/[,،፣]/)[0].slice(0, 22));
  return `<form class="stack-lg go-form" data-form="trip">
    <div class="stack">${backLink()}<h1>${esc(t(kind === 'ride' ? 'rideTitle' : 'sendTitle'))}</h1>
      ${deal ? `<p class="small muted">${icon('deals')} ${esc(deal.title)}</p>` : ''}</div>
    <input type="hidden" name="kind" value="${kind}"><input type="hidden" name="deal_id" value="${esc(deal?.id ?? '')}">
    <input type="hidden" name="pickup_lat" value="${esc(from?.lat ?? '')}"><input type="hidden" name="pickup_lng" value="${esc(from?.lng ?? '')}">
    <input type="hidden" name="dropoff_lat"><input type="hidden" name="dropoff_lng"><input type="hidden" name="route_km">
    ${deal ? '' : `<div class="seg kind-pick">
      <label><input type="radio" name="kindpick" value="ride" ${kind === 'ride' ? 'checked' : ''} data-go="#/go?kind=ride"><span>${icon('car')} ${esc(t('kindRide'))}</span></label>
      <label><input type="radio" name="kindpick" value="parcel" ${kind === 'parcel' ? 'checked' : ''} data-go="#/go?kind=parcel"><span>${icon('box')} ${esc(t('kindParcel'))}</span></label></div>`}
    <div class="card route-box">
      ${placeField('from', 'pickup_label', t('whereFrom'), from?.name ?? '')}
      <div class="route-line" aria-hidden="true"></div>
      ${placeField('to', 'dropoff_label', t('whereTo'))}
      <button class="swap" type="button" data-action="swap-route" aria-label="${esc(t('swap'))}" title="${esc(t('swap'))}">⇅</button>
    </div>
    <div class="chips" aria-label="${esc(t('savedPlaces'))}">
      <button class="chip-btn" type="button" data-action="locate-from">${icon('pin')} ${esc(t('useMyLocation'))}</button>
      ${chip('to', saved.home, `${icon('home')} ${esc(t('homePlace'))}`)}
      ${chip('to', saved.work, `${icon('work')} ${esc(t('workPlace'))}`)}
      ${church ? chip('to', { lat: church.lat, lng: church.lng, label: pick(church) }, `${icon('pin')} ${esc(t('myChurch'))}`) : ''}
      ${mine[0] ? chip('to', { lat: mine[0].lat, lng: mine[0].lng, label: mine[0].name }, `★ ${shortName(mine[0].name)}`) : ''}
      ${saved.recent.map(r => chip('to', r, `↺ ${shortName(r.label)}`)).join('')}
    </div>
    <div class="stack route-map">
      <div class="row wrap small"><span class="muted">${esc(t('tapSets'))}</span>
        <div class="seg mini">
          <label><input type="radio" name="target" value="from"><span><span class="dot from"></span> ${esc(t('tripFrom'))}</span></label>
          <label><input type="radio" name="target" value="to" checked><span><span class="dot to"></span> ${esc(t('tripTo'))}</span></label>
        </div></div>
      <div class="map map-pick" data-map="route"></div>
    </div>
    <div class="card banded route-sum" data-summary hidden>
      <div class="row between">
        <div class="stack" style="gap:2px"><b data-distance>—</b><span class="small muted" data-time></span></div>
        <div class="center"><div class="small muted">${esc(t('yourPrice2'))}</div><div class="fare-big price" data-total>—</div></div>
      </div>
      <div class="row wrap save-row">
        <button class="btn ghost inline" type="button" data-action="save-place" data-slot="home">${icon('home')} ${esc(t('saveHomeShort'))}</button>
        <button class="btn ghost inline" type="button" data-action="save-place" data-slot="work">${icon('work')} ${esc(t('saveWorkShort'))}</button>
      </div>
    </div>
    <p class="small muted" data-hint>${esc(t('setBoth'))}</p>
    ${kind === 'parcel' ? `<div class="seg">
      <label>${esc(t('parcelNote'))}<input name="parcel_note" type="text" maxlength="300" value="${esc(deal?.title ?? '')}"></label>
      <label>${esc(t('recipientPhone'))}<input name="recipient_phone" type="tel" inputmode="tel" pattern="\\+?[0-9 ]{7,16}"></label></div>
    <label class="card flat row check"><input type="checkbox" name="fleet" value="nekir" ${deal?.nekir_delivery ? 'checked disabled' : ''} style="width:auto;min-height:0">
      <span class="stack" style="gap:2px"><b>${icon('shield')} ${esc(t('nekirDelivery'))}</b><span class="small muted">${esc(t(deal?.nekir_delivery ? 'nekirDeliveryShop' : 'nekirDeliveryHint'))}</span></span></label>` : ''}
    <fieldset class="stack" style="border:0;padding:0;margin:0">
      <legend class="small muted" style="margin-bottom:8px">${esc(t('vehicle'))} · ${esc(t('perKm'))}</legend>
      <div class="vclass">${classes.map((c, i) => `<label><input type="radio" name="vehicle_class" value="${c}" ${i === (kind === 'ride' ? 1 : 0) ? 'checked' : ''}>
        <span><span class="v" aria-hidden="true">${ride(c)}</span><span><b>${esc(t('vc_' + c))}</b><small>${esc(t('vh_' + c))}</small></span><b class="price" data-fare="${c}">—</b></span></label>`).join('')}</div>
      <details class="small muted how-price"><summary>${esc(t('howPrice'))}</summary><p>${esc(t('fareRule'))} ${esc(t('fareUpfront'))}</p></details>
    </fieldset>
    <div class="seg">
      <label><input type="radio" name="payment" value="cash" checked><span>${esc(t('payCash'))}</span></label>
      <label><input type="radio" name="payment" value="mobile"><span>${esc(t('payMobile'))}</span></label>
    </div>
    ${m.level ? '' : `<div class="card flat stack"><p>${esc(t('needVerify'))}</p><a class="btn inline" href="#/verify">${esc(t('getVerified'))}</a></div>`}
    <button class="btn primary" type="submit">${esc(t('requestRide'))}</button>
  </form>`;
}

export async function tripScreen(api, id) {
  if (!(await api.me())) return signIn(api);
  const tr = await api.getTrip(id);
  if (!tr) return notFound();
  const order = ['requested', 'accepted', 'arrived', 'in_progress', 'completed'];
  const at = order.indexOf(tr.status);
  const steps = at >= 0 ? `<div class="steps five">${order.map((s, i) => `<div class="step ${i <= at ? 'done' : ''}">${esc(t('stp_' + s))}</div>`).join('')}</div>` : '';
  const isDriver = tr.role === 'driver';
  const other = isDriver ? tr.customer : tr.driver;
  const person = other ? `<div class="card flat driver-card">
      <div class="avatar" aria-hidden="true">${esc(String(other.name ?? '?').trim().charAt(0))}</div>
      <div class="stack" style="gap:4px">
        <div class="row wrap"><b>${esc(other.name)}</b>${verifiedBadge(other)}${other.rating ? `<span class="small">${stars(other.rating)}</span>` : ''}</div>
        ${!isDriver && tr.vehicle ? `<div class="row wrap small"><span class="plate">${esc(tr.vehicle.plate)}</span><span>${esc([tr.vehicle.color, tr.vehicle.make_model].filter(Boolean).join(' '))}</span></div>` : ''}
        <div class="row wrap">${other.telegram ? `<a class="btn inline" href="https://t.me/${esc(other.telegram)}" target="_blank" rel="noopener">${icon('send')} ${esc(t('telegram'))}</a>` : ''}
          ${isDriver && tr.recipient_phone ? `<a class="btn inline" href="tel:${esc(telLink(tr.recipient_phone))}">${icon('phone')} ${esc(t('call'))}</a>` : ''}</div>
      </div></div>` : '';
  const route = `<p class="small"><span class="dot from"></span> ${esc(tr.pickup_label || t('tripFrom'))}
      &nbsp;→&nbsp; <span class="dot to"></span> ${esc(tr.dropoff_label || t('tripTo'))}</p>
    <p class="small muted">${esc(t(tr.kind === 'ride' ? 'kindRide' : 'kindParcel'))} · ${ride(tr.vehicle_class)} ${esc(t('vc_' + tr.vehicle_class))} · ${esc(tr.distance_km)} ${esc(t('km'))} ·
      <b class="price">${esc(birr(tr.fare))}</b> · ${esc(t(tr.payment === 'cash' ? 'payCash' : 'payMobile'))}</p>`;
  const map = ACTIVE.includes(tr.status) ? `<div class="map map-small" data-map="trip" data-trip="${esc(tr.id)}" data-status="${esc(tr.status)}"
      data-from-lat="${esc(tr.pickup_lat)}" data-from-lng="${esc(tr.pickup_lng)}" data-to-lat="${esc(tr.dropoff_lat)}" data-to-lng="${esc(tr.dropoff_lng)}"></div>
    ${['accepted', 'in_progress'].includes(tr.status) ? `<p class="eta" data-eta aria-live="polite"></p>` : ''}` : '';
  const shareText = [t('shareTripTxt') + ':', `${tr.pickup_label || t('tripFrom')} → ${tr.dropoff_label || t('tripTo')}`,
    tr.driver ? `${t('driverLabel')}: ${tr.driver.name}${tr.vehicle ? ` · ${tr.vehicle.plate}${tr.vehicle.color ? ' · ' + tr.vehicle.color : ''}` : ''}` : '',
    `${t('st_' + tr.status)}`].filter(Boolean).join('\n');
  const share = `<button class="btn inline" type="button" data-action="share-text" data-text="${esc(shareText)}">${icon('share')} ${esc(t('shareTrip'))}</button>`;
  const geo = (lat, lng) => `<a class="btn inline" href="geo:${esc(lat)},${esc(lng)}?q=${esc(lat)},${esc(lng)}">${icon('map')} ${esc(t('navigate'))}</a>`;
  const sos = `<a class="btn inline sos" href="tel:991">${icon('sos')} ${esc(t('sos'))}</a>`;
  const rate = (who) => `<form class="card stack" data-form="rate-trip" data-trip="${esc(tr.id)}"><h2 class="rubric">${esc(t(who))}</h2>
      <div class="star-pick" role="radiogroup" aria-label="${esc(t(who))}">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="rating" value="${n}" ${n === 5 ? 'checked' : ''}><span>${n}★</span></label>`).join('')}</div>
      <label>${esc(t('comment'))}<textarea name="comment" maxlength="500"></textarea></label>
      <button class="btn primary" type="submit">${esc(t('send'))}</button></form>`;

  let body = '';
  if (!isDriver) {
    if (tr.status === 'requested') body = `<p class="muted center">${esc(t('st_requested'))}</p><button class="btn ghost" data-action="cancel-trip" data-id="${esc(tr.id)}">${esc(t('cancelTrip'))}</button>`;
    else if (['expired', 'cancelled'].includes(tr.status)) body = `<a class="btn primary" href="#/go?kind=${esc(tr.kind)}${tr.deal_id ? '&deal=' + esc(tr.deal_id) : ''}">${esc(t('tryAgain'))}</a>`;
    else if (tr.status === 'completed') body = tr.my_rating ? `<div class="card flat"><p class="muted">${esc(t('reviewed'))} ✓</p></div>` : rate('rateDriver');
    else {
      const secret = tr.kind === 'ride' ? `<div class="stack"><p class="small muted">${esc(t('yourPin'))}</p><div class="code">${esc(tr.pin ?? '····')}</div></div>`
        : tr.code ? `<div class="stack"><p class="small muted">${esc(t('giveCode'))}</p><div class="code">${esc(tr.code)}</div></div>`
        : tr.deal_id ? `<p class="small muted">${esc(t('dealCodeHint'))} <a href="#/deal/${esc(tr.deal_id)}">→</a></p>` : '';
      body = `${secret}<div class="row wrap">${share}${sos}${tr.status !== 'in_progress' ? `<button class="btn ghost inline" data-action="cancel-trip" data-id="${esc(tr.id)}">${esc(t('cancelTrip'))}</button>` : ''}</div>`;
    }
  } else {
    if (tr.status === 'accepted') body = `<div class="row wrap">${geo(tr.pickup_lat, tr.pickup_lng)}<button class="btn primary inline" data-action="trip-arrived" data-id="${esc(tr.id)}">${esc(t('iArrived'))}</button>
        <button class="btn ghost inline" data-action="cancel-trip" data-id="${esc(tr.id)}">${esc(t('cancelTrip'))}</button></div>`;
    else if (tr.status === 'arrived') body = tr.kind === 'ride'
      ? `<form class="card stack" data-form="start-trip" data-trip="${esc(tr.id)}"><label>${esc(t('riderPin'))}<input name="pin" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off"></label>
          ${api.isDemo && tr.demo_pin ? `<p class="small muted">${esc(t('demoPin'))} ${esc(tr.demo_pin)}</p>` : ''}
          <button class="btn primary" type="submit">${esc(t('startTrip'))}</button></form>`
      : `<button class="btn primary" data-action="start-parcel" data-id="${esc(tr.id)}">${esc(t('pickedUp'))}</button>`;
    else if (tr.status === 'in_progress') body = `<div class="row wrap">${geo(tr.dropoff_lat, tr.dropoff_lng)}${sos}</div>` + (tr.kind === 'parcel'
      ? `<form class="card stack" data-form="finish-trip" data-trip="${esc(tr.id)}"><label>${esc(t('recipientCode'))}<input name="code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" ${tr.needs_code ? 'required' : ''} autocomplete="off"></label>
          ${api.isDemo && tr.demo_code ? `<p class="small muted">${esc(t('demoPin'))} ${esc(tr.demo_code)}</p>` : ''}
          <button class="btn primary" type="submit">${esc(t('finishTrip'))}</button></form>`
      : `<button class="btn primary" data-action="finish-ride" data-id="${esc(tr.id)}">${esc(t('finishTrip'))}</button>`);
    else if (tr.status === 'completed') body = (tr.payment === 'cash' ? `<div class="card flat center"><p class="muted">${esc(t('payCash'))}</p><p class="price" style="font-size:1.6rem">${esc(birr(tr.fare))}</p></div>` : '')
      + (tr.my_rating ? '' : rate('rateRider'));
  }

  return `<div class="stack-lg" ${ACTIVE.includes(tr.status) ? 'data-refresh="5000"' : ''}>
    <div class="stack">${backLink(isDriver ? '#/drive' : '#/deals')}
      <h1>${esc(t('st_' + tr.status))}</h1>${steps}</div>
    ${map}
    <div class="card stack">${route}</div>
    ${person}
    ${body}
  </div>`;
}

export async function driveScreen(api) {
  const m = await api.me();
  if (!m) return signIn(api);
  const [vehicles, state, summary, requests, courier] = await Promise.all([api.myVehicles(), api.driverState(), api.driverSummary(), api.openTrips(), api.amCourier()]);
  const online = state?.mode === 'online' || state?.mode === 'trip';
  if (state?.mode === 'trip' && state.trip_id) return tripScreen(api, state.trip_id);
  const sellerOk = m.level === 'seller' || m.level === 'organisation';
  return `<div class="stack-lg" ${online ? 'data-refresh="6000"' : ''}>
    <div class="stack">${backLink('#/me')}<h1>${esc(t('driveTitle'))}</h1><p class="small muted">${esc(t('driveIntro'))}</p>
      ${courier ? `<p><span class="badge ok">${icon('shield')} ${esc(t('nekirTeam'))}</span></p><p class="small muted">${esc(t('nekirTeamHint'))}</p>` : ''}</div>
    ${sellerOk ? '' : `<div class="card flat stack"><p>${esc(t('needVerify'))}</p><a class="btn inline" href="#/verify">${esc(t('getVerified'))}</a></div>`}
    <div class="card banded stack">
      <div class="row between"><b>${online ? `<span class="badge ok">● ${esc(t('online'))}</span>` : `<span class="badge">${esc(t('offline'))}</span>`}</b>
        ${online ? `<button class="btn inline" data-action="go-offline">${esc(t('goOffline'))}</button>` : ''}</div>
      ${!online && vehicles.length ? `<form class="row" data-form="online">
          <select name="vehicle" aria-label="${esc(t('vehicle'))}">${vehicles.map(v => `<option value="${esc(v.id)}">${esc(v.plate)} · ${esc(t('vc_' + v.class))}</option>`).join('')}</select>
          <button class="btn primary inline" type="submit">${esc(t('goOnline'))}</button></form>` : ''}
      <div class="seg three small">
        <div class="center"><div class="price">${esc(summary.trips_today ?? 0)}</div><div class="muted">${esc(t('tripsToday'))}</div></div>
        <div class="center"><div class="price">${esc(birr(summary.fares_today ?? 0))}</div><div class="muted">${esc(t('earnedToday'))}</div></div>
        <div class="center"><div class="price">${esc(birr(summary.commission_owed ?? 0))}</div><div class="muted">${esc(t('commissionOwed'))}</div></div>
      </div>
    </div>
    ${online ? `<section class="stack"><h2 class="rubric">${esc(t('openRequests'))}</h2>${requests.length ? requests.map(r => `
      <div class="card stack">
        <div class="row between"><b>${ride(r.vehicle_class)} ${esc(t(r.kind === 'ride' ? 'kindRide' : 'kindParcel'))}${r.fleet === 'nekir' ? ` <span class="badge ok">${esc(t('nekirTeam'))}</span>` : ''}</b><span class="price">${esc(birr(r.fare))}</span></div>
        <p class="small">${esc(r.pickup_label || t('tripFrom'))} → ${esc(r.dropoff_label || t('tripTo'))}</p>
        <p class="small muted">${esc(r.away_km)} ${esc(t('km'))} ${esc(t('away'))} · ${esc(r.distance_km)} ${esc(t('km'))} · ${esc(t(r.payment === 'cash' ? 'payCash' : 'payMobile'))}${r.parcel_note ? ' · ' + esc(r.parcel_note) : ''}</p>
        <button class="btn primary" data-action="accept-trip" data-id="${esc(r.id)}">${esc(t('acceptTrip'))}</button>
      </div>`).join('') : empty(t('noRequests'))}</section>` : ''}
    <section class="stack"><h2 class="rubric">${esc(t('myVehicles'))}</h2>
      ${vehicles.map(v => `<div class="card flat row">${ride(v.class)}
        <span class="grow"><span class="plate">${esc(v.plate)}</span> <span class="small muted">${esc(t('vc_' + v.class))} · ${esc([v.color, v.make_model].filter(Boolean).join(' '))}</span></span></div>`).join('')}
      <details class="card flat" ${vehicles.length ? '' : 'open'}><summary>${esc(t('addVehicle'))}</summary>
        <form class="stack" style="margin-top:12px" data-form="vehicle">
          <label>${esc(t('vehicle'))}<select name="class">${['motorbike', 'bajaj', 'car', 'minivan', 'truck'].map(c => `<option value="${c}">${esc(t('vc_' + c))}</option>`).join('')}</select></label>
          <label>${esc(t('plate'))}<input name="plate" type="text" required minlength="3" maxlength="15" autocomplete="off"></label>
          <div class="seg"><label>${esc(t('makeModel'))}<input name="make_model" type="text" maxlength="40"></label>
            <label>${esc(t('color'))}<input name="color" type="text" maxlength="20"></label></div>
          <button class="btn primary" type="submit">${esc(t('send'))}</button>
        </form></details>
    </section>
  </div>`;
}

export const notFound = () => `<div class="stack">${backLink()}${empty(t('notFoundPage'), emptyCta('#/', t('goHome')), 'lost')}</div>`;

// ---------- router ----------
export async function render(path, q, api) {
  const [, name = '', arg = ''] = path.split('/');
  const sec = sectionOf(name);                              // a section an admin closed: visitors get a short note, admins still see it
  if (sec && sec !== 'rides' && !isOpen(sec) && !(await api.me().catch(() => null))?.admin) return { html: closedPage(sec), tab: 'home' };
  const inShop = (await cvRoute(name, arg, q, api)) ?? (await rolesRoute(name, arg, q, api, postCard)) ?? (await shopRoute(name, arg, q, api)) ??(await qateraRoute(name, arg, q, api)) ?? (await globalRoute(name, arg, q, api)) ?? (await estateRoute(name, arg, q, api)) ?? (await sitesRoute(name, arg, q, api));
  if (inShop) return inShop.html.includes('<!--signin-->') ? { ...inShop, html: inShop.html.replace('<!--signin-->', await signIn(api)) } : inShop;
  switch (name) {
    case '':        return { html: await home(api), tab: 'home' };
    case 'door':    return { html: await door(api, arg, q), tab: 'home' };
    case 'search':  return { html: await search(api, q), tab: 'home' };
    case 'post':    return { html: await post(api, arg), tab: 'home' };
    case 'new':     return { html: await newPost(api, q), tab: 'new' };
    case 'edit':    return { html: await editPost(api, arg), tab: 'me' };
    case 'inbox':   return { html: await inbox(api), tab: 'inbox' };
    case 'thread':  return { html: await thread(api, arg), tab: 'inbox' };
    case 'deals':   return { html: await deals(api), tab: 'deals' };
    case 'deal':    return { html: await deal(api, arg), tab: 'deals' };
    case 'prices':  return { html: await prices(api), tab: 'home' };
    case 'map':     return { html: await mapScreen(api, q), tab: 'map' };
    case 'go':      return { html: ridesOn() ? await goScreen(api, q) : ridesSoon(), tab: 'home' };
    case 'trip':    return { html: ridesOn() ? await tripScreen(api, arg) : ridesSoon(), tab: 'deals' };
    case 'drive':   return { html: ridesOn() ? await driveScreen(api) : ridesSoon(), tab: 'me' };
    case 'place':   return { html: await placeForm(api), tab: 'map' };
    case 'me':      return { html: await me(api), tab: 'me' };
    case 'lesson':  return { html: await lessonScreen(api, arg, q.l), tab: 'home' };
    case 'day':     return { html: await dayScreen(api, q), tab: 'home' };
    case 'lessons': return { html: await lessonEditor(api, arg), tab: 'home' };
    case 'foryou':  return { html: await forYouScreen(api, postCard, region()), tab: 'home' };
    case 'saved':   return { html: await savedScreen(api), tab: 'saved' };
    case 'privacy': return { html: privacyScreen(), tab: 'me' };      // terms and privacy (privacy.js)
    case 'learning': return { html: await myLearning(api), tab: 'me' };      // courses and books in progress (learn.js)
    case 'page':    return { html: await page(api, arg), tab: 'me' };
    case 'verify':  return { html: await verify(api), tab: 'me' };
    case 'admin': {                                         // for anyone else there is no such page
      const m = await api.me();
      return { html: !m ? await signIn(api) : m.admin ? await (await import('./admin.js?v=b731c2e4cc')).adminScreen(api, arg, q) : notFound(), tab: 'me' };
    }
    case 'credits': return { html: (await import('./credits.js?v=b731c2e4cc')).creditsScreen(), tab: 'home' };
    case 'tg':      return { html: tgScreen(arg, q) ?? notFound(), tab: 'home' };      // the forms the Telegram bot opens (jobs.js)
    case 'signin': case 'welcome': case 'account': return { html: await authRoutes[name](api, q), tab: 'me' };
    default:        return { html: notFound(), tab: 'home' };
  }
}


