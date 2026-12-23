// Global Sales by Nekir screens: the landing page, asking, one request with its offers and chat, the bid board and
// the admin's desk. The rules are in global-core.js. Screens return HTML strings like views.js; all user text goes through esc().
// The layout classes that start with qt- are shared with Nekir Qatera (css/qatera.css); gl- ones are in css/global.css.
import { heroPic } from './bento.js?v=b731c2e4cc';
import { esc, birr, when, getLang } from './i18n.js?v=b731c2e4cc';
import { icon, MARK } from './icons.js?v=b731c2e4cc';
import { emptyIcon } from './pics.js?v=b731c2e4cc';
import { toEthiopian, formatEth } from './calendar.js?v=b731c2e4cc';
import { G, sayGError } from './global-text.js?v=b731c2e4cc';
import { SOURCES, KINDS, STEPS, FEES, CARRIERS, VALID, sourceOf, linkHost, isPic, againFrom } from './global-core.js?v=b731c2e4cc';
import { CITIES, cityName } from './qatera-core.js?v=b731c2e4cc';
import { note } from './taste.js?v=b731c2e4cc';
import { checkPhotos, shrink } from './photos.js?v=b731c2e4cc';

const en = () => getLang() === 'en';
const cn = name => cityName(name, getLang());
const src = id => { const s = sourceOf(id) ?? SOURCES[0]; return en() ? s.en : s.am; };
const ethDay = iso => { const e = toEthiopian(new Date(iso)); return formatEth(e, e.wd, getLang()); };
const back = (href = '#/global', label = G('back')) => `<a class="small muted" href="${href}">← ${esc(label)}</a>`;
const empty = (msg, ic = 'globe', extra = '') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const signInFirst = `<div class="stack">${'<!--signin-->'}</div>`;
const badge = s => `<span class="badge ${s === 'delivered' ? 'ok' : s === 'cancelled' ? 'danger' : s === 'arrived' ? 'request' : 'warn'}">${s === 'shipped' ? '<i class="live-dot" aria-hidden="true"></i>' : ''}${esc(G('st_' + s))}</span>`;
const offerBadge = s => (s === 'live' ? '' : `<span class="badge ${s === 'accepted' ? 'ok' : s === 'expired' ? 'warn' : ''}">${esc(G('o_' + s))}</span>`);
const select = (name, list, chosen, label = v => v) => `<select name="${name}" required><option value="">${esc(G('choose'))}</option>${list.map(v => `<option value="${esc(v)}" ${v === chosen ? 'selected' : ''}>${esc(label(v))}</option>`).join('')}</select>`;
const progress = status => { const at = STEPS.indexOf(status); return status === 'cancelled' ? '' : `<ol class="qt-steps gl-steps" aria-label="${esc(G('journey'))}">${STEPS.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><span>${i < at ? icon('check') : i + 1}</span><small>${esc(G('st_' + s))}</small></li>`).join('')}</ol>`; };
const shipLine = s => `${esc(s.carrier)} · ${esc(G('tracking'))} <b class="gl-track">${esc(s.tracking)}</b> · ${esc(G('eta'))} ${esc(ethDay(s.eta))}`;
const timeline = (events, ship = null) => `<ul class="qt-line">${[...events].reverse().map(e => `<li><b>${esc(G('ev_' + e.status))}</b><span class="small muted">${esc(when(e.at))}</span>${e.status === 'shipped' && ship ? `<span class="small">${shipLine(ship)}</span>` : ''}</li>`).join('')}</ul>`;
// photos: a strip of small pictures; the field that picks them (previews come from photos.js)
const pics = (list, label = G('photoN')) => { const ok = (list ?? []).filter(isPic); return ok.length ? `<div class="gl-pics">${ok.map((p, i) => `<img src="${esc(p)}" alt="${esc(label)} ${i + 1}" loading="lazy" decoding="async">`).join('')}</div>` : ''; };
const picField = () => `<div class="stack-s"><label>${esc(G('photosL'))}<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple data-photo-input></label>
  <div class="photo-previews" data-photo-previews hidden></div><small class="muted">${esc(G('photosHint'))}</small></div>`;
const attach = () => `<label class="btn ghost inline gl-attach">${icon('plus')} ${esc(G('addPhoto'))}<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple data-photo-input aria-describedby="gl-ph-hint"></label>
  <small class="muted" id="gl-ph-hint">${esc(G('msgPhotoHint'))}</small><div class="photo-previews" data-photo-previews hidden></div>`;
const starsOf = n => `<span class="stars" role="img" aria-label="${esc(n)} ${esc(G('starsOf'))}">${'★'.repeat(n)}<span class="gl-dim">${'★'.repeat(5 - n)}</span></span>`;
const repLine = (o, rep) => (rep?.reviews ? `<span class="small gl-rep"><span class="stars" aria-hidden="true">★</span> <b>${esc(rep.rating.toFixed(1))}</b> · ${rep.reviews} ${esc(G('reviewsN'))} · ${rep.deals} ${esc(G('dealsN'))}</span>`
  : o.kind === 'bid' ? `<span class="small muted">${esc(G('newSeller'))}</span>` : '');
const dayInput = (name, label, value) => `<label>${esc(label)}<input name="${name}" type="date" required value="${esc(value ?? '')}" min="${new Date().toISOString().slice(0, 10)}"></label>`;
const link = url => (url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener nofollow ugc">${esc(linkHost(url))} ↗</a>` : '');
const feeText = f => `${f.service_pct}% (${G('atLeast')} ${birr(f.service_min)})`;

// what was asked, as a short list. `r` is a whole request or the bid board's view of one.
const facts = r => `<dl class="gl-dl"><dt>${esc(G('kind'))}</dt><dd>${esc(G('k_' + r.kind))}</dd><dt>${esc(G('qty'))}</dt><dd>${Number(r.qty).toLocaleString('en')}</dd><dt>${esc(G('from'))}</dt><dd>${esc(src(r.source))}</dd>
  ${r.budget != null ? `<dt>${esc(G('budgetIs'))}</dt><dd>${esc(birr(r.budget))}</dd>` : ''}<dt>${esc(G('collectIn'))}</dt><dd>${esc(cn(r.city))}</dd>${r.need_by ? `<dt>${esc(G('needBy').split(' (')[0].replace('?', ''))}</dt><dd>${esc(ethDay(r.need_by))}</dd>` : ''}
  ${r.link ? `<dt>${esc(G('link').split(' (')[0])}</dt><dd>${link(r.link)}</dd>` : ''}</dl>`;
const sums = o => `<dl class="sums"><dt>${esc(G('item'))}</dt><dd>${esc(birr(o.item))}</dd><dt>${esc(G('shipping'))}</dt><dd>${esc(birr(o.shipping))}</dd><dt>${esc(G('duty'))}</dt><dd>${esc(birr(o.duty))}</dd>
  <dt>${esc(G('serviceFee'))}</dt><dd>${esc(birr(o.fee))}</dd><dt class="t">${esc(G('total'))}</dt><dd class="t">${esc(birr(o.total))}</dd></dl>`;
const mineCard = r => `<a class="card post gl-mine" href="#/global/r?id=${esc(r.id)}"><div class="row between"><span class="title grow">${esc(r.title)}</span>${r.unread ? `<span class="badge request">${r.unread} ${esc(G('newMsg'))}</span>` : ''}${r.rate ? `<span class="badge request">${esc(G('rateNow'))}</span>` : ''}${badge(r.status)}</div>
  <div class="small muted">${esc(r.code)}${r.owner_name ? ` · ${esc(r.owner_name)}` : ''} · ${esc(cn(r.city))}${r.total ? ` · ${esc(birr(r.total))}` : r.offers ? ` · ${r.offers} ${esc(G('offersN'))}` : ''} · ${esc(when(r.last_at))}</div></a>`;
const boardCard = b => `<a class="card post gl-card" href="#/global/bid?id=${esc(b.id)}"><div class="row between"><span class="title grow">${esc(b.title)}</span><span class="badge">${esc(G('k_' + b.kind))}</span></div>
  <div class="small muted">${Number(b.qty).toLocaleString('en')} × · ${esc(src(b.source))} · ${esc(cn(b.city))} · ${esc(when(b.created_at))}</div>
  <div class="row between small gl-card-foot"><span>${b.bids ? `<b>${b.bids}</b> ${esc(G('bidsN'))} · ${esc(G('best'))} <b>${esc(birr(b.best))}</b>` : esc(G('noBids'))}</span>${b.mine ? `<span class="badge ok">${esc(G('yourBid'))}</span>` : b.budget != null ? `<span class="muted">${esc(G('budgetIs'))} ${esc(birr(b.budget))}</span>` : ''}</div></a>`;

// One line for the home page.
export const globalBand = () => `<section class="qt-band gl-band"><img src="icons/globe-144.webp" alt="" width="72" height="72" loading="lazy" decoding="async"><div class="grow"><h2>${esc(G('name'))}</h2><p>${esc(G('homeLine'))}</p></div>
  <div class="qt-band-acts"><a class="btn primary inline" href="#/global/ask">${esc(G('ask'))}</a><a class="btn ghost inline" href="#/global/bids">${esc(G('board'))}</a></div></section>`;

// ---------- landing ----------
async function landing(api) {
  const d = await api.glHome();
  return `<div class="qt gl stack-lg">
    <section class="qt-hero has-photo">${heroPic('samsung-a14')}<div class="stack"><p class="qt-kicker">${icon('globe')} ${esc(G('name'))}</p><h1>${esc(G('title'))}</h1><p class="lead">${esc(G('lead'))}</p>
        <div class="row qt-acts"><a class="btn ghost inline" href="#/global/bids">${icon('gavel')} ${esc(G('board'))}</a>${d.admin ? `<a class="btn ghost inline" href="#/global/desk">${icon('till')} ${esc(G('desk'))}${d.waiting ? ` <b class="adm-n">${d.waiting}</b>` : ''}</a>` : ''}</div></div>
      <form class="card stack qt-calc" data-form="gl-start"><label>${esc(G('startLabel'))}<input name="title" type="text" required minlength="4" maxlength="100" placeholder="${esc(G('startPh'))}" autocomplete="off"></label>
        <button class="btn primary" type="submit">${esc(G('startGo'))}</button><p class="small muted">${esc(G('whatHint'))}</p></form></section>
    ${d.mine.length ? `<section class="stack"><h2>${esc(G('mine'))}</h2><div class="stack">${d.mine.slice(0, 6).map(mineCard).join('')}</div></section>` : ''}
    <section class="stack"><h2>${esc(G('how'))}</h2><ol class="qt-how">${[1, 2, 3, 4].map(n => `<li><b>${esc(G('how' + n))}</b><span>${esc(G('how' + n + 'b'))}</span></li>`).join('')}</ol></section>
    <section class="stack"><div class="section-head"><h2>${esc(G('openNow'))}</h2><a href="#/global/bids">${esc(G('seeAll'))} ${icon('arrow')}</a></div>${d.board.length ? `<div class="qt-grid">${d.board.map(boardCard).join('')}</div>` : empty(G('noBoard'))}</section>
    <section class="card flat stack-s"><b>${esc(G('cost'))}</b><p class="small">${esc(G('costList'))}</p><p class="small muted">${esc(G('serviceFee'))}: ${esc(feeText(d.fees))} · ${esc(G('advance'))}: ${d.fees.advance_pct}%</p></section>
    <details class="card flat"><summary><b>${esc(G('banned'))}</b></summary><p class="small" style="margin-top:8px">${esc(G('bannedList'))}</p><p class="small muted">${esc(G('bannedNote'))}</p></details>
  </div>`;
}

// ---------- asking ----------
async function askScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  // "Ask again" fills the form from a finished request of one's own; "something similar" keeps everything but the thing itself
  const old = q.again ? await api.glRequest(q.again).catch(() => null) : null, pre = old?.role === 'owner' ? againFrom(old) : null;
  if (pre && q.similar === '1') Object.assign(pre, { title: '', details: '', link: '', qty: 1 });
  const v = pre ?? { title: (q.what ?? '').slice(0, 100), details: '', kind: '', qty: 1, link: '', source: 'any', budget: '', show_budget: true, city: 'Addis Ababa', phone: '', open_bids: true };
  const on = b => (b ? 'checked' : '');
  return `<div class="stack qt gl qt-narrow">${back()}<h1>${esc(G('askTitle'))}</h1>
    ${pre ? `<p class="card flat small gl-again">${esc(G('filledFrom'))} <a class="link" href="#/global/r?id=${esc(old.id)}">${esc(pre.code)}</a>. ${esc(G('changeWhat'))}</p>` : ''}
    <form class="stack-lg" data-form="gl-ask">
      <section class="card stack"><label>${esc(G('what'))}<input name="title" type="text" required minlength="4" maxlength="100" value="${esc(String(v.title).slice(0, 100))}" placeholder="${esc(G('startPh'))}"><small class="muted">${esc(G('whatHint'))}</small></label>
        <label>${esc(G('details'))}<textarea name="details" rows="4" maxlength="1000" placeholder="${esc(G('detailsPh'))}">${esc(v.details)}</textarea></label>
        <div class="qt-two"><label>${esc(G('kind'))}${select('kind', KINDS, v.kind, k => G('k_' + k))}</label><label>${esc(G('qty'))}<input name="qty" type="number" inputmode="numeric" min="1" max="10000" step="1" required value="${esc(v.qty)}"></label></div>
        <label>${esc(G('link'))}<input name="link" type="text" inputmode="url" maxlength="300" placeholder="${esc(G('linkPh'))}" autocomplete="off" value="${esc(v.link)}"></label>
        ${picField()}</section>
      <section class="card stack"><label>${esc(G('source'))}${select('source', SOURCES.map(s => s.id), v.source, src)}</label>
        <label>${esc(G('budget'))}<input name="budget" type="number" inputmode="numeric" min="100" max="50000000" step="1" value="${esc(v.budget ?? '')}"></label>
        <label class="row qt-check"><input type="checkbox" name="show_budget" ${on(v.show_budget)}><span>${esc(G('showBudget'))}</span></label>
        <label>${esc(G('needBy'))}<input name="need_by" type="date"></label></section>
      <section class="card stack"><div class="qt-two"><label>${esc(G('city'))}${select('city', CITIES.map(c => c.name), v.city, cn)}</label><label>${esc(G('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel" value="${esc(v.phone)}"></label></div>
        <label class="row qt-check"><input type="checkbox" name="open_bids" ${on(v.open_bids)}><span>${esc(G('openBids'))}<small class="muted"> — ${esc(G('openBidsHint'))}</small></span></label></section>
      <section class="card flat stack-s"><b>${esc(G('banned'))}</b><p class="small">${esc(G('bannedList'))}</p>
        <label class="row qt-check"><input type="checkbox" name="agreed" required><span>${esc(G('agree'))}</span></label></section>
      <button class="btn primary" type="submit">${esc(G('send'))}</button>
    </form></div>`;
}

// ---------- one request: for the person who asked, and for the admin who answers ----------
const offerCard = (o, r) => {
  const admin = r.role === 'admin', open = r.status === 'open' && o.status === 'live', st = o.expired ? 'expired' : o.status;
  return `<article class="card stack-s gl-offer ${esc(st)}"><div class="row between"><b class="grow gl-who">${o.kind === 'nekir' ? `${MARK} ${esc(G('nekir'))}` : `${o.by_id ? `<a class="link" href="#/page/${esc(o.by_id)}">${esc(o.by_name)}</a>` : esc(o.by_name)} <span class="badge verified">${esc(G('verified'))}</span>`}</b>${offerBadge(st)}</div>
    ${repLine(o, o.rep)}
    <div class="small muted">${esc(G('from'))} ${esc(src(o.source))} · ${o.days} ${esc(G('days'))} · ${esc(when(o.created_at))}${open && o.valid_until ? ` · ${esc(G('validTill'))} ${esc(ethDay(o.valid_until))}` : ''}</div>
    ${o.kind === 'nekir' ? sums(o) : `<b class="big-price">${esc(birr(o.total))}</b><span class="small muted">${esc(G('allIn'))}</span>`}
    ${o.note ? `<p class="small" style="white-space:pre-wrap">${esc(o.note)}</p>` : ''}${o.rep?.last && open ? `<p class="small muted gl-said">${esc(G('buyerSaid'))} “${esc(o.rep.last.text)}”</p>` : ''}${admin ? `<span class="small muted">${esc(G('keeps'))}: ${esc(birr(o.keeps))}</span>` : ''}
    ${open && o.expired && !admin ? `<p class="small warn-text">${esc(G('expiredNote'))}</p>` : ''}
    ${open && !admin && !o.expired ? `<button class="btn primary" type="button" data-action="gl-accept" data-id="${esc(r.id)}" data-offer="${esc(o.id)}">${esc(G('accept'))}</button>` : ''}
    ${open && admin ? `<button class="btn ghost inline" type="button" data-action="gl-withdraw" data-id="${esc(r.id)}" data-offer="${esc(o.id)}">${esc(G('remove'))}</button>` : ''}</article>`;
};
const quoteForm = (r, fees) => `<details class="card qt-new" ${r.offers.some(o => o.kind === 'nekir') ? '' : 'open'}><summary><b>${icon('plus')} ${esc(G('quote'))}</b></summary><form class="stack" data-form="gl-quote" data-id="${esc(r.id)}" style="margin-top:12px">
    <div class="qt-two"><label>${esc(G('fromCountry'))}${select('source', SOURCES.filter(s => s.id !== 'any').map(s => s.id), r.source === 'any' ? '' : r.source, src)}</label><label>${esc(G('daysToArrive'))}<input name="days" type="number" inputmode="numeric" min="1" max="180" step="1" required></label></div>
    <div class="qt-three"><label class="small">${esc(G('item'))}<input name="item" type="number" inputmode="numeric" min="1" step="1" required></label><label class="small">${esc(G('shipping'))}<input name="shipping" type="number" inputmode="numeric" min="0" step="1" required></label>
      <label class="small">${esc(G('duty'))}<input name="duty" type="number" inputmode="numeric" min="0" step="1" required></label></div>
    <div class="qt-two"><label>${esc(G('note'))}<input name="note" type="text" maxlength="300"></label><label>${esc(G('validL'))}<input name="valid" type="number" inputmode="numeric" min="1" max="${VALID.max}" step="1" required value="${VALID.days}"></label></div>
    <p class="small muted">${esc(G('quoteHint'))} ${esc(feeText(fees))}</p><button class="btn primary" type="submit">${esc(G('sendQuote'))}</button></form></details>`;
// The admin marks it shipped with the carrier's details, and can correct them while it travels.
const shipForm = (r, update = false) => `<form class="stack" data-form="gl-ship" data-id="${esc(r.id)}" data-mode="${update ? 'update' : 'step'}">
    <datalist id="gl-carriers">${CARRIERS.map(c => `<option value="${esc(c)}"></option>`).join('')}</datalist>
    <div class="qt-two"><label>${esc(G('carrier'))}<input name="carrier" type="text" list="gl-carriers" required minlength="2" maxlength="60" autocomplete="off" value="${esc(r.shipment?.carrier ?? '')}"></label>
      <label>${esc(G('tracking'))}<input name="tracking" type="text" required minlength="4" maxlength="40" autocomplete="off" spellcheck="false" value="${esc(r.shipment?.tracking ?? '')}"></label></div>
    ${dayInput('eta', G('eta'), r.shipment?.eta)}<p class="small muted">${esc(G('shipHint'))}</p>
    <button class="btn primary" type="submit">${update ? esc(G('shipUpdate')) : `${icon('check')} ${esc(G('do_shipped'))}`}</button></form>`;
const rateBox = r => (r.rating ? `<section class="card flat stack-s gl-rated"><b>${esc(G('yourRating'))}</b>${starsOf(r.rating.stars)}${r.rating.text ? `<p class="small" style="white-space:pre-wrap">“${esc(r.rating.text)}”</p>` : ''}</section>`
  : r.can_rate ? `<form class="card stack gl-rate" data-form="gl-rate" data-id="${esc(r.id)}"><b>${esc(G('rateTitle'))}</b>
      <div class="star-pick" role="radiogroup" aria-label="${esc(G('rateTitle'))}">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${n === 5 ? 'checked' : ''}><span>${n}★</span></label>`).join('')}</div>
      <label>${esc(G('reviewL'))}<textarea name="text" rows="2" maxlength="300" placeholder="${esc(G('reviewPh'))}"></textarea></label><p class="small muted">${esc(G('rateHint'))}</p>
      <button class="btn primary" type="submit">${esc(G('rateGo'))}</button></form>` : '');
async function requestScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  const r = await api.glRequest(q.id);
  if (!r) return `<div class="stack">${back()}${empty(G('notFound'))}</div>`;
  const admin = r.role === 'admin', w = r.accepted, over = ['delivered', 'cancelled'].includes(r.status), fees = (await api.glHome()).fees;
  const money = w ? `<section class="card stack gl-pay"><div class="row between"><b class="grow">${esc(G('advance'))} (${fees.advance_pct}%)</b><span class="badge ${r.advance_paid ? 'ok' : 'warn'}">${esc(G(r.advance_paid ? 'paid' : 'notPaid'))}</span></div>
      <dl class="sums"><dt>${esc(G('total'))}</dt><dd>${esc(birr(w.total))}</dd><dt>${esc(G('advance'))}</dt><dd>${esc(birr(r.advance))}</dd><dt class="t">${esc(G('rest'))}</dt><dd class="t">${esc(birr(w.total - r.advance))}</dd></dl>
      ${r.advance_paid || admin ? '' : `<p class="small muted">${esc(G('payHow'))}</p>`}</section>` : '';
  const adminBox = admin ? `<section class="card stack gl-admin"><b>${icon('shield')} ${esc(G('asNekir'))}</b><p class="small">${esc(G('asker'))}: <a class="link" href="#/admin/people?id=${esc(r.owner_id)}">${esc(r.owner_name)}</a> · <a class="link" href="tel:${esc(r.phone)}">${esc(r.phone)}</a></p>
      ${r.status === 'agreed' && !r.advance_paid ? `<button class="btn primary" type="button" data-action="gl-advance" data-id="${esc(r.id)}">${esc(G('gotAdvance'))} — ${esc(birr(r.advance))}</button>` : ''}
      ${r.can_step && r.next === 'shipped' ? shipForm(r) : r.can_step ? `<button class="btn primary" type="button" data-action="gl-step" data-id="${esc(r.id)}">${icon('check')} ${esc(G('do_' + r.next))}</button>` : ''}
      ${r.status === 'shipped' ? `<details><summary class="small"><b>${esc(G('shipUpdate'))}</b></summary>${shipForm(r, true)}</details>` : ''}
      ${over ? '' : `<button class="btn ghost danger" type="button" data-action="gl-close" data-id="${esc(r.id)}">${esc(G('close'))}</button>`}</section>${r.status === 'open' ? quoteForm(r, fees) : ''}` : '';
  const shown = r.status === 'open' ? r.offers : r.offers.filter(o => o.status === 'accepted' || admin);
  const chat = `<section class="stack gl-chat"><h2>${esc(G(admin ? 'chatAdmin' : 'chat'))}</h2><div class="stack">${r.messages.length ? r.messages.map(m => `<div class="bubble ${m.mine ? 'mine' : ''}"><div class="small muted">${esc(m.from === 'nekir' ? G('nekir') : admin ? r.owner_name : G('you'))}</div>
        ${m.text ? `<div style="white-space:pre-wrap">${esc(m.text)}</div>` : ''}${pics(m.photos)}<div class="when">${esc(when(m.at))}</div></div>`).join('') : `<p class="small muted">${esc(G('noMsgs'))}</p>`}</div>
      ${r.status === 'cancelled' ? '' : `<form class="card stack" data-form="gl-say" data-id="${esc(r.id)}"><label>${esc(G('sendMsg'))}<textarea name="text" rows="2" maxlength="1000" placeholder="${esc(G('msgPh'))}"></textarea></label>
        <div class="row gl-say-acts">${attach()}<button class="btn primary inline" type="submit">${icon('send')} ${esc(G('sendMsg'))}</button></div></form>`}
      ${!admin && api.isDemo && api.samples && !over ? `<button class="btn inline" type="button" data-action="gl-open-admin" data-id="${esc(r.id)}">${esc(G('openAdmin'))}</button>` : ''}</section>`;
  return `<div class="stack-lg qt gl qt-narrow">${back(admin ? '#/global/desk' : '#/global', admin ? G('desk') : G('back'))}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(r.title)}</h1>${badge(r.status)}</div><p class="small muted">${esc(G('code'))}: <b>${esc(r.code)}</b> · ${esc(when(r.created_at))} · ${esc(G(r.open_bids ? 'bidsOn' : 'bidsOff'))}</p>${progress(r.status)}
      ${r.status === 'cancelled' && r.close_reason ? `<p class="card flat warn-text">${esc(G('closedWhy'))}: ${esc(r.close_reason)}</p>` : ''}</section>
    ${adminBox}
    ${!admin && r.status === 'arrived' ? `<button class="btn primary" type="button" data-action="gl-received" data-id="${esc(r.id)}">${icon('check')} ${esc(G('received'))}</button>` : ''}
    ${r.shipment && ['shipped', 'arrived'].includes(r.status) ? `<section class="card stack-s gl-ship"><b>${icon('truck')} ${esc(G('shipTitle'))}</b><dl class="gl-dl"><dt>${esc(G('carrier'))}</dt><dd>${esc(r.shipment.carrier)}</dd>
      <dt>${esc(G('tracking'))}</dt><dd class="gl-track">${esc(r.shipment.tracking)}</dd><dt>${esc(G('eta'))}</dt><dd>${esc(ethDay(r.shipment.eta))}</dd></dl></section>` : ''}
    ${!admin ? rateBox(r) : r.rating ? `<section class="card flat stack-s gl-rated"><b>${esc(G('buyerRated'))}</b>${starsOf(r.rating.stars)}${r.rating.text ? `<p class="small">“${esc(r.rating.text)}”</p>` : ''}</section>` : ''}
    ${!admin && r.status === 'delivered' ? `<div class="row gl-again-acts"><a class="btn ghost inline" href="#/global/ask?again=${esc(encodeURIComponent(r.id))}">${esc(G('again'))}</a><a class="btn ghost inline" href="#/global/ask?again=${esc(encodeURIComponent(r.id))}&amp;similar=1">${esc(G('similar'))}</a></div>` : ''}
    ${money}
    <section class="stack"><h2>${esc(G('offers'))}${r.status === 'open' && r.offers.length ? ` (${r.offers.length})` : ''}</h2>${shown.length ? `<div class="qt-grid gl-offers">${shown.map(o => offerCard(o, r)).join('')}</div>` : `<p class="card flat small muted">${esc(G('noOffers'))}</p>`}</section>
    <section class="card stack"><b>${esc(G('wanted'))}</b>${r.details ? `<p style="white-space:pre-wrap">${esc(r.details)}</p>` : ''}${pics(r.photos, r.title)}${facts(r)}
      ${r.city !== 'Addis Ababa' ? `<p class="small muted">${esc(G('viaQatera'))} <b>${esc(cn(r.city))}</b>. <a class="link" href="#/qatera?from=Addis%20Ababa&to=${encodeURIComponent(r.city)}">${esc(G('qateraPrice'))}</a></p>` : ''}</section>
    ${chat}
    <section class="stack"><h2>${esc(G('journey'))}</h2>${timeline(r.events, r.shipment)}</section>
    ${r.can_cancel ? `<button class="btn ghost danger" type="button" data-action="gl-cancel" data-id="${esc(r.id)}">${esc(G('cancel'))}</button>` : ''}</div>`;
}

// ---------- the bid board: open to everyone, bidding is for verified sellers ----------
async function boardScreen(api, q) {
  const me = await api.me(), mine = q.mine === '1' && !!me;
  const tabs = `<nav class="tabs" aria-label="${esc(G('boardTitle'))}"><a class="tab" aria-current="${!mine}" href="#/global/bids">${esc(G('openReqs'))}</a>${me ? `<a class="tab" aria-current="${mine}" href="#/global/bids?mine=1">${esc(G('myBids'))}</a>` : ''}</nav>`;
  let body;
  if (mine) {
    const list = await api.glMyBids();
    body = list.length ? `<div class="stack">${list.map(b => `<a class="card post gl-mine" href="${b.open ? `#/global/bid?id=${esc(b.request)}` : '#/global/bids?mine=1'}"><div class="row between"><span class="title grow">${esc(b.title)}</span><span class="badge ${b.status === 'accepted' ? 'ok' : b.status === 'live' ? 'warn' : ''}">${esc(G('o_' + b.status))}</span></div>
      <div class="small muted">${esc(birr(b.total))} · ${b.days} ${esc(G('days'))} · ${esc(src(b.source))} · ${esc(cn(b.city))} · ${esc(when(b.created_at))}</div>${b.status === 'accepted' ? `<div class="small"><b>${esc(G('won'))}</b> · ${esc(G('youGet'))} ${esc(birr(b.total - b.keeps))}</div>` : ''}</a>`).join('')}</div>` : empty(G('noMyBids'), 'gavel');
  } else {
    const d = await api.glBoard({ kind: KINDS.includes(q.kind) ? q.kind : '' });
    body = `${d.kinds.length > 1 ? `<nav class="tabs gl-kinds" aria-label="${esc(G('kind'))}"><a class="tab" aria-current="${!KINDS.includes(q.kind)}" href="#/global/bids">${esc(G('all'))}</a>${KINDS.filter(k => d.kinds.includes(k)).map(k => `<a class="tab" aria-current="${k === q.kind}" href="#/global/bids?kind=${k}">${esc(G('k_' + k))}</a>`).join('')}</nav>` : ''}
      ${d.items.length ? `<div class="qt-grid">${d.items.map(boardCard).join('')}</div>` : empty(G('noBoard'), 'gavel', `<p class="empty-cta"><a class="btn primary inline" href="#/global/ask">${esc(G('ask'))}</a></p>`)}`;
  }
  return `<div class="stack-lg qt gl">${back()}<section class="stack"><h1>${esc(G('boardTitle'))}</h1><p class="lead">${esc(G('boardLead'))}</p></section>${tabs}${body}</div>`;
}
async function bidScreen(api, q) {
  const me = await api.me(), b = await api.glBoardItem(q.id);
  if (!b) return `<div class="stack">${back('#/global/bids', G('board'))}${empty(G('notOpen'), 'gavel')}</div>`;
  const m = b.mine, keep = b.fees.bid_pct;
  const form = `<form class="card stack" data-form="gl-bid" data-id="${esc(b.id)}"><b>${esc(G(m ? 'changeBid' : 'bid'))}</b><label>${esc(G('bidPrice'))}<input name="price" type="number" inputmode="numeric" min="100" max="50000000" step="1" required value="${esc(m?.total ?? '')}"></label>
      <div class="qt-two"><label>${esc(G('fromCountry'))}${select('source', SOURCES.filter(s => s.id !== 'any').map(s => s.id), m?.source ?? (b.source === 'any' ? '' : b.source), src)}</label>
        <label>${esc(G('daysToArrive'))}<input name="days" type="number" inputmode="numeric" min="1" max="180" step="1" required value="${esc(m?.days ?? '')}"></label></div>
      <div class="qt-two"><label>${esc(G('note'))}<input name="note" type="text" maxlength="300" value="${esc(m?.note ?? '')}"></label><label>${esc(G('validL'))}<input name="valid" type="number" inputmode="numeric" min="1" max="${VALID.max}" step="1" required value="${VALID.days}"></label></div>
      <p class="small muted">${esc(G('bidRule'))} ${keep}%</p>
      <button class="btn primary" type="submit">${esc(G(m ? 'changeBid' : 'bid'))}</button></form>`;
  const act = !me ? `<a class="btn primary" href="#/signin?tab=login">${esc(G('signIn'))}</a>`
    : b.own ? `<div class="card flat stack"><p>${esc(G('ownReq'))}</p><a class="btn primary inline" href="#/global/r?id=${esc(b.id)}">${esc(G('openMine'))}</a></div>`
    : me.admin ? `<div class="card flat stack"><p>${esc(G('adminBids'))}</p><a class="btn primary inline" href="#/global/r?id=${esc(b.id)}">${esc(G('openReq'))}</a></div>`
    : b.problem ? `<div class="card flat stack"><p>${esc(b.problem === 'only verified sellers can bid' ? G('sellerOnly') : sayGError(b.problem))}</p><a class="btn primary inline" href="#/verify">${esc(G('getVerified'))}</a></div>`
    : `${m ? `<section class="card stack-s gl-offer ${m.expired ? 'expired' : 'accepted'}"><div class="row between"><span class="small muted grow">${esc(G('yourBid'))}</span>${m.expired ? offerBadge('expired') : ''}</div><b class="big-price">${esc(birr(m.total))}</b><span class="small muted">${m.days} ${esc(G('days'))} · ${esc(src(m.source))} · ${esc(G('youGet'))} ${esc(birr(m.total - m.keeps))}${m.valid_until && !m.expired ? ` · ${esc(G('validTill'))} ${esc(ethDay(m.valid_until))}` : ''}</span>
        ${m.expired ? `<p class="small warn-text">${esc(G('expiredMine'))}</p>` : ''}
        <button class="btn ghost inline" type="button" data-action="gl-withdraw" data-id="${esc(b.id)}" data-offer="${esc(m.id)}">${esc(G('withdraw'))}</button></section>` : ''}${form}`;
  return `<div class="stack-lg qt gl qt-narrow">${back('#/global/bids', G('board'))}
    <section class="stack"><p class="qt-kicker">${icon('gavel')} ${esc(G('wants'))}</p><h1>${esc(b.title)}</h1><p class="small muted">${esc(when(b.created_at))}</p></section>
    <section class="card stack">${b.details ? `<p style="white-space:pre-wrap">${esc(b.details)}</p>` : ''}${pics(b.photos, b.title)}${facts(b)}</section>
    <p class="card flat gl-best">${b.bids ? `<b>${b.bids}</b> ${esc(G('bidsN'))} · ${esc(G('best'))}: <b>${esc(birr(b.best))}</b>` : esc(G('noBids'))}</p>
    ${act}</div>`;
}

// ---------- the admin's desk ----------
async function deskScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  if (!me.admin) return `<div class="stack">${back()}${empty(sayGError('admins only'), 'shield')}</div>`;
  const d = await api.glDesk(), T = ['wait', 'open', 'go', 'done'], tab = T.includes(q.t) ? q.t : 'wait';
  return `<div class="stack-lg qt gl gl-desk">${back()}<h1>${esc(G('desk'))}</h1>
    <nav class="tabs" aria-label="${esc(G('desk'))}">${T.map(k => `<a class="tab" aria-current="${k === tab}" href="#/global/desk?t=${k}">${esc(G('t_' + k))}${d[k].length ? ` <b class="adm-n">${d[k].length}</b>` : ''}</a>`).join('')}</nav>
    <div class="stack">${d[tab].length ? d[tab].map(mineCard).join('') : empty(G('noneHere'), 'check')}</div></div>`;
}
// The line on the admin's overview page.
export async function globalQueue(api) { return { n: api.glWaiting ? await api.glWaiting() : 0, label: G('w_global'), href: '#/global/desk' }; }

export async function globalRoute(name, arg, q, api) {
  if (name !== 'global' || !api.glHome) return null;
  const R = { '': ['home', landing], ask: ['home', askScreen], r: ['deals', requestScreen], bids: ['home', boardScreen], bid: ['home', bidScreen], desk: ['me', deskScreen] }[arg];
  return R ? { html: await R[1](api, q), tab: R[0] } : null;
}

// ---------- forms and buttons ----------
const val = (f, k) => f.elements[k]?.value?.trim?.() ?? '';
const sure = msg => typeof globalThis.confirm !== 'function' || globalThis.confirm(msg);
// the chosen photos, checked and made small (about 1000 px) so they are quick to send and to keep
const chosen = async f => Promise.all(checkPhotos(f.elements.photos?.files ?? []).map(x => shrink(x, 1000, 0.78)));
const ship = f => ({ carrier: val(f, 'carrier'), tracking: val(f, 'tracking'), eta: val(f, 'eta') });
export const globalForms = {
  'gl-start': async (f, { go }) => go(`#/global/ask?what=${encodeURIComponent(val(f, 'title'))}`),
  'gl-ask': async (f, { api, toast, go }) => {
    const id = await api.glAsk({ title: val(f, 'title'), details: val(f, 'details'), kind: val(f, 'kind'), qty: val(f, 'qty'), link: val(f, 'link'), source: val(f, 'source'), budget: val(f, 'budget'), show_budget: f.elements.show_budget.checked,
      need_by: val(f, 'need_by'), city: val(f, 'city'), phone: val(f, 'phone'), open_bids: f.elements.open_bids.checked, agreed: f.elements.agreed.checked, photos: await chosen(f) });
    note('need', { title: val(f, 'title') });                  // something like it may already be on Nekir
    toast(G('asked')); go(`#/global/r?id=${encodeURIComponent(id)}`);
  },
  'gl-say': async (f, { api, route }) => {
    await api.glSay(f.dataset.id, val(f, 'text'), await chosen(f)); f.elements.text.value = '';
    if (f.elements.photos) f.elements.photos.value = '';
    globalThis.document?.activeElement?.blur?.(); await route(true);
  },
  'gl-quote': async (f, { api, toast, route }) => { await api.glQuote(f.dataset.id, { source: val(f, 'source'), days: val(f, 'days'), item: val(f, 'item'), shipping: val(f, 'shipping'), duty: val(f, 'duty'), note: val(f, 'note'), valid: val(f, 'valid') }); toast(G('quoted')); await route(); },
  'gl-bid': async (f, { api, toast, route }) => { await api.glBid(f.dataset.id, { price: val(f, 'price'), source: val(f, 'source'), days: val(f, 'days'), note: val(f, 'note'), valid: val(f, 'valid') }); toast(G('bidSent')); await route(); },
  'gl-ship': async (f, { api, toast, route }) => { if (f.dataset.mode === 'update') await api.glShipment(f.dataset.id, ship(f)); else await api.glStep(f.dataset.id, ship(f)); toast(G(f.dataset.mode === 'update' ? 'saved' : 'done')); await route(); },
  'gl-rate': async (f, { api, toast, route }) => { await api.glRate(f.dataset.id, { stars: val(f, 'stars'), text: val(f, 'text') }); toast(G('rated')); await route(); },
};
export const globalActions = {
  'gl-accept': async (id, el, { api, toast, route }) => { if (!sure(G('sureAccept'))) return; await api.glAccept(id, el.dataset.offer); toast(G('accepted')); await route(); },
  'gl-cancel': async (id, _el, { api, toast, route }) => { if (!sure(G('sureCancel'))) return; await api.glCancel(id); toast(G('cancelled')); await route(); },
  'gl-received': async (id, _el, { api, toast, route }) => { if (!sure(G('sureReceived'))) return; await api.glReceived(id); toast(G('done')); await route(); },
  'gl-withdraw': async (id, el, { api, toast, route }) => { await api.glWithdraw(id, el.dataset.offer); toast(G('withdrawn')); await route(); },
  'gl-advance': async (id, _el, { api, toast, route }) => { await api.glAdvance(id); toast(G('done')); await route(); },
  'gl-step': async (id, _el, { api, toast, route }) => { await api.glStep(id); toast(G('done')); await route(); },
  'gl-close': async (id, _el, { api, toast, route }) => { const why = globalThis.prompt?.(G('closeWhy')); if (why == null) return; await api.glClose(id, why); toast(G('done')); await route(); },
  // demo only: step into the admin's shoes to answer your own request
  'gl-open-admin': async (id, _el, { api, go, showUser }) => { await api.logIn('admin@nekir.example', api.samplePassword); await showUser?.(); go(`#/global/r?id=${encodeURIComponent(id)}`); },
};
export function bindGlobal(forms, actions, ctx) {
  const local = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(sayGError(e?.message ?? '')); } };
  for (const [k, fn] of Object.entries(globalForms)) forms[k] = local(f => fn(f, ctx));
  for (const [k, fn] of Object.entries(globalActions)) actions[k] = local((id, el) => fn(id, el, ctx));
}
