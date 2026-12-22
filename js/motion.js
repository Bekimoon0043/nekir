// Movement that needs a little script: page changes, arriving on scroll, flying to the cart, the theme.
// Everything here is an extra. If a browser lacks a feature, or the person asked for less motion, the page
// simply changes without it. Styles and timings are in css/motion.css.
const doc = globalThis.document;
export const calm = () => !doc || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
const seen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
const byId = (root, attr, id) => $$(`[${attr}]`, root).find(el => el.getAttribute(attr) === id);
const pictureOf = el => el?.querySelector('.pic, .ptile, .gallery') ?? el;

// ---------- where the person has been: going back returns to the same place on the page ----------
const trail = [];                                          // [{ hash, y }]
let leavingY = 0;
export function step(hash) {
  const prev = trail[trail.length - 2];
  if (trail.at(-1)?.hash === hash) return { back: true, y: scrollY };      // the same page again: stay where we are
  if (trail.length) trail.at(-1).y = leavingY;
  if (prev?.hash === hash) { trail.pop(); return { back: true, y: prev.y }; }
  trail.push({ hash, y: 0 }); if (trail.length > 40) trail.shift();
  return { back: false, y: 0 };
}

// ---------- changing the page ----------
// update() puts the new page in place. A card's picture grows into the page it opens, and shrinks back again.
export async function turn(view, html, update, { back = false, first = false } = {}) {
  if (first || calm() || !doc.startViewTransition || doc.hidden) { update(); return; }
  const opening = /data-morph-hero="([^"]+)"/.exec(html)?.[1], closing = view.querySelector('[data-morph-hero]')?.dataset.morphHero;
  let a = opening ? pictureOf(byId(view, 'data-morph', opening)) : closing ? pictureOf(view.querySelector('[data-morph-hero]')) : null;
  if (a && !seen(a)) a = null;
  if (a) a.style.viewTransitionName = 'picture';
  doc.documentElement.dataset.go = back ? 'back' : 'on';
  let b = null;
  const t = doc.startViewTransition(() => {
    if (a) a.style.viewTransitionName = '';
    update();
    b = a && (opening ? pictureOf(view.querySelector('[data-morph-hero]')) : pictureOf(byId(view, 'data-morph', closing)));
    if (b && seen(b)) b.style.viewTransitionName = 'picture'; else b = null;
  });
  t.ready.catch(() => {});                                  // a quicker tap skips the movement, not the page
  t.finished.catch(() => {}).finally(() => { if (b) b.style.viewTransitionName = ''; });
  await t.updateCallbackDone;
}
export function changeSky(btn, apply) {
  if (calm() || !doc.startViewTransition) return apply();
  const r = btn.getBoundingClientRect(), root = doc.documentElement;
  root.style.setProperty('--sx', `${r.left + r.width / 2}px`); root.style.setProperty('--sy', `${r.top + r.height / 2}px`); root.dataset.go = 'theme';
  const t = doc.startViewTransition(apply);
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { delete root.dataset.go; });
}

// ---------- after a page is in place ----------
const ARRIVE = '.bento-tile, .door, .grid .listing, .pcard, .front, .open-in, .home-today > *, .trust-card, .faq details, .home section > h2, .home .section-head, .quick a';
let watcher = null, barWatch = null, rideWatch = null;
export function settle(view, { first = false, back = false } = {}) {
  watcher?.disconnect(); barWatch?.disconnect(); rideWatch?.disconnect();
  // the price bar steps aside while the offer form itself is on screen
  const bar = view.querySelector('[data-act-bar]'), form = view.querySelector('.post-act') ?? view.querySelector('form[data-form="respond"]');      // the offer form, or the sign-up card in its place
  if (bar && form && globalThis.IntersectionObserver) { barWatch = new IntersectionObserver(es => bar.classList.toggle('away', es.at(-1).isIntersecting), { rootMargin: '0px 0px -120px' }); barWatch.observe(form); }
  doc.body.classList.toggle('first', first);
  // a photo that has not arrived yet waits unseen, then fades in
  if (!calm()) $$('img', view).forEach(img => { if (img.complete) return; img.classList.add('wait'); const done = () => img.classList.remove('wait'); img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); });
  if (!calm()) splitWords(view.querySelector('.hero h1, .intro h1'));
  if (calm() || !globalThis.IntersectionObserver) return;
  $$('.bars', view).forEach(b => { b.classList.add('grow'); $$('i', b).forEach((i, n) => i.style.setProperty('--n', n)); });
  $$('.stat b', view).forEach(countUp);
  // a truck drives along its bar to how full it is, once the bar is on screen (bento.js rideBar)
  const rides = back ? [] : $$('.qt-bar.ride', view).filter(b => !b.closest('.browse-panel[hidden]'));
  if (rides.length) {
    rideWatch = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; rideWatch.unobserve(e.target); requestAnimationFrame(() => requestAnimationFrame(() => e.target.classList.remove('armed'))); }), { rootMargin: '0px 0px -8% 0px' });
    rides.forEach(b => { b.classList.add('armed'); rideWatch.observe(b); });
  }
  if (back) return;                                         // coming back: everything is where it was left
  const below = $$(ARRIVE, view).filter(el => !el.closest('.browse-panel[hidden]') && el.getBoundingClientRect().top > innerHeight * .92);      // the open home tab arrives too; hidden tabs are left alone
  if (!below.length) return;
  watcher = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, n) => {
      e.target.style.setProperty('--n', Math.min(n, 7)); e.target.classList.add('in'); watcher.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('rv', 'in'), 1800);      // hand the element back to its own hover styles
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  below.forEach(el => { el.classList.add('rv'); watcher.observe(el); });
}
// the headline comes in a word at a time (the words stay whole, so Ethiopic is never broken apart)
function splitWords(h) {
  if (!h || h.querySelector('.w')) return;
  let n = 0;
  for (const c of [...h.childNodes]) {
    if (c.nodeType === 3) {
      const f = doc.createDocumentFragment();
      for (const part of c.textContent.split(/(\s+)/)) { if (!part.trim()) { f.append(part); continue; } const w = doc.createElement('span'); w.className = 'w'; w.style.setProperty('--n', n++); w.textContent = part; f.append(w); }
      c.replaceWith(f);
    } else if (c.tagName === 'EM') { c.classList.add('w'); c.style.setProperty('--n', n++); }
  }
}
function countUp(el) {
  const text = el.textContent, m = /\d[\d,]*/.exec(text), to = m && Number(m[0].replaceAll(',', ''));
  if (!to || to < 3) return;
  const t0 = performance.now(), run = now => {
    const k = Math.min(1, (now - t0) / 700), n = Math.round(to * (1 - (1 - k) ** 3));
    el.textContent = k < 1 ? text.replace(m[0], n.toLocaleString('en-US')) : text;
    if (k < 1 && el.isConnected) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
}
// ---------- small moments ----------
export function flyToCart(btn) {
  const from = btn.closest('.pcard, .item-page')?.querySelector('.ptile'), cart = doc.querySelector('#cart-btn');
  if (calm() || !from || !cart || cart.hidden) return;
  const a = from.getBoundingClientRect(), b = cart.getBoundingClientRect(), size = Math.min(a.width, 150), ghost = from.cloneNode(true);
  ghost.removeAttribute('style'); ghost.setAttribute('class', `${ghost.getAttribute('class')} fly`); Object.assign(ghost.style, { width: `${size}px`, height: `${size}px` }); doc.body.append(ghost);
  const x0 = a.left + (a.width - size) / 2, y0 = a.top + (a.height - size) / 2, x1 = b.left + b.width / 2 - size / 2, y1 = b.top + b.height / 2 - size / 2, up = Math.max(Math.min(y0, y1) - 40, 12 - size * .19);
  ghost.animate([{ transform: `translate(${x0}px, ${y0}px) scale(1)`, easing: 'cubic-bezier(.3, 0, .6, 1)' }, { transform: `translate(${(x0 + x1) / 2}px, ${up}px) scale(.6)`, offset: .5, easing: 'cubic-bezier(.4, 0, .8, 1)' }, { transform: `translate(${x1}px, ${y1}px) scale(.1)`, opacity: .6 }], { duration: 680 })
    .finished.catch(() => {}).finally(() => { ghost.remove(); cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump'); });
}
export function startMotion() {
  let queued = false, lastY = 0;
  const onScroll = () => { leavingY = scrollY; if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; doc.body.toggleAttribute('data-scrolled', scrollY > 24); if (Math.abs(scrollY - lastY) > 8) { doc.body.toggleAttribute('data-down', scrollY > lastY && scrollY > 160); lastY = scrollY; } }); };
  addEventListener('scroll', onScroll, { passive: true });
  // the light on a section tile follows the pointer
  doc.addEventListener('pointermove', e => { const d = e.pointerType === 'mouse' && e.target.closest?.('.door'); if (!d) return; const r = d.getBoundingClientRect(); d.style.setProperty('--mx', `${e.clientX - r.left}px`); d.style.setProperty('--my', `${e.clientY - r.top}px`); }, { passive: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // the home tabs: main.js marks the chosen tab in its own click handler, so the line moves on the next frame
  doc.addEventListener('click', e => { const b = e.target.closest?.('.browse-switch button'); if (b) requestAnimationFrame(() => ink(b.parentElement)); });
  startHands(); startPill();
}

// ---------- one line, one pill (2026-12-22) ----------
// The line under the home tabs is a single mark that slides to the chosen tab, instead of one line going out and
// another coming in. Without this script each tab keeps its own line (welcome.css).
let inkWatch = null;
function ink(bar, live = true) {
  const on = bar.querySelector('button[aria-pressed="true"]');
  if (!on) return;
  let line = bar.querySelector('.tab-ink');
  if (!line) { line = doc.createElement('i'); line.className = 'tab-ink'; line.setAttribute('aria-hidden', 'true'); bar.append(line); bar.classList.add('inked'); }
  line.classList.toggle('live', live);
  line.style.setProperty('--x', `${on.offsetLeft}px`); line.style.setProperty('--w', `${on.offsetWidth}px`);
}
export function inkTabs(view) {
  inkWatch?.disconnect(); inkWatch = null;
  const bar = view.querySelector('.browse-switch');
  if (!bar) return;
  ink(bar, false);
  if (globalThis.ResizeObserver) { inkWatch = new ResizeObserver(() => ink(bar, false)); $$('button', bar).forEach(b => inkWatch.observe(b)); }      // fonts arriving, the window changing
}
// Under a mouse, a soft pill sits behind the header link the pointer is on. It appears in place and only slides
// when the pointer goes from one link to the next; it leaves when the pointer leaves the row.
function startPill() {
  if (!globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
  let hot = null;
  doc.addEventListener('pointerover', e => {
    const links = e.target.closest?.('.nk-links'), item = links && e.target.closest('.nk-links > a, .nk-links > details > summary');
    if (!item) { if (hot && !links) { hot.classList.remove('pilled'); hot = null; } return; }
    let pill = links.querySelector('.nav-pill');
    if (!pill) { pill = doc.createElement('i'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); links.prepend(pill); }
    pill.classList.toggle('live', links.classList.contains('pilled'));
    const r = item.getBoundingClientRect(), p = links.getBoundingClientRect(), pad = 10;
    pill.style.setProperty('--x', `${(r.left - p.left - pad).toFixed(1)}px`); pill.style.setProperty('--w', `${(r.width + pad * 2).toFixed(1)}px`);
    links.classList.add('pilled'); hot = links;
  }, { passive: true });
  doc.documentElement.addEventListener('pointerleave', () => { hot?.classList.remove('pilled'); hot = null; });
}

// ---------- under a mouse (2026-12-21) ----------
// Cards lean a little toward the pointer, and the main buttons are drawn a few pixels toward it, then spring back.
// Mouse only: a finger has no hover, and on touch the cards keep their press feedback instead.
const TILT = '#view .card.listing, #view .pcard, #view .door, #view .freq-tile, #view a.card.post, #view .ws-pkg';
const MAGNET = '#masthead .nk-pill, .intro button[type="submit"], .tc-link, .open-shop .btn.primary, .promo .btn.primary, .qt-band .btn';
function startHands() {
  if (!globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
  let tilted = null, pulled = null, frame = 0, last = null;
  const rest = el => { el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.style.removeProperty('--dx'); el.style.removeProperty('--dy'); };
  const free = el => { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); };
  doc.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calm()) return;
    last = e; if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0; const ev = last, card = ev.target.closest?.(TILT), btn = ev.target.closest?.(MAGNET);
      if (tilted && tilted !== card) rest(tilted);
      if (pulled && pulled !== btn) free(pulled);
      tilted = card; pulled = btn;
      if (card) {      // about 2 degrees, as in the owner's sample page (2026-12-22): felt more than seen, prices stay easy to read
        const r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        card.classList.add('tilting'); card.style.setProperty('--ry', `${(x * 4.4).toFixed(2)}deg`); card.style.setProperty('--rx', `${(-y * 4.4).toFixed(2)}deg`); card.style.setProperty('--dx', `${(-x * 6).toFixed(1)}px`); card.style.setProperty('--dy', `${(-y * 6).toFixed(1)}px`);
      }
      if (btn) {      // a quarter of the way toward the pointer, at most 6px
        const r = btn.getBoundingClientRect(), cap = v => Math.max(-6, Math.min(6, v));
        btn.style.setProperty('--tx', `${cap((ev.clientX - r.left - r.width / 2) * .25).toFixed(1)}px`); btn.style.setProperty('--ty', `${cap((ev.clientY - r.top - r.height / 2) * .25).toFixed(1)}px`);
      }
    });
  }, { passive: true });
  doc.documentElement.addEventListener('pointerleave', () => { if (tilted) rest(tilted); if (pulled) free(pulled); tilted = pulled = null; });
}

