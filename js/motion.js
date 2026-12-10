// Movement that needs a little script: page changes, arriving on scroll, flying to the cart, the sky.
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
const ARRIVE = '.home > :not(.hero):not(.quick) > .section-head, .door, .listing, .pcard, .front, .menu a, .stat, .home-today > *';
let watcher = null, sceneWatch = null, barWatch = null;
export function settle(view, { first = false, back = false } = {}) {
  watcher?.disconnect(); sceneWatch?.disconnect(); barWatch?.disconnect();
  moveDot();
  const scene = view.querySelector('.scene');
  if (scene && globalThis.IntersectionObserver) { sceneWatch = new IntersectionObserver(es => scene.classList.toggle('still', !es.at(-1).isIntersecting)); sceneWatch.observe(scene); }
  // the price bar steps aside while the offer form itself is on screen
  const bar = view.querySelector('[data-act-bar]'), form = view.querySelector('form[data-form="respond"]');
  if (bar && form && globalThis.IntersectionObserver) { barWatch = new IntersectionObserver(es => bar.classList.toggle('away', es.at(-1).isIntersecting), { rootMargin: '0px 0px -120px' }); barWatch.observe(form); }
  doc.body.classList.toggle('first', first);
  if (calm() || !globalThis.IntersectionObserver) return;
  $$('.bars', view).forEach(b => { b.classList.add('grow'); $$('i', b).forEach((i, n) => i.style.setProperty('--n', n)); });
  $$('.stat b', view).forEach(countUp);
  if (back) return;                                         // coming back: everything is where it was left
  const below = $$(ARRIVE, view).filter(el => el.getBoundingClientRect().top > innerHeight * .92);
  if (!below.length) return;
  watcher = new IntersectionObserver(es => {
    es.filter(e => e.isIntersecting).forEach((e, n) => {
      e.target.style.setProperty('--n', Math.min(n, 7)); e.target.classList.add('in'); watcher.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('rv', 'in'), 1300);      // hand the element back to its own hover styles
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  below.forEach(el => { el.classList.add('rv'); watcher.observe(el); });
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
export function moveDot() {
  const box = doc.querySelector('.nav-in'), on = box?.querySelector('[aria-current="page"]:not([data-tab="new"])');
  if (!box) return;
  box.style.setProperty('--no', on ? 1 : 0);
  if (on) { box.style.setProperty('--nx', `${on.offsetLeft}px`); box.style.setProperty('--nw', `${on.offsetWidth}px`); }
}

// ---------- small moments ----------
export function flyToCart(btn) {
  const from = btn.closest('.pcard, .item-page')?.querySelector('.ptile'), cart = doc.querySelector('#cart-btn');
  if (calm() || !from || !cart || cart.hidden) return;
  const a = from.getBoundingClientRect(), b = cart.getBoundingClientRect(), size = Math.min(a.width, 150), ghost = (from.querySelector('.art') ?? from).cloneNode(true);
  ghost.removeAttribute('style'); ghost.setAttribute('class', `${ghost.getAttribute('class')} fly`); Object.assign(ghost.style, { width: `${size}px`, height: `${size}px` }); doc.body.append(ghost);
  const x0 = a.left + (a.width - size) / 2, y0 = a.top + (a.height - size) / 2, x1 = b.left + b.width / 2 - size / 2, y1 = b.top + b.height / 2 - size / 2, up = Math.max(Math.min(y0, y1) - 40, 12 - size * .19);
  ghost.animate([{ transform: `translate(${x0}px, ${y0}px) scale(1)`, easing: 'cubic-bezier(.3, 0, .6, 1)' }, { transform: `translate(${(x0 + x1) / 2}px, ${up}px) scale(.62) rotate(-12deg)`, offset: .5, easing: 'cubic-bezier(.4, 0, .8, 1)' }, { transform: `translate(${x1}px, ${y1}px) scale(.1) rotate(10deg)`, opacity: .6 }], { duration: 680 })
    .finished.catch(() => {}).finally(() => { ghost.remove(); cart.classList.remove('bump'); void cart.offsetWidth; cart.classList.add('bump'); });
}
// an order sent, a post published: a handful of woven diamonds thrown in the air
export function celebrate() {
  if (calm()) return;
  const colors = ['#b3311f', '#c8962e', '#3a7a55', '#2f4a8a', '#ebbd55'], x = innerWidth / 2, y = innerHeight * .7;
  for (let i = 0; i < 34; i++) {
    const bit = doc.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2, d = 160 + Math.random() * Math.min(420, innerHeight * .5), dx = Math.cos(a) * d, dy = Math.sin(a) * d, turnBy = Math.random() * 720 - 360;
    bit.className = 'bit'; bit.style.background = colors[i % 5]; doc.body.append(bit);
    bit.animate([{ transform: `translate(${x}px, ${y}px) rotate(45deg) scale(.3)`, easing: 'cubic-bezier(.1, .7, .3, 1)' }, { transform: `translate(${x + dx}px, ${y + dy}px) rotate(${45 + turnBy}deg) scale(1)`, offset: .45, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: `translate(${x + dx * 1.25}px, ${y + dy + 420}px) rotate(${45 + turnBy * 2}deg) scale(.7)`, opacity: 0 }], { duration: 1300 + Math.random() * 600 })
      .finished.catch(() => {}).finally(() => bit.remove());
  }
}

export function startMotion() {
  let queued = false;
  const onScroll = () => { leavingY = scrollY; if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; doc.body.toggleAttribute('data-scrolled', scrollY > 24); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', moveDot);
  doc.fonts?.ready?.then(moveDot);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  doc.addEventListener('visibilitychange', () => doc.querySelector('.scene')?.classList.toggle('still', doc.hidden));
  // with a mouse, the hills shift a little against each other
  if (!calm() && globalThis.matchMedia?.('(hover: hover)').matches) {
    doc.addEventListener('pointermove', e => {
      const hero = e.target.closest?.('.hero'); if (!hero) return;
      const k = e.clientX / innerWidth - .5;
      for (const l of $$('.layer[data-depth]', hero)) l.style.transform = `translateX(${(-k * l.dataset.depth).toFixed(1)}px)`;
    }, { passive: true });
  }
}
