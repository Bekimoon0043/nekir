// Nekir Real Estate screens: the landing page with projects near you, one project, offering land, asking for a home,
// and the admin's desk. The rules are in estate-core.js. Screens return HTML strings like views.js; all user text goes
// through esc(). Layout classes that start with qt- are shared with Nekir Qatera (css/qatera.css); es- ones are in css/estate.css.
// No stock photo is put on a project: people would take it for the land itself (see pics.js).
import { heroPic } from './bento.js?v=c2c4555402';
import { esc, birr, when, getLang } from './i18n.js?v=c2c4555402';
import { icon, MARK } from './icons.js?v=c2c4555402';
import { emptyIcon } from './pics.js?v=c2c4555402';
import { R, sayRError } from './estate-text.js?v=c2c4555402';
import { KINDS, TENURES, STEPS, RATES, MIN_M2, CITIES, SUBCITIES, plan, payments, regionOf, subName, nearKey, firstLevel, HOMES_SHOWN, TOPICS, VOTE, DOC_KINDS, FILES, CALL_DAYS } from './estate-core.js?v=c2c4555402';
import { cityName } from './qatera-core.js?v=c2c4555402';
import { toEthiopian, MONTHS_AM } from './calendar.js?v=c2c4555402';
import { shrink } from './photos.js?v=c2c4555402';

const en = () => getLang() === 'en';
const cn = name => cityName(name, getLang());
const m2 = n => `${Number(n).toLocaleString(en() ? 'en' : 'am-ET')} ${R('m2')}`;
const back = (href = '#/estate', label = R('back')) => `<a class="small muted" href="${href}">← ${esc(label)}</a>`;
const empty = (msg, ic = 'home', extra = '') => `<div class="empty">${emptyIcon(ic)}<p>${esc(msg)}</p>${extra}</div>`;
const signInFirst = `<div class="stack">${'<!--signin-->'}</div>`;
const badge = s => `<span class="badge ${s === 'done' ? 'ok' : ['rejected', 'closed'].includes(s) ? 'danger' : s === 'gathering' ? 'request' : 'warn'}">${['gathering', 'building'].includes(s) ? '<i class="live-dot" aria-hidden="true"></i>' : ''}${esc(R('st_' + s))}</span>`;
const select = (name, list, chosen, label = v => v, required = true) => `<select name="${name}" ${required ? 'required' : ''}><option value="">${esc(R('choose'))}</option>${list.map(v => `<option value="${esc(v)}" ${v === chosen ? 'selected' : ''}>${esc(label(v))}</option>`).join('')}</select>`;
const cities = (name, chosen) => select(name, CITIES.map(c => c.name), chosen, c => `${cn(c)} · ${en() ? regionOf(c).en : regionOf(c).am}`);
const progress = status => { const at = STEPS.indexOf(status); return at < 0 ? '' : `<ol class="qt-steps es-steps" aria-label="${esc(R('journey'))}">${STEPS.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><span>${i < at ? icon('check') : i + 1}</span><small>${esc(R('st_' + s))}</small></li>`).join('')}</ol><p class="step-now" aria-hidden="true">${at + 1} / ${STEPS.length} · <b>${esc(R('st_' + status))}</b></p>`; };
// where in the city: sub-city ⊃ woreda ⊃ kebele, each inside the one before (estate-core.js)
const subLine = p => `${subName(p.city, p.sub, getLang())} ${R(firstLevel(p.city) === 'woreda' ? 'woredaWord' : 'subWord')}`;
const levelName = p => (p.kebele ? `${R('kebele')} ${p.kebele}` : p.woreda ? `${R('woreda')} ${p.woreda}` : p.sub ? subLine(p) : cn(p.city));
const placeLine = p => [p.sub ? subLine(p) : '', p.woreda ? `${R('woreda')} ${p.woreda}` : '', p.kebele ? `${R('kebele')} ${p.kebele}` : ''].filter(Boolean).join(' · ');
const whereLine = (p, landmark = '') => [cn(p.city), placeLine(p), landmark].filter(Boolean).join(' · ');
const subOptions = city => (SUBCITIES[city] ?? []).map(([e, a]) => (a ? `<option value="${esc(en() ? e : a)}">${esc(en() ? a : e)}</option>` : `<option value="${esc(e)}"></option>`)).join('');
// Which fields a city's places use: Dire Dawa has kebeles only; Harar's first level is a named woreda.
const fitPlace = (box, city) => {
  const first = firstLevel(city), need = box.dataset.need === '1';
  box.dataset.first = first; box.querySelector('[data-sub-label]').textContent = R(first === 'woreda' ? 'woreda' : 'sub');
  box.elements.sub.required = need && first !== 'none'; box.elements.kebele.required = need && first !== 'sub';
  box.querySelector('datalist[data-subs]').innerHTML = subOptions(city);
};
let lists = 0;
const placeFields = (city, v = {}, need = false) => { const id = `es-subs-${++lists}`, first = firstLevel(city); return `<fieldset class="es-place" data-first="${first}" data-need="${need ? 1 : 0}"><legend>${esc(R(need ? 'whereLand' : 'whereYou'))}</legend><div class="es-trio">
    <label class="es-f-sub"><span data-sub-label>${esc(R(first === 'woreda' ? 'woreda' : 'sub'))}</span><input name="sub" type="text" ${need && first !== 'none' ? 'required ' : ''}maxlength="40" autocomplete="off" list="${id}" value="${esc(v.sub ? subName(city, v.sub, getLang()) : '')}"><datalist id="${id}" data-subs>${subOptions(city)}</datalist></label>
    <label class="es-f-woreda">${esc(R('woreda'))}<input name="woreda" type="number" inputmode="numeric" min="1" max="99" step="1" value="${esc(v.woreda ?? '')}"></label>
    <label class="es-f-kebele">${esc(R('kebele'))}<input name="kebele" type="number" inputmode="numeric" min="1" max="99" step="1" ${need && first !== 'sub' ? 'required ' : ''}value="${esc(v.kebele ?? '')}"></label></div>
    <small class="muted">${esc(R(need ? 'placeLandHint' : 'placeYouHint'))}</small></fieldset>`; };
const placeHref = p => `#/estate?${qs({ home: p.city, sub: p.sub ?? '', w: p.woreda ?? '', k: p.kebele ?? '' })}`;
// The place being looked at, the places above it as a trail, and the places inside it with what is in each.
const placeNav = (at, places, here) => {
  const trail = [{ city: at.city }];
  if (at.sub) trail.push({ city: at.city, sub: at.sub });
  if (at.woreda) trail.push({ ...trail.at(-1), woreda: at.woreda });
  if (at.kebele) trail.push({ ...trail.at(-1), kebele: at.kebele });
  const crumbs = trail.map((p, i) => (i === trail.length - 1 ? `<span aria-current="location">${esc(levelName(p))}</span>` : `<a href="${esc(placeHref(p))}">${esc(levelName(p))}</a>`)).join('<span class="es-sep" aria-hidden="true">›</span>');
  const kids = places.length ? `<ul class="es-places">${places.map(g => `<li><a href="${esc(placeHref(g.at))}"><b>${esc(levelName(g.at))}</b><small>${[g.lands ? R('projN', g.lands) : '', g.people ? R('waitN', g.people) : ''].filter(Boolean).map(esc).join(' · ')}</small></a></li>`).join('')}</ul>`
    : at.kebele ? '' : `<p class="small muted">${esc(R('noPlaces'))}</p>`;
  const counts = here ? [R('projN', here.lands), R('waitN', here.people)].map(esc).join(' · ') : '';
  return `<div class="stack-s es-where"><nav class="es-crumbs" aria-label="${esc(R('places'))}">${crumbs}</nav>${counts ? `<p class="small muted es-here">${counts}</p>` : ''}${kids}</div>`;
};
const timeline = events => `<ul class="qt-line">${[...events].reverse().map(e => `<li><b>${esc(R('ev_' + e.status))}</b><span class="small muted">${esc(when(e.at))}</span></li>`).join('')}</ul>`;
const bar = (taken, of) => { const p = of ? Math.min(100, Math.round(taken / of * 100)) : 0; return `<div class="qt-bar es-bar" role="img" aria-label="${esc(R('homesTaken'))}: ${p}%"><i style="width:${p}%"></i></div>`; };

// a project as a card: the place, the size, what is built, how full it is
const card = (l, home = null, H = typeof home === 'string' ? { city: home } : home) => `<a class="card post es-card" href="#/estate/land?id=${esc(l.id)}"><span class="es-ic">${icon(l.kind === 'villas' ? 'home' : l.kind === 'shops' ? 'shop' : 'brick')}</span>
  <div class="stack-s grow"><div class="row between"><span class="title grow">${esc(cn(l.city))} · ${esc(R('k_' + l.kind))}</span>${H ? `<span class="badge">${esc(R('near' + nearKey(H, l)))}</span>` : badge(l.status)}</div>
  <div class="small muted">${esc([placeLine(l), l.area].filter(Boolean).join(' · '))}</div><div class="small">${esc(m2(l.m2))} · ${esc(R('floorsN', l.floors))} · <b>${esc(birr(l.plan.per_unit))}</b> ${esc(R('each'))}</div>
  ${l.status === 'gathering' ? `${bar(l.taken, l.plan.member_units)}<div class="small muted">${l.taken}/${l.plan.member_units} ${esc(R('taken'))} · ${l.left} ${esc(R('left'))}${l.mine ? ` · <b>${esc(R('youHave'))}: ${l.mine.units}</b>` : ''}</div>`
    : l.status === 'building' ? `${bar(l.progress, 100)}<div class="small muted">${esc(R('progress'))}: ${l.progress}%</div>` : ''}</div></a>`;

// the numbers of a plan, and the payments for one home
const planBox = (p, l = null) => `<dl class="sums es-plan"><dt>${esc(R('homes'))}</dt><dd>${p.units}</dd><dt>${esc(R('ownerGets'))}${l ? ` (${l.owner_pct}%)` : ''}</dt><dd>${p.owner_units}</dd><dt>${esc(R('forMembers'))}</dt><dd>${p.member_units}</dd>
  <dt>${esc(R('built'))}</dt><dd>${esc(m2(p.built_m2))}</dd><dt>${esc(R('readyAt'))}</dt><dd>${p.ready_at} ${esc(R('homesTaken'))}</dd>
  <dt class="t">${esc(R('perHome'))} (~${p.unit_m2} ${esc(R('m2'))})</dt><dd class="t">${esc(birr(p.per_unit))}</dd><dt>${esc(R('fee'))} (${RATES.nekir_pct}%)</dt><dd>${esc(birr(p.fee))}</dd></dl>`;
const stagesBox = p => `<div class="stack-s"><b>${esc(R('payStages'))}</b><ol class="es-pay">${payments(p).map(s => `<li><span>${esc(R('ps_' + s.stage))} · ${s.pct}%</span><b>${esc(birr(s.amount))}</b></li>`).join('')}</ol><p class="small muted">${esc(R('intoBank'))}</p></div>`;

// One line for the home page.
export const estateBand = () => `<section class="qt-band es-band"><img src="icons/home-144.webp" alt="" width="72" height="72" loading="lazy" decoding="async"><div class="grow"><h2>${esc(R('name'))}</h2><p>${esc(R('homeLine'))}</p></div>
  <div class="qt-band-acts"><a class="btn primary inline" href="#/estate/post">${esc(R('postLand'))}</a><a class="btn ghost inline" href="#/estate">${esc(R('wantHome'))}</a></div></section>`;

// ---------- landing ----------
async function landing(api, q) {
  const home = CITIES.some(c => c.name === q.home) ? q.home : '';
  const d = await api.esHome({ home, sub: q.sub ?? '', woreda: q.w ?? '', kebele: q.k ?? '' });
  const mine = [...d.lands.map(l => ['own', l]), ...d.joined.map(l => ['in', l])];
  return `<div class="qt es stack-lg">
    <section class="qt-hero has-photo">${heroPic('masonry')}<div class="stack"><p class="qt-kicker">${icon('home')} ${esc(R('name'))}</p><h1>${esc(R('title'))}</h1><p class="lead">${esc(R('lead'))}</p>
        <div class="row qt-acts"><a class="btn primary inline" href="#/estate/post">${icon('plus')} ${esc(R('postLand'))}</a><a class="btn ghost inline" href="#/estate/wish">${esc(R('wantHome'))}</a>
        ${d.admin ? `<a class="btn ghost inline" href="#/estate/desk">${icon('till')} ${esc(R('desk'))}${d.waiting ? ` <b class="adm-n">${d.waiting}</b>` : ''}</a>` : ''}</div>
        <p class="small muted">${d.people} ${esc(R('peopleWait'))}</p></div>
      <form class="card stack qt-calc" data-form="es-calc"><b>${esc(R('estimate'))}</b><div class="qt-two"><label>${esc(R('sizeL'))}<input name="m2" type="number" inputmode="numeric" min="${MIN_M2}" max="100000" step="1" required value="1000"></label>
        <label>${esc(R('floorsL'))}<input name="floors" type="number" inputmode="numeric" min="1" max="20" step="1" required value="5"></label></div>
        <div class="qt-two"><label>${esc(R('kind'))}${select('kind', KINDS, 'apartments', k => R('k_' + k))}</label><label>${esc(R('ownerPct'))}<input name="owner_pct" type="number" inputmode="numeric" min="10" max="50" step="1" required value="30"></label></div>
        <button class="btn primary" type="submit">${esc(R('estimate'))}</button><p class="small muted">${esc(R('tooSmall'))}</p></form></section>
    ${d.invites.length ? `<section class="stack es-invite"><h2>${icon('star')} ${esc(R('invites'))}</h2><p class="small muted">${esc(R('invitesSub'))}</p><div class="qt-grid">${d.invites.map(l => card(l, d.at)).join('')}</div></section>` : ''}
    ${mine.length ? `<section class="stack"><h2>${esc(R('yourProjects'))}</h2><div class="qt-grid">${mine.map(([k, l]) => card(l).replace('class="card post es-card"', `class="card post es-card ${k === 'own' ? 'es-own' : ''}"`)).join('')}</div></section>` : ''}
    ${d.wishes.length ? `<section class="stack"><h2>${esc(R('yourWishes'))}</h2><div class="stack">${d.wishes.map(w => `<div class="card flat row between es-wish"><span class="grow">${w.units} × ${esc(R('k_' + w.kind))} · ${esc(whereLine(w))}${w.budget ? ` · ${esc(birr(w.budget))}` : ''}</span>
      <span class="badge ${w.status === 'joined' ? 'ok' : 'warn'}">${esc(R('w_' + w.status))}</span>${w.status === 'waiting' ? `<button class="btn ghost inline" type="button" data-action="es-drop" data-id="${esc(w.id)}">${esc(R('drop'))}</button>` : ''}</div>`).join('')}</div></section>` : ''}
    <section class="stack"><div class="section-head"><h2>${esc(R('nearYou'))}</h2></div>
      <form class="row es-near" data-form="es-near"><label class="grow">${esc(R('liveIn'))}${cities('home', d.home)}</label><button class="btn ghost inline" type="submit">${esc(R('show'))}</button></form>
      ${placeNav(d.at, d.places, d.here)}
      ${d.open.length ? `<div class="qt-grid">${d.open.map(l => card(l, d.at)).join('')}</div>` : empty(R('noOpen'), 'home', `<p class="empty-cta"><a class="btn primary inline" href="#/estate/wish">${esc(R('wantHome'))}</a></p>`)}</section>
    <section class="stack"><h2>${esc(R('how'))}</h2><ol class="qt-how">${[1, 2, 3, 4].map(n => `<li><b>${esc(R('how' + n))}</b><span>${esc(R('how' + n + 'b'))}</span></li>`).join('')}</ol></section>
    <section class="card flat stack-s"><b>${esc(R('deal'))}</b><p class="small">${esc(R('dealText'))}</p><p class="small muted">${esc(R('sampleNote'))}</p></section>
    ${d.going.length ? `<section class="stack"><h2>${esc(R('going'))}</h2><div class="qt-grid">${d.going.map(l => card(l)).join('')}</div></section>` : ''}
  </div>`;
}

// ---------- one project ----------
// A calendar day: the Ethiopian calendar in Amharic, the Gregorian one in English.
const day = iso => { if (!iso) return ''; const d = new Date(iso); if (en()) return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); const e = toEthiopian(d); return `${MONTHS_AM[e.m - 1]} ${e.d}፣ ${e.y}`; };
const ymd = (days, from = Date.now()) => { const d = new Date(from + days * 86400e3); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const parishLine = p => (p ? (en() ? p.en ?? p.am : p.am ?? p.en) : '');
const floorName = f => (f === null ? R('villasAll') : f === 0 ? R('floorG') : R('floorN', f));
// The homes of the plan, floor by floor, to pick from: only free ones (and the person's own) can be ticked.
const homePicker = homes => {
  if (!homes?.length || homes.length > HOMES_SHOWN) return '';
  const floors = [...new Set(homes.map(h => h.floor))];
  return `<fieldset class="es-homes"><legend>${esc(R('pickHomes'))}</legend><p class="small muted">${esc(R('pickHint'))}</p>${floors.map(f => `<div class="es-floor"><b>${esc(floorName(f))}</b><div class="es-chips">${homes.filter(h => h.floor === f).map(h => {
    const shut = h.state === 'taken' || h.state === 'owner';
    return `<label class="es-home is-${h.state}"><input type="checkbox" name="homes" value="${esc(h.no)}"${h.state === 'mine' ? ' checked' : ''}${shut ? ' disabled' : ''}><span>${esc(h.no)}</span><small>${esc([h.type === 'shop' && R('h_shop'), R('h_' + h.state)].filter(Boolean).join(' · '))}</small></label>`;
  }).join('')}</div></div>`).join('')}</fieldset>`;
};
const homesLine = list => (list?.length ? list.join(', ') : '');
const tabCount = n => (n ? ` <b class="adm-n">${n}</b>` : '');
const PAGES = ['ov', 'votes', 'pay', 'group', 'docs'];
const pageNav = (l, v) => `<nav class="tabs es-tabs" aria-label="${esc(R('projectPages'))}">${PAGES.map(k => {
  const n = k === 'votes' ? l.votes.filter(x => x.can_vote).length : k === 'pay' ? (l.pay?.overdue ? 1 : l.money?.late ?? 0) : k === 'group' ? (l.transfers?.length ?? 0) : 0;
  return `<a class="tab" aria-current="${k === v}" href="#/estate/land?id=${esc(l.id)}${k === 'ov' ? '' : `&amp;v=${k}`}">${esc(R('v_' + k))}${tabCount(n)}</a>`;
}).join('')}</nav>`;
const placeForm = (l, kind) => `<div class="qt-two"><label>${esc(R(kind === 'wait' ? 'units' : 'howMany'))}<input name="units" type="number" inputmode="numeric" min="1" max="${kind === 'wait' ? 3 : Math.min(3, l.left + (l.mine?.units ?? 0))}" step="1" required value="${l.mine?.units ?? 1}"></label>
        <label>${esc(R('liveIn'))}${cities('home', '')}</label></div>${placeFields('')}<label>${esc(R('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel"></label>
      <label class="row qt-check"><input type="checkbox" name="agreed" required><span class="small">${esc(R('agreeJoin'))}</span></label>`;

// The votes: open ones to vote in, results once voted or closed. Members vote; the landholder and admins see.
const voteCard = (l, v) => {
  const t = v.tally, of = l.homes_all, showResult = !v.can_vote, max = Math.max(1, ...t.homes);
  const head = `<div class="row between"><span class="badge">${esc(R('vt_' + v.topic))}</span><span class="badge ${v.open ? 'request' : 'ok'}">${esc(R(v.open ? 'v_open' : 'v_closed'))}</span></div>
    <h3>${esc(v.q)}</h3><p class="small muted">${esc(R('openedBy'))}: ${esc(v.by_name ?? R('byNekir'))} · ${esc(R(v.open ? 'openUntil' : 'closedOn'))} ${esc(day(v.closed_at ?? v.closes_at))}</p>`;
  const form = v.can_vote ? `<form class="stack-s" data-form="es-vote" data-id="${esc(l.id)}" data-vote="${esc(v.id)}"><fieldset class="es-opts"><legend class="small muted">${esc(R('voteCast'))}</legend>${v.options.map((o, i) => `<label class="row qt-check"><input type="radio" name="option" value="${i}" required><span>${esc(o)}</span></label>`).join('')}</fieldset>
    <button class="btn primary inline" type="submit">${esc(R('voteCast'))}</button></form>` : '';
  const result = showResult ? `<ol class="es-result">${v.options.map((o, i) => `<li${t.winner === i && !v.open ? ' class="won"' : ''}><div class="row between"><span>${esc(o)}${v.mine === i ? ` <span class="badge">${esc(R('youVoted'))}</span>` : ''}${t.winner === i && !v.open ? ` <span class="badge ok">${esc(R('winner'))}</span>` : ''}</span><b>${esc(R('homesCount', t.homes[i]))}</b></div>
      <div class="qt-bar es-bar" aria-hidden="true"><i style="width:${Math.round(t.homes[i] / max * 100)}%"></i></div></li>`).join('')}</ol>
    <p class="small muted">${esc(R('homesVoted', t.voted, of))}${!v.open && t.voted && t.winner === null ? ` · ${esc(R('tied'))}` : ''}</p>` : '';
  const close = v.can_close ? `<button class="btn ghost inline" type="button" data-action="es-vote-close" data-id="${esc(l.id)}" data-vote="${esc(v.id)}">${esc(R('voteClose'))}</button>` : '';
  return `<article class="card stack-s es-vote">${head}${form}${result}${close}</article>`;
};
const votesPage = l => `<section class="stack"><h2>${esc(R('votes'))}</h2><p class="small muted">${esc(R('votesNote'))}</p>
    ${l.can_propose ? `<details class="card es-new"><summary>${icon('plus')} ${esc(R('voteNew'))}</summary><form class="stack" data-form="es-vote-open" data-id="${esc(l.id)}">
      <div class="qt-two"><label>${esc(R('topic'))}${select('topic', TOPICS, '', k => R('vt_' + k))}</label><label>${esc(R('closes'))}<input name="closes" type="date" required min="${ymd(1)}" max="${ymd(VOTE.days_max)}" value="${ymd(7)}"></label></div>
      <label>${esc(R('question'))}<input name="q" type="text" required minlength="${VOTE.q_min}" maxlength="${VOTE.q_max}"></label>
      <label>${esc(R('options'))}<textarea name="options" rows="4" required></textarea></label><button class="btn primary inline" type="submit">${esc(R('voteSend'))}</button></form></details>` : ''}
    ${l.votes.length ? l.votes.map(v => voteCard(l, v)).join('') : `<p class="small muted">${esc(R('noVotes'))}</p>`}</section>`;

// Payments: a member's own schedule; the landholder sees the group's totals; an admin calls stages and marks payments.
const stateBadge = st => `<span class="badge ${st === 'paid' ? 'ok' : st === 'overdue' ? 'danger' : st === 'due' ? 'warn' : ''}">${esc(R('p_' + st))}</span>`;
const stageRows = rows => `<ol class="es-stages">${rows.map(r => `<li class="is-${r.state}"><div class="grow"><b>${esc(R('ps_' + r.stage))} · ${r.pct}%</b><small class="muted">${r.state === 'paid' ? `${esc(R('paidOn'))} ${esc(day(r.paid_at))}${r.ref ? ` · ${esc(R('receipt'))} ${esc(r.ref)}` : ''}` : r.due_at ? `${esc(R('payBy'))} ${esc(day(r.due_at))}` : esc(R('p_later'))}</small></div><div class="es-amt"><b>${esc(birr(r.amount))}</b>${stateBadge(r.state)}</div></li>`).join('')}</ol>`;
const totals = (o, keys) => `<dl class="sums es-totals">${keys.filter(([, v]) => v != null).map(([k, v, cls]) => `<dt${cls ? ` class="${cls}"` : ''}>${esc(R(k))}</dt><dd${cls ? ` class="${cls}"` : ''}>${esc(birr(v))}</dd>`).join('')}</dl>`;
const payPage = l => {
  const formed = ['forming', 'permit', 'building', 'done'].includes(l.status);
  const mine = l.pay ? `<section class="card stack"><h2>${esc(R('payTitle'))}</h2>${l.mine ? `<p class="small">${esc(R('yourHomes'))}: <b>${esc(homesLine(l.mine.homes))}</b></p>` : ''}
      ${totals(l.pay, [['totalAll', l.pay.total, 't'], ['totalPaid', l.pay.paid], ['totalDue', l.pay.due], ['totalOverdue', l.pay.overdue || null, 'warn-text'], ['totalLater', l.pay.later]])}
      ${stageRows(l.pay.rows)}${formed ? '' : `<p class="small muted">${esc(R('payLater'))}</p>`}<p class="small muted">${esc(R('payNote'))}</p></section>` : '';
  const group = l.money ? `<section class="card stack"><h2>${esc(R('groupMoney'))}</h2>${totals(l.money, [['totalAll', l.money.total, 't'], ['collected', l.money.paid], ['totalDue', l.money.due], ['totalOverdue', l.money.overdue || null, 'warn-text']])}
      ${l.money.late ? `<p class="warn-text small">${esc(R('lateN', l.money.late))}</p>` : ''}${formed ? '' : `<p class="small muted">${esc(R('payLater'))}</p>`}<p class="small muted">${esc(R('intoBank'))}</p></section>` : '';
  if (l.role !== 'admin') return `<div class="stack">${mine}${group}${!mine && !group ? `<p class="small muted">${esc(R('payLater'))}</p>` : ''}</div>`;
  const call = l.next_call ? `<form class="card stack es-call" data-form="es-call" data-id="${esc(l.id)}" data-stage="${esc(l.next_call)}"><b>${esc(R('callStage'))}: ${esc(R('ps_' + l.next_call))}</b>
      <div class="row"><label class="grow">${esc(R('payBy'))}<input name="due" type="date" required min="${ymd(0)}" max="${ymd(120)}" value="${ymd(CALL_DAYS)}"></label><button class="btn primary inline" type="submit">${esc(R('callSend'))}</button></div></form>`
    : formed ? `<p class="small muted">${esc(R('allCalled'))}</p>` : '';
  const book = l.book.length ? `<section class="stack"><h2>${esc(R('payBook'))}</h2><ul class="es-book">${l.book.map(b => { const worst = b.rows.some(r => r.state === 'overdue') ? 'overdue' : b.rows.some(r => r.state === 'due') ? 'due' : b.rows.every(r => r.state === 'paid') ? 'paid' : null;
      return `<li><details${worst === 'overdue' ? ' open' : ''}><summary class="es-bk-who"><b>${esc(b.name)}</b><small class="muted">${esc(R('homesN', b.units))} · ${esc(b.phone ?? '')} · ${esc(R('totalPaid'))} ${esc(birr(b.paid))}</small>${worst ? stateBadge(worst) : ''}</summary>
      <ol class="es-bk-st">${b.rows.map(r => `<li class="is-${r.state}"><span class="small">${esc(R('ps_' + r.stage))}</span><b>${esc(birr(r.amount))}</b>${stateBadge(r.state)}
        ${r.state === 'due' || r.state === 'overdue' ? `<button class="btn primary inline" type="button" data-action="es-paid" data-id="${esc(l.id)}" data-member="${esc(b.id)}" data-stage="${esc(r.stage)}">${icon('check')} ${esc(R('markPaid'))}</button>`
          : r.state === 'paid' ? `<button class="btn ghost inline" type="button" data-action="es-unpaid" data-id="${esc(l.id)}" data-member="${esc(b.id)}" data-stage="${esc(r.stage)}">${esc(R('unmark'))}</button>` : ''}</li>`).join('')}</ol></details></li>`; }).join('')}</ul></section>` : '';
  return `<div class="stack">${group}${call}${book}</div>`;
};

// The members' list: names, homes and parish, never phones (an admin also sees the waiting list and transfer requests).
const groupPage = l => {
  const list = `<section class="stack"><h2>${esc(R('groupTitle'))} (${l.group.length})</h2><p class="small muted">${esc(R('groupNote'))}</p>
    ${l.group.length ? `<ul class="es-people">${l.group.map(m => `<li><b>${esc(m.name)}${m.me ? ` <span class="badge">${esc(R('you'))}</span>` : ''}</b><span class="small muted">${esc([R('homesN', m.units), homesLine(m.homes), parishLine(m.parish)].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noMembers'))}</p>`}</section>`;
  if (l.role !== 'admin') return list;
  const asks = l.transfers.length ? `<section class="card stack es-admin"><b>${icon('shield')} ${esc(R('transfers'))}</b><ul class="es-people">${l.transfers.map(t => `<li><span class="grow"><b>${esc(R('transferRow', t.from_name, t.to_name))}</b><br><span class="small muted">${esc([R('homesN', t.units), homesLine(t.homes), parishLine(t.to_parish), t.phone, t.note].filter(Boolean).join(' · '))}</span></span>
      <span class="row"><button class="btn primary inline" type="button" data-action="es-transfer-yes" data-id="${esc(l.id)}" data-t="${esc(t.id)}">${icon('check')} ${esc(R('approveT'))}</button><button class="btn ghost danger inline" type="button" data-action="es-transfer-no" data-id="${esc(l.id)}" data-t="${esc(t.id)}">${esc(R('refuseT'))}</button></span></li>`).join('')}</ul></section>` : '';
  const wait = `<section class="stack"><h2>${esc(R('waitList'))} (${l.waitlist.length})</h2>${l.waitlist.length ? `<ol class="es-people">${l.waitlist.map(w => `<li><b>${esc(w.name)}</b><span class="small muted">${esc([R('homesN', w.units), whereLine({ ...w, city: w.home }), parishLine(w.parish), w.phone].filter(Boolean).join(' · '))}</span></li>`).join('')}</ol>` : `<p class="small muted">${esc(R('noWait'))}</p>`}</section>`;
  return asks + list + wait;
};

// Papers: the certificate scan and the site plan, for the landholder, members and admins only.
const docsPage = l => {
  const edit = (l.role === 'owner' || l.role === 'admin') && !['rejected', 'closed'].includes(l.status);
  const list = l.docs.length ? `<ul class="es-docs">${[...l.docs].reverse().map(d => `<li class="card flat">${d.type.startsWith('image/') ? `<img src="${esc(d.url)}" alt="${esc(R('d_' + d.kind))}" loading="lazy" decoding="async">` : `<span class="es-ic">${icon('book')}</span>`}
      <div class="grow stack-s"><b>${esc(R('d_' + d.kind))}</b><span class="small muted">${esc([d.name, day(d.at), `${R('addedBy')}: ${R('by_' + d.by)}`].filter(Boolean).join(' · '))}</span>
      <span class="row"><a class="btn ghost inline" href="${esc(d.url)}" download="${esc(d.name || R('d_' + d.kind))}">${esc(R('docOpen'))}</a>${edit ? `<button class="btn ghost danger inline" type="button" data-action="es-doc-remove" data-id="${esc(l.id)}" data-doc="${esc(d.id)}">${esc(R('docRemove'))}</button>` : ''}</span></div></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noDocs'))}</p>`;
  const add = edit && l.docs.length < FILES.docs_max ? `<form class="card stack" data-form="es-doc" data-id="${esc(l.id)}"><b>${esc(R('docAdd'))}</b><div class="qt-two"><label>${esc(R('docKind'))}${select('kind', DOC_KINDS, 'certificate', k => R('d_' + k))}</label>
      <label>${esc(R('docFile'))}<input name="file" type="file" required accept="image/jpeg,image/png,image/webp,application/pdf"></label></div><button class="btn primary inline" type="submit">${esc(R('docAdd'))}</button></form>` : '';
  return `<section class="stack"><h2>${esc(R('docsTitle'))}</h2><p class="small muted">${esc(R('docsNote'))}</p>${list}${add}</section>`;
};

async function landScreen(api, q) {
  const me = await api.me(), l = await api.esLand(q.id);
  if (!l) return `<div class="stack">${back()}${empty(R('notFound'))}</div>`;
  const admin = l.role === 'admin', over = ['done', 'rejected', 'closed'].includes(l.status), v = l.role && PAGES.includes(q.v) ? q.v : 'ov';
  const head = `${back(admin ? '#/estate/desk' : '#/estate', admin ? R('desk') : R('back'))}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(cn(l.city))} · ${esc(R('k_' + l.kind))}</h1>${badge(l.status)}</div><p class="small muted">${esc(R('code'))}: <b>${esc(l.code)}</b> · ${esc(when(l.created_at))}</p>${progress(l.status)}
      ${l.reason ? `<p class="card flat warn-text">${esc(R('why'))}: ${esc(l.reason)}</p>` : ''}</section>${l.role && l.status !== 'review' ? pageNav(l, v) : ''}`;
  const wrap = body => `<div class="stack-lg qt es qt-narrow">${head}${body}</div>`;
  if (v === 'votes') return wrap(votesPage(l));
  if (v === 'pay') return wrap(payPage(l));
  if (v === 'group') return wrap(groupPage(l));
  if (v === 'docs') return wrap(docsPage(l));
  const facts = `<dl class="gl-dl"><dt>${esc(R('where'))}</dt><dd>${esc(whereLine(l, l.area))}</dd><dt>${esc(R('size'))}</dt><dd>${esc(m2(l.m2))}</dd><dt>${esc(R('kind'))}</dt><dd>${esc(R('k_' + l.kind))}</dd>
    <dt>${esc(R('floors'))}</dt><dd>${esc(R('floorsN', l.floors))}</dd><dt>${esc(R('tenure'))}</dt><dd>${esc(R('t_' + l.tenure))}</dd>${l.title_no ? `<dt>${esc(R('titleNo'))}</dt><dd>${esc(l.title_no)}</dd>` : ''}
    ${l.owner_name ? `<dt>${esc(R('holder'))}</dt><dd>${esc(l.owner_name)} · <a class="link" href="tel:${esc(l.phone)}">${esc(l.phone)}</a></dd>` : ''}</dl>`;
  const joinForm = `<form class="card stack" data-form="es-join" data-id="${esc(l.id)}"><b>${esc(R(l.mine ? 'change' : 'join'))}</b>
      ${placeForm(l, 'join')}${homePicker(l.homes)}<button class="btn primary" type="submit">${esc(R(l.mine ? 'change' : 'join'))}</button></form>`;
  const waitForm = `<form class="card stack" data-form="es-wait" data-id="${esc(l.id)}"><b>${esc(R('full'))}</b><p class="small">${esc(R('fullText'))}</p>${l.waiting ? `<p class="small muted">${esc(R('waitN', l.waiting))}</p>` : ''}
      ${placeForm(l, 'wait')}<button class="btn primary" type="submit">${esc(R('waitJoin'))}</button></form>`;
  const waiting = l.my_wait ? `<div class="card flat stack-s"><p><b>${esc(R('waitPos', l.my_wait.pos))}</b> ${esc(R('homesN', l.my_wait.units))}</p><button class="btn ghost inline" type="button" data-action="es-unwait" data-id="${esc(l.id)}">${esc(R('waitLeave'))}</button></div>` : '';
  const act = l.status !== 'gathering' || admin ? '' : !me ? `<a class="btn primary" href="#/signin?tab=login">${esc(R('signIn'))}</a>`
    : l.own ? `<p class="card flat">${esc(R('ownLand'))}</p>`
    : l.problem === 'get your account verified first' ? `<div class="card flat stack"><p>${esc(R('verifyFirst'))}</p><a class="btn primary inline" href="#/verify">${esc(R('getVerified'))}</a></div>`
    : l.problem && !l.mine ? `<p class="card flat">${esc(sayRError(l.problem))}</p>`
    : waiting || (!l.mine && l.left < 1 ? waitForm : joinForm);
  // a member's own place: the homes they hold, and after the group forms, handing the place to someone else
  const place = !l.mine ? '' : `<section class="card stack es-place-card"><b>${esc(R('yourPlace'))}</b><p>${esc(R('yourHomes'))}: <b>${esc(homesLine(l.mine.homes))}</b> (${esc(R('homesN', l.mine.units))})</p>
      ${l.moved_in ? `<p class="small">${esc(R('movedIn'))}</p>` : ''}
      ${l.transfer ? `<p class="small">${esc(R('transferAsked', l.transfer.to_name))}</p><button class="btn ghost inline" type="button" data-action="es-transfer-cancel" data-id="${esc(l.id)}">${esc(R('transferCancel'))}</button>`
        : l.transfer_last?.status === 'refused' ? `<p class="small warn-text">${esc(R('transferRefused'))}: ${esc(l.transfer_last.reason ?? '')}</p>` : ''}
      ${!l.transfer && !l.transfer_problem ? `<details class="es-new"><summary>${esc(R('transfer'))}</summary><form class="stack" data-form="es-transfer" data-id="${esc(l.id)}"><p class="small">${esc(R('transferText'))}</p>
        <label>${esc(R('transferTo'))}<input name="to" type="text" required maxlength="200" autocomplete="off" placeholder="u-…"><small class="muted">${esc(R('transferToHint'))}</small></label>
        <label>${esc(R('transferPhone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="off"></label><label>${esc(R('transferNote'))}<input name="note" type="text" maxlength="200"></label>
        <button class="btn primary inline" type="submit">${esc(R('transferSend'))}</button></form></details>` : ''}</section>`;
  const adminBox = !admin ? '' : `<section class="card stack es-admin"><b>${icon('shield')} ${esc(R('asNekir'))}</b>
      ${l.status === 'review' ? `<form class="stack" data-form="es-approve" data-id="${esc(l.id)}"><label class="row qt-check"><input type="checkbox" name="checked" required><span>${esc(R('checkedBox'))}</span></label>
        <div class="row"><button class="btn primary inline" type="submit">${icon('check')} ${esc(R('approve'))}</button><button class="btn ghost danger inline" type="button" data-action="es-refuse" data-id="${esc(l.id)}">${esc(R('refuse'))}</button></div></form>` : ''}
      ${l.next && l.status !== 'review' ? (l.step_problem ? `<p class="small muted">${esc(R('needMore'))}: ${l.taken}/${l.plan.ready_at}</p>` : `<button class="btn primary" type="button" data-action="es-step" data-id="${esc(l.id)}">${icon('check')} ${esc(R('do_' + l.next))}</button>`) : ''}
      ${l.status === 'building' ? `<form class="row" data-form="es-progress" data-id="${esc(l.id)}"><label class="grow">${esc(R('progress'))} (%)<input name="pct" type="number" inputmode="numeric" min="0" max="99" step="1" required value="${l.progress}"></label><button class="btn ghost inline" type="submit">${esc(R('setProgress'))}</button></form>` : ''}
      ${over || l.status === 'review' ? '' : `<form class="stack" data-form="es-note" data-id="${esc(l.id)}"><label>${esc(R('addNews'))}<textarea name="text" rows="2" maxlength="600" required placeholder="${esc(R('newsPh'))}"></textarea></label>
        <label>${esc(R('newsPhotos'))}<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple></label><button class="btn ghost inline" type="submit">${esc(R('addNews'))}</button></form>`}
      ${over ? '' : `<button class="btn ghost danger inline" type="button" data-action="es-close" data-id="${esc(l.id)}">${esc(R('close'))}</button>`}</section>
    ${l.status === 'gathering' ? `<section class="stack"><h2>${esc(R('nearPeople'))}</h2>${l.near.length ? `<div class="stack">${l.near.map(w => `<div class="card flat row between"><span class="grow"><b>${esc(w.name)}</b> · ${esc(whereLine(w))} · ${w.units} × ${esc(R('u_' + w.kind))}${w.budget ? ` · ${esc(birr(w.budget))}` : ''}<br><span class="small muted">${esc(R('near' + w.near))} · ${esc(w.phone)}</span></span>
      ${w.invited ? `<span class="badge ok">${esc(R('invited'))}</span>` : `<button class="btn primary inline" type="button" data-action="es-invite" data-id="${esc(l.id)}" data-wish="${esc(w.id)}">${esc(R('invite'))}</button>`}</div>`).join('')}</div>` : `<p class="small muted">${esc(R('noNear'))}</p>`}</section>` : ''}
    <section class="stack"><h2>${esc(R('members'))} (${l.people.length})</h2><p class="small muted">${esc(R('phones'))}</p>${l.people.length ? `<ul class="es-people">${l.people.map(p => `<li><b>${esc(p.name)}</b><span class="small muted">${p.units} × · ${esc(homesLine(p.homes))}${p.home ? ` · ${esc(whereLine({ ...p, city: p.home }))}` : ''} · ${esc(p.phone)}</span></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noMembers'))}</p>`}</section>`;
  const shots = n => (n.photos?.length ? `<div class="es-shots">${n.photos.map((u, i) => `<img src="${esc(u)}" alt="${esc(R('newsPhoto', i + 1))}" loading="lazy" decoding="async">`).join('')}</div>` : '');
  return wrap(`
    ${adminBox}
    ${l.status === 'gathering' ? `<section class="card stack es-fill">${bar(l.taken, l.plan.member_units)}<p><b>${l.taken}/${l.plan.member_units}</b> ${esc(R('taken'))} · ${l.members} ${esc(R('membersN'))} · ${esc(R('readyAt'))} ${l.plan.ready_at}${l.waiting ? ` · ${esc(R('waitN', l.waiting))}` : ''}</p>${l.mine ? `<p><b>${esc(R('youHave'))}: ${l.mine.units}</b></p>` : ''}</section>` : ''}
    ${l.status === 'building' ? `<section class="card stack">${bar(l.progress, 100)}<p>${esc(R('progress'))}: <b>${l.progress}%</b></p></section>` : ''}
    ${place}
    ${act}
    <section class="card stack">${l.about ? `<p style="white-space:pre-wrap">${esc(l.about)}</p>` : ''}${facts}</section>
    <section class="card stack">${planBox(l.plan, l)}${stagesBox(l.plan)}<p class="small muted">${esc(R('sampleNote'))}</p></section>
    ${l.role ? `<section class="stack"><h2>${esc(R('news'))}</h2>${l.notes.length ? `<ul class="qt-line es-news">${[...l.notes].reverse().map(n => `<li><span style="white-space:pre-wrap">${esc(n.text)}</span>${shots(n)}<span class="small muted">${MARK} ${esc(when(n.at))}</span></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noNews'))}</p>`}</section>` : ''}
    <section class="stack"><h2>${esc(R('journey'))}</h2>${timeline(l.events)}</section>
    ${l.can_leave ? `<button class="btn ghost danger" type="button" data-action="es-leave" data-id="${esc(l.id)}">${esc(R('leave'))}</button>` : ''}`);
}

// ---------- offering land ----------
const num = (v, d) => (v == null || v === '' || Number.isNaN(Number(v)) ? d : Number(v));
async function postScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  if (!me.level) return `<div class="stack qt es qt-narrow">${back()}<h1>${esc(R('postTitle'))}</h1><div class="card flat stack"><p>${esc(R('verifyLand'))}</p><a class="btn primary inline" href="#/verify">${esc(R('getVerified'))}</a></div></div>`;
  const v = { m2: num(q.m2, ''), floors: num(q.floors, 5), kind: KINDS.includes(q.kind) ? q.kind : 'apartments', owner_pct: num(q.owner_pct, 30), city: CITIES.some(c => c.name === q.city) ? q.city : '' };
  const p = v.m2 ? plan(v) : null;
  const est = !v.m2 ? '' : v.m2 < MIN_M2 ? `<p class="card flat warn-text">${esc(R('tooSmall'))}</p>` : p && p.member_units >= 2 ? `<section class="card stack es-est"><b>${esc(R('estimate'))}: ${esc(m2(v.m2))} · ${esc(R('k_' + v.kind))} · ${esc(R('floorsN', v.floors))}</b>${planBox(p)}${stagesBox(p)}<p class="small muted">${esc(R('sampleNote'))}</p></section>`
    : `<p class="card flat warn-text">${esc(sayRError('this plan leaves fewer than two homes for members; add floors or lower your share'))}</p>`;
  return `<div class="stack-lg qt es qt-narrow">${back()}<section class="stack"><h1>${esc(R('postTitle'))}</h1><p class="lead">${esc(R('postLead'))}</p></section>${est}
    <form class="stack-lg" data-form="es-post">
      <section class="card stack"><div class="qt-two"><label>${esc(R('city'))}${cities('city', v.city)}</label><label>${esc(R('sizeL'))}<input name="m2" type="number" inputmode="numeric" min="${MIN_M2}" max="100000" step="1" required value="${esc(v.m2)}"></label></div>
        ${placeFields(v.city, {}, true)}
        <label>${esc(R('area'))}<input name="area" type="text" maxlength="100" placeholder="${esc(R('areaPh'))}"></label>
        <div class="qt-two"><label>${esc(R('tenure'))}${select('tenure', TENURES, '', t => R('t_' + t))}</label><label>${esc(R('titleNo'))}<input name="title_no" type="text" required minlength="3" maxlength="40" autocomplete="off"><small class="muted">${esc(R('titleNoHint'))}</small></label></div>
        <fieldset class="es-place"><legend>${esc(R('postDocs'))}</legend><div class="qt-two"><label>${esc(R('certFile'))}<input name="cert" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label>
          <label>${esc(R('planFile'))}<input name="siteplan" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label></div><small class="muted">${esc(R('postDocsHint'))}</small></fieldset></section>
      <section class="card stack"><div class="qt-two"><label>${esc(R('kind'))}${select('kind', KINDS, v.kind, k => R('k_' + k))}</label><label>${esc(R('floorsL'))}<input name="floors" type="number" inputmode="numeric" min="1" max="20" step="1" required value="${esc(v.floors)}"></label></div>
        <label>${esc(R('ownerPct'))}<input name="owner_pct" type="number" inputmode="numeric" min="10" max="50" step="1" required value="${esc(v.owner_pct)}"><small class="muted">${esc(R('ownerPctHint'))}</small></label>
        <button class="btn ghost inline" type="submit" name="estimate" value="1" formnovalidate>${esc(R('estimate'))}</button><p class="small muted">${esc(R('estimateHint'))}</p></section>
      <section class="card stack"><label>${esc(R('about'))}<textarea name="about" rows="3" maxlength="1000" placeholder="${esc(R('aboutPh'))}"></textarea></label><label>${esc(R('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel"></label></section>
      <section class="card flat stack-s"><label class="row qt-check"><input type="checkbox" name="agreed" required><span class="small">${esc(R('agreeLand'))}</span></label><p class="small muted">${esc(R('legal'))}: ${esc(R('legalText'))}</p></section>
      <button class="btn primary" type="submit">${esc(R('sendLand'))}</button></form></div>`;
}

// ---------- wanting a home: Nekir gathers ----------
async function wishScreen(api) {
  const me = await api.me(); if (!me) return signInFirst;
  return `<div class="stack-lg qt es qt-narrow">${back()}<section class="stack"><h1>${esc(R('wishTitle'))}</h1><p class="lead">${esc(R('wishLead'))}</p></section>
    <form class="card stack" data-form="es-wish"><div class="qt-two"><label>${esc(R('wishCity'))}${cities('city', '')}</label><label>${esc(R('kind'))}${select('kind', KINDS, 'apartments', k => R('k_' + k))}</label></div>
      ${placeFields('')}
      <div class="qt-two"><label>${esc(R('units'))}<input name="units" type="number" inputmode="numeric" min="1" max="3" step="1" required value="1"></label><label>${esc(R('budget'))}<input name="budget" type="number" inputmode="numeric" min="100000" step="1000"></label></div>
      <label>${esc(R('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel"></label><button class="btn primary" type="submit">${esc(R('sendWish'))}</button></form></div>`;
}

// ---------- the admin's desk ----------
async function deskScreen(api, q) {
  const me = await api.me(); if (!me) return signInFirst;
  if (!me.admin) return `<div class="stack">${back()}${empty(sayRError('admins only'), 'shield')}</div>`;
  const d = await api.esDesk(), T = ['review', 'gathering', 'going', 'done', 'demand'], tab = T.includes(q.t) ? q.t : d.review.length ? 'review' : 'gathering';
  const body = tab === 'demand'
    ? (d.demand.length ? `<ul class="es-people">${d.demand.map(c => `<li><b>${esc(cn(c.city))}</b><span class="small muted">${c.people} ${esc(R('demandRow'))} · ${c.homes} × · ${Object.entries(c.kinds).map(([k, n]) => `${esc(R('k_' + k))} ${n}`).join(' · ')}</span>${c.subs?.length ? `<span class="small es-subs">${c.subs.map(x => `${esc(levelName({ city: c.city, sub: x.sub }))} ${x.people}`).join(' · ')}</span>` : ''}</li>`).join('')}</ul>` : empty(R('noneHere'), 'check'))
    : d[tab].length ? `<div class="qt-grid">${d[tab].map(l => card(l)).join('')}</div>` : empty(R('noneHere'), 'check');
  return `<div class="stack-lg qt es es-desk">${back()}<h1>${esc(R('desk'))}</h1>
    <nav class="tabs" aria-label="${esc(R('desk'))}">${T.map(k => `<a class="tab" aria-current="${k === tab}" href="#/estate/desk?t=${k}">${esc(R('t_' + k))}${k !== 'demand' && d[k].length ? ` <b class="adm-n">${d[k].length}</b>` : ''}</a>`).join('')}</nav>${body}</div>`;
}
// The line on the admin's overview page.
export async function estateQueue(api) { return { n: api.esWaiting ? await api.esWaiting() : 0, label: R('w_estate'), href: '#/estate/desk?t=review' }; }

export async function estateRoute(name, arg, q, api) {
  if (name !== 'estate' || !api.esHome) return null;
  const S = { '': ['home', landing], land: ['home', landScreen], post: ['new', postScreen], wish: ['home', wishScreen], desk: ['me', deskScreen] }[arg];
  return S ? { html: await S[1](api, q), tab: S[0] } : null;
}

// ---------- forms and buttons ----------
const val = (f, k) => f.elements[k]?.value?.trim?.() ?? '';
const box = (f, k) => !!f.elements[k]?.checked;
const sure = msg => typeof globalThis.confirm !== 'function' || globalThis.confirm(msg);
const qs = o => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '')).toString();
// the ticked boxes of a group (the homes chosen)
const ticked = (f, k) => (f.querySelectorAll ? [...f.querySelectorAll(`input[name="${k}"]:checked`)].map(i => i.value) : String(f.elements[k]?.value ?? '').split(',').filter(Boolean));
const filesOf = (f, k) => [...(f.elements[k]?.files ?? [])];
// A file as a data: address, kept in this browser on sample data (estate-demo.js). Works without FileReader.
export const asDataUrl = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let out = ''; for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode(...b.subarray(i, i + 0x8000)); return `data:${blob.type};base64,${btoa(out)}`; };
// Photos are shrunk first (photos.js); a PDF is kept as it is, up to 1 MB.
export async function fileUrl(file, max = 1600, quality = 0.8) {
  if (file?.type === 'application/pdf') { if (file.size > 1e6) throw new Error('the file is too large (a PDF up to 1 MB)'); return asDataUrl(file); }
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file?.type ?? '')) throw new Error('choose a photo or a PDF');
  return asDataUrl(await shrink(file, max, quality));
}
const joinData = f => ({ units: val(f, 'units'), home: val(f, 'home'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele'), phone: val(f, 'phone'), agreed: box(f, 'agreed') });
const busy = (f, on) => f.classList?.toggle('busy', on);
export const estateForms = {
  'es-calc': async (f, { go }) => go(`#/estate/post?${qs({ m2: val(f, 'm2'), floors: val(f, 'floors'), kind: val(f, 'kind'), owner_pct: val(f, 'owner_pct') })}`),
  'es-near': async (f, { go }) => go(`#/estate?home=${encodeURIComponent(val(f, 'home'))}`),
  'es-post': async (f, { api, toast, go }, submitter) => {
    const o = { city: val(f, 'city'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele'), m2: val(f, 'm2'), area: val(f, 'area'), tenure: val(f, 'tenure'), title_no: val(f, 'title_no'), kind: val(f, 'kind'), floors: val(f, 'floors'), owner_pct: val(f, 'owner_pct'), about: val(f, 'about'), phone: val(f, 'phone'), agreed: box(f, 'agreed') };
    if (submitter?.name === 'estimate') return go(`#/estate/post?${qs({ m2: o.m2, floors: o.floors, kind: o.kind, owner_pct: o.owner_pct, city: o.city })}`);
    const id = await api.esPost(o);
    let bad = false;      // the certificate scan and the site plan, if chosen: the land is kept even if a file fails
    for (const [k, kind] of [['cert', 'certificate'], ['siteplan', 'plan']]) for (const file of filesOf(f, k).slice(0, 1)) { try { await api.esDoc(id, { kind, name: file.name, url: await fileUrl(file) }); } catch { bad = true; } }
    toast(R(bad ? 'docsFailed' : 'posted'), bad); go(`#/estate/land?id=${encodeURIComponent(id)}`);
  },
  'es-join': async (f, { api, toast, route }) => { await api.esJoin(f.dataset.id, { ...joinData(f), homes: ticked(f, 'homes') }); toast(R('joined')); await route(); },
  'es-wait': async (f, { api, toast, route }) => { await api.esWait(f.dataset.id, joinData(f)); toast(R('waited')); await route(); },
  'es-vote-open': async (f, { api, toast, go }) => { await api.esVoteOpen(f.dataset.id, { topic: val(f, 'topic'), q: val(f, 'q'), options: f.elements.options?.value ?? '', closes: val(f, 'closes') }); toast(R('voteOpened')); go(`#/estate/land?id=${encodeURIComponent(f.dataset.id)}&v=votes`); },
  'es-vote': async (f, { api, toast, route }) => { const o = f.querySelector ? f.querySelector('input[name="option"]:checked')?.value : val(f, 'option'); await api.esVote(f.dataset.id, f.dataset.vote, o ?? ''); toast(R('voted')); await route(); },
  'es-call': async (f, { api, toast, route }) => { await api.esCall(f.dataset.id, f.dataset.stage, val(f, 'due')); toast(R('called')); await route(); },
  'es-transfer': async (f, { api, toast, route }) => { if (!sure(R('sureTransfer'))) return; await api.esTransfer(f.dataset.id, { to: val(f, 'to'), phone: val(f, 'phone'), note: val(f, 'note') }); toast(R('transferSent')); await route(); },
  'es-doc': async (f, { api, toast, route }) => {
    const file = filesOf(f, 'file')[0]; if (!file) throw new Error('choose a photo or a PDF');
    busy(f, true); try { await api.esDoc(f.dataset.id, { kind: val(f, 'kind'), name: file.name, url: await fileUrl(file) }); } finally { busy(f, false); }
    toast(R('docAdded')); await route();
  },
  'es-wish': async (f, { api, toast, go }) => {
    const where = { city: val(f, 'city'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele') };
    await api.esWish({ ...where, kind: val(f, 'kind'), units: val(f, 'units'), budget: val(f, 'budget'), phone: val(f, 'phone') }); toast(R('wished'));
    go(`#/estate?${qs({ home: where.city, sub: where.sub, w: where.woreda, k: where.kebele })}`);
  },
  'es-approve': async (f, { api, toast, route }) => { await api.esDecide(f.dataset.id, true, { checked: box(f, 'checked') }); toast(R('done')); await route(); },
  'es-progress': async (f, { api, toast, route }) => { await api.esProgress(f.dataset.id, val(f, 'pct')); toast(R('saved')); await route(); },
  'es-note': async (f, { api, toast, route }) => {
    const files = filesOf(f, 'photos'); if (files.length > FILES.note_photos_max) throw new Error('up to 4 photos with one news');
    busy(f, true); try { const photos = []; for (const file of files) photos.push(await fileUrl(file, 1024, 0.72)); await api.esNote(f.dataset.id, val(f, 'text'), photos); } finally { busy(f, false); }
    toast(R('saved')); await route();
  },
};
export const estateActions = {
  'es-leave': async (id, _el, { api, toast, route }) => { if (!sure(R('sureLeave'))) return; await api.esLeave(id); toast(R('left_')); await route(); },
  'es-drop': async (id, _el, { api, toast, route }) => { if (!sure(R('sureDrop'))) return; await api.esDropWish(id); toast(R('dropped')); await route(); },
  'es-invite': async (id, el, { api, toast, route }) => { await api.esInvite(id, el.dataset.wish); toast(R('invited')); await route(); },
  'es-step': async (id, _el, { api, toast, route }) => { await api.esStep(id); toast(R('done')); await route(); },
  'es-refuse': async (id, _el, { api, toast, route }) => { const why = globalThis.prompt?.(R('refuseWhy')); if (why == null) return; await api.esDecide(id, false, { reason: why }); toast(R('done')); await route(); },
  'es-unwait': async (id, _el, { api, toast, route }) => { if (!sure(R('sureUnwait'))) return; await api.esUnwait(id); toast(R('done')); await route(); },
  'es-vote-close': async (id, el, { api, toast, route }) => { if (!sure(R('sureVoteClose'))) return; await api.esVoteClose(id, el.dataset.vote); toast(R('done')); await route(); },
  'es-paid': async (id, el, { api, toast, route }) => { const ref = typeof globalThis.prompt === 'function' ? globalThis.prompt(R('receiptAsk')) : ''; if (ref == null) return; await api.esPaid(id, el.dataset.member, el.dataset.stage, { ref }); toast(R('saved')); await route(); },
  'es-unpaid': async (id, el, { api, toast, route }) => { if (!sure(R('sureUnmark'))) return; await api.esPaid(id, el.dataset.member, el.dataset.stage, { undo: true }); toast(R('saved')); await route(); },
  'es-transfer-cancel': async (id, _el, { api, toast, route }) => { await api.esTransferCancel(id); toast(R('done')); await route(); },
  'es-transfer-yes': async (id, el, { api, toast, route }) => { await api.esTransferDecide(id, el.dataset.t, true); toast(R('done')); await route(); },
  'es-transfer-no': async (id, el, { api, toast, route }) => { const why = globalThis.prompt?.(R('refuseTWhy')); if (why == null) return; await api.esTransferDecide(id, el.dataset.t, false, why); toast(R('done')); await route(); },
  'es-doc-remove': async (id, el, { api, toast, route }) => { if (!sure(R('sureDoc'))) return; await api.esDocRemove(id, el.dataset.doc); toast(R('done')); await route(); },
  'es-close': async (id, _el, { api, toast, route }) => { const why = globalThis.prompt?.(R('closeWhy')); if (why == null) return; await api.esClose(id, why); toast(R('done')); await route(); },
};
export function bindEstate(forms, actions, ctx) {
  const local = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(sayRError(e?.message ?? '')); } };
  for (const [k, fn] of Object.entries(estateForms)) forms[k] = local((f, submitter) => fn(f, ctx, submitter));
  for (const [k, fn] of Object.entries(estateActions)) actions[k] = local((id, el) => fn(id, el, ctx));
  globalThis.document?.addEventListener('change', e => {
    const box = ['city', 'home'].includes(e.target?.name) && e.target.form?.querySelector('.es-place');
    if (box) fitPlace(box, e.target.value);
  });
}
