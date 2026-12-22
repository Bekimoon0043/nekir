// Websites by Nekir screens: the landing page with packages, ordering, one order with its price, chat and review,
// and the team's desk. The rules are in sites-core.js. Screens return HTML strings like views.js; all user text goes
// through esc(). qt- layout classes come from css/qatera.css, gl- ones from css/global.css, ws- ones from css/sites.css.
import { heroPic } from './bento.js?v=c2c4555402';
import { esc, birr, when, getLang } from './i18n.js?v=c2c4555402';
import { icon, MARK } from './icons.js?v=c2c4555402';
import { emptyIcon } from './pics.js?v=c2c4555402';
import { W, sayWError } from './sites-text.js?v=c2c4555402';
import { PACKAGES, LANGS, EXTRAS, STEPS, packageOf, estimate, STYLES, COLOURS, PAGES, SECTIONS, CONTENT, CONTENT_KINDS, briefEmpty, domainState, careDue, isLive, isPic } from './sites-core.js?v=c2c4555402';
import { linkHost } from './global-core.js?v=c2c4555402';
import { toEthiopian, formatEth } from './calendar.js?v=c2c4555402';
import { checkPhotos, shrink } from './photos.js?v=c2c4555402';

const back = (href = '#/sites', label = W('back')) => `<a class="small muted" href="${href}">← ${esc(label)}</a>`;
const empty = (msg, ic = 'laptop', extra = '') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const signInFirst = `<div class="stack">${'<!--signin-->'}</div>`;
const badge = s => `<span class="badge ${s === 'live' || s === 'care' ? 'ok' : s === 'cancelled' ? 'danger' : s === 'review' || s === 'quoted' ? 'request' : 'warn'}">${s === 'build' ? '<i class="live-dot" aria-hidden="true"></i>' : ''}${esc(W('st_' + s))}</span>`;
const progress = s => { const status = s === 'care' ? 'live' : s, at = STEPS.indexOf(status); return at < 0 ? '' : `<ol class="qt-steps ws-steps" aria-label="${esc(W('journey'))}">${STEPS.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><span>${i < at ? icon('check') : i + 1}</span><small>${esc(W('st_' + s))}</small></li>`).join('')}</ol><p class="step-now" aria-hidden="true">${at + 1} / ${STEPS.length} · <b>${esc(W('st_' + status))}</b></p>`; };
const timeline = events => `<ul class="qt-line">${[...events].reverse().map(e => `<li><b>${esc(W('ev_' + e.status))}</b><span class="small muted">${esc(when(e.at))}</span></li>`).join('')}</ul>`;
const out = url => (url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener nofollow ugc">${esc(linkHost(url))} ↗</a>` : '');
const priceOf = p => (p.price == null ? W('afterTalk') : `${W('from')} ${birr(p.price)}`);
const pkgCard = p => `<a class="card ws-pkg" href="#/sites/order?pkg=${p.id}"><b>${esc(W('p_' + p.id))}</b><span class="small muted">${esc(W('p_' + p.id + 'b'))}</span>
  <span class="ws-price">${esc(priceOf(p))}</span>${p.days ? `<span class="small muted">${p.pages > 1 ? `${p.pages} ${esc(W('pagesN'))} · ` : ''}~${p.days} ${esc(W('days'))}</span>` : ''}</a>`;
const mineCard = r => `<a class="card post gl-mine" href="#/sites/o?id=${esc(r.id)}"><div class="row between"><span class="title grow">${esc(r.name)}</span>${r.unread ? `<span class="badge request">${r.unread} ${esc(W('newMsg'))}</span>` : ''}${r.tickets ? `<span class="badge request">${r.tickets} ${esc(W('ticketsN'))}</span>` : ''}${badge(r.status)}</div>
  <div class="small muted">${esc(r.code)}${r.owner_name ? ` · ${esc(r.owner_name)}` : ''} · ${esc(W('p_' + r.pkg))}${r.total ? ` · ${esc(birr(r.total))}` : ''} · ${esc(when(r.last_at))}</div></a>`;
const ethDay = iso => { const e = toEthiopian(new Date(iso)); return formatEth(e, e.wd, getLang()); };
const starsOf = n => `<span class="stars" role="img" aria-label="${esc(n)} ${esc(W('starsOf'))}">${'★'.repeat(n)}<span class="ws-dim">${'★'.repeat(5 - n)}</span></span>`;
const starPick = label => `<div class="star-pick" role="radiogroup" aria-label="${esc(label)}">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${n === 5 ? 'checked' : ''}><span>${n}★</span></label>`).join('')}</div>`;
// chips: one checkbox (or radio) each, named so the form handler can read them one by one
const chip = (type, name, value, label, on = false, dot = '') => `<label class="ws-chip"><input type="${type}" name="${name}" value="${esc(value)}" ${on ? 'checked' : ''}><span>${dot}${esc(label)}</span></label>`;
const swatch = c => (c.hex ? `<i class="ws-dot" style="background:${c.hex}" aria-hidden="true"></i>` : '');
const briefFields = () => `<section class="card stack ws-brief"><div class="stack-s"><b>${esc(W('brief'))}</b><span class="small muted">${esc(W('briefHint'))}</span></div>
    <fieldset class="ws-set"><legend>${esc(W('style'))}</legend><div class="ws-chips">${chip('radio', 'style', '', W('noPref'), true)}${STYLES.map(s => chip('radio', 'style', s, W('s_' + s))).join('')}</div></fieldset>
    <fieldset class="ws-set"><legend>${esc(W('colours'))}</legend><div class="ws-chips">${COLOURS.map(c => chip('checkbox', 'colour_' + c.id, 'on', W('c_' + c.id), false, swatch(c))).join('')}</div></fieldset>
    <fieldset class="ws-set"><legend>${esc(W('pagesL'))}</legend><div class="ws-chips">${PAGES.map(p => chip('checkbox', 'page_' + p, 'on', W('pg_' + p), p === 'home')).join('')}</div></fieldset>
    <fieldset class="ws-set"><legend>${esc(W('sectionsL'))}</legend><div class="ws-chips">${SECTIONS.map(s => chip('checkbox', 'part_' + s, 'on', W('sc_' + s))).join('')}</div></fieldset></section>`;
// the brief as read-only chips on the order page
const tags = list => `<dd class="ws-tags">${list.join('')}</dd>`;
const tag = (text, dot = '') => `<span class="ws-tag">${dot}${esc(text)}</span>`;
const briefView = b => (briefEmpty(b) ? '' : `${b.style ? `<dt>${esc(W('style'))}</dt>${tags([tag(W('s_' + b.style))])}` : ''}
  ${b.colours?.length ? `<dt>${esc(W('colours').split(' (')[0])}</dt>${tags(b.colours.map(id => { const c = COLOURS.find(x => x.id === id); return c ? tag(W('c_' + id), swatch(c)) : ''; }))}` : ''}
  ${b.pages?.length ? `<dt>${esc(W('pagesL'))}</dt>${tags(b.pages.map(p => tag(W('pg_' + p))))}` : ''}${b.sections?.length ? `<dt>${esc(W('sectionsL'))}</dt>${tags(b.sections.map(s => tag(W('sc_' + s))))}` : ''}`);
const extrasList = () => `<dl class="sums"><dt>${esc(W('x_logo'))}</dt><dd>${esc(birr(EXTRAS.logo))}</dd><dt>${esc(W('x_writing'))}</dt><dd>${esc(birr(EXTRAS.writing_page))}</dd><dt>${esc(W('x_lang'))}</dt><dd>+${EXTRAS.lang_pct}%</dd>
  <dt>${esc(W('x_domain'))}</dt><dd>${esc(birr(EXTRAS.domain_year))}</dd><dt>${esc(W('x_care'))}</dt><dd>${esc(birr(EXTRAS.care_month))}</dd></dl>`;

// One line for the home page.
export const sitesBand = () => `<section class="qt-band ws-band"><img src="icons/laptop-144.webp" alt="" width="72" height="72" loading="lazy" decoding="async"><div class="grow"><h2>${esc(W('name'))}</h2><p>${esc(W('homeLine'))}</p></div>
  <div class="qt-band-acts"><a class="btn primary inline" href="#/sites/order">${esc(W('order'))}</a><a class="btn ghost inline" href="#/sites">${esc(W('packages'))}</a></div></section>`;

// ---------- landing ----------
async function landing(api) {
  const d = await api.swHome();
  return `<div class="qt ws stack-lg">
    <section class="qt-hero has-photo">${heroPic('office')}<div class="stack"><p class="qt-kicker">${icon('laptop')} ${esc(W('name'))}</p><h1>${esc(W('title'))}</h1><p class="lead">${esc(W('lead'))}</p>
      <div class="row qt-acts"><a class="btn primary inline" href="#/sites/order">${esc(W('order'))}</a>${d.admin ? `<a class="btn ghost inline" href="#/sites/desk">${icon('till')} ${esc(W('desk'))}${d.waiting ? ` <b class="adm-n">${d.waiting}</b>` : ''}</a>` : ''}</div></div>
      <div class="card stack qt-calc"><b>${esc(W('extras'))}</b>${extrasList()}<p class="small muted">${esc(W('included'))}</p></div></section>
    ${d.mine.length ? `<section class="stack"><h2>${esc(W('mine'))}</h2><div class="stack">${d.mine.map(mineCard).join('')}</div></section>` : ''}
    <section class="stack"><h2>${esc(W('packages'))}</h2><div class="ws-pkgs">${PACKAGES.map(pkgCard).join('')}</div></section>
    <section class="stack"><h2>${esc(W('how'))}</h2><ol class="qt-how">${[1, 2, 3, 4].map(n => `<li><b>${esc(W('how' + n))}</b><span>${esc(W('how' + n + 'b'))}</span></li>`).join('')}</ol></section>
    ${d.showcase.length ? `<section class="stack"><h2>${esc(W('showcase'))}</h2><div class="qt-grid">${d.showcase.map(s => `<article class="card stack-s"><b>${esc(s.name)}</b><span class="small muted">${esc(W('p_' + s.pkg))}</span><p class="small">${esc(s.about)}</p>${out(s.url)}
      ${s.review ? `<figure class="ws-quote">${starsOf(s.review.stars)}<blockquote>“${esc(s.review.text)}”</blockquote><figcaption class="small muted">— ${esc(s.name)}</figcaption></figure>` : ''}</article>`).join('')}</div></section>` : ''}
  </div>`;
}

// ---------- ordering ----------
async function orderScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  const chosen = packageOf(q.pkg)?.id ?? 'business', e = estimate({ pkg: chosen, langs: ['am', 'en'], domain: chosen !== 'page' });
  const tick = (name, label, on = false) => `<label class="row qt-check"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  return `<div class="stack-lg qt ws qt-narrow">${back()}<h1>${esc(W('orderTitle'))}</h1>
    <form class="stack-lg" data-form="ws-order">
      <section class="card stack"><label>${esc(W('bizName'))}<input name="name" type="text" required minlength="2" maxlength="80" value="${esc(q.name ?? '')}"></label>
        <label>${esc(W('about'))}<textarea name="about" rows="3" required minlength="10" maxlength="600" placeholder="${esc(W('aboutPh'))}"></textarea></label></section>
      <section class="card stack"><b>${esc(W('pkg'))}</b><div class="ws-choose">${PACKAGES.map(p => `<label class="ws-opt"><input type="radio" name="pkg" value="${p.id}" ${p.id === chosen ? 'checked' : ''} required><span><b>${esc(W('p_' + p.id))}</b><small class="muted">${esc(priceOf(p))}</small></span></label>`).join('')}</div>
        ${e ? `<p class="small muted">${esc(W('estimate'))}: <b>${esc(birr(e.total))}</b> · ~${e.days} ${esc(W('days'))}. ${esc(W('estimateNote'))}</p>` : ''}</section>
      <section class="card stack"><b>${esc(W('langs'))}</b><div class="row ws-langs">${LANGS.map(l => tick('lang_' + l, W('l_' + l), l === 'am' || l === 'en')).join('')}</div>
        ${tick('logo', `${W('needLogo')} (+${birr(EXTRAS.logo)})`)}${tick('writing', `${W('needWriting')} (+${birr(EXTRAS.writing_page)} / ${W('pagesN')})`)}${tick('domain', `${W('needDomain')} (+${birr(EXTRAS.domain_year)})`, true)}</section>
      ${briefFields()}
      <section class="card stack"><fieldset class="ws-ex"><legend>${esc(W('examples'))}</legend>${[1, 2, 3].map(n => `<input name="ex${n}" type="text" inputmode="url" maxlength="300" autocomplete="off" spellcheck="false" placeholder="https://…" aria-label="${esc(W('examples'))} ${n}">`).join('')}</fieldset>
        <label>${esc(W('shop'))}<input name="shop" type="text" maxlength="300" value="${esc(q.shop ?? '')}" autocomplete="off"></label>
        <div class="qt-two"><label>${esc(W('budget'))}<input name="budget" type="number" inputmode="numeric" min="1000" step="100"></label><label>${esc(W('needBy'))}<input name="need_by" type="date"></label></div>
        <label>${esc(W('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel"></label></section>
      <button class="btn primary" type="submit">${esc(W('send'))}</button></form></div>`;
}

// ---------- the member's content: logo, photos, menu ----------
function contentBox(r, team) {
  const mine = !team && r.status !== 'cancelled', list = (r.content ?? []).filter(c => isPic(c.src));
  if (!mine && !list.length && !r.menu_text) return '';
  const group = kind => { const g = list.filter(c => c.kind === kind); return g.length ? `<div class="stack-s"><span class="small muted">${esc(W('k_' + kind))}</span><div class="ws-pics">${g.map((c, i) => `<figure>
      <img src="${esc(c.src)}" alt="${esc(W('k_' + kind))} ${i + 1}" loading="lazy" decoding="async">${mine ? `<button class="btn ghost inline ws-rm" type="button" data-action="ws-content-rm" data-id="${esc(r.id)}" data-cid="${esc(c.id)}">${esc(W('removeIt'))}</button>` : ''}</figure>`).join('')}</div></div>` : ''; };
  return `<section class="card stack ws-content"><b>${esc(W(team ? 'contentTeam' : 'content'))}</b>${mine ? `<p class="small muted">${esc(W('contentHint'))}</p>` : ''}
    ${list.length ? CONTENT_KINDS.map(group).join('') : `<p class="small muted">${esc(W('noContent'))}</p>`}
    ${!mine && r.menu_text ? `<div class="stack-s"><span class="small muted">${esc(W('k_menu'))}</span><p class="ws-menu">${esc(r.menu_text)}</p></div>` : ''}
    ${mine ? `<form class="stack" data-form="ws-content" data-id="${esc(r.id)}"><fieldset class="ws-set"><legend>${esc(W('whatSend'))}</legend><div class="ws-chips">${CONTENT_KINDS.map((k, i) => chip('radio', 'kind', k, W('k_' + k), i === 1)).join('')}</div></fieldset>
        <label>${esc(W('chooseFiles'))}<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required data-photo-input></label><div class="photo-previews" data-photo-previews hidden></div>
        <small class="muted">${esc(W('contentLimits'))}</small><button class="btn primary inline" type="submit">${esc(W('upload'))}</button></form>
      <form class="stack" data-form="ws-menu" data-id="${esc(r.id)}"><label>${esc(W('menuText'))}<textarea name="text" rows="4" maxlength="${CONTENT.text_max}" placeholder="${esc(W('menuTextPh'))}">${esc(r.menu_text ?? '')}</textarea></label>
        <button class="btn ghost inline" type="submit">${esc(W('saveText'))}</button></form>` : ''}</section>`;
}

// ---------- after launch: the care plan, the address, update requests ----------
function afterLaunch(r, team) {
  if (!isLive(r)) return '';
  const dom = r.domain_until ? domainState(r.domain_until) : null, care = r.status === 'care';
  const domain = dom ? `<div class="stack-s ws-domain"><dl class="gl-dl"><dt>${esc(W('domainL'))}</dt><dd>${esc(linkHost(r.url ?? ''))}</dd><dt>${esc(W('renewsOn'))}</dt><dd>${esc(ethDay(r.domain_until))}</dd></dl>
      ${dom.state === 'soon' ? `<p class="small ws-remind">${esc(W('renewSoon').replace('{n}', dom.days).replace('{p}', birr(EXTRAS.domain_year)))}</p>` : dom.state === 'late' ? `<p class="small warn-text">${esc(W('renewLate'))}</p>` : ''}
      ${team ? `<button class="btn ghost inline" type="button" data-action="ws-domain" data-id="${esc(r.id)}">${esc(W('renewIt'))}</button>` : ''}</div>` : '';
  const due = care && careDue(r.care);
  const plan = care ? `<div class="stack-s"><b>${esc(W('carePlan'))}</b><span class="badge ws-paid ${due ? 'warn' : 'ok'}">${esc(due ? W('careDue') : `${W('paidUntil')} ${ethDay(r.care.paid_until)}`)}</span>
      <span class="small muted">${esc(W('careSince'))}: ${esc(ethDay(r.care.since))} · ${esc(birr(EXTRAS.care_month))} / ${esc(W('month'))}</span>
      ${team ? `<button class="btn primary inline" type="button" data-action="ws-care-paid" data-id="${esc(r.id)}">${esc(W('carePaid'))} — ${esc(birr(EXTRAS.care_month))}</button>` : ''}</div>`
    : `<div class="stack-s"><b>${esc(W('carePlan'))}</b><span class="small">${esc(W('careWhat'))} <b>${esc(birr(EXTRAS.care_month))}</b></span>
      ${team ? `<span class="small muted">${esc(W('noCare'))}</span>` : `<button class="btn primary inline" type="button" data-action="ws-care-start" data-id="${esc(r.id)}">${esc(W('careStart'))}</button>`}</div>`;
  const tks = [...(r.tickets ?? [])].reverse();
  const tickets = `<div class="stack-s ws-tickets"><b>${esc(W('tickets'))}</b>${tks.length ? `<ul class="ws-tk">${tks.map(t => `<li class="${t.status}"><div class="row between"><span class="small muted grow">${esc(when(t.at))}</span><span class="badge ${t.status === 'done' ? 'ok' : 'warn'}">${esc(W('tk_' + t.status))}</span></div>
        <p style="white-space:pre-wrap">${esc(t.text)}</p>${t.answer ? `<p class="small ws-answer"><b>${esc(W('nekir'))}:</b> ${esc(t.answer)}</p>` : ''}
        ${team && t.status === 'open' ? `<form class="stack-s" data-form="ws-ticket-done" data-id="${esc(r.id)}" data-tid="${esc(t.id)}"><label class="small">${esc(W('answerL'))}<input name="answer" type="text" required minlength="5" maxlength="1000" placeholder="${esc(W('answerPh'))}"></label><button class="btn primary inline" type="submit">${esc(W('answerGo'))}</button></form>` : ''}</li>`).join('')}</ul>` : `<p class="small muted">${esc(W('noTickets'))}</p>`}
      ${team ? '' : care ? `<form class="stack" data-form="ws-ticket" data-id="${esc(r.id)}"><label>${esc(W('ticketL'))}<textarea name="text" rows="2" minlength="5" maxlength="1000" required placeholder="${esc(W('ticketPh'))}"></textarea></label><button class="btn primary inline" type="submit">${esc(W('ticketGo'))}</button></form>
        <button class="btn ghost inline danger" type="button" data-action="ws-care-stop" data-id="${esc(r.id)}">${esc(W('careStop'))}</button>` : `<p class="small muted">${esc(W('careNeeded'))}</p>`}</div>`;
  return `<section class="card stack ws-after"><b class="ws-h">${icon('shield')} ${esc(W('afterLaunch'))}</b>${plan}${domain}${tickets}</section>`;
}

// ---------- the member reviews the team, once the site is live ----------
function reviewBox(r, team) {
  if (!isLive(r)) return '';
  if (r.review) return `<section class="card flat stack-s ws-reviewed"><b>${esc(W(team ? 'memberReview' : 'yourReview'))}</b>${starsOf(r.review.stars)}${r.review.text ? `<p class="small" style="white-space:pre-wrap">“${esc(r.review.text)}”</p>` : ''}${r.review.public ? `<span class="small muted">${esc(W('shownPublic'))}</span>` : ''}</section>`;
  if (team) return '';
  return `<form class="card stack ws-rate" data-form="ws-review" data-id="${esc(r.id)}"><b>${esc(W('reviewTitle'))}</b>${starPick(W('reviewTitle'))}
    <label>${esc(W('reviewL'))}<textarea name="text" rows="2" maxlength="400" placeholder="${esc(W('reviewPh'))}"></textarea></label>
    <label class="row qt-check"><input type="checkbox" name="public"><span>${esc(W('reviewPublic'))}</span></label><button class="btn primary" type="submit">${esc(W('reviewGo'))}</button></form>`;
}

// ---------- one order: for the member, and for the team ----------
async function orderPage(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  const r = await api.swGet(q.id);
  if (!r) return `<div class="stack">${back()}${empty(W('notFound'))}</div>`;
  const team = r.role === 'team', over = ['live', 'care', 'cancelled'].includes(r.status);
  const priceBox = r.quote ? `<section class="card stack gl-offer ${['quoted'].includes(r.status) ? '' : 'accepted'}"><div class="row between"><b class="grow gl-who">${MARK} ${esc(W('teamPrice'))}</b><span class="small muted">${esc(when(r.quote.at))}</span></div>
      <b class="big-price">${esc(birr(r.quote.price))}</b><span class="small muted">${esc(W('ready'))}: ${r.quote.days} ${esc(W('days'))}</span><p class="small" style="white-space:pre-wrap"><b>${esc(W('scope'))}:</b> ${esc(r.quote.scope)}</p>
      ${!team && r.status === 'quoted' ? `<button class="btn primary" type="button" data-action="ws-accept" data-id="${esc(r.id)}">${esc(W('accept'))}</button>` : ''}</section>`
    : r.estimate ? `<p class="card flat small">${esc(W('estimate'))}: <b>${esc(birr(r.estimate.total))}</b> · ~${r.estimate.days} ${esc(W('days'))}. ${esc(W('estimateNote'))}</p>` : '';
  const money = r.quote && !['asked', 'quoted', 'cancelled'].includes(r.status) ? `<section class="card stack gl-pay"><dl class="sums"><dt>${esc(W('advance'))} (${EXTRAS.advance_pct}%)</dt><dd>${esc(birr(r.advance))} · ${esc(W(r.advance_paid ? 'paid' : 'notPaid'))}</dd>
      <dt>${esc(W('rest'))}</dt><dd>${esc(birr(r.total - r.advance))} · ${esc(W(r.rest_paid ? 'paid' : 'notPaid'))}</dd></dl>${!team && !r.advance_paid ? `<p class="small muted">${esc(W('payHow'))}</p>` : ''}</section>` : '';
  const review = r.status === 'review' && !team ? `<section class="card stack ws-review"><b>${esc(W('reviewNow'))}</b>${out(r.preview)}
      ${r.approved ? `<p class="small"><span class="badge ok">${esc(W('approved'))}</span></p>` : `<form class="stack" data-form="ws-approve" data-id="${esc(r.id)}"><label class="row qt-check"><input type="checkbox" name="showcase"><span>${esc(W('showMe'))}</span></label><button class="btn primary" type="submit">${icon('check')} ${esc(W('approve'))}</button></form>
      ${r.rounds_left > 0 ? `<form class="stack" data-form="ws-changes" data-id="${esc(r.id)}"><label>${esc(W('changes'))} (${esc(W('roundsLeft'))}: ${r.rounds_left})<textarea name="text" rows="2" maxlength="1000" required placeholder="${esc(W('changesPh'))}"></textarea></label><button class="btn ghost inline" type="submit">${esc(W('changes'))}</button></form>` : ''}`}</section>` : '';
  const teamBox = !team ? '' : `<section class="card stack gl-admin"><b>${icon('shield')} ${esc(W('asTeam'))}</b><p class="small">${esc(W('member'))}: <a class="link" href="#/admin/people?id=${esc(r.owner_id)}">${esc(r.owner_name)}</a> · <a class="link" href="tel:${esc(r.phone)}">${esc(r.phone)}</a></p>
      ${['asked', 'quoted'].includes(r.status) ? `<form class="stack" data-form="ws-quote" data-id="${esc(r.id)}"><div class="qt-two"><label>${esc(W('priceL'))}<input name="price" type="number" inputmode="numeric" min="1000" step="1" required value="${esc(r.quote?.price ?? r.estimate?.total ?? '')}"></label>
        <label>${esc(W('daysL'))}<input name="days" type="number" inputmode="numeric" min="1" max="180" step="1" required value="${esc(r.quote?.days ?? r.estimate?.days ?? '')}"></label></div><label>${esc(W('scope'))}<textarea name="scope" rows="3" maxlength="600" required placeholder="${esc(W('scopePh'))}">${esc(r.quote?.scope ?? '')}</textarea></label>
        <button class="btn primary" type="submit">${esc(W(r.quote ? 'newPrice' : 'sendPrice'))}</button></form>` : ''}
      ${r.status === 'agreed' && !r.advance_paid ? `<button class="btn primary" type="button" data-action="ws-advance" data-id="${esc(r.id)}">${esc(W('gotAdvance'))} — ${esc(birr(r.advance))}</button>` : ''}
      ${r.status === 'design' ? `<button class="btn primary" type="button" data-action="ws-step" data-id="${esc(r.id)}">${esc(W('toBuild'))}</button>` : ''}
      ${r.status === 'build' ? `<form class="stack" data-form="ws-preview" data-id="${esc(r.id)}"><label>${esc(W('previewL'))}<input name="preview" type="text" inputmode="url" required maxlength="300" value="${esc(r.preview ?? '')}" placeholder="https://…"></label><button class="btn primary" type="submit">${esc(W('toReview'))}</button></form>` : ''}
      ${r.status === 'review' ? (r.approved ? `<form class="stack" data-form="ws-launch" data-id="${esc(r.id)}"><label>${esc(W('liveUrl'))}<input name="url" type="text" inputmode="url" required maxlength="300" placeholder="https://…"></label>
        <label class="row qt-check"><input type="checkbox" name="rest_paid" required><span>${esc(W('restPaid'))} — ${esc(birr(r.total - r.advance))}</span></label>
        <label class="row qt-check"><input type="checkbox" name="care"><span>${esc(W('launchCare'))} (${esc(birr(EXTRAS.care_month))})</span></label><button class="btn primary" type="submit">${esc(W('launch'))}</button></form>` : `<p class="small muted">${esc(W('waitApprove'))} ${out(r.preview)}</p>`) : ''}
      ${over ? '' : `<button class="btn ghost danger inline" type="button" data-action="ws-close" data-id="${esc(r.id)}">${esc(W('close'))}</button>`}</section>`;
  const chat = `<section class="stack gl-chat"><h2>${esc(W(team ? 'chatTeam' : 'chat'))}</h2><div class="stack">${r.messages.length ? r.messages.map(m => `<div class="bubble ${m.mine ? 'mine' : ''}"><div class="small muted">${esc(m.from === 'nekir' ? W('nekir') : team ? r.owner_name : W('you'))}</div>
      <div style="white-space:pre-wrap">${esc(m.text)}</div><div class="when">${esc(when(m.at))}</div></div>`).join('') : `<p class="small muted">${esc(W('noMsgs'))}</p>`}</div>
    ${r.status === 'cancelled' ? '' : `<form class="card stack" data-form="ws-say" data-id="${esc(r.id)}"><label>${esc(W('sendMsg'))}<textarea name="text" rows="2" maxlength="1000" required placeholder="${esc(W('msgPh'))}"></textarea></label><button class="btn primary inline" type="submit">${icon('send')} ${esc(W('sendMsg'))}</button></form>`}
    ${!team && api.isDemo && api.samples && !over ? `<button class="btn inline" type="button" data-action="ws-open-team" data-id="${esc(r.id)}">${esc(W('openTeam'))}</button>` : ''}</section>`;
  const wanted = `<section class="card stack"><b>${esc(W('wanted'))}</b><p style="white-space:pre-wrap">${esc(r.about)}</p><dl class="gl-dl"><dt>${esc(W('pkg'))}</dt><dd>${esc(W('p_' + r.pkg))}</dd><dt>${esc(W('langs'))}</dt><dd>${r.langs.map(l => esc(W('l_' + l))).join(', ')}</dd>
      ${r.logo ? `<dt>${esc(W('x_logo'))}</dt><dd>✓</dd>` : ''}${r.writing ? `<dt>${esc(W('x_writing'))}</dt><dd>✓</dd>` : ''}${r.domain ? `<dt>${esc(W('x_domain'))}</dt><dd>✓</dd>` : ''}${r.budget ? `<dt>${esc(W('budget').split(' (')[0])}</dt><dd>${esc(birr(r.budget))}</dd>` : ''}
      ${r.examples.length ? `<dt>${esc(W('examples').split(' (')[0])}</dt><dd>${r.examples.map(out).join(' ')}</dd>` : ''}${r.shop ? `<dt>${esc(W('shop').split(' (')[0])}</dt><dd>${r.shop.startsWith('#/') ? `<a class="link" href="${esc(r.shop)}">${esc(r.shop)}</a>` : out(r.shop)}</dd>` : ''}
      ${briefView(r.brief)}</dl></section>`;
  return `<div class="stack-lg qt ws qt-narrow">${back(team ? '#/sites/desk' : '#/sites', team ? W('desk') : W('back'))}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(r.name)}</h1>${badge(r.status)}</div><p class="small muted">${esc(W('code'))}: <b>${esc(r.code)}</b> · ${esc(when(r.created_at))}</p>${progress(r.status)}
      ${isLive(r) ? `<p class="card flat">${esc(W('liveAt'))}: ${out(r.url)}</p>` : ''}${r.status === 'cancelled' && r.close_reason ? `<p class="card flat warn-text">${esc(W('closedWhy'))}: ${esc(r.close_reason)}</p>` : ''}</section>
    ${teamBox}${review}${afterLaunch(r, team)}${reviewBox(r, team)}${priceBox}${money}${contentBox(r, team)}${chat}${wanted}
    <section class="stack"><h2>${esc(W('journey'))}</h2>${timeline(r.events)}</section>
    ${r.can_cancel ? `<button class="btn ghost danger" type="button" data-action="ws-cancel" data-id="${esc(r.id)}">${esc(W('cancel'))}</button>` : ''}</div>`;
}

// ---------- the team's desk ----------
async function deskScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  if (!me.admin) return `<div class="stack">${back()}${empty(sayWError('admins only'), 'shield')}</div>`;
  const d = await api.swDesk(), T = ['wait', 'price', 'work', 'care', 'done'], tab = T.includes(q.t) ? q.t : 'wait';
  return `<div class="stack-lg qt ws gl-desk">${back()}<h1>${esc(W('desk'))}</h1>
    <nav class="tabs" aria-label="${esc(W('desk'))}">${T.map(k => `<a class="tab" aria-current="${k === tab}" href="#/sites/desk?t=${k}">${esc(W('t_' + k))}${d[k].length ? ` <b class="adm-n">${d[k].length}</b>` : ''}</a>`).join('')}</nav>
    <div class="stack">${d[tab].length ? d[tab].map(mineCard).join('') : empty(W('noneHere'), 'check')}</div></div>`;
}
export async function sitesQueue(api) { return { n: api.swWaiting ? await api.swWaiting() : 0, label: W('w_sites'), href: '#/sites/desk' }; }

export async function sitesRoute(name, arg, q, api) {
  if (name !== 'sites' || !api.swHome) return null;
  const S = { '': ['home', landing], order: ['home', orderScreen], o: ['deals', orderPage], desk: ['me', deskScreen] }[arg];
  return S ? { html: await S[1](api, q), tab: S[0] } : null;
}

// ---------- forms and buttons ----------
const val = (f, k) => f.elements[k]?.value?.trim?.() ?? '';
const box = (f, k) => !!f.elements[k]?.checked;
const radio = (f, k) => f.elements[k]?.value ?? '';         // a group of radio buttons gives the checked one's value
const sure = msg => typeof globalThis.confirm !== 'function' || globalThis.confirm(msg);
const briefOf = f => ({ style: radio(f, 'style'), colours: COLOURS.map(c => c.id).filter(c => box(f, 'colour_' + c)), pages: PAGES.filter(p => box(f, 'page_' + p)), sections: SECTIONS.filter(s => box(f, 'part_' + s)) });
export const sitesForms = {
  'ws-order': async (f, { api, toast, go }) => {
    const id = await api.swOrder({ name: val(f, 'name'), about: val(f, 'about'), pkg: radio(f, 'pkg'), langs: LANGS.filter(l => box(f, 'lang_' + l)), logo: box(f, 'logo'), writing: box(f, 'writing'), domain: box(f, 'domain'),
      examples: [val(f, 'ex1'), val(f, 'ex2'), val(f, 'ex3')], shop: val(f, 'shop'), budget: val(f, 'budget'), need_by: val(f, 'need_by'), phone: val(f, 'phone'), brief: briefOf(f) });
    toast(W('ordered')); go(`#/sites/o?id=${encodeURIComponent(id)}`);
  },
  'ws-say': async (f, { api, route }) => { await api.swSay(f.dataset.id, val(f, 'text')); f.elements.text.value = ''; globalThis.document?.activeElement?.blur?.(); await route(true); },
  'ws-quote': async (f, { api, toast, route }) => { await api.swQuote(f.dataset.id, { price: val(f, 'price'), days: val(f, 'days'), scope: val(f, 'scope') }); toast(W('sent')); await route(); },
  'ws-preview': async (f, { api, toast, route }) => { await api.swStep(f.dataset.id, { preview: val(f, 'preview') }); toast(W('done')); await route(); },
  'ws-launch': async (f, { api, toast, route }) => { await api.swLaunch(f.dataset.id, { url: val(f, 'url'), rest_paid: box(f, 'rest_paid'), care: box(f, 'care') }); toast(W('done')); await route(); },
  // photos are checked and made small in the browser (about 1200 px) before they are kept
  'ws-content': async (f, { api, toast, route }) => {
    const files = await Promise.all(checkPhotos(f.elements.photos?.files ?? []).map(x => shrink(x, 1200, 0.8)));
    await api.swContent(f.dataset.id, radio(f, 'kind'), files); toast(W('uploaded')); await route();
  },
  'ws-menu': async (f, { api, toast, route }) => { await api.swMenuText(f.dataset.id, val(f, 'text')); toast(W('saved')); await route(); },
  'ws-ticket': async (f, { api, toast, route }) => { await api.swTicket(f.dataset.id, val(f, 'text')); toast(W('ticketSent')); await route(); },
  'ws-ticket-done': async (f, { api, toast, route }) => { await api.swTicketDone(f.dataset.id, f.dataset.tid, val(f, 'answer')); toast(W('done')); await route(); },
  'ws-review': async (f, { api, toast, route }) => { await api.swReview(f.dataset.id, { stars: radio(f, 'stars'), text: val(f, 'text'), public: box(f, 'public') }); toast(W('reviewed')); await route(); },
  'ws-approve': async (f, { api, toast, route }) => { await api.swApprove(f.dataset.id, { showcase: box(f, 'showcase') }); toast(W('approved')); await route(); },
  'ws-changes': async (f, { api, toast, route }) => { await api.swChanges(f.dataset.id, val(f, 'text')); toast(W('sent')); await route(); },
};
export const sitesActions = {
  'ws-accept': async (id, _el, { api, toast, route }) => { if (!sure(W('sureAccept'))) return; await api.swAccept(id); toast(W('accepted')); await route(); },
  'ws-cancel': async (id, _el, { api, toast, route }) => { if (!sure(W('sureCancel'))) return; await api.swCancel(id); toast(W('cancelled')); await route(); },
  'ws-advance': async (id, _el, { api, toast, route }) => { await api.swAdvance(id); toast(W('done')); await route(); },
  'ws-step': async (id, _el, { api, toast, route }) => { await api.swStep(id); toast(W('done')); await route(); },
  'ws-content-rm': async (id, el, { api, toast, route }) => { if (!sure(W('sureRemove'))) return; await api.swContentRemove(id, el.dataset.cid); toast(W('done')); await route(); },
  'ws-care-start': async (id, _el, { api, toast, route }) => { await api.swCareStart(id); toast(W('careStarted')); await route(); },
  'ws-care-stop': async (id, _el, { api, toast, route }) => { if (!sure(W('sureCareStop'))) return; await api.swCareStop(id); toast(W('done')); await route(); },
  'ws-care-paid': async (id, _el, { api, toast, route }) => { await api.swCarePaid(id); toast(W('done')); await route(); },
  'ws-domain': async (id, _el, { api, toast, route }) => { await api.swDomainRenew(id); toast(W('done')); await route(); },
  'ws-close': async (id, _el, { api, toast, route }) => { const why = globalThis.prompt?.(W('closeWhy')); if (why == null) return; await api.swClose(id, why); toast(W('done')); await route(); },
  // demo only: step into the team's shoes to answer your own order
  'ws-open-team': async (id, _el, { api, go, showUser }) => { await api.logIn('admin@nekir.example', api.samplePassword); await showUser?.(); go(`#/sites/o?id=${encodeURIComponent(id)}`); },
};
export function bindSites(forms, actions, ctx) {
  const local = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(sayWError(e?.message ?? '')); } };
  for (const [k, fn] of Object.entries(sitesForms)) forms[k] = local(f => fn(f, ctx));
  for (const [k, fn] of Object.entries(sitesActions)) actions[k] = local((id, el) => fn(id, el, ctx));
}
