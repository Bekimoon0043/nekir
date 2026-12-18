import { DOORS } from './categories.js?v=4207e792af';
import { pick, esc } from './i18n.js?v=4207e792af';
import { icon } from './icons.js?v=4207e792af';
import { getLang, t } from './i18n.js?v=4207e792af';

const shapes = {
  cart: 'M1 2h4l1 2h17l-3 11H7L4 4H1zM8 16h12v2H8z M11 21a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M20 21a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  shop: 'M4 2h16l3 6q0 2-2 3v11H3V11Q1 10 1 8zM6 4 4 8q2 4 4 0l1-4zM15 4l1 4q2 4 4 0l-2-4zM5 13v6h6v-6zM14 20h5v-5a2.5 2.5 0 0 0-5 0z',
  work: 'M8 5V4q0-2 2-2h4q2 0 2 2v1h5q2 0 2 2v3l-9 2v-1h-4v1l-9-2V7q0-2 2-2zM10 5h4V4h-4zM1 12l9 2v1h4v-1l9-2v7q0 2-2 2H3q-2 0-2-2z',
  car: 'M2 10 5 4q.5-1 2-1h10q1.5 0 2 1l3 6 1 2v6h-2v3h-4v-3H7v3H3v-3H1v-6zM5 9h14l-2-4H7zM7 14a1.7 1.7 0 1 0-3.4 0 1.7 1.7 0 1 0 3.4 0 M20 14a1.7 1.7 0 1 0-3.4 0 1.7 1.7 0 1 0 3.4 0',
  pin: 'M12 23 5 12a8 8 0 1 1 14 0zM15.5 9a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
  people: 'M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 22v-3a7 7 0 0 1 14 0v3zM7 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M23 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M0 19v-2q0-6 7-5-4 3-3 7zM24 19v-2q0-6-7-5 4 3 3 7z',
  pencil: 'M2 17 17 2l5 5L7 22H2zM6 16l2 2 10-10-2-2z'
};
const symbol = name => shapes[name] ? `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="${shapes[name]}"/></svg>` : icon(name);

function destinations() {
  const en = getLang() === 'en';
  return [
    ['door/market','marketNav','cart',en ? 'Shop now' : 'ይግዙ'],
    ['shops','shopsTitle','shop',en ? 'Explore' : 'ያስሱ'],
    ['door/work','workNav','work',en ? 'Find jobs' : 'ሥራ ያግኙ'],
    ['go','ridesNav','car',en ? 'Travel safely' : 'በደህና ይጓዙ'],
    ['map','qMap','pin',en ? 'Discover' : 'ይፈልጉ'],
    ['qatera','qateraNav','star',en ? 'Ask &amp; get help' : 'እርዳታ ያግኙ']
  ];
}

export function welcome() {
  const en = getLang() === 'en';
  const compact = globalThis.matchMedia?.('(max-width: 600px)').matches;
  const shortcuts = destinations();
  const benefits = [
    ['shield', en ? 'Verified with Nekir' : 'በNekir የተረጋገጠ', en ? 'Shop with Confidence' : 'በመተማመን ይግዙ'],
    ['truck', en ? 'Fast Delivery' : 'ፈጣን ማድረስ', en ? 'Across Ethiopia' : 'በመላ ኢትዮጵያ'],
    ['people', en ? 'Trusted Community' : 'ታማኝ ማኅበረሰብ', en ? 'Together We Grow' : 'በጋራ እናድጋለን'],
    ['star', en ? 'Top Rated Sellers' : 'ተመራጭ ሻጮች', en ? 'Buy Better' : 'የተሻለ ይግዙ']
  ];
  return `  <div class="nk-art" role="img" aria-label="Nekir · Buy · Sell · Grow"></div>
  <div class="nk-copy"><h1>${en ? 'Your Trusted Ethiopian Marketplace' : 'የሚያምኑት የኢትዮጵያ ገበያ'}</h1>
  <p>${en ? 'Goods, jobs and services in one place.<br>Every seller is verified with Nekir.' : t('heroSub')}</p></div>
  <nav class="nk-tiles" aria-label="${t('sections')}">${shortcuts.map(([path,key,name,hint]) => `<a href="#/${path}">${symbol(name)}<b>${t(key)}</b><span>${hint}</span></a>`).join('')}</nav>
  <form class="nk-search" data-form="search" role="search">${icon('search')}<input type="search" name="q" maxlength="80" required aria-label="${t('search')}" placeholder="${compact ? (en ? 'Search Nekir...' : 'ነኪር ላይ ይፈልጉ…') : en ? 'Search for products, services or shops...' : t('searchPh')}"><button type="submit">${t('search')}</button></form>
  <div class="nk-benefits">${benefits.map(([name,label,sub]) => `<div>${symbol(name)}<span><b>${label}</b>${sub}</span></div>`).join('')}</div>`;
}


export function navigation() {
  const shortcuts = destinations();
  const link = (path,label) => `<a href="#/${path}">${esc(label)}</a>`;
  const menu = (label,items) => `<details><summary>${label}</summary><div>${items}</div></details>`;
  const rides = menu(t('ridesNav'),link('go?kind=ride',t('qRide'))+link('go?kind=parcel',t('qSend')));
  const sections = DOORS.map(d=>link('door/'+d.id,pick(d))).join('')+
    link('shops',t('shopsTitle'))+link('qatera',t('qateraNav'))+link('global',t('globalNav'))+
    link('go',t('ridesNav'))+link('map',t('qMap'))+link('myshop',t('openShop'))+link('prices',t('priceBoard'))+link('saved',t('saved'));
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
    <a class="nk-pill" href="#/new">${symbol('pencil')}${t('post')}</a>
  </nav>`;
}
