// The search panel: opens from the home page, the header, "/" or Ctrl+K. It is never blank: before typing it shows
// recent searches and popular sections; while typing it shows matching posts and shop products straight away.
import { esc, birr, getLang, pick, t } from './i18n.js?v=b731c2e4cc';
import { icon } from './icons.js?v=b731c2e4cc';
import { catPhoto, emptyIcon, noPhoto, photo, small } from './pics.js?v=b731c2e4cc';
import { catBySlug, CATEGORIES } from './categories.js?v=b731c2e4cc';

const S = {
  cats: ['ክፍሎች', 'Sections'], recent: ['የቅርብ ፍለጋዎች', 'Recent searches'], popular: ['ታዋቂ ክፍሎች', 'Popular'], posts: ['ልጥፎች', 'Posts'], goods: ['ከሱቆች', 'From the shops'],
  all: ['ሁሉንም ውጤቶች አሳይ', 'See all results for'], none: ['በዚህ ስም እስካሁን ምንም የለም።', 'Nothing by that name yet.'], ask: ['እንደምፈልግ ለጥፍ', 'Post it as something I need'], close: ['ዝጋ', 'Close'],
};
export const F = k => S[k][getLang() === 'en' ? 1 : 0];
const POPULAR = ['goods-electronics', 'goods-clothing', 'vehicles', 'property', 'job-employment', 'trades', 'delivery', 'restaurants'];
const KEY = 'nekir_searches';
export const recent = () => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 5) : []; } catch { return []; } };
export function remember(q) { const s = q.trim().slice(0, 80); if (!s) return; try { localStorage.setItem(KEY, JSON.stringify([s, ...recent().filter(x => x !== s)].slice(0, 5))); } catch { /* private mode */ } }

const mark = (text, q) => { const s = String(text ?? ''), i = s.toLowerCase().indexOf(q.toLowerCase()); return i < 0 || !q ? esc(s) : `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`; };
const picture = (url, slug) => `<span class="pic">${url ? `<img class="thumb photo" src="${esc(small(url))}" alt="" loading="lazy">` : noPhoto(slug)}</span>`;
const catTiles = list => `<div class="finder-cats">${list.map(c => `<a href="#/door/${c.door}?cat=${c.slug}"><span class="pic">${photo(catPhoto(c), { cls: 'thumb photo' })}</span>${esc(pick(c))}</a>`).join('')}</div>`;
// sections whose name, in either language, holds the typed words
export const catHits = q => { const s = q.trim().toLowerCase(); return s.length < 2 ? [] : CATEGORIES.filter(c => c.door && `${c.am} ${c.en}`.toLowerCase().includes(s)).slice(0, 4); };
export function startHtml() {
  const list = recent();
  return `${list.length ? `<section><h3>${esc(F('recent'))}</h3><div class="pills">${list.map(q => `<a class="tab" href="#/search?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</div></section>` : ''}
    <section><h3>${esc(F('popular'))}</h3>${catTiles(POPULAR.map(s => catBySlug[s]).filter(Boolean))}</section>`;
}
export function hitsHtml(q, posts, goods) {
  const cats = catHits(q), catsHtml = cats.length ? `<section><h3>${esc(F('cats'))}</h3>${catTiles(cats)}</section>` : '';
  if (!posts.length && !goods.length) return `${catsHtml}<div class="empty">${cats.length ? '' : emptyIcon('search')}<p>${esc(F('none'))}</p><a class="btn primary inline" href="#/new?dir=request&title=${encodeURIComponent(q)}">${esc(F('ask'))}</a></div>`;
  const hit = (href, pic, title, sub, price) => `<a class="finder-hit" href="${href}">${pic}<span class="grow"><b>${mark(title, q)}</b><small>${esc(sub)}</small></span>${price != null ? `<span class="price">${esc(birr(price))}</span>` : ''}</a>`;
  return `${catsHtml}${posts.length ? `<section><h3>${esc(F('posts'))}</h3>${posts.map(p => { const c = catBySlug[p.category]; return hit(`#/post/${esc(p.id)}`, picture(p.photos?.[0]?.url ?? p.photos?.[0], p.category), p.title, [pick(c), p.city].filter(Boolean).join(' · '), p.price_min); }).join('')}</section>` : ''}
    ${goods.length ? `<section><h3>${esc(F('goods'))}</h3>${goods.map(p => hit(`#/item/${esc(p.id)}`, picture(p.photo, p.category), p.name, p.shop_name, p.price)).join('')}</section>` : ''}
    <a class="btn" href="#/search?q=${encodeURIComponent(q)}">${esc(F('all'))} “${esc(q)}”</a>`;
}

export function openFinder(api) {
  let box = document.getElementById('finder');
  if (box?.open) return;
  box?.remove();
  box = document.createElement('dialog'); box.id = 'finder'; box.className = 'finder'; box.setAttribute('aria-label', t('search'));
  box.innerHTML = `<div class="finder-in"><form data-form="search" role="search">${icon('search')}<input name="q" type="search" maxlength="80" autocomplete="off" enterkeyhint="search" placeholder="${esc(t('searchPh'))}" aria-label="${esc(t('search'))}"><button class="finder-x" type="button" aria-label="${esc(F('close'))}">×</button></form><div class="finder-body">${startHtml()}</div></div>`;
  document.body.append(box);
  const input = box.querySelector('input'), body = box.querySelector('.finder-body');
  const said = document.createElement('p'); said.className = 'vh'; said.setAttribute('role', 'status'); box.querySelector('.finder-in').append(said);
  let timer, n = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer); const q = input.value.trim(), mine = ++n;
    if (q.length < 2) { body.innerHTML = startHtml(); return; }
    timer = setTimeout(async () => {
      let failed = false; const none = () => { failed = true; return []; };
      const [posts, goods] = await Promise.all([api.listPosts({ q, limit: 5 }).catch(none), api.shopProducts ? api.shopProducts({ q, limit: 4 }).catch(none) : []]);
      if (mine !== n) return;
      if (failed && !posts.length && !goods.length) { body.innerHTML = `<div class="empty"><p>${esc(t('errGeneric'))}</p></div>`; said.textContent = t('errGeneric'); return; }      // a lost connection is not "nothing found"
      body.innerHTML = hitsHtml(q, posts.slice(0, 5), goods.slice(0, 4));
      said.textContent = `${body.querySelectorAll('.finder-hit').length} ${t('resultsN')}`;
    }, 180);
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); box.close(); return; }      // browsers would first only empty the box
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') { if (e.key === 'Enter' && e.target === input && body.querySelector('.finder-hit.on')) { e.preventDefault(); body.querySelector('.finder-hit.on').click(); } return; }
    const all = [...body.querySelectorAll('.finder-hit')]; if (!all.length) return;
    e.preventDefault();
    const at = all.findIndex(x => x.classList.contains('on')), next = all[(at + (e.key === 'ArrowDown' ? 1 : all.length - (at < 0 ? 0 : 1))) % all.length];
    all.forEach(x => x.classList.remove('on')); next.classList.add('on'); next.scrollIntoView({ block: 'nearest' });
    said.textContent = next.textContent.replace(/\s+/g, ' ').trim();      // screen readers hear the chosen result
  });
  box.addEventListener('submit', () => { remember(input.value); box.close(); });
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.finder-x')) box.close(); else if (e.target.closest('a')) { if (e.target.closest('.finder-hit, .finder-body > .btn')) remember(input.value); box.close(); } });
  box.addEventListener('close', () => setTimeout(() => box.remove(), 50));
  box.showModal(); input.focus();
}
