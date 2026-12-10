// An in-app PDF reader. Pages are drawn onto the page itself (PDF.js), so books open inside Nekir on
// every phone, including Telegram on Android, which cannot show a PDF in a frame.
// Pages are drawn only as they scroll into view, so a long book does not use the phone's memory.
// If PDF.js cannot load (no connection to the CDN), it falls back to the browser's own viewer.
import { esc, getLang } from './i18n.js?v=8e891c8456';

// PDF.js 3.11.174 (Apache-2.0), kept with the app so it comes from the same site and stays cached
const LIB = new URL('../vendor/pdfjs/pdf.min.js', import.meta.url).href;
const WORKER = new URL('../vendor/pdfjs/pdf.worker.min.js', import.meta.url).href;
const S = {
  loading: ['መጽሐፉ በመከፈት ላይ… (ለመጀመሪያ ጊዜ ትንሽ ሊቆይ ይችላል)', 'Opening the book… (the first time can take a moment)'],
  page:    ['ገጽ', 'Page'],
  prev:    ['ቀዳሚ ገጽ', 'Previous page'],
  next:    ['ቀጣይ ገጽ', 'Next page'],
  smaller: ['አሳንስ', 'Smaller'],
  bigger:  ['አሳድግ', 'Bigger'],
  full:    ['ሙሉ ማያ', 'Full screen'],
  failed:  ['መጽሐፉን እዚህ መክፈት አልተቻለም። ከታች "ክፈት / አውርድ" ይጫኑ።', 'The book could not be opened here. Use "Open / download" below.'],
};
const R = k => S[k][getLang() === 'en' ? 1 : 0];

// The reader's shell. mountPdf() fills it in the browser.
export function pdfReader(url, title = '') {
  return `<div class="pdf-reader" data-pdf="${esc(url)}" data-title="${esc(title)}">
    <div class="pdf-bar" role="toolbar" aria-label="${esc(title || 'PDF')}">
      <button type="button" data-pdf-act="prev" aria-label="${esc(R('prev'))}">‹</button>
      <span class="pdf-count" aria-live="polite"><span data-pdf-page>–</span> / <span data-pdf-total>–</span></span>
      <button type="button" data-pdf-act="next" aria-label="${esc(R('next'))}">›</button>
      <span class="grow"></span>
      <button type="button" data-pdf-act="out" aria-label="${esc(R('smaller'))}">−</button>
      <button type="button" data-pdf-act="in" aria-label="${esc(R('bigger'))}">+</button>
      <button type="button" data-pdf-act="full" aria-label="${esc(R('full'))}">⛶</button>
    </div>
    <div class="pdf-pages" data-pdf-pages tabindex="0"><p class="pdf-note" data-pdf-note>${esc(R('loading'))}</p></div>
  </div>`;
}

let libPromise;
function loadLib() {
  if (globalThis.pdfjsLib) return Promise.resolve(globalThis.pdfjsLib);
  return (libPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = LIB; s.async = true;
    s.onload = () => { globalThis.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER; resolve(globalThis.pdfjsLib); };
    s.onerror = () => { libPromise = null; reject(new Error('pdf.js did not load')); };
    document.head.append(s);
  }));
}

// Finds readers that are not started yet under `root` and starts them.
export function mountPdf(root = document) {
  for (const box of root.querySelectorAll?.('[data-pdf]:not([data-mounted])') ?? []) { box.dataset.mounted = '1'; start(box); }
}

async function start(box) {
  const pagesEl = box.querySelector('[data-pdf-pages]'), note = box.querySelector('[data-pdf-note]');
  const url = box.dataset.pdf;
  let doc;
  try {
    const lib = await loadLib();
    doc = await lib.getDocument({ url }).promise;
  } catch (e) {
    console.error(e);
    // the browser's own viewer as a second try; the "Open / download" button is always below
    pagesEl.innerHTML = `<iframe class="pdf-frame" title="${esc(box.dataset.title || 'PDF')}"></iframe><p class="pdf-note">${esc(R('failed'))}</p>`;
    pagesEl.querySelector('iframe').src = url;
    box.querySelector('.pdf-bar').hidden = true;
    return;
  }
  note?.remove();
  const total = doc.numPages, key = 'nekir_pdf_' + (box.dataset.title || '').slice(0, 60);
  box.querySelector('[data-pdf-total]').textContent = total;
  let zoom = 1, current = 1;
  const first = await doc.getPage(1), ratio = (() => { const v = first.getViewport({ scale: 1 }); return v.height / v.width; })();
  const holders = [];
  for (let n = 1; n <= total; n++) {
    const d = document.createElement('div');
    d.className = 'pdf-page'; d.dataset.n = n; d.style.aspectRatio = `1 / ${ratio}`;
    d.setAttribute('aria-label', `${R('page')} ${n}`);
    pagesEl.append(d); holders.push(d);
  }
  const setCurrent = n => { current = n; box.querySelector('[data-pdf-page]').textContent = n; try { localStorage.setItem(key, String(n)); } catch { /* ignore */ } };

  async function draw(holder) {
    if (holder.dataset.zoom === String(zoom)) return;
    holder.dataset.zoom = String(zoom);
    const page = await doc.getPage(Number(holder.dataset.n));
    const cssW = holder.clientWidth || pagesEl.clientWidth, base = page.getViewport({ scale: 1 });
    const scale = (cssW / base.width) * Math.min(globalThis.devicePixelRatio || 1, 2);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    if (holder.dataset.zoom !== String(zoom)) return;          // zoom changed while drawing
    holder.replaceChildren(canvas);
  }
  // draw pages near the screen; free the ones far away
  const near = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) draw(e.target).catch(console.error);
      else if (e.target.firstChild) { e.target.replaceChildren(); delete e.target.dataset.zoom; }
    }
  }, { root: pagesEl, rootMargin: '150% 0px' });
  // which page is being read
  const seen = new IntersectionObserver(entries => {
    const top = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (top) setCurrent(Number(top.target.dataset.n));
  }, { root: pagesEl, threshold: [0.5] });
  for (const h of holders) { near.observe(h); seen.observe(h); }

  const goTo = n => holders[Math.max(1, Math.min(total, n)) - 1]?.scrollIntoView({ block: 'start' });
  const setZoom = z => {
    zoom = Math.max(1, Math.min(3, Math.round(z * 4) / 4));
    pagesEl.style.setProperty('--pdf-zoom', zoom);
    for (const h of holders) if (h.firstChild) draw(h).catch(console.error);
  };
  box.addEventListener('click', e => {
    const act = e.target.closest('[data-pdf-act]')?.dataset.pdfAct;
    if (act === 'prev') goTo(current - 1);
    if (act === 'next') goTo(current + 1);
    if (act === 'in') setZoom(zoom + 0.25);
    if (act === 'out') setZoom(zoom - 0.25);
    if (act === 'full') {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else if (box.requestFullscreen) box.requestFullscreen().catch(() => box.classList.toggle('pdf-max'));
      else box.classList.toggle('pdf-max');                     // iPhone and Telegram: fill the window instead
    }
  });
  pagesEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goTo(current + 1); if (e.key === 'ArrowLeft') goTo(current - 1); });
  // open where the reader stopped last time
  let last = 1; try { last = Number(localStorage.getItem(key)) || 1; } catch { /* ignore */ }
  setCurrent(1);
  if (last > 1 && last <= total) requestAnimationFrame(() => goTo(last));
}
