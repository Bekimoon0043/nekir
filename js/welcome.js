import { DOORS } from './categories.js?v=1c5a8a1634';
import { pick, esc } from './i18n.js?v=1c5a8a1634';
import { icon } from './icons.js?v=1c5a8a1634';
import { getLang, t } from './i18n.js?v=1c5a8a1634';

function destinations() {
  const en = getLang() === 'en';
  return [
    ['door/market','marketNav','bag',en ? 'Shop now' : 'ይግዙ'],
    ['shops','shopsTitle','shop',en ? 'Browse shops' : 'ያስሱ'],
    ['door/work','workNav','work',en ? 'Find jobs' : 'ሥራ ያግኙ'],
    ['go','ridesNav','car',globalThis.NEKIR_CONFIG?.rides === true ? (en ? 'Ride &amp; send' : 'በደህና ይጓዙ') : t('soonTag')],
    ['map','qMap','pin',en ? 'Discover' : 'ይፈልጉ'],
    ['qatera','qateraNav','truck',en ? 'Send goods' : 'ዕቃ ይላኩ']
  ];
}

function shortcuts() {
  return `<nav class="nk-tiles" aria-label="${t('sections')}">${destinations().map(([path,key,name,hint]) =>
    `<a href="#/${path}"><span>${icon(name)}</span><b>${t(key)}</b><small>${hint}</small></a>`).join('')}</nav>`;
}

export function navigation() {
  const shortcuts = destinations();
  const link = (path,label) => `<a href="#/${path}">${esc(label)}</a>`;
  const menu = (label,items) => `<details><summary>${label}</summary><div>${items}</div></details>`;
  const rides = menu(t('ridesNav'),link('go?kind=ride',t('qRide'))+link('go?kind=parcel',t('qSend')));
  const sections = DOORS.map(d=>link('door/'+d.id,pick(d))).join('')+
    link('shops',t('shopsTitle'))+link('qatera',t('qateraNav'))+link('global',t('globalNav'))+link('estate',t('estateNav'))+link('sites',t('sitesNav'))+
    link('go?kind=ride',t('qRide'))+link('go?kind=parcel',t('qSend'))+link('map',t('qMap'))+link('myshop',t('openShop'))+link('prices',t('priceBoard'))+link('saved',t('saved'));
  const links = [...shortcuts.slice(0,3),shortcuts[5],['global','globalNav'],shortcuts[3],shortcuts[4]];
  return `<nav class="nk-nav" aria-label="${t('home')}">
    <a class="nk-logo" href="#/" aria-label="Nekir"><span></span></a>
    <div class="nk-links">
      <a class="nk-pill" href="#/">${icon('home')}${t('home')}</a>
      ${menu('<span>'+t('sections')+'</span>'+icon('menu'),sections)}
      ${links.map(([path,key]) => path === 'go' ? rides : link(path,t(key))).join('')}
    </div>
    <button id="find-btn" data-action="find" aria-label="${t('search')}">${icon('search')}</button>
    <a href="#/inbox" aria-label="${t('inbox')}"><svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M3 18q3-3 3-9a6 6 0 1 1 12 0q0 6 3 9zM10 20q2 3 4 0M12 2v1"/></svg></a>
    <a class="nk-user" href="#/me" aria-label="${t('me')}">${icon('user')}</a>
    <a class="nk-pill" href="#/new">${icon('plus')}${t('postAd')}</a>
  </nav>`;
}

export const accent = text => esc(text).replace(/\*(.+?)\*/, '<em>$1</em>');
export const REGIONS = [['Addis Ababa', 'አዲስ አበባ'], ['Adama', 'አዳማ'], ['Bahir Dar', 'ባሕር ዳር'], ['Gondar', 'ጎንደር'], ['Hawassa', 'ሐዋሳ'], ['Mekelle', 'መቀሌ'], ['Dire Dawa', 'ድሬዳዋ'], ['Jimma', 'ጅማ'], ['Dessie', 'ደሴ'], ['Lalibela', 'ላሊበላ'], ['Axum', 'አክሱም']];

export function welcome(city = '') {
  const en = getLang() === 'en';
  return `<section class="bazaar">
      <div class="landscape"></div>
      <div class="intro">
        <div class="eyebrow">${icon('shield')}${en ? 'Verified with Nekir' : 'በNekir የተረጋገጠ'}</div>
        <h1 lang="am">${accent(t('heroTitle'))}</h1>
        <p>${en ? 'Buy, sell and find work across Ethiopia.' : 'እቃ፣ ሥራ እና ሱቅ በአንድ ቦታ።'}</p>
        <form class="find-box" role="search" data-form="search">
          ${icon('search')}<input type="search" name="q" required maxlength="80" aria-label="${t('search')}" placeholder="${en ? 'Search Nekir…' : 'ምን ይፈልጋሉ?'}">
          <label class="region-wrap">${icon('pin')}<select class="region" data-region aria-label="${esc(t('region'))}"><option value="">${esc(t('allEthiopia'))}</option>${REGIONS.map(([v, am]) => `<option value="${esc(v)}" ${v === city ? 'selected' : ''}>${esc(en ? v : am)}</option>`).join('')}</select></label>
          <button type="submit">${icon('search')}<b>${t('search')}</b></button>
        </form>
      </div>
    </section>
    ${shortcuts()}`;
}

