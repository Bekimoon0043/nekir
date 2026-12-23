// An unfinished new post is kept in this browser while it is typed, and offered back when the person comes back to
// "Post an ad" (2026-12-22). Only the plain fields are kept: no photos, nothing sent anywhere, gone after 7 days or once posted.
import { birr, esc, getLang } from './i18n.js?v=b731c2e4cc';

const KEY = 'nekir_post_draft', MAX_AGE = 7 * 86400e3;
const FIELDS = ['direction', 'category', 'title', 'body', 'price_min', 'city', 'quantity', 'unit', 'condition', 'min_order'];
const W = { kept: ['ያልጨረሱት ማስታወቂያ ተቀምጦልዎታል።', 'Your unfinished post was kept.'], again: ['እንደገና ጀምር', 'Start again'],
  hint: ['በዚህ ክፍል ያሉ %n ማስታወቂያዎች፦ በአብዛኛው ከ%a እስከ %b፤ መካከለኛው %m።', '%n listings in this section: most ask %a to %b, the middle is %m.'] };
const w = k => W[k][getLang() === 'en' ? 1 : 0];

const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
export function readDraft(now = Date.now()) {
  try { const d = JSON.parse(store()?.getItem(KEY) ?? 'null'); return d && d.v && now - d.at < MAX_AGE ? d.v : null; } catch { return null; }
}
export function clearDraft() { clearTimeout(timer); try { store()?.removeItem(KEY); } catch { /* nothing kept */ } }

// what is worth keeping from the form: something typed, not only the defaults
export function draftOf(form) {
  const v = {};
  for (const n of FIELDS) {
    const el = form.elements[n]; if (!el) continue;
    const val = el[0]?.type === 'radio' ? [...el].find(x => x.checked)?.value : el.value;      // a group of radio buttons, or one field
    if (val != null && String(val).trim() !== '') v[n] = String(val).slice(0, 2000);
  }
  return v.title || v.body || v.price_min ? v : null;
}

let timer = null;
export function keepDraft(form, now = Date.now()) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const v = draftOf(form);
    try { if (v) store()?.setItem(KEY, JSON.stringify({ at: now, v })); else clearDraft(); } catch { /* the browser's store is full: not kept */ }
  }, 400);
}

// Fills an empty "Post an ad" form from the draft and says so, with a way to start again.
// A form opened for another section than the draft's is left as it is.
export function offerDraft(view) {
  const form = view.querySelector('form[data-form="post"]');
  if (!form || form.dataset.draft || form.elements.title?.value) return false;
  const d = readDraft(); if (!d) return false;
  const cat = form.elements.category;
  if (cat?.value && d.category && cat.value !== d.category) return false;
  form.dataset.draft = '1';
  for (const n of FIELDS) {
    if (d[n] == null || n === 'category') continue;
    const el = form.elements[n]; if (!el) continue;
    if (n === 'direction') { const r = [...(el.length ? el : [el])].find(x => x.value === d[n]); if (r) r.checked = true; }
    else el.value = d[n];
  }
  if (cat && d.category) { cat.value = d.category; cat.dispatchEvent(new Event('change', { bubbles: true })); }
  const note = document.createElement('div');
  note.className = 'note-box draft-note'; note.setAttribute('role', 'status');
  note.innerHTML = `<span>${esc(w('kept'))}</span><button type="button" class="btn ghost inline" data-action="draft-discard">${esc(w('again'))}</button>`;
  form.querySelector('h1')?.closest('.stack')?.after(note);
  return true;
}

// What others ask in the same section, under the price field: the middle half and the middle price of live offers.
// Says nothing with fewer than 4 prices, so one odd listing does not set the tone.
export function priceRange(prices) {
  const xs = prices.filter(x => Number.isFinite(x) && x > 0).sort((a, b) => a - b);
  if (xs.length < 4) return null;
  const at = q => xs[Math.min(xs.length - 1, Math.max(0, Math.round(q * (xs.length - 1))))];
  return { n: xs.length, low: at(.25), mid: at(.5), high: at(.75) };
}
export const hintText = r => w('hint').replace('%n', r.n).replace('%a', birr(r.low)).replace('%b', birr(r.high)).replace('%m', birr(r.mid));
let asked = 0;
export async function priceHint(api, form) {
  const box = form?.querySelector('label[data-show="price"]'); if (!box) return;
  let out = box.parentElement.querySelector('.price-hint');
  const cat = form.elements.category?.value, dir = [...(form.elements.direction ?? [])].find?.(x => x.checked)?.value ?? 'offer';
  const mine = ++asked;
  const r = cat ? priceRange((await Promise.resolve(api.listPosts({ category: cat, limit: 60 })).catch(() => []))
    .filter(p => p.direction === 'offer' && p.status !== 'closed').map(p => Number(p.price_min))) : null;
  if (mine !== asked) return;                               // a newer choice came in while this one was asked
  if (!r || dir !== 'offer' || box.hidden) { out?.remove(); return; }
  if (!out) { out = document.createElement('p'); out.className = 'small muted price-hint'; out.setAttribute('aria-live', 'polite'); box.after(out); }
  out.textContent = hintText(r);
}
