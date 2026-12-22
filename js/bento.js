// "Nekir services" on the home page (2026-12-22): Qatera, Global Sales, Real Estate and Websites as photo tiles under
// the latest listings, so they are not only behind the Services tab and in the footer. Each tile says one true thing
// from its own data (how many agents, open requests, plots, live sites), and Qatera shows its next trucks filling up.
import { esc, birr, getLang } from './i18n.js?v=82fac1b334';
import { icon } from './icons.js?v=82fac1b334';
import { photo } from './pics.js?v=82fac1b334';
import { Q } from './qatera-text.js?v=82fac1b334';
import { G } from './global-text.js?v=82fac1b334';
import { R } from './estate-text.js?v=82fac1b334';
import { W } from './sites-text.js?v=82fac1b334';
import { cityName } from './qatera-core.js?v=82fac1b334';

const S = {
  head: ['የነኪር አገልግሎቶች', 'Nekir services'],
  sub: ['ከመግዛትና ከመሸጥ በላይ፦ ዕቃ መላክ፣ ከውጭ ማስመጣት፣ በጋራ መገንባት እና ድረ-ገጽ።', 'More than buying and selling: send goods, bring things from abroad, build together, get a website.'],
  agents: [n => n === 1 ? 'በ1 ከተማ ወኪል አለ' : `በ${n} ከተሞች ወኪል አለ`, n => n === 1 ? 'An agent in 1 city' : `Agents in ${n} cities`],
  bids: [n => n === 1 ? '1 ጥያቄ ለጨረታ ክፍት ነው' : `${n} ጥያቄዎች ለጨረታ ክፍት ናቸው`, n => n === 1 ? '1 request open for bids' : `${n} requests open for bids`],
  plots: [n => n === 1 ? '1 ቦታ ሰዎችን እየሰበሰበ ነው' : `${n} ቦታዎች ሰዎችን እየሰበሰቡ ነው`, n => n === 1 ? '1 plot gathering people' : `${n} plots gathering people`],
  live: [n => n === 1 ? '1 ድረ-ገጽ ሥራ ላይ ነው' : `${n} ድረ-ገጾች ሥራ ላይ ናቸው`, n => n === 1 ? '1 site live' : `${n} sites live`],
  prices: ['የዛሬ ዋጋዎች', "Today's prices"],
  pricesSub: ['ከገበያው የተሰበሰቡ', 'Gathered from the market'],
};
const L = k => S[k][getLang() === 'en' ? 1 : 0];

// the photo behind a service page's opening band: the same picture as its tile on the home page
export const heroPic = name => photo(name, { large: true, eager: true, cls: 'qt-hero-pic' });

// A fill bar with a small truck at the end of what is loaded; it drives there when the bar comes into view (motion.js).
export const rideBar = (pct, label, moving = false) => {
  const p = Math.max(0, Math.min(100, Number(pct) || 0));
  return `<span class="qt-bar ride"${moving ? ' data-moving' : ''} role="img" aria-label="${esc(label)}" style="--p:${p}%;--f:${p / 100}"><i></i><span class="lane" aria-hidden="true"><span class="truck">${icon('truck')}</span></span></span>`;
};

const tile = (href, pic, cls, eyebrow, title, line, extra = '') =>
  `<a class="bento-tile ${cls}" href="${href}">${photo(pic, { large: cls.includes('big') })}<span class="bento-t">${eyebrow ? `<small class="bento-k"><span class="live-dot"></span>${esc(eyebrow)}</small>` : ''}<b>${esc(title)}</b><span class="bento-line">${esc(line)}</span></span>${extra}<span class="bento-go" aria-hidden="true">${icon('arrow')}</span></a>`;

const count = (k, n) => n > 0 ? S[k][getLang() === 'en' ? 1 : 0](n) : '';

export async function servicesBento(api, prices = []) {
  const none = () => null;
  const [qt, gl, es, sw] = await Promise.all([api.qtHome?.().catch(none), api.glHome?.().catch(none), api.esHome?.().catch(none), api.swHome?.().catch(none)]);
  const lang = getLang(), tiles = [];
  if (qt) {
    const cities = new Set((qt.agents ?? []).map(a => a.city)).size;
    const runs = (qt.departures ?? []).slice(0, 3).map(d => `<span class="bento-run"><span class="bento-route">${esc(cityName(d.from_city, lang))} → ${esc(cityName(d.to_city, lang))}</span>${rideBar(d.pct, `${d.pct}% ${Q('full')}`, d.status === 'moving')}<small>${Number(d.pct)}%</small></span>`).join('');
    tiles.push(tile('#/qatera', 'isuzu', 'big', count('agents', cities), Q('name'), Q('homeLine'), runs ? `<span class="bento-runs">${runs}</span>` : ''));
  }
  if (gl) tiles.push(tile('#/global', 'samsung-a14', '', count('bids', gl.board?.length ?? 0), G('name'), G('homeLine')));
  if (es) tiles.push(tile('#/estate', 'masonry', '', count('plots', es.open?.length ?? 0), R('name'), R('homeLine')));
  if (sw) tiles.push(tile('#/sites', 'office', '', count('live', sw.done ?? 0), W('name'), W('homeLine')));
  if (!tiles.length) return '';
  if (prices.length) tiles.push(`<a class="bento-tile bento-prices" href="#/prices"><span class="bento-t"><small class="bento-k">${icon('bank')}${esc(L('pricesSub'))}</small><b>${esc(L('prices'))}</b>
    <span class="bento-ticker">${prices.slice(0, 3).map(r => `<span><span>${esc(r.item)}</span><b>${esc(birr(r.latest_price))}</b></span>`).join('')}</span></span><span class="bento-go" aria-hidden="true">${icon('arrow')}</span></a>`);
  return `<section class="nk-more" aria-labelledby="nk-more-h"><div class="section-head"><h2 id="nk-more-h">${esc(L('head'))}</h2></div><p class="bento-sub">${esc(L('sub'))}</p>
    <div class="bento" data-n="${tiles.length}">${tiles.join('')}</div></section>`;
}
