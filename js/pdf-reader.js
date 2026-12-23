// An in-app PDF reader. Pages are drawn onto the page itself (PDF.js), so books open inside Nekir on
// every phone, including Telegram on Android, which cannot show a PDF in a frame.
// Pages are drawn only as they scroll into view, so a long book does not use the phone's memory.
// If PDF.js cannot load (no connection to the CDN), it falls back to the browser's own viewer.
import { esc, getLang } from './i18n.js?v=b731c2e4cc';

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
  tools:   ['የንባብ መሣሪያዎች', 'Reading tools'],
  toc:     ['ማውጫ', 'Contents'],
  marks:   ['ምልክቶች', 'Bookmarks'],
  find:    ['ፈልግ', 'Search'],
  look:    ['የገጽ ቀለም', 'Page colour'],
  noToc:   ['ይህ መጽሐፍ ማውጫ የለውም።', 'This book has no table of contents.'],
  tocWait: ['ማውጫው በመጫን ላይ…', 'Loading the contents…'],
  markAdd: ['ገጽ {n}ን ምልክት አድርግ', 'Bookmark page {n}'],
  markDel: ['ከገጽ {n} ምልክቱን አንሳ', 'Remove the bookmark on page {n}'],
  noMarks: ['እስካሁን ምልክት ያደረጉበት ገጽ የለም። ምልክቶቹ በዚህ ስልክ ላይ ይቀመጣሉ።', 'No bookmarks yet. Bookmarks are kept on this device.'],
  remove:  ['አንሳ', 'Remove'],
  findPh:  ['ቃል ወይም ሐረግ', 'A word or phrase'],
  finding: ['በመፈለግ ላይ… ገጽ {n} ከ{t}', 'Searching… page {n} of {t}'],
  hits:    ['የተገኘባቸው ገጾች፦ {n}', 'Pages with a match: {n}'],
  noHits:  ['ምንም አልተገኘም። የተቃኘ (ስካን የተደረገ) መጽሐፍ የሚፈለግ ጽሑፍ ላይኖረው ይችላል።', 'Nothing found. A scanned book may have no text to search.'],
  short:   ['ቢያንስ 2 ፊደል ይጻፉ።', 'Type at least 2 letters.'],
  m_plain: ['መደበኛ', 'Normal'],
  m_sepia: ['ለስላሳ (ሴፒያ)', 'Sepia'],
  m_night: ['ለሌሊት', 'Night'],
};
const T = (k, v = {}) => R(k).replace(/\{(\w+)\}/g, (_, x) => String(v[x] ?? ''));
export const READER_MODES = ['plain', 'sepia', 'night'];
const MODE_KEY = 'nekir_pdf_mode';
const store = {
  get(k) { try { return typeof window === 'undefined' ? null : window.localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { if (typeof window !== 'undefined') window.localStorage.setItem(k, v); } catch { /* private mode */ } },
};

// ---------- pure helpers (tested in Node) ----------
// Pages that contain the words, with a short piece of text around the first match.
export function searchPages(texts, query, max = 50) {
  const q = String(query ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (Array.from(q).length < 2) return [];
  const hits = [];
  texts.forEach((t, i) => {
    if (hits.length >= max) return;
    const flat = String(t ?? '').replace(/\s+/g, ' ');
    const at = flat.toLowerCase().indexOf(q);
    if (at < 0) return;
    const a = Math.max(0, at - 40), b = Math.min(flat.length, at + q.length + 60);
    hits.push({ page: i + 1, before: (a > 0 ? '…' : '') + flat.slice(a, at), match: flat.slice(at, at + q.length), after: flat.slice(at + q.length, b) + (b < flat.length ? '…' : '') });
  });
  return hits;
}
// Add or remove a page from a bookmark list; returns a new sorted list without duplicates.
export function toggleMark(list, n) {
  const set = new Set((Array.isArray(list) ? list : []).map(Number).filter(x => Number.isInteger(x) && x > 0));
  if (set.has(n)) set.delete(n); else if (Number.isInteger(n) && n > 0) set.add(n);
  return [...set].sort((a, b) => a - b);
}
export function readMarks(key) {
  try { const v = JSON.parse(store.get(key + '_marks') ?? '[]'); return toggleMark(toggleMark(v, 0), 0); } catch { return []; }
}
// PDF.js outline (nested { title, dest, items }) -> a flat list with a level, at most 300 entries.
export function flattenOutline(items, level = 0, out = []) {
  for (const it of Array.isArray(items) ? items : []) {
    if (out.length >= 300) break;
    out.push({ title: String(it?.title ?? '').trim() || '…', dest: it?.dest ?? null, level: Math.min(level, 4) });
    if (it?.items?.length) flattenOutline(it.items, level + 1, out);
  }
  return out;
}
// The panels' HTML (entries: [{ title, page, level }]).
export const tocHtml = entries => (entries.length
  ? `<ol class="pdf-list">${entries.map(e => `<li style="--lvl:${Number(e.level) || 0}"><button type="button" class="pdf-link" data-pdf-go="${Number(e.page) || 1}"${e.page ? '' : ' disabled'}><span>${esc(e.title)}</span>${e.page ? `<span class="pdf-pg">${Number(e.page)}</span>` : ''}</button></li>`).join('')}</ol>`
  : `<p class="pdf-hint">${esc(R('noToc'))}</p>`);
export const markLabel = (on, n) => `${on ? '★' : '☆'} ${T(on ? 'markDel' : 'markAdd', { n })}`;
export function marksHtml(marks, current) {
  const on = marks.includes(current);
  return `<button type="button" class="pdf-wide" data-pdf-act="mark" aria-pressed="${on}">${esc(markLabel(on, current))}</button>
    ${marks.length ? `<ul class="pdf-list">${marks.map(n => `<li class="pdf-mark"><button type="button" class="pdf-link" data-pdf-go="${n}"><span>${esc(R('page'))} ${n}</span></button>
      <button type="button" class="pdf-small" data-pdf-unmark="${n}" aria-label="${esc(T('markDel', { n }))}">${esc(R('remove'))}</button></li>`).join('')}</ul>`
      : `<p class="pdf-hint">${esc(R('noMarks'))}</p>`}`;
}
export function hitsHtml(hits) {
  if (!hits.length) return `<p class="pdf-hint">${esc(R('noHits'))}</p>`;
  return `<p class="pdf-hint" role="status">${esc(T('hits', { n: hits.length }))}</p><ol class="pdf-list">${hits.map(h => `<li><button type="button" class="pdf-link" data-pdf-go="${h.page}">
    <span>${esc(h.before)}<mark>${esc(h.match)}</mark>${esc(h.after)}</span><span class="pdf-pg">${h.page}</span></button></li>`).join('')}</ol>`;
}
export const modeHtml = mode => `<div class="pdf-modes" role="group" aria-label="${esc(R('look'))}">${READER_MODES.map(m =>
  `<button type="button" class="pdf-mode-b m-${m}" data-pdf-mode="${m}" aria-pressed="${m === mode}">${esc(R('m_' + m))}</button>`).join('')}</div>`;
const findForm = () => `<form class="pdf-find" data-pdf-find role="search"><input type="search" name="q" minlength="2" maxlength="80" placeholder="${esc(R('findPh'))}" aria-label="${esc(R('find'))}" enterkeyhint="search">
  <button type="submit" class="pdf-small">${esc(R('find'))}</button></form><div data-pdf-hits></div>`;
const R = k => S[k][getLang() === 'en' ? 1 : 0];

// The reader's shell. mountPdf() fills it in the browser.
export function pdfReader(url, title = '') {
  const mode = READER_MODES.includes(store.get(MODE_KEY)) ? store.get(MODE_KEY) : 'plain';
  return `<div class="pdf-reader" data-pdf="${esc(url)}" data-title="${esc(title)}" data-mode="${mode}">
    <div class="pdf-bar" role="toolbar" aria-label="${esc(title || 'PDF')}">
      <button type="button" data-pdf-act="prev" aria-label="${esc(R('prev'))}">‹</button>
      <span class="pdf-count" aria-live="polite"><span data-pdf-page>–</span> / <span data-pdf-total>–</span></span>
      <button type="button" data-pdf-act="next" aria-label="${esc(R('next'))}">›</button>
      <span class="grow"></span>
      <button type="button" data-pdf-act="out" aria-label="${esc(R('smaller'))}">−</button>
      <button type="button" data-pdf-act="in" aria-label="${esc(R('bigger'))}">+</button>
      <button type="button" data-pdf-act="full" aria-label="${esc(R('full'))}">⛶</button>
    </div>
    <div class="pdf-tools" role="toolbar" aria-label="${esc(R('tools'))}">
      ${['toc', 'marks', 'find', 'look'].map(k => `<button type="button" data-pdf-tab="${k}" aria-expanded="false">${esc(R(k))}</button>`).join('')}
    </div>
    <div class="pdf-panel" data-pdf-panel hidden></div>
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
    box.querySelector('.pdf-tools').hidden = true;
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
  let onPage = () => {};
  const setCurrent = n => { current = n; box.querySelector('[data-pdf-page]').textContent = n; try { localStorage.setItem(key, String(n)); } catch { /* ignore */ } onPage(); };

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
  // ---------- reading tools: contents, bookmarks, search, page colour ----------
  const panel = box.querySelector('[data-pdf-panel]');
  panel.id ||= 'pdf-panel-' + Math.random().toString(36).slice(2, 8);
  for (const b of box.querySelectorAll('[data-pdf-tab]')) b.setAttribute('aria-controls', panel.id);
  let tab = '', marks = readMarks(key), toc = null, texts = null, finding = false;
  const saveMarks = () => store.set(key + '_marks', JSON.stringify(marks));
  async function destPage(dest) {
    try {
      const d = typeof dest === 'string' ? await doc.getDestination(dest) : dest;
      if (!Array.isArray(d)) return null;
      return typeof d[0] === 'number' ? d[0] + 1 : (await doc.getPageIndex(d[0])) + 1;
    } catch { return null; }
  }
  async function loadToc() {
    if (toc) return toc;
    const flat = flattenOutline(await doc.getOutline().catch(() => null));
    toc = [];
    for (const e of flat) toc.push({ title: e.title, level: e.level, page: await destPage(e.dest) });
    return toc;
  }
  async function pageTexts(progress) {
    if (texts) return texts;
    const out = [];
    for (let n = 1; n <= total; n++) {
      progress?.(n);
      const page = await doc.getPage(n);
      out.push((await page.getTextContent()).items.map(i => i.str).join(' '));
    }
    return (texts = out);
  }
  async function showTab(k) {
    tab = tab === k ? '' : k;
    for (const b of box.querySelectorAll('[data-pdf-tab]')) b.setAttribute('aria-expanded', String(b.dataset.pdfTab === tab));
    panel.hidden = !tab;
    if (!tab) return;
    if (tab === 'marks') panel.innerHTML = marksHtml(marks, current);
    if (tab === 'look') panel.innerHTML = modeHtml(box.dataset.mode);
    if (tab === 'find') { panel.innerHTML = findForm(); panel.querySelector('input')?.focus(); }
    if (tab === 'toc') { panel.innerHTML = `<p class="pdf-hint">${esc(R('tocWait'))}</p>`; const t = await loadToc(); if (tab === 'toc') panel.innerHTML = tocHtml(t); }
  }
  box.addEventListener('submit', async e => {
    const f = e.target.closest('[data-pdf-find]');
    if (!f) return;
    e.preventDefault();
    const out = f.parentElement.querySelector('[data-pdf-hits]'), q = f.q.value;
    if (Array.from(q.trim()).length < 2) { out.innerHTML = `<p class="pdf-hint">${esc(R('short'))}</p>`; return; }
    if (finding) return;
    finding = true;
    try {
      const all = await pageTexts(n => { out.innerHTML = `<p class="pdf-hint" role="status">${esc(T('finding', { n, t: total }))}</p>`; });
      out.innerHTML = hitsHtml(searchPages(all, q));
    } catch (err) { console.error(err); out.innerHTML = `<p class="pdf-hint">${esc(R('noHits'))}</p>`; }
    finally { finding = false; }
  });

  box.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-pdf-tab]');
    if (tabBtn) { showTab(tabBtn.dataset.pdfTab).catch(console.error); return; }
    const go = e.target.closest('[data-pdf-go]');
    if (go) { goTo(Number(go.dataset.pdfGo)); return; }
    const un = e.target.closest('[data-pdf-unmark]');
    if (un) { marks = toggleMark(marks, Number(un.dataset.pdfUnmark)); saveMarks(); panel.innerHTML = marksHtml(marks, current); return; }
    const mode = e.target.closest('[data-pdf-mode]')?.dataset.pdfMode;
    if (mode && READER_MODES.includes(mode)) { box.dataset.mode = mode; store.set(MODE_KEY, mode); panel.innerHTML = modeHtml(mode); return; }
    const act = e.target.closest('[data-pdf-act]')?.dataset.pdfAct;
    if (act === 'mark') { marks = toggleMark(marks, current); saveMarks(); panel.innerHTML = marksHtml(marks, current); return; }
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
  onPage = () => {                                  // keep the "bookmark this page" button on the page being read
    const b = tab === 'marks' && panel.querySelector('[data-pdf-act="mark"]');
    if (b) { const on = marks.includes(current); b.textContent = markLabel(on, current); b.setAttribute('aria-pressed', String(on)); }
  };
  pagesEl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goTo(current + 1); if (e.key === 'ArrowLeft') goTo(current - 1); });
  // open where the reader stopped last time
  let last = 1; try { last = Number(localStorage.getItem(key)) || 1; } catch { /* ignore */ }
  setCurrent(1);
  if (last > 1 && last <= total) requestAnimationFrame(() => goTo(last));
}
