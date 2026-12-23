// The home page footer (2026-12-22, the owner did not like the long plain lists): a closing line with the three things
// to do, the three promises that make Nekir safe, the links in four named groups, and today's Ethiopian date.
// Everything stays open (the owner asked on 2026-12-22 for no "More about Nekir" fold).
import { esc, getLang, pick, t } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { DOORS } from './categories.js?v=b731c2e4cc';
import { toEthiopian, formatEth } from './calendar.js?v=b731c2e4cc';
import { accent } from './welcome.js?v=b731c2e4cc';
import { W as shopT } from './shop-text.js?v=b731c2e4cc';
import { Q as qT } from './qatera-text.js?v=b731c2e4cc';
import { G as gT } from './global-text.js?v=b731c2e4cc';
import { R as esT } from './estate-text.js?v=b731c2e4cc';
import { W as swT } from './sites-text.js?v=b731c2e4cc';
import { Y as fyT } from './foryou.js?v=b731c2e4cc';

const S = {
  buy: ['ግዢ እና ሽያጭ', 'Buy and sell'], work: ['ሥራ እና አገልግሎት', 'Work and services'], nekir: ['የነኪር አገልግሎቶች', 'Nekir services'],
  church: ['ቤተ ክርስቲያን እና ቦታዎች', 'Church and places'], top: ['ወደ ላይ', 'Back to top'], todayIs: ['ዛሬ', 'Today is'],
};
const L = k => S[k][getLang() === 'en' ? 1 : 0];
const door = id => { const d = DOORS.find(x => x.id === id); return d ? [`#/door/${id}`, pick(d)] : null; };
const group = (title, links) => {
  const list = links.filter(Boolean);
  return list.length ? `<nav class="nf-group" aria-label="${esc(title)}"><b class="nf-h">${esc(title)}</b>${list.map(([href, label, ic]) => `<a href="${href}">${ic ? icon(ic) : ''}<span>${esc(label)}</span></a>`).join('')}</nav>` : '';
};

export function footer(api, { now = new Date(), rides = false } = {}) {
  const e = toEthiopian(now), bot = globalThis.NEKIR_CONFIG?.botUsername ?? 'Nekir_market_bot';
  return `<footer class="foot nf">
    <div class="nf-in">
      <div class="nf-top">
        <div class="nf-say"><span class="nk-logo" role="img" aria-label="Nekir"><span></span></span><p class="nf-line" lang="am">${accent(t('heroTitle'))}</p><p class="nf-tag">${esc(t('tagline'))}</p></div>
        <div class="nf-acts"><a class="btn nf-main" href="#/new">${icon('plus')}${esc(t('postAd'))}</a><a class="btn nf-ghost" href="#/myshop">${icon('shop')}${esc(shopT('openYours'))}</a>
          <a class="btn nf-ghost" href="https://t.me/${esc(bot)}" target="_blank" rel="noopener">${icon('send')}Telegram</a></div>
      </div>
      <ul class="nf-trust">${[['shield', 1], ['bank', 2], ['star', 3]].map(([ic, n]) => `<li><span class="nf-ti">${icon(ic)}</span><span><b>${esc(t('trust' + n))}</b><small>${esc(t('trust' + n + 'Sub'))}</small></span></li>`).join('')}</ul>
      <div class="nf-links">
        ${group(L('buy'), [door('market'), ['#/shops', shopT('shops')], ['#/myshop', shopT('openYours')], ['#/prices', t('priceBoard')], ['#/foryou', fyT('title')]])}
        ${group(L('work'), [door('work'), door('services'), door('supply'), door('tender'), door('learn'), ...(rides ? [['#/drive', t('driverMode')]] : [])])}
        ${group(L('nekir'), [api.qtHome && ['#/qatera', qT('name'), 'truck'], api.glHome && ['#/global', gT('name'), 'globe'], api.esHome && ['#/estate', esT('name'), 'home'], api.swHome && ['#/sites', swT('name'), 'laptop']])}
        ${group(L('church'), [['#/day', t('today')], door('places'), ['#/map', t('qMap')]])}
      </div>
      <div class="nf-bottom"><span>© ${now.getFullYear()} Nekir</span><span class="nf-date">${esc(L('todayIs'))} ${esc(formatEth(e, e.wd, getLang()))}</span><a href="#/privacy">${esc(getLang() === 'en' ? 'Terms and privacy' : 'ደንቦች እና የግል መረጃ')}</a><a href="#/credits">${esc(t('credits'))}</a>
        <button class="nf-up" type="button" data-action="to-top">${esc(L('top'))} <span aria-hidden="true">↑</span></button></div>
    </div>
  </footer>`;
}
