// Nekir Real Estate screens: the landing page with projects near you, one project, offering land, asking for a home,
// and the admin's desk. The rules are in estate-core.js. Screens return HTML strings like views.js; all user text goes
// through esc(). Layout classes that start with qt- are shared with Nekir Qatera (css/qatera.css); es- ones are in css/estate.css.
// No stock photo is put on a project: people would take it for the land itself (see pics.js).
import { heroPic } from './bento.js?v=5d1df4fb3f';
import { esc, birr, when, getLang } from './i18n.js?v=5d1df4fb3f';
import { icon, MARK } from './icons.js?v=5d1df4fb3f';
import { emptyIcon } from './pics.js?v=5d1df4fb3f';
import { R, sayRError } from './estate-text.js?v=5d1df4fb3f';
import { KINDS, TENURES, STEPS, RATES, MIN_M2, CITIES, SUBCITIES, plan, payments, regionOf, subName, nearKey, firstLevel } from './estate-core.js?v=5d1df4fb3f';
import { cityName } from './qatera-core.js?v=5d1df4fb3f';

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
async function landScreen(api, q) {
  const me = await api.me(), l = await api.esLand(q.id);
  if (!l) return `<div class="stack">${back()}${empty(R('notFound'))}</div>`;
  const admin = l.role === 'admin', over = ['done', 'rejected', 'closed'].includes(l.status);
  const facts = `<dl class="gl-dl"><dt>${esc(R('where'))}</dt><dd>${esc(whereLine(l, l.area))}</dd><dt>${esc(R('size'))}</dt><dd>${esc(m2(l.m2))}</dd><dt>${esc(R('kind'))}</dt><dd>${esc(R('k_' + l.kind))}</dd>
    <dt>${esc(R('floors'))}</dt><dd>${esc(R('floorsN', l.floors))}</dd><dt>${esc(R('tenure'))}</dt><dd>${esc(R('t_' + l.tenure))}</dd>${l.title_no ? `<dt>${esc(R('titleNo'))}</dt><dd>${esc(l.title_no)}</dd>` : ''}
    ${l.owner_name ? `<dt>${esc(R('holder'))}</dt><dd>${esc(l.owner_name)} · <a class="link" href="tel:${esc(l.phone)}">${esc(l.phone)}</a></dd>` : ''}</dl>`;
  const joinForm = `<form class="card stack" data-form="es-join" data-id="${esc(l.id)}"><b>${esc(R(l.mine ? 'change' : 'join'))}</b>
      <div class="qt-two"><label>${esc(R('howMany'))}<input name="units" type="number" inputmode="numeric" min="1" max="${Math.min(3, l.left + (l.mine?.units ?? 0))}" step="1" required value="${l.mine?.units ?? 1}"></label>
        <label>${esc(R('liveIn'))}${cities('home', '')}</label></div>${placeFields('')}<label>${esc(R('phone'))}<input name="phone" type="tel" required placeholder="09…" autocomplete="tel"></label>
      <label class="row qt-check"><input type="checkbox" name="agreed" required><span class="small">${esc(R('agreeJoin'))}</span></label><button class="btn primary" type="submit">${esc(R(l.mine ? 'change' : 'join'))}</button></form>`;
  const act = l.status !== 'gathering' || admin ? '' : !me ? `<a class="btn primary" href="#/signin?tab=login">${esc(R('signIn'))}</a>`
    : l.own ? `<p class="card flat">${esc(R('ownLand'))}</p>`
    : l.problem === 'get your account verified first' ? `<div class="card flat stack"><p>${esc(R('verifyFirst'))}</p><a class="btn primary inline" href="#/verify">${esc(R('getVerified'))}</a></div>`
    : l.problem && !l.mine ? `<p class="card flat">${esc(sayRError(l.problem))}</p>` : joinForm;
  const adminBox = !admin ? '' : `<section class="card stack es-admin"><b>${icon('shield')} ${esc(R('asNekir'))}</b>
      ${l.status === 'review' ? `<form class="stack" data-form="es-approve" data-id="${esc(l.id)}"><label class="row qt-check"><input type="checkbox" name="checked" required><span>${esc(R('checkedBox'))}</span></label>
        <div class="row"><button class="btn primary inline" type="submit">${icon('check')} ${esc(R('approve'))}</button><button class="btn ghost danger inline" type="button" data-action="es-refuse" data-id="${esc(l.id)}">${esc(R('refuse'))}</button></div></form>` : ''}
      ${l.next && l.status !== 'review' ? (l.step_problem ? `<p class="small muted">${esc(R('needMore'))}: ${l.taken}/${l.plan.ready_at}</p>` : `<button class="btn primary" type="button" data-action="es-step" data-id="${esc(l.id)}">${icon('check')} ${esc(R('do_' + l.next))}</button>`) : ''}
      ${l.status === 'building' ? `<form class="row" data-form="es-progress" data-id="${esc(l.id)}"><label class="grow">${esc(R('progress'))} (%)<input name="pct" type="number" inputmode="numeric" min="0" max="99" step="1" required value="${l.progress}"></label><button class="btn ghost inline" type="submit">${esc(R('setProgress'))}</button></form>` : ''}
      ${over || l.status === 'review' ? '' : `<form class="stack" data-form="es-note" data-id="${esc(l.id)}"><label>${esc(R('addNews'))}<textarea name="text" rows="2" maxlength="600" required placeholder="${esc(R('newsPh'))}"></textarea></label><button class="btn ghost inline" type="submit">${esc(R('addNews'))}</button></form>`}
      ${over ? '' : `<button class="btn ghost danger inline" type="button" data-action="es-close" data-id="${esc(l.id)}">${esc(R('close'))}</button>`}</section>
    ${l.status === 'gathering' ? `<section class="stack"><h2>${esc(R('nearPeople'))}</h2>${l.near.length ? `<div class="stack">${l.near.map(w => `<div class="card flat row between"><span class="grow"><b>${esc(w.name)}</b> · ${esc(whereLine(w))} · ${w.units} × ${esc(R('u_' + w.kind))}${w.budget ? ` · ${esc(birr(w.budget))}` : ''}<br><span class="small muted">${esc(R('near' + w.near))} · ${esc(w.phone)}</span></span>
      ${w.invited ? `<span class="badge ok">${esc(R('invited'))}</span>` : `<button class="btn primary inline" type="button" data-action="es-invite" data-id="${esc(l.id)}" data-wish="${esc(w.id)}">${esc(R('invite'))}</button>`}</div>`).join('')}</div>` : `<p class="small muted">${esc(R('noNear'))}</p>`}</section>` : ''}
    <section class="stack"><h2>${esc(R('members'))} (${l.people.length})</h2>${l.people.length ? `<ul class="es-people">${l.people.map(p => `<li><b>${esc(p.name)}</b><span class="small muted">${p.units} × · ${esc(whereLine({ ...p, city: p.home }))} · ${esc(p.phone)}</span></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noMembers'))}</p>`}</section>`;
  return `<div class="stack-lg qt es qt-narrow">${back(admin ? '#/estate/desk' : '#/estate', admin ? R('desk') : R('back'))}
    <section class="stack"><div class="row between"><h1 class="grow">${esc(cn(l.city))} · ${esc(R('k_' + l.kind))}</h1>${badge(l.status)}</div><p class="small muted">${esc(R('code'))}: <b>${esc(l.code)}</b> · ${esc(when(l.created_at))}</p>${progress(l.status)}
      ${l.reason ? `<p class="card flat warn-text">${esc(R('why'))}: ${esc(l.reason)}</p>` : ''}</section>
    ${adminBox}
    ${l.status === 'gathering' ? `<section class="card stack es-fill">${bar(l.taken, l.plan.member_units)}<p><b>${l.taken}/${l.plan.member_units}</b> ${esc(R('taken'))} · ${l.members} ${esc(R('membersN'))} · ${esc(R('readyAt'))} ${l.plan.ready_at}</p>${l.mine ? `<p><b>${esc(R('youHave'))}: ${l.mine.units}</b></p>` : ''}</section>` : ''}
    ${l.status === 'building' ? `<section class="card stack">${bar(l.progress, 100)}<p>${esc(R('progress'))}: <b>${l.progress}%</b></p></section>` : ''}
    ${act}
    <section class="card stack">${l.about ? `<p style="white-space:pre-wrap">${esc(l.about)}</p>` : ''}${facts}</section>
    <section class="card stack">${planBox(l.plan, l)}${stagesBox(l.plan)}<p class="small muted">${esc(R('sampleNote'))}</p></section>
    ${l.role ? `<section class="stack"><h2>${esc(R('news'))}</h2>${l.notes.length ? `<ul class="qt-line">${[...l.notes].reverse().map(n => `<li><span style="white-space:pre-wrap">${esc(n.text)}</span><span class="small muted">${MARK} ${esc(when(n.at))}</span></li>`).join('')}</ul>` : `<p class="small muted">${esc(R('noNews'))}</p>`}</section>` : ''}
    <section class="stack"><h2>${esc(R('journey'))}</h2>${timeline(l.events)}</section>
    ${l.can_leave ? `<button class="btn ghost danger" type="button" data-action="es-leave" data-id="${esc(l.id)}">${esc(R('leave'))}</button>` : ''}</div>`;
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
        <div class="qt-two"><label>${esc(R('tenure'))}${select('tenure', TENURES, '', t => R('t_' + t))}</label><label>${esc(R('titleNo'))}<input name="title_no" type="text" required minlength="3" maxlength="40" autocomplete="off"><small class="muted">${esc(R('titleNoHint'))}</small></label></div></section>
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
export const estateForms = {
  'es-calc': async (f, { go }) => go(`#/estate/post?${qs({ m2: val(f, 'm2'), floors: val(f, 'floors'), kind: val(f, 'kind'), owner_pct: val(f, 'owner_pct') })}`),
  'es-near': async (f, { go }) => go(`#/estate?home=${encodeURIComponent(val(f, 'home'))}`),
  'es-post': async (f, { api, toast, go }, submitter) => {
    const o = { city: val(f, 'city'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele'), m2: val(f, 'm2'), area: val(f, 'area'), tenure: val(f, 'tenure'), title_no: val(f, 'title_no'), kind: val(f, 'kind'), floors: val(f, 'floors'), owner_pct: val(f, 'owner_pct'), about: val(f, 'about'), phone: val(f, 'phone'), agreed: box(f, 'agreed') };
    if (submitter?.name === 'estimate') return go(`#/estate/post?${qs({ m2: o.m2, floors: o.floors, kind: o.kind, owner_pct: o.owner_pct, city: o.city })}`);
    const id = await api.esPost(o); toast(R('posted')); go(`#/estate/land?id=${encodeURIComponent(id)}`);
  },
  'es-join': async (f, { api, toast, route }) => { await api.esJoin(f.dataset.id, { units: val(f, 'units'), home: val(f, 'home'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele'), phone: val(f, 'phone'), agreed: box(f, 'agreed') }); toast(R('joined')); await route(); },
  'es-wish': async (f, { api, toast, go }) => {
    const where = { city: val(f, 'city'), sub: val(f, 'sub'), woreda: val(f, 'woreda'), kebele: val(f, 'kebele') };
    await api.esWish({ ...where, kind: val(f, 'kind'), units: val(f, 'units'), budget: val(f, 'budget'), phone: val(f, 'phone') }); toast(R('wished'));
    go(`#/estate?${qs({ home: where.city, sub: where.sub, w: where.woreda, k: where.kebele })}`);
  },
  'es-approve': async (f, { api, toast, route }) => { await api.esDecide(f.dataset.id, true, { checked: box(f, 'checked') }); toast(R('done')); await route(); },
  'es-progress': async (f, { api, toast, route }) => { await api.esProgress(f.dataset.id, val(f, 'pct')); toast(R('saved')); await route(); },
  'es-note': async (f, { api, toast, route }) => { await api.esNote(f.dataset.id, val(f, 'text')); toast(R('saved')); await route(); },
};
export const estateActions = {
  'es-leave': async (id, _el, { api, toast, route }) => { if (!sure(R('sureLeave'))) return; await api.esLeave(id); toast(R('left_')); await route(); },
  'es-drop': async (id, _el, { api, toast, route }) => { if (!sure(R('sureDrop'))) return; await api.esDropWish(id); toast(R('dropped')); await route(); },
  'es-invite': async (id, el, { api, toast, route }) => { await api.esInvite(id, el.dataset.wish); toast(R('invited')); await route(); },
  'es-step': async (id, _el, { api, toast, route }) => { await api.esStep(id); toast(R('done')); await route(); },
  'es-refuse': async (id, _el, { api, toast, route }) => { const why = globalThis.prompt?.(R('refuseWhy')); if (why == null) return; await api.esDecide(id, false, { reason: why }); toast(R('done')); await route(); },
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
