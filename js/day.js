// "Today in the Church": the home-page banner and the #/day screen.
// Both return HTML strings and touch no DOM, so they can be tested in Node. Everything goes through esc().
import { dayCard } from './saints.js?v=84ba8b5f84';
import { formatEth, nextFeast, MONTHS_AM, MONTHS_EN } from './calendar.js?v=84ba8b5f84';
import { esc, pick, getLang } from './i18n.js?v=84ba8b5f84';
import { MARK } from './icons.js?v=84ba8b5f84';

const L = {
  title:     ['ዛሬ በቤተ ክርስቲያን', 'Today in the Church'],
  thisDay:   ['በዚህ ቀን', 'On this day'],
  remember:  ['የዕለቱ መታሰቢያ', 'Remembered today'],
  feasts:    ['የዕለቱ በዓላት', 'Feasts of the day'],
  saints:    ['የዕለቱ መታሰቢያዎች', 'Commemorations of the day'],
  quote:     ['የዕለቱ ቃል', 'Word of the day'],
  fast:      ['የጾም ቀን', 'Fast day'],
  noFast:    ['የጾም ቀን አይደለም', 'Not a fast day'],
  next:      ['ቀጣይ በዓል', 'Next feast'],
  inDays:    ['ቀን ቀረው', 'days to go'],
  tomorrow:  ['ነገ', 'tomorrow'],
  readMore:  ['ተጨማሪ ያንብቡ', 'Read more'],
  prev:      ['የቀደመው ቀን', 'Previous day'],
  nextDay:   ['የሚቀጥለው ቀን', 'Next day'],
  today:     ['ወደ ዛሬ', 'Back to today'],
  back:      ['ተመለስ', 'Back'],
  annual:    ['ዓመታዊ', 'Annual'],
  monthly:   ['ወርኃዊ', 'Monthly'],
  season:    ['ወቅት', 'Season'],
  review:    ['በመረጋገጥ ላይ', 'Under review'],
  more:      ['ተጨማሪ', 'more'],
  note:      ['ይህ የቀን መቁጠሪያና የቅዱሳን ዝርዝር በካህናት እየተገመገመ ነው። የደብርዎ ሥርዓት ሊለይ ይችላል፤ እባክዎ ካህንዎን ይጠይቁ።',
              'This calendar and list of commemorations is still being reviewed by clergy. Your parish may keep some days differently, so please check with your priest.'],
};
const say = k => L[k][getLang() === 'en' ? 1 : 0];
const about = o => (getLang() === 'en' ? (o.about_en ?? o.about_am) : (o.about_am ?? o.about_en)) ?? '';

const GREG_AM = ['ጃንዩወሪ', 'ፌብሩወሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'];
const GREG_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const gregLine = d => (getLang() === 'en'
  ? `${d.getDate()} ${GREG_EN[d.getMonth()]} ${d.getFullYear()}`
  : `${GREG_AM[d.getMonth()]} ${d.getDate()}፣ ${d.getFullYear()}`);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

// Cut long text at a word boundary (counting characters, not bytes — Ethiopic is multi-byte).
export function clip(text, max = 90) {
  const chars = Array.from(String(text ?? ''));
  if (chars.length <= max) return chars.join('');
  const cut = chars.slice(0, max).join('');
  const sp = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf('፣'), cut.lastIndexOf('፤'));
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s፣፤,;:]+$/, '') + '…';
}

// ---------- home banner ----------
export const dayTitle = () => say('title');
export function dayBanner(now = new Date()) {
  const c = dayCard(now);
  const extra = c.feasts.length + c.saints.length - 1;
  const lead = c.main ? pick(c.main) : '';
  return `<a class="card banded day-banner" href="#/day" aria-label="${esc(say('title'))}: ${esc(lead)}">
    <span class="day-top">${MARK}<span class="day-date">${esc(formatEth(c.eth, c.wd, getLang()))}</span></span>
    ${c.main ? `<span class="day-main"><span class="day-label">${esc(say('remember'))}</span>
      <b>${esc(lead)}</b>${extra > 0 ? ` <span class="day-plus">+${esc(extra)} ${esc(say('more'))}</span>` : ''}</span>` : ''}
    ${c.fast ? `<span class="feast-chip fast">${esc(say('fast'))} · ${esc(pick(c.fast))}</span>` : ''}
    <span class="day-quote">“${esc(clip(pick(c.quote)))}”</span>
    <span class="day-more">${esc(say('readMore'))} →</span>
  </a>`;
}

// The first thing on the home page: today's date, who the Church remembers, the fast and the next feast.
export function todayCard(now = new Date()) {
  const c = dayCard(now), nf = nextFeast(now), lead = c.main ? pick(c.main) : '';
  const soon = nf ? (nf.days === 1 ? say('tomorrow') : `${nf.days} ${say('inDays')}`) : '';
  return `<section class="today-card" aria-label="${esc(say('title'))}">
    <a class="tc-link" href="#/day" aria-label="${esc(say('title'))} — ${esc(say('readMore'))}"></a>
    <div class="tc-head">${MARK}<span><b class="tc-label">${esc(say('title'))}</b><span class="tc-date">${esc(formatEth(c.eth, c.wd, getLang()))}</span></span></div>
    <div class="tc-main">${c.main ? `<span class="tc-kicker">${esc(say('remember'))}</span><b class="tc-saint">${esc(lead)}</b>` : ''}
      <q class="tc-quote">${esc(clip(pick(c.quote), 110))}</q></div>
    <div class="tc-chips">${c.fast ? `<span class="tc-chip fast">${esc(say('fast'))} · ${esc(pick(c.fast))}</span>` : `<span class="tc-chip">${esc(say('noFast'))}</span>`}
      ${nf ? `<span class="tc-chip feast">${esc(say('next'))}: ${esc(pick(nf))} · ${esc(soon)}</span>` : ''}</div>
    <span class="tc-more" aria-hidden="true"><b class="tc-more-t">${esc(say('readMore'))}</b> <span>→</span></span>
  </section>`;
}

// ---------- #/day screen ----------
const entry = (o, kind) => `<article class="card flat day-entry">
    <div class="row between wrap"><h3>${esc(pick(o))}</h3>
      <span class="row wrap day-tags">${kind ? `<span class="badge">${esc(say(kind))}</span>` : ''}${o.verify ? `<span class="badge warn">${esc(say('review'))}</span>` : ''}</span></div>
    ${about(o) ? `<p>${esc(about(o))}</p>` : ''}
  </article>`;

export async function dayScreen(api, q = {}) {
  const now = new Date();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(q?.d ?? ''));
  let date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1901 || date.getFullYear() > 2098) date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const isToday = iso(date) === iso(now);
  const c = dayCard(date), nf = nextFeast(date);
  const months = getLang() === 'en' ? MONTHS_EN : MONTHS_AM;
  const nfWhen = nf ? (nf.days === 1 ? say('tomorrow') : `${nf.days} ${say('inDays')}`) : '';
  return `<div class="stack-lg day-screen">
    <a class="small muted" href="#/">← ${esc(say('back'))}</a>
    <header class="card banded day-head">
      <p class="day-label">${esc(isToday ? say('title') : say('thisDay'))}</p>
      <h1>${esc(formatEth(c.eth, c.wd, getLang()))}</h1>
      <p class="small muted">${esc(gregLine(date))}</p>
      <div class="row wrap">
        ${c.fast ? `<span class="feast-chip fast">${esc(say('fast'))} · ${esc(pick(c.fast))}</span>` : `<span class="feast-chip">${esc(say('noFast'))}</span>`}
        ${c.feasts.map(x => `<span class="feast-chip">✦ ${esc(pick(x))}</span>`).join('')}
      </div>
      ${c.fast && about(c.fast) ? `<p class="small day-fast-note">${esc(about(c.fast))}</p>` : ''}
    </header>
    <nav class="row between day-nav" aria-label="${esc(say('title'))}">
      <a class="btn ghost inline" href="#/day?d=${iso(shift(date, -1))}">← ${esc(say('prev'))}</a>
      ${isToday ? '' : `<a class="btn ghost inline" href="#/day">${esc(say('today'))}</a>`}
      <a class="btn ghost inline" href="#/day?d=${iso(shift(date, 1))}">${esc(say('nextDay'))} →</a>
    </nav>
    ${c.feasts.length ? `<section class="stack"><h2 class="rubric">${esc(say('feasts'))}</h2>${c.feasts.map(x => entry(x)).join('')}</section>` : ''}
    <section class="stack"><h2 class="rubric">${esc(say('saints'))}</h2>${c.saints.map(x => entry(x, x.kind)).join('')}</section>
    <section class="stack"><h2 class="rubric">${esc(say('quote'))}</h2>
      <figure class="card day-quote-card"><blockquote>${esc(pick(c.quote))}</blockquote>
        <figcaption>${esc(getLang() === 'en' ? c.quote.ref_en : c.quote.ref_am)}${c.quote.verify ? ` · ${esc(say('review'))}` : ''}</figcaption></figure>
    </section>
    ${nf ? `<section class="stack"><h2 class="rubric">${esc(say('next'))}</h2>
      <div class="card flat row between wrap"><b>${esc(pick(nf))}</b><span class="small muted">${esc(months[nf.eth.m - 1])} ${esc(nf.eth.d)} · ${esc(nfWhen)}</span></div></section>` : ''}
    <p class="banner day-note">${esc(say('note'))}</p>
  </div>`;
}
