// "Today in the Church": the home-page banner and the #/day screen.
// Both return HTML strings and touch no DOM, so they can be tested in Node. Everything goes through esc().
import { dayCard, saintsFor } from './saints.js?v=b731c2e4cc';
import { formatEth, nextFeast, dayInfo, fastSpan, toEthiopian, ethToDate, ethMonthLength, MONTHS_AM, MONTHS_EN, DAYS_AM, DAYS_EN } from './calendar.js?v=b731c2e4cc';
import { esc, pick, getLang } from './i18n.js?v=b731c2e4cc';
import { MARK } from './icons.js?v=b731c2e4cc';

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
  share:     ['አጋራ', 'Share'],
  month:     ['የወሩ መቁጠሪያ', 'Month calendar'],
  prevMonth: ['ያለፈው ወር', 'Previous month'],
  nextMonth: ['የሚቀጥለው ወር', 'Next month'],
  thisMonth: ['ወደዚህ ወር', 'This month'],
  dayView:   ['የዛሬው ቀን', 'Today'],
  legend:    ['ምልክቶች', 'Key'],
  lgFast:    ['የጾም ቀን', 'Fast day'],
  lgFeast:   ['በዓል', 'Feast'],
  lgToday:   ['ዛሬ', 'Today'],
  inMonth:   ['በዚህ ወር', 'In this month'],
  fastsIn:   ['ጾሞች', 'Fasts'],
  feastsIn:  ['በዓላት', 'Feasts'],
  annualIn:  ['ዓመታዊ መታሰቢያዎች', 'Annual commemorations'],
  monthlyIn: ['ወርኃዊ መታሰቢያዎች (በየወሩ የሚታሰቡ)', 'Monthly commemorations (kept every month)'],
  wedFri:    ['ረቡዕ እና ዓርብ፦ {list}', 'Wednesdays and Fridays: {list}'],
  noFastIn:  ['በዚህ ወር የጾም ቀን የለም።', 'No fast days this month.'],
  noFeastIn: ['በዚህ ወር ከታላላቅ በዓላት አንዱም የለም።', 'None of the great feasts falls in this month.'],
  ics:       ['የሚቀጥሉትን በዓላት ወደ ቀን መቁጠሪያዎ ያስገቡ (.ics)', 'Add the coming feasts to your calendar (.ics)'],
  icsHint:   ['ፋይሉን በስልክዎ ወይም በኮምፒውተርዎ የቀን መቁጠሪያ ይክፈቱት። በTelegram ውስጥ ካልወረደ በአሳሽ ይክፈቱ።', 'Open the file with your phone or computer calendar. If it does not download inside Telegram, open Nekir in a browser.'],
  icsNote:   ['ከNekir «ዛሬ በቤተ ክርስቲያን»። ቀኑ በደብርዎ ሊለይ ይችላል።', 'From Nekir, Today in the Church. Your parish may keep the day differently.'],
  guide:     ['ስለ ዛሬው ጾም', 'About today\'s fast'],
  kept:      ['በጾም ቀን የጾም ምግብ ይበላል፤ ይኸውም ሥጋ፣ ወተት፣ ቅቤ፣ እንቁላል የሌለበት ምግብ ነው።', 'On a fast day the faithful eat fasting food, that is food without meat, milk, butter or eggs.'],
  hours:     ['እስከ ስንት ሰዓት ምግብ እንደማይበላ እና ለሕሙማን፣ ለነፍሰ ጡሮች፣ ለሕፃናትና ለአረጋውያን ያለው ልዩነት እንደ ጾሙና እንደ ሰው ይለያያል፤ ካህንዎን ወይም የንስሐ አባትዎን ይጠይቁ።',
              'How long to go without food each day, and what applies to the sick, to pregnant women, to children and to the elderly, differs by fast and by person. Ask your priest or confessor.'],
  oneDay:    ['ይህ የአንድ ቀን ጾም ነው።', 'This fast is kept for this one day.'],
  runs:      ['ይህ ጾም ከ{a} እስከ {b} ይቆያል ({n} ቀናት)።', 'This fast runs from {a} to {b} ({n} days).'],
  left:      ['ዛሬን ጨምሮ {n} ቀናት ቀርተዋል።', '{n} days left, counting today.'],
  lastDay:   ['ዛሬ የጾሙ የመጨረሻ ቀን ነው።', 'Today is the last day of this fast.'],
  then:      ['በማግስቱ፦ {f}', 'The day after: {f}'],
  fastFood:  ['በአቅራቢያ ያሉ የጾም ምግብ ቤቶች', 'Fasting food nearby'],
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

// ---------- shared pieces ----------
const GREG_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ethShort = (e, months = getLang() === 'en' ? MONTHS_EN : MONTHS_AM) => `${months[e.m - 1]} ${e.d}`;
const ethYear = y => (getLang() === 'en' ? `${y} E.C.` : `${y} ዓ.ም.`);
const fill = (k, v = {}) => say(k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ''));
const lineFor = d => `${ethShort(toEthiopian(d))} (${gregLine(d)})`;

// The text the Share button sends (the app adds the link): date, who is remembered, the fast.
export function shareTextFor(date = new Date()) {
  const c = dayCard(date);
  const parts = [formatEth(c.eth, c.wd, getLang())];
  if (c.main) parts.push(pick(c.main));
  if (c.fast) parts.push(`${say('fast')}: ${pick(c.fast)}`);
  return `${say('title')} — ${parts.join(' · ')}`;
}

// ---------- calendar file (.ics) for the coming feasts ----------
const icsEsc = v => String(v ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Fold lines at 75 bytes (RFC 5545) without cutting a multi-byte character in half.
export function icsFold(line) {
  const enc = new TextEncoder(), out = [];
  let cur = '', bytes = 0, limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (bytes + n > limit) { out.push(cur); cur = ' '; bytes = 1; limit = 75; }
    cur += ch; bytes += n;
  }
  out.push(cur);
  return out.join('\r\n');
}
const ymd = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
// The feasts in the next `days` days after `from` (calendar.js dayInfo), as [{ date, am, en }].
export function comingFeasts(from = new Date(), days = 366) {
  const out = [];
  for (let i = 1; i <= days; i++) {
    const d = shift(from, i);
    for (const f of dayInfo(d).feasts) out.push({ date: d, am: f.am, en: f.en });
  }
  return out;
}
export function feastsIcs(from = new Date(), days = 366, stamp = new Date()) {
  const st = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const en = getLang() === 'en';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nekir//Today in the Church//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEsc(say('title'))}`];
  comingFeasts(from, days).forEach(f => {
    const e = toEthiopian(f.date);
    // the same feast always gets the same UID, so importing the file again updates instead of doubling
    lines.push('BEGIN:VEVENT', `UID:${ymd(f.date)}-${f.en.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}@nekir`, `DTSTAMP:${st}`,
      `DTSTART;VALUE=DATE:${ymd(f.date)}`, `DTEND;VALUE=DATE:${ymd(shift(f.date, 1))}`,
      `SUMMARY:${icsEsc(en ? f.en : f.am)}`,
      `DESCRIPTION:${icsEsc(`${en ? f.am : f.en} · ${formatEth({ ...e }, f.date.getDay(), getLang())}\n${say('icsNote')}`)}`,
      'TRANSP:TRANSPARENT', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.map(icsFold).join('\r\n') + '\r\n';
}
const icsLink = from => `<a class="btn ghost day-ics" href="${esc('data:text/calendar;charset=utf-8,' + encodeURIComponent(feastsIcs(from)))}" download="nekir-feasts-${iso(from)}.ics">${esc(say('ics'))}</a>
    <p class="small muted">${esc(say('icsHint'))}</p>`;

// ---------- fasting guidance: only what calendar.js knows, the rest is "ask your priest" ----------
export function fastGuide(date = new Date()) {
  const sp = fastSpan(date);
  if (!sp) return '';
  const after = sp.after?.length ? fill('then', { f: sp.after.map(pick).join(', ') }) : '';
  const when = sp.days === 1 ? say('oneDay')
    : `${fill('runs', { a: lineFor(sp.first), b: lineFor(sp.last), n: sp.days })} ${sp.left === 1 ? say('lastDay') : fill('left', { n: sp.left })}`;
  return `<details class="card flat day-guide" open><summary>${esc(say('guide'))}</summary>
      <div class="stack-sm">
        <p>${esc(when)}${after ? ` ${esc(after)}` : ''}</p>
        <p>${esc(say('kept'))}</p>
        <p class="small muted">${esc(say('hours'))}</p>
        <a class="small day-food" href="#/map?layers=places&amp;cat=restaurants">${esc(say('fastFood'))} →</a>
      </div>
    </details>`;
}

// ---------- #/day?m=YYYY-MM : one Ethiopian month (YYYY = Ethiopian year, MM = 01..13) ----------
const DAYS_SHORT_AM = ['እሑ', 'ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'ዓር', 'ቅዳ'];
const DAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ethKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
export function readMonth(v, now = new Date()) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(v ?? ''));
  const cur = toEthiopian(now);
  if (!m) return { y: cur.y, m: cur.m };
  const y = Number(m[1]), mm = Number(m[2]);
  if (mm < 1 || mm > 13 || y < 1894 || y > 2090) return { y: cur.y, m: cur.m };
  return { y, m: mm };
}
const stepMonth = (y, m, n) => { const k = (y * 13 + (m - 1)) + n; return { y: Math.floor(k / 13), m: (k % 13) + 1 }; };

export function monthDays(y, m) {
  return Array.from({ length: ethMonthLength(y, m) }, (_, i) => {
    const date = ethToDate(y, m, i + 1), info = dayInfo(date);
    return { d: i + 1, date, wd: date.getDay(), fast: info.fast, feasts: info.feasts, saints: saintsFor(m, i + 1) };
  });
}

export function monthScreen(q = {}, now = new Date()) {
  const { y, m } = readMonth(q?.m, now);
  const en = getLang() === 'en', months = en ? MONTHS_EN : MONTHS_AM, wds = en ? DAYS_SHORT_EN : DAYS_SHORT_AM, wdl = en ? DAYS_EN : DAYS_AM;
  const days = monthDays(y, m), today = iso(now);
  const first = days[0].date, last = days.at(-1).date;
  const prev = stepMonth(y, m, -1), next = stepMonth(y, m, 1), cur = toEthiopian(now);
  const lead = Array.from({ length: days[0].wd }, () => '<span class="cal-cell cal-blank" aria-hidden="true"></span>').join('');
  const cells = days.map(x => {
    const main = x.feasts[0] ?? x.saints[0];
    const label = [`${months[m - 1]} ${x.d}`, gregLine(x.date), wdl[x.wd], ...x.feasts.map(pick), ...(x.saints[0] ? [pick(x.saints[0])] : []), ...(x.fast ? [`${say('fast')}: ${pick(x.fast)}`] : [])].join(' · ');
    const g = x.date.getDate();
    const gTxt = g === 1 || x.d === 1 ? (en ? `${GREG_SHORT_EN[x.date.getMonth()]} ${g}` : `${GREG_AM[x.date.getMonth()].slice(0, 3)} ${g}`) : String(g);
    return `<a class="cal-cell${x.fast ? ' fast' : ''}${x.feasts.length ? ' feast' : ''}${iso(x.date) === today ? ' today' : ''}" href="#/day?d=${iso(x.date)}" aria-label="${esc(label)}"${iso(x.date) === today ? ' aria-current="date"' : ''}>
      <span class="cal-eth">${x.d}</span><span class="cal-greg">${esc(gTxt)}</span>
      ${x.feasts.length ? '<span class="cal-star" aria-hidden="true">✦</span>' : ''}
      <span class="cal-name" aria-hidden="true">${esc(main ? pick(main) : '')}</span>
    </a>`;
  }).join('');

  // the month in words: feasts, fasts (runs of days), annual and monthly commemorations
  const feasts = days.flatMap(x => x.feasts.map(f => `<li><b>${esc(months[m - 1])} ${x.d}</b> <span class="small muted">(${esc(gregLine(x.date))})</span> — ${esc(pick(f))}</li>`));
  const runs = [];
  for (const x of days) {
    const k = x.fast?.en;
    if (!k) continue;
    const r = runs.at(-1);
    if (r && r.k === k && r.to === x.d - 1) r.to = x.d; else runs.push({ k, f: x.fast, from: x.d, to: x.d, n: 0 });
  }
  const wf = runs.filter(r => r.k === 'Wednesday/Friday fast'), seasons = runs.filter(r => r.k !== 'Wednesday/Friday fast');
  const fasts = [...seasons.map(r => `<li><b>${esc(pick(r.f))}</b> — ${esc(months[m - 1])} ${r.from}${r.to > r.from ? `–${r.to}` : ''}</li>`),
    ...(wf.length ? [`<li><b>${esc(pick(wf[0].f))}</b> — ${esc(fill('wedFri', { list: `${months[m - 1]} ${wf.map(r => r.from).join(', ')}` }))}</li>`] : [])];
  const annual = days.flatMap(x => x.saints.filter(s => s.kind === 'annual').map(s => `<li><b>${esc(months[m - 1])} ${x.d}</b> — ${esc(pick(s))}</li>`));
  const monthly = m === 13 ? [] : days.map(x => { const s = x.saints.find(v => v.kind === 'monthly'); return s ? `<li><b>${x.d}</b> — ${esc(pick(s))}</li>` : ''; }).filter(Boolean);

  return `<div class="stack-lg day-screen day-month">
    <a class="small muted" href="#/day">← ${esc(say('dayView'))}</a>
    <header class="card banded day-head">
      <p class="day-label">${esc(say('month'))}</p>
      <h1>${esc(months[m - 1])} ${esc(ethYear(y))}</h1>
      <p class="small muted">${esc(gregLine(first))} – ${esc(gregLine(last))}</p>
    </header>
    <nav class="row between day-nav" aria-label="${esc(say('month'))}">
      <a class="btn ghost inline" href="#/day?m=${ethKey(prev.y, prev.m)}">← ${esc(say('prevMonth'))}</a>
      ${cur.y === y && cur.m === m ? '' : `<a class="btn ghost inline" href="#/day?m=${ethKey(cur.y, cur.m)}">${esc(say('thisMonth'))}</a>`}
      <a class="btn ghost inline" href="#/day?m=${ethKey(next.y, next.m)}">${esc(say('nextMonth'))} →</a>
    </nav>
    <section class="cal" aria-label="${esc(months[m - 1])} ${esc(ethYear(y))}">
      <div class="cal-grid">${wds.map((w, i) => `<abbr class="cal-wd" title="${esc(wdl[i])}">${esc(w)}</abbr>`).join('')}${lead}${cells}</div>
      <p class="cal-key small muted"><span class="cal-key-i fast" aria-hidden="true"></span>${esc(say('lgFast'))}
        <span class="cal-key-i star" aria-hidden="true">✦</span>${esc(say('lgFeast'))}
        <span class="cal-key-i today" aria-hidden="true"></span>${esc(say('lgToday'))}</p>
    </section>
    <section class="stack"><h2 class="rubric">${esc(say('feastsIn'))}</h2>
      ${feasts.length ? `<ul class="card flat day-list">${feasts.join('')}</ul>` : `<p class="small muted">${esc(say('noFeastIn'))}</p>`}</section>
    <section class="stack"><h2 class="rubric">${esc(say('fastsIn'))}</h2>
      ${fasts.length ? `<ul class="card flat day-list">${fasts.join('')}</ul>` : `<p class="small muted">${esc(say('noFastIn'))}</p>`}</section>
    ${annual.length ? `<section class="stack"><h2 class="rubric">${esc(say('annualIn'))}</h2><ul class="card flat day-list">${annual.join('')}</ul></section>` : ''}
    ${monthly.length ? `<details class="card flat day-monthly"><summary>${esc(say('monthlyIn'))}</summary><ul class="day-list">${monthly.join('')}</ul></details>` : ''}
    <section class="stack day-ics-box">${icsLink(first < now ? now : first)}</section>
    <p class="banner day-note">${esc(say('note'))}</p>
  </div>`;
}

// ---------- #/day screen ----------
const entry = (o, kind) => `<article class="card flat day-entry">
    <div class="row between wrap"><h3>${esc(pick(o))}</h3>
      <span class="row wrap day-tags">${kind ? `<span class="badge">${esc(say(kind))}</span>` : ''}${o.verify ? `<span class="badge warn">${esc(say('review'))}</span>` : ''}</span></div>
    ${about(o) ? `<p>${esc(about(o))}</p>` : ''}
  </article>`;

export async function dayScreen(api, q = {}) {
  const now = new Date();
  if (q?.m) return monthScreen(q, now);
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
      <div class="row wrap day-actions">
        <button class="btn ghost inline" type="button" data-action="share-text" data-text="${esc(shareTextFor(date))}" data-link="day">${esc(say('share'))}</button>
        <a class="btn ghost inline" href="#/day?m=${ethKey(c.eth.y, c.eth.m)}">${esc(say('month'))}</a>
      </div>
    </header>
    ${fastGuide(date)}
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
      <div class="card flat row between wrap"><b>${esc(pick(nf))}</b><span class="small muted">${esc(months[nf.eth.m - 1])} ${esc(nf.eth.d)} · ${esc(nfWhen)}</span></div>
      ${icsLink(date)}</section>` : ''}
    <p class="banner day-note">${esc(say('note'))}</p>
  </div>`;
}
