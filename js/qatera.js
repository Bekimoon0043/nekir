// Nekir Qatera screens: the landing page with a price estimate, booking, tracking, becoming an agent and the agent's desk.
// The rules are in qatera-core.js. Screens return HTML strings like views.js; all user text goes through esc().
import { esc, birr, when, getLang } from './i18n.js?v=c65565385f';
import { icon } from './icons.js?v=c65565385f';
import { emptyIcon } from './pics.js?v=c65565385f';
import { toEthiopian, formatEth } from './calendar.js?v=c65565385f';
import { Q, sayQError } from './qatera-text.js?v=c65565385f';
import { rideBar, heroPic } from './bento.js?v=c65565385f';
import { CITIES, STEPS, RATES, cityName, quote, nextStop, cleanCode } from './qatera-core.js?v=c65565385f';

const cn = name => cityName(name, getLang());
const ethDay = iso => { const e = toEthiopian(new Date(iso)); return formatEth(e, e.wd, getLang()); };
const back = (href = '#/qatera', label = Q('back')) => `<a class="small muted" href="${href}">← ${esc(label)}</a>`;
const empty = (msg, ic = 'truck', extra = '') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const signInFirst = `<div class="stack">${'<!--signin-->'}</div>`;
const badge = s => `<span class="badge ${s === 'delivered' ? 'ok' : s === 'cancelled' ? 'danger' : s === 'arrived' ? 'request' : 'warn'}">${s === 'moving' ? '<i class="live-dot" aria-hidden="true"></i>' : ''}${esc(Q('st_' + s))}</span>`;
const route = (a, b) => `<span class="qt-route"><b>${esc(cn(a))}</b>${icon('arrow')}<b>${esc(cn(b))}</b></span>`;
const days = d => `${d[0]}–${d[1]} ${Q('days')}`;
const kgText = n => `${Number(n).toLocaleString('en')} ${getLang() === 'en' ? 'kg' : 'ኪ.ግ'}`;
const tel = p => `<a class="link" href="tel:${esc(p)}">${esc(p)}</a>`;
const citySelect = (name, chosen) => `<select name="${name}" required><option value="">${esc(Q('chooseCity'))}</option>${CITIES.map(c => `<option value="${esc(c.name)}" ${c.name === chosen ? 'selected' : ''}>${esc(cn(c.name))}</option>`).join('')}</select>`;
const agentSelect = (name, agents, chosen) => `<select name="${name}" required><option value="">${esc(Q('choose'))}</option>${CITIES.filter(c => agents.some(a => a.city === c.name)).map(c =>
  `<optgroup label="${esc(cn(c.name))}">${agents.filter(a => a.city === c.name).map(a => `<option value="${esc(a.id)}" ${a.id === chosen ? 'selected' : ''}>${esc(a.name)} — ${esc(a.area)}</option>`).join('')}</optgroup>`).join('')}</select>`;
const agentCard = (a, label) => (a ? `<div class="card flat stack-s qt-agent">${label ? `<span class="small muted">${esc(label)}</span>` : ''}<b>${esc(a.name)}</b><span class="small">${esc(cn(a.city))} · ${esc(a.area)}</span>
  <span class="small muted">${esc(Q('hours'))}: ${esc(a.hours)} · ${tel(a.phone)}</span></div>` : '');
// where the goods are, as five steps
const progress = status => { const at = STEPS.indexOf(status); return status === 'cancelled' ? '' : `<ol class="qt-steps" aria-label="${esc(Q('journey'))}">${STEPS.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><span>${i < at ? icon('check') : i + 1}</span><small>${esc(Q('st_' + s))}</small></li>`).join('')}</ol>`; };
const timeline = events => `<ul class="qt-line">${[...events].reverse().map(e => `<li><b>${esc(Q(e.why === 'transit' ? 'ev_transit' : 'ev_' + e.status))}</b><span class="small muted">${esc(cn(e.city))} · ${esc(when(e.at))}</span></li>`).join('')}</ul>`;
const sums = (q, p) => `<dl class="sums"><dt>${esc(Q('freight'))} · ${esc(kgText(q.kg))} · ${q.km} ${esc(Q('km'))}</dt><dd>${esc(birr(q.freight))}</dd>${q.fragile ? `<dt>${esc(Q('fragileFee'))}</dt><dd>${esc(birr(q.fragile))}</dd>` : ''}
  ${q.cover ? `<dt>${esc(Q('cover'))}</dt><dd>${esc(birr(q.cover))}</dd>` : ''}<dt class="t">${esc(Q('total'))}</dt><dd class="t">${esc(birr(q.total))}</dd></dl>
  ${p ? `<p class="small"><span class="badge ${p.paid ? 'ok' : 'warn'}">${esc(Q(p.paid ? 'paid' : 'notPaid'))}</span> <span class="muted">${esc(Q(p.payer === 'sender' ? 'paysOnDrop' : 'paysOnPick'))}</span></p>` : ''}`;
const mineCard = p => `<a class="card post qt-mine" href="#/qatera/p?id=${esc(p.id)}"><div class="row between"><span class="title grow">${esc(p.what)}</span>${badge(p.status)}</div>
  <div class="small">${route(p.from_city, p.to_city)}</div><div class="small muted">${esc(p.code)} · ${esc(kgText(p.kg_final ?? p.kg))} · ${esc(birr(p.quote.total))} · ${esc(when(p.created_at))}</div></a>`;
const truckRow = d => `<div class="card flat qt-truck"><div class="row between"><span class="grow">${route(d.from_city, d.to_city)}</span><span class="badge ${d.status === 'moving' ? 'ok' : 'warn'}">${esc(Q(d.status === 'moving' ? 'onRoad' : 'loading'))}</span></div>
  ${rideBar(d.pct, `${d.pct}% ${Q('full')}`, d.status === 'moving')}<div class="small muted">${d.pct}% ${esc(Q('full'))}${d.status === 'loading' ? ` · ${esc(Q('leaves'))} ${esc(ethDay(d.leaves_at))}` : ''}</div></div>`;

// One line for the home page.
export const qateraBand = () => `<section class="qt-band"><img src="icons/truck-144.webp" alt="" width="72" height="72" loading="lazy" decoding="async"><div class="grow"><h2>${esc(Q('name'))}</h2><p>${esc(Q('homeLine'))}</p></div>
  <div class="qt-band-acts"><a class="btn primary inline" href="#/qatera/send">${esc(Q('send'))}</a><a class="btn ghost inline" href="#/qatera/track">${esc(Q('track'))}</a></div></section>`;

// ---------- landing ----------
async function landing(api, q) {
  const d = await api.qtHome(), has = c => d.agents.some(a => a.city === c);
  const est = q.from && q.to && q.kg ? quote({ from: q.from, to: q.to, kg: q.kg }, d.rates) : null, missing = est && [q.from, q.to].find(c => !has(c));
  const result = !q.from ? '' : !est ? `<p class="small warn-text">${esc(sayQError(q.from === q.to ? 'Qatera carries between cities, not inside one' : 'weight must be between 0.5 and 1000 kg'))}</p>`
    : `<div class="qt-price" role="status"><span class="small muted">${esc(Q('about'))} · ${esc(kgText(est.kg))}</span><b class="big-price">${esc(birr(est.total))}</b>
        <span class="small">${esc(days(est.days))} · ${est.km} ${esc(Q('km'))}${est.via_hub ? ` · ${esc(Q('viaHub'))}` : ''}</span><span class="small muted">${esc(Q('finalNote'))}</span>
        ${missing ? `<span class="small warn-text">${esc(Q('noAgentThere'))}: ${esc(cn(missing))}</span><a class="btn ghost inline" href="#/qatera/agent">${esc(Q('beAgent'))}</a>`
          : `<a class="btn primary" href="#/qatera/send?from=${encodeURIComponent(q.from)}&to=${encodeURIComponent(q.to)}&kg=${encodeURIComponent(q.kg)}">${esc(Q('sendThis'))}</a>`}</div>`;
  const deskLink = d.agent?.status === 'approved' || d.admin ? `<a class="btn ghost inline" href="#/qatera/desk">${icon('till')} ${esc(Q('desk'))}</a>` : `<a class="btn ghost inline" href="#/qatera/agent">${esc(Q('beAgent'))}</a>`;
  return `<div class="qt stack-lg">
    <section class="qt-hero has-photo">${heroPic('isuzu')}<div class="stack"><p class="qt-kicker">${icon('truck')} ${esc(Q('name'))}</p><h1>${esc(Q('title'))}</h1><p class="lead">${esc(Q('lead'))}</p>
        <div class="row qt-acts"><a class="btn primary inline" href="#/qatera/send">${esc(Q('send'))}</a>${deskLink}</div></div>
      <form class="card stack qt-calc" data-form="qt-quote"><b>${esc(Q('calc'))}</b>
        <div class="qt-two"><label>${esc(Q('from'))}${citySelect('from', q.from)}</label><label>${esc(Q('to'))}${citySelect('to', q.to)}</label></div>
        <label>${esc(Q('kg'))}<input name="kg" type="number" inputmode="decimal" min="0.5" max="1000" step="0.5" required value="${esc(q.kg ?? '')}"></label>
        <button class="btn primary" type="submit">${esc(Q('seePrice'))}</button>${result}</form></section>
    <form class="card row qt-track" data-form="qt-track"><label class="grow">${esc(Q('track'))}<input name="code" type="text" required maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="${esc(Q('codePh'))}"></label><button class="btn inline" type="submit">${icon('search')} ${esc(Q('find'))}</button></form>
    ${d.mine.length ? `<section class="stack"><h2>${esc(Q('mine'))}</h2><div class="stack">${d.mine.slice(0, 6).map(mineCard).join('')}</div></section>` : ''}
    <section class="stack"><h2>${esc(Q('how'))}</h2><ol class="qt-how">${[1, 2, 3, 4].map(n => `<li><b>${esc(Q('how' + n))}</b><span>${esc(Q('how' + n + 'b'))}</span></li>`).join('')}</ol></section>
    <section class="stack"><h2>${esc(Q('trucks'))}</h2>${d.departures.length ? `<div class="qt-grid">${d.departures.map(truckRow).join('')}</div>` : empty(Q('noTrucks'))}</section>
    <section class="stack"><h2>${esc(Q('agents'))}</h2><div class="qt-grid">${d.agents.map(a => agentCard(a)).join('')}</div>
      <p class="small muted">${esc(Q('agentLead'))} <a class="link" href="#/qatera/agent">${esc(Q('beAgent'))}</a></p></section>
    <details class="card flat"><summary><b>${esc(Q('banned'))}</b></summary><p class="small" style="margin-top:8px">${esc(Q('bannedList'))}</p><p class="small muted">${esc(Q('packTip'))}</p></details>
  </div>`;
}

// ---------- booking ----------
async function sendScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  const d = await api.qtHome(), first = c => d.agents.find(a => a.city === c)?.id, r = d.rates;
  return `<div class="stack qt qt-narrow">${back()}<h1>${esc(Q('sendTitle'))}</h1>
    <form class="stack-lg" data-form="qt-book">
      <section class="card stack"><label>${esc(Q('dropAgent'))}${agentSelect('from_agent', d.agents, first(q.from))}</label><label>${esc(Q('pickAgent'))}${agentSelect('to_agent', d.agents, first(q.to))}</label></section>
      <section class="card stack"><label>${esc(Q('what'))}<input name="what" type="text" required minlength="3" maxlength="120" placeholder="${esc(Q('whatPh'))}"></label>
        <div class="qt-two"><label>${esc(Q('kg'))}<input name="kg" type="number" inputmode="decimal" min="0.5" max="1000" step="0.5" required value="${esc(q.kg ?? '')}"></label>
          <label>${esc(Q('piecesN'))}<input name="pieces" type="number" inputmode="numeric" min="1" max="50" step="1" required value="1"></label></div>
        <fieldset class="qt-size"><legend class="small">${esc(Q('size'))}</legend><div class="qt-three">${['l', 'w', 'h'].map(k => `<label class="small">${esc(Q(k))}<input name="${k}" type="number" inputmode="numeric" min="1" max="300" step="1"></label>`).join('')}</div>
          <p class="small muted">${esc(Q('sizeHint'))}</p></fieldset>
        <label class="row qt-check"><input type="checkbox" name="fragile"><span>${esc(Q('fragile'))} (+${r.fragile_pct}%)</span></label>
        <label>${esc(Q('value'))}<input name="value" type="number" inputmode="numeric" min="0" max="500000" step="1"></label>
        <label class="row qt-check"><input type="checkbox" name="insure"><span>${esc(Q('insure'))}<small class="muted"> — ${esc(Q('insureHint'))} ${r.cover_pct}%</small></span></label></section>
      <section class="card stack"><div class="qt-two"><label>${esc(Q('toName'))}<input name="to_name" type="text" required minlength="2" maxlength="80" autocomplete="off"></label>
          <label>${esc(Q('toPhone'))}<input name="to_phone" type="tel" required placeholder="09…" autocomplete="off"></label></div>
        <label>${esc(Q('myPhone'))}<input name="sender_phone" type="tel" required placeholder="09…" autocomplete="tel"></label>
        <fieldset class="stack-s"><legend>${esc(Q('whoPays'))}</legend><label class="row qt-check"><input type="radio" name="payer" value="sender" checked><span>${esc(Q('paySender'))}</span></label>
          <label class="row qt-check"><input type="radio" name="payer" value="receiver"><span>${esc(Q('payReceiver'))}</span></label></fieldset></section>
      <section class="card flat stack-s"><b>${esc(Q('banned'))}</b><p class="small">${esc(Q('bannedList'))}</p><p class="small muted">${esc(Q('packTip'))}</p>
        <label class="row qt-check"><input type="checkbox" name="agreed" required><span>${esc(Q('agree'))}</span></label></section>
      <p class="small muted">${esc(Q('finalNote'))}</p>
      <button class="btn primary" type="submit">${esc(Q('book'))}</button>
    </form></div>`;
}

// ---------- one shipment, for the person who sent it (and the agents who handle it) ----------
async function parcelScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  const p = await api.qtParcel(q.id);
  if (!p) return `<div class="stack">${back()}${empty(sayQError('shipment not found'))}</div>`;
  const by = new Date(new Date(p.created_at).getTime() + RATES.hold_days * 864e5).toISOString();
  return `<div class="stack-lg qt qt-narrow">${back()}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(p.what)}</h1>${badge(p.status)}</div><p>${route(p.from_city, p.to_city)} <span class="small muted">· ${esc(days(p.quote.days))}${p.quote.via_hub ? ` · ${esc(Q('viaHub'))}` : ''}</span></p>${progress(p.status)}</section>
    <section class="card stack qt-codes"><div><span class="small muted">${esc(Q('code'))}</span><b class="qt-code">${esc(p.code)}</b><a class="small link" href="#/qatera/track?code=${esc(p.code)}">${esc(Q('trackLink'))}</a></div>
      ${p.pin && !['delivered', 'cancelled'].includes(p.status) ? `<div><span class="small muted">${esc(Q('pin'))}</span><b class="qt-code">${esc(p.pin)}</b><span class="small muted">${esc(Q('pinHint'))}</span></div>` : ''}</section>
    ${p.status === 'booked' ? `<p class="card flat small"><b>${esc(Q('bringBy'))}:</b> ${esc(ethDay(by))}</p>` : ''}
    <div class="qt-grid">${agentCard(p.from, Q('dropAt'))}${agentCard(p.to, Q('collectAt'))}</div>
    <section class="card stack"><b>${esc(Q('price'))}</b>${sums(p.quote, p)}
      <p class="small muted">${esc(Q('receiver'))}: ${esc(p.to_name)} · ${esc(p.to_phone)} · ${p.pieces} ${esc(Q('pieces'))}${p.kg_final ? ` · ${esc(Q('weighed'))}: ${esc(kgText(p.kg_final))}` : ''}</p></section>
    <section class="stack"><h2>${esc(Q('journey'))}</h2>${timeline(p.events)}</section>
    ${p.mine && p.status === 'booked' ? `<button class="btn ghost danger" type="button" data-action="qt-cancel" data-id="${esc(p.id)}">${esc(Q('cancel'))}</button>` : ''}</div>`;
}

// ---------- tracking: open to anyone who holds the number ----------
async function trackScreen(api, q) {
  const code = (q.code ?? '').trim(), p = code ? await api.qtTrack(code) : null;
  const form = `<form class="card row qt-track" data-form="qt-track"><label class="grow">${esc(Q('code'))}<input name="code" type="text" required maxlength="12" autocapitalize="characters" autocomplete="off" placeholder="${esc(Q('codePh'))}" value="${esc(cleanCode(code) ?? code)}"></label><button class="btn primary inline" type="submit">${icon('search')} ${esc(Q('find'))}</button></form>`;
  return `<div class="stack-lg qt qt-narrow">${back()}<h1>${esc(Q('track'))}</h1>${form}
    ${!code ? '' : !p ? empty(Q('notFound'), 'box') : `<section class="stack"><div class="row between"><b class="qt-code grow">${esc(p.code)}</b>${badge(p.status)}</div>
      <p>${route(p.from_city, p.to_city)} <span class="small muted">· ${p.pieces} ${esc(Q('pieces'))} · ${esc(Q('expect'))} ${esc(days(p.days))}${p.via_hub ? ` · ${esc(Q('viaHub'))}` : ''}</span></p>${progress(p.status)}</section>
      ${p.status === 'booked' ? agentCard(p.from_agent, Q('dropAt')) : ['delivered', 'cancelled'].includes(p.status) ? '' : agentCard(p.to_agent, Q('collectAt'))}
      ${p.status === 'arrived' ? `<p class="card flat small">${esc(Q('askCode'))}: ${esc(Q('pinHint'))}</p>` : ''}
      <section class="stack"><h2>${esc(Q('journey'))}</h2>${timeline(p.events)}</section>`}</div>`;
}

// ---------- becoming an agent ----------
async function agentScreen(api) {
  const me = await api.me(); if (!me) return signInFirst;
  const d = await api.qtHome(), a = d.agent, r = d.rates;
  const head = `${back()}<h1>${esc(Q('agentTitle'))}</h1><p class="lead">${esc(Q('agentLead'))}</p>
    <div class="card flat stack-s"><p class="small">${esc(Q('agentNeeds'))}</p><p class="small"><b>${esc(Q('share'))}:</b> ${r.origin_pct}% ${esc(Q('shareOrigin'))} · ${r.dest_pct}% ${esc(Q('shareDest'))}</p></div>`;
  const form = `<form class="card stack" data-form="qt-apply"><label>${esc(Q('city'))}${citySelect('city', '')}</label><label>${esc(Q('depot'))}<input name="name" type="text" required minlength="3" maxlength="80" placeholder="${esc(Q('depotPh'))}"></label>
      <label>${esc(Q('area'))}<input name="area" type="text" required minlength="3" maxlength="120"></label><label>${esc(Q('phone'))}<input name="phone" type="tel" required placeholder="09…"></label>
      <label>${esc(Q('hours'))}<input name="hours" type="text" required maxlength="60" placeholder="${esc(Q('hoursPh'))}"></label><button class="btn primary" type="submit">${esc(Q(a ? 'applyAgain' : 'apply'))}</button></form>`;
  const body = a?.status === 'approved' ? `<div class="card stack"><p><span class="badge ok">${esc(a.name)} · ${esc(cn(a.city))}</span></p><a class="btn primary" href="#/qatera/desk">${esc(Q('desk'))}</a></div>`
    : a?.status === 'pending' ? `<p class="card flat"><span class="badge warn">${esc(Q('waiting'))}</span> ${esc(a.name)} · ${esc(cn(a.city))}</p>`
    : a?.status === 'paused' ? `<p class="card flat warn-text">${esc(Q('paused'))}</p>`
    : !d.verified ? `<div class="card stack"><p>${esc(Q('verifyFirst'))}</p><a class="btn primary inline" href="#/verify">${esc(Q('verify'))}</a></div>`
    : `${a?.status === 'refused' ? `<p class="card flat warn-text">${esc(Q('refused'))}${a.reason ? `: ${esc(a.reason)}` : ''}</p>` : ''}${form}`;
  return `<div class="stack-lg qt qt-narrow">${head}${body}</div>`;
}

// ---------- the agent's desk ----------
const deskRow = (p, extra = '') => `<article class="card stack-s qt-item"><div class="row between"><b class="grow">${esc(p.what)}</b><span class="small muted">${esc(p.code)}</span></div>
  <div class="small">${route(p.from_city, p.to_city)} · ${esc(kgText(p.kg))} · ${p.pieces} ${esc(Q('pieces'))}${p.fragile ? ` · <span class="badge warn">${esc(Q('fragile').split(' (')[0])}</span>` : ''}</div>${extra}</article>`;
async function deskScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  let d;
  try { d = await api.qtDesk(q.as || null); } catch (e) {
    if (me.admin && !q.as) { const first = (await api.qtHome()).agents[0]; if (first) d = await api.qtDesk(first.id); }
    if (!d) return `<div class="stack qt qt-narrow">${back()}${empty(sayQError(e.message), 'truck', `<p class="empty-cta"><a class="btn primary inline" href="#/qatera/agent">${esc(Q('beAgent'))}</a></p>`)}</div>`;
  }
  const as = d.as ? `&as=${encodeURIComponent(d.as)}` : '', asAttr = d.as ? ` data-as="${esc(d.as)}"` : '';
  const T = [['in', d.incoming.length], ['load', d.stored.length + d.loading.length], ['road', d.arriving.length], ['out', d.handover.length]], tab = T.some(x => x[0] === q.t) ? q.t : 'in';
  const pay = p => `<label class="row qt-check"><input type="checkbox" name="paid" required><span>${esc(Q('gotPaid'))} — <b>${esc(birr(p.total))}</b></span></label>`;
  const who = (label, name, phone) => `<div class="small muted">${esc(label)}: ${esc(name)} · ${tel(phone)}</div>`;
  const tabs = {
    in: () => (d.incoming.length ? d.incoming.map(p => deskRow(p, `${who(Q('sender'), p.sender_name, p.sender_phone)}
      <form class="row qt-do" data-form="qt-receive" data-id="${esc(p.id)}"${asAttr}><label class="small">${esc(Q('weighed'))}<input name="kg" type="number" inputmode="decimal" min="0.5" max="1000" step="0.5" required value="${esc(p.kg)}"></label>
        ${p.payer === 'sender' ? pay(p) : `<span class="small muted grow">${esc(Q('paysOnPick'))}</span>`}<button class="btn primary inline" type="submit">${esc(Q('receive'))}</button></form>`)).join('') : empty(Q('noIn'), 'box')),
    load: () => `${d.loading.map(t => `<section class="card stack qt-dep"><div class="row between"><span class="grow">${route(t.from_city, t.to_city)}<span class="small muted"> · ${esc(t.to.name)}</span></span><span class="small muted">${esc(t.plate)}</span></div>
        <div class="qt-bar" role="img" aria-label="${t.pct}% ${esc(Q('full'))}"><i style="width:${Number(t.pct)}%"></i></div>
        <div class="small muted">${esc(kgText(t.kg))} / ${esc(kgText(t.capacity))} · ${esc(Q('leaves'))} ${esc(ethDay(t.leaves_at))} · ${esc(t.driver)} ${tel(t.driver_phone)}</div>
        ${t.parcels.map(p => `<div class="row between qt-on"><span class="grow small"><b>${esc(p.code)}</b> ${esc(p.what)} · ${esc(kgText(p.kg))}</span><button class="btn ghost inline" type="button" data-action="qt-unload" data-id="${esc(p.id)}"${asAttr}>${esc(Q('unload'))}</button></div>`).join('')}
        ${d.stored.filter(p => t.fits.includes(p.id)).map(p => `<div class="row between qt-on fit"><span class="grow small"><b>${esc(p.code)}</b> ${esc(p.what)} · ${esc(kgText(p.kg))} · ${esc(cn(p.to_city))}</span><button class="btn inline" type="button" data-action="qt-load" data-id="${esc(p.id)}" data-dep="${esc(t.id)}"${asAttr}>${icon('plus')} ${esc(Q('load'))}</button></div>`).join('') || (t.parcels.length ? '' : `<p class="small muted">${esc(Q('nothingFits'))}</p>`)}
        <button class="btn primary" type="button" data-action="qt-depart" data-id="${esc(t.id)}"${asAttr} ${t.parcels.length ? '' : 'disabled'}>${icon('truck')} ${esc(Q('depart'))}</button></section>`).join('')}
      <details class="card qt-new" ${d.loading.length ? '' : 'open'}><summary><b>${icon('plus')} ${esc(Q('newTruck'))}</b></summary><form class="stack" data-form="qt-truck"${asAttr} style="margin-top:12px">
        <label>${esc(Q('toDepot'))}${agentSelect('to_agent', d.others, '')}</label><div class="qt-two"><label>${esc(Q('plate'))}<input name="plate" type="text" required minlength="4" maxlength="20" autocapitalize="characters"></label>
          <label>${esc(Q('capacity'))}<input name="capacity" type="number" inputmode="numeric" min="100" max="40000" step="50" required value="3500"></label></div>
        <div class="qt-two"><label>${esc(Q('driver'))}<input name="driver" type="text" required minlength="2" maxlength="80"></label><label>${esc(Q('driverPhone'))}<input name="driver_phone" type="tel" required placeholder="09…"></label></div>
        <label>${esc(Q('leavesAt'))}<input name="leaves_at" type="date" required></label><button class="btn primary" type="submit">${esc(Q('addTruck'))}</button></form></details>
      <section class="stack"><h2>${esc(Q('inStore'))} (${d.stored.length})</h2>${d.stored.length ? d.stored.map(p => deskRow(p, `<div class="small muted">${esc(Q('goesTo'))}: <b>${esc(cn(nextStop(d.agent.city, p.to_city) ?? p.to_city))}</b> · ${esc(Q('waitsTruck'))}</div>`)).join('') : empty(Q('noStore'), 'box')}</section>`,
    road: () => (d.arriving.length ? d.arriving.map(t => `<section class="card stack qt-dep"><div class="row between"><span class="grow">${route(t.from_city, t.to_city)}</span><span class="small muted">${esc(t.plate)}</span></div>
        <div class="small muted">${esc(Q('leftAt'))} ${esc(when(t.left_at))} · ${esc(Q('onBoard'))}: ${t.parcels.length} · ${esc(kgText(t.kg))} · ${esc(t.driver)} ${tel(t.driver_phone)}</div>
        ${t.parcels.map(p => `<div class="small qt-on"><b>${esc(p.code)}</b> ${esc(p.what)} · ${esc(kgText(p.kg))} · ${esc(cn(p.to_city))}</div>`).join('')}
        <button class="btn primary" type="button" data-action="qt-arrive" data-id="${esc(t.id)}"${asAttr}>${icon('check')} ${esc(Q('arrived'))}</button></section>`).join('') : empty(Q('noRoad'))),
    out: () => (d.handover.length ? d.handover.map(p => deskRow(p, `${who(Q('receiver'), p.to_name, p.to_phone)}
      <form class="row qt-do" data-form="qt-hand" data-id="${esc(p.id)}"${asAttr}><label class="small">${esc(Q('pin'))}<input name="pin" type="text" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" required autocomplete="off" placeholder="•••••"></label>
        ${p.paid ? `<span class="badge ok">${esc(Q('paid'))}</span><span class="grow"></span>` : pay(p)}<button class="btn primary inline" type="submit">${esc(Q('hand'))}</button></form>`)).join('') : empty(Q('noOut'), 'box')),
  };
  return `<div class="stack-lg qt qt-desk">${back()}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(Q('desk'))}</h1></div><p><b>${esc(d.agent.name)}</b> <span class="muted">· ${esc(cn(d.agent.city))} · ${esc(d.agent.area)}</span></p>
      ${d.depots.length ? `<nav class="tabs" aria-label="${esc(Q('asDepot'))}">${d.depots.map(a => `<a class="tab" aria-current="${a.id === d.agent.id}" href="#/qatera/desk?as=${esc(a.id)}">${esc(cn(a.city))} · ${esc(a.name)}</a>`).join('')}</nav>` : ''}
      <div class="stats qt-stats"><div class="stat"><span>${esc(Q('earned'))}</span><b>${esc(birr(d.earned))}</b></div><div class="stat"><span>${esc(Q('handled'))}</span><b>${d.handled}</b></div></div></section>
    <nav class="tabs" aria-label="${esc(Q('desk'))}">${T.map(([k, n]) => `<a class="tab" aria-current="${k === tab}" href="#/qatera/desk?t=${k}${as}">${esc(Q('t_' + k))}${n ? ` <b class="adm-n">${n}</b>` : ''}</a>`).join('')}</nav>
    <div class="stack">${tabs[tab]()}</div></div>`;
}

// The part of the admin's approval page that belongs to Qatera.
export async function agentQueue(api) {
  if (!api.qtAgentQueue) return { n: 0, html: '' };
  const list = await api.qtAgentQueue();
  return { n: list.length, html: list.length ? `<section class="stack"><h2 class="rubric">${esc(Q('w_agents'))} (${list.length})</h2><div class="adm-list">${list.map(a => `<article class="adm-item"><div class="grow stack-s"><div><b class="title">${esc(a.name)}</b></div>
      <p>${esc(a.owner_name)} · ${esc(cn(a.city))} · ${esc(a.area)}</p><p class="small muted">${esc(a.phone)} · ${esc(a.hours)} · ${esc(when(a.created_at))}</p></div>
    <div class="adm-acts"><button class="btn primary inline" type="button" data-action="qt-agent-ok" data-id="${esc(a.id)}">${esc(Q('yes'))}</button><button class="btn ghost inline" type="button" data-action="qt-agent-no" data-id="${esc(a.id)}">${esc(Q('no'))}</button></div></article>`).join('')}</div></section>` : '' };
}

export async function qateraRoute(name, arg, q, api) {
  if (name !== 'qatera' || !api.qtHome) return null;
  const R = { '': ['home', landing], send: ['home', sendScreen], p: ['deals', parcelScreen], track: ['home', trackScreen], agent: ['me', agentScreen], desk: ['me', deskScreen] }[arg];
  return R ? { html: await R[1](api, q), tab: R[0] } : null;
}

// ---------- forms and buttons ----------
const val = (f, k) => f.elements[k]?.value?.trim?.() ?? '';
const sure = msg => typeof globalThis.confirm !== 'function' || globalThis.confirm(msg);
export const qateraForms = {
  'qt-quote': async (f, { go }) => go(`#/qatera?from=${encodeURIComponent(val(f, 'from'))}&to=${encodeURIComponent(val(f, 'to'))}&kg=${encodeURIComponent(val(f, 'kg'))}`),
  'qt-track': async (f, { go }) => go(`#/qatera/track?code=${encodeURIComponent(val(f, 'code'))}`),
  'qt-book': async (f, { api, toast, go }) => {
    const id = await api.qtBook({ from_agent: val(f, 'from_agent'), to_agent: val(f, 'to_agent'), what: val(f, 'what'), kg: val(f, 'kg'), pieces: val(f, 'pieces'), l: val(f, 'l'), w: val(f, 'w'), h: val(f, 'h'),
      fragile: f.elements.fragile.checked, value: val(f, 'value'), insure: f.elements.insure.checked, to_name: val(f, 'to_name'), to_phone: val(f, 'to_phone'), sender_phone: val(f, 'sender_phone'), payer: f.elements.payer.value, agreed: f.elements.agreed.checked });
    toast(Q('booked')); go(`#/qatera/p?id=${encodeURIComponent(id)}`);
  },
  'qt-apply': async (f, { api, toast, route }) => { await api.qtApply({ city: val(f, 'city'), name: val(f, 'name'), area: val(f, 'area'), phone: val(f, 'phone'), hours: val(f, 'hours') }); toast(Q('applied')); await route(); },
  'qt-receive': async (f, { api, toast, route }) => { await api.qtReceive(f.dataset.id, { kg: val(f, 'kg'), paid: !!f.elements.paid?.checked }, f.dataset.as || null); toast(Q('done')); await route(); },
  'qt-truck': async (f, { api, toast, route }) => { await api.qtNewTruck({ to_agent: val(f, 'to_agent'), plate: val(f, 'plate'), capacity: val(f, 'capacity'), driver: val(f, 'driver'), driver_phone: val(f, 'driver_phone'), leaves_at: val(f, 'leaves_at') }, f.dataset.as || null); toast(Q('saved')); await route(); },
  'qt-hand': async (f, { api, toast, route }) => { await api.qtHandOver(f.dataset.id, val(f, 'pin'), { paid: !!f.elements.paid?.checked }, f.dataset.as || null); toast(Q('handed')); await route(); },
};
export const qateraActions = {
  'qt-cancel': async (id, _el, { api, toast, route }) => { if (!sure(Q('sureCancel'))) return; await api.qtCancel(id); toast(Q('cancelled')); await route(); },
  'qt-load': async (id, el, { api, route }) => { await api.qtLoad(id, el.dataset.dep, el.dataset.as || null); await route(true); },
  'qt-unload': async (id, el, { api, route }) => { await api.qtUnload(id, el.dataset.as || null); await route(true); },
  'qt-depart': async (id, el, { api, toast, route }) => { if (!sure(Q('sureDepart'))) return; await api.qtDepart(id, el.dataset.as || null); toast(Q('done')); await route(); },
  'qt-arrive': async (id, el, { api, toast, route }) => { await api.qtArrive(id, el.dataset.as || null); toast(Q('done')); await route(); },
  'qt-agent-ok': async (id, _el, { api, toast, route }) => { await api.qtDecideAgent(id, true); toast(Q('done')); await route(true); },
  'qt-agent-no': async (id, _el, { api, toast, route }) => { await api.qtDecideAgent(id, false, globalThis.prompt?.(Q('refused')) ?? ''); toast(Q('done')); await route(true); },
};
export function bindQatera(forms, actions, ctx) {
  const local = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(sayQError(e?.message ?? '')); } };
  for (const [k, fn] of Object.entries(qateraForms)) forms[k] = local(f => fn(f, ctx));
  for (const [k, fn] of Object.entries(qateraActions)) actions[k] = local((id, el) => fn(id, el, ctx));
}
