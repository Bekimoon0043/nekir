// A photo opens to the whole screen (2026-12-22). In Baymard's 2026 benchmark, four of five shopping apps gave no way
// to look closely at a product photo. Here a tap on an item's photo opens every photo of that item in one strip:
// swipe or use the arrows to move, pinch on a phone, click on a computer to see it at its real size, Esc to close.
import { t } from './i18n.js?v=c2c4555402';
import { icon } from './icons.js?v=c2c4555402';
import { calm } from './motion.js?v=c2c4555402';

const doc = globalThis.document;
const SOURCE = '.gallery img, .item-pic img.ptile.large';
let box = null;

function open(img) {
  const set = img.closest('.gallery') ? [...img.closest('.gallery').querySelectorAll('figure > img')] : [img];
  const at = Math.max(0, set.indexOf(img)), many = set.length > 1;
  box?.remove();
  box = doc.createElement('dialog'); box.className = 'zoom'; box.setAttribute('aria-label', img.alt || t('photoWord'));
  box.innerHTML = `<div class="zoom-strip" tabindex="-1"></div>
    <div class="zoom-bar"><span class="zoom-n" aria-live="polite"></span><button class="zoom-x" type="button" aria-label="${t('close')}">×</button></div>
    <button class="zoom-go prev" type="button" aria-label="${t('prevOne')}">${icon('chev')}</button><button class="zoom-go next" type="button" aria-label="${t('nextOne')}">${icon('chev')}</button>`;
  const strip = box.firstElementChild, count = box.querySelector('.zoom-n'), prev = box.querySelector('.prev'), next = box.querySelector('.next');
  for (const s of set) { const f = doc.createElement('figure'), i = doc.createElement('img'); i.src = s.currentSrc || s.src; i.alt = s.alt; i.decoding = 'async'; f.append(i); strip.append(f); }
  const now = () => Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
  const show = () => { const n = now(); count.textContent = many ? `${n + 1} / ${set.length}` : ''; count.hidden = !many; prev.hidden = !many || n === 0; next.hidden = !many || n === set.length - 1; };
  const move = d => strip.scrollTo({ left: (now() + d) * strip.clientWidth });
  // a click on the photo shows it at its real size, with the clicked spot kept under the pointer; another click fits it again
  const size = (fig, e) => {
    const pic = fig.firstElementChild, r = pic.getBoundingClientRect();
    if (fig.classList.toggle('big')) {
      if (pic.naturalWidth <= r.width * 1.15) { fig.classList.remove('big'); pic.classList.add('fits'); return; }
      const kx = (e.clientX - r.left) / r.width, ky = (e.clientY - r.top) / r.height;
      fig.scrollTo(kx * pic.naturalWidth - e.clientX, ky * pic.naturalHeight - e.clientY);
    }
  };
  box.addEventListener('click', e => {
    if (e.target.closest('.zoom-x')) box.close();
    else if (e.target.closest('.prev')) move(-1);
    else if (e.target.closest('.next')) move(1);
    else if (e.target.tagName === 'IMG') size(e.target.parentElement, e);
    else if (e.target.tagName === 'FIGURE') box.close();      // the dark space around the photo
  });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); });
  strip.addEventListener('scroll', () => requestAnimationFrame(show), { passive: true });
  box.addEventListener('close', () => { box.remove(); box = null; (img.closest('.gallery') ?? img).focus?.({ preventScroll: true }); });
  doc.body.append(box); box.showModal();
  strip.scrollLeft = at * strip.clientWidth; show();
  if (!calm()) strip.classList.add('smooth');
  box.querySelector('.zoom-x').focus();
}

export function startZoom() {
  doc.addEventListener('click', e => { const img = e.target.closest?.(SOURCE); if (img && !e.target.closest('button, a')) open(img); });
  // from the keyboard: Enter on the strip of photos opens the one in view
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches?.('.gallery')) return;
    const g = e.target, list = [...g.querySelectorAll('figure > img')], mid = g.getBoundingClientRect().left + g.clientWidth / 2;
    const img = list.find(i => { const r = i.getBoundingClientRect(); return r.left <= mid && r.right >= mid; }) ?? list[0];
    if (img) { e.preventDefault(); open(img); }
  });
  addEventListener('hashchange', () => box?.close());
}
