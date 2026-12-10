// Behaviour of the "field of work" picker in the new-post form (markup: views.js fieldPicker).
// Search across all 1,365 services in both languages, or browse sector → category → service.
// The taxonomy (67 KB) is imported only when the picker is first used.
import { getLang } from './i18n.js?v=bd0c925d6e';

let data = null;
const load = async () => (data ??= (await import('./taxonomy.js?v=bd0c925d6e')).TAXONOMY);
const label = ([en, am]) => (getLang() === 'en' ? en : am);
const norm = s => String(s ?? '').toLowerCase().replace(/[\s'’.\-_,/&()]/g, '');

let flat = null;     // [{ s, c, i, en, am, path_en, path_am, key }]
async function index() {
  if (flat) return flat;
  const T = await load();
  flat = [];
  T.forEach(([code, sen, sam, cats]) => cats.forEach(([cen, cam, items], ci) => items.forEach(([ien, iam], ii) =>
    flat.push({ s: code, c: ci, i: ii, en: ien, am: iam, path_en: `${sen} › ${cen}`, path_am: `${sam} › ${cam}`, key: norm(ien) + '|' + norm(iam) + '|' + norm(cen) + '|' + norm(cam) }))));
  return flat;
}

export async function searchFields(q, limit = 8) {
  const s = norm(q);
  if (s.length < 2) return [];
  const all = await index();
  const scored = [];
  for (const x of all) {
    const at = x.key.indexOf(s);
    if (at < 0) continue;
    const head = norm(x.en).startsWith(s) || norm(x.am).startsWith(s) ? 0 : at < x.key.indexOf('|') ? 1 : 2;
    scored.push([head, x]);
  }
  return scored.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, x]) => x);
}

const opt = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };

function choose(box, sCode, ci, ii) {
  const T = data, sec = T.find(x => x[0] === sCode), cat = sec?.[3][ci], item = cat?.[2][ii];
  const f = name => box.querySelector(`[name="${name}"]`);
  f('field_sector').value = sec ? sCode : '';
  f('field_cat').value = cat ? cat[0] : '';
  f('field_item').value = item ? item[0] : '';
  f('field_en').value = item ? item[0] : cat ? cat[0] : sec ? sec[1] : '';
  f('field_am').value = item ? item[1] : cat ? cat[1] : sec ? sec[2] : '';
  f('field_path').value = sec ? [sec[1], cat?.[0], item?.[0]].filter(Boolean).join(' › ') : '';
  const chosen = box.querySelector('[data-field-chosen]');
  chosen.textContent = sec ? '✓ ' + [label([sec[1], sec[2]]), cat && label(cat), item && label(item)].filter(Boolean).join(' › ') : '';
  // keep the dropdowns in step
  const ss = box.querySelector('[data-field-sector]'), cs = box.querySelector('[data-field-cat]'), is = box.querySelector('[data-field-item]');
  ss.value = sec ? sCode : '';
  cs.replaceChildren(opt('', '—'), ...(sec ? sec[3].map((c, k) => opt(String(k), label(c))) : [])); cs.disabled = !sec; cs.value = cat ? String(ci) : '';
  is.replaceChildren(opt('', '—'), ...(cat ? cat[2].map((x, k) => opt(String(k), label(x))) : [])); is.disabled = !cat; is.value = item ? String(ii) : '';
}

// Wire one picker; safe to call repeatedly (it marks itself).
export function wireFieldPicker(box) {
  if (!box || box.dataset.wired) return;
  box.dataset.wired = '1';
  const search = box.querySelector('[data-field-search]'), list = box.querySelector('.suggest');
  const ss = box.querySelector('[data-field-sector]'), cs = box.querySelector('[data-field-cat]'), is = box.querySelector('[data-field-item]');
  let timer;
  search.addEventListener('focus', () => { load(); });
  search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const found = await searchFields(search.value);
      list.replaceChildren(...found.map((x, k) => {
        const li = document.createElement('li'); li.setAttribute('role', 'option'); li.id = `sg-field-${k}`;
        const b = document.createElement('b'); b.textContent = getLang() === 'en' ? x.en : x.am;
        const sm = document.createElement('small'); sm.textContent = getLang() === 'en' ? x.path_en : x.path_am;
        li.append(b, sm);
        li.addEventListener('mousedown', e => e.preventDefault());
        li.addEventListener('click', () => { choose(box, x.s, x.c, x.i); search.value = b.textContent; list.hidden = true; search.setAttribute('aria-expanded', 'false'); });
        return li;
      }));
      list.hidden = !found.length; search.setAttribute('aria-expanded', String(!!found.length));
    }, 150);
  });
  search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('[role="option"]')?.click(); } if (e.key === 'Escape') list.hidden = true; });
  search.addEventListener('blur', () => setTimeout(() => { list.hidden = true; }, 150));
  ss.addEventListener('change', async () => { await load(); choose(box, ss.value, -1, -1); });
  cs.addEventListener('change', async () => { await load(); choose(box, ss.value, cs.value === '' ? -1 : +cs.value, -1); });
  is.addEventListener('change', async () => { await load(); choose(box, ss.value, +cs.value, is.value === '' ? -1 : +is.value); });
}

// Values to store on the post (attrs.*); null when nothing was chosen.
export function fieldAttrs(form) {
  const v = n => form.querySelector(`[name="${n}"]`)?.value || '';
  if (!v('field_sector')) return null;
  return { field_sector: v('field_sector'), field_cat: v('field_cat') || null, field_item: v('field_item') || null,
           field_en: v('field_en'), field_am: v('field_am'), field_path: v('field_path') };
}
