// Saved searches (2026-12-22): a person saves what they searched for, and the Saved page says how many new posts
// match since they last looked. Kept in this browser only, at most 10; nothing is sent anywhere.
import { esc, getLang } from './i18n.js?v=c2c4555402';
import { icon } from './icons.js?v=c2c4555402';

const KEY = 'nekir_saved_searches', MAX = 10;
const W = {
  save: ['ይህን ፍለጋ አስቀምጥ', 'Save this search'], saved: ['ፍለጋው ተቀምጧል', 'Search saved'], isSaved: ['ተቀምጧል ✓', 'Saved ✓'],
  title: ['የተቀመጡ ፍለጋዎች', 'Saved searches'], hint: ['አዲስ ማስታወቂያ ሲመጣ እዚህ ይቆጠራል።', 'New posts that match are counted here.'],
  fresh: ['%n አዲስ', '%n new'], none: ['አዲስ የለም', 'Nothing new'], drop: ['አስወግድ', 'Remove'], full: ['እስከ 10 ፍለጋ ብቻ ይቀመጣል', 'Up to 10 searches can be saved'],
};
export const sw = (k, n) => W[k][getLang() === 'en' ? 1 : 0].replace('%n', n ?? '');

const store = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
export function savedSearches() {
  try { const v = JSON.parse(store()?.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.q === 'string') : []; } catch { return []; }
}
const put = list => { try { store()?.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch { /* full or private: not kept */ } };
const same = (a, b) => a.q.trim().toLowerCase() === b.q.trim().toLowerCase() && JSON.stringify(a.f ?? {}) === JSON.stringify(b.f ?? {});

// f: the filters in the address (min, max, city…), kept as they are so the search opens the same way
export function saveSearch(q, f = {}, now = new Date().toISOString()) {
  const it = { q: String(q).trim().slice(0, 80), f, seen: now };
  if (!it.q) return false;
  const list = savedSearches();
  if (list.some(x => same(x, it))) return true;
  if (list.length >= MAX) throw new Error(sw('full'));
  put([it, ...list]); return true;
}
export const isSaved = (q, f = {}) => savedSearches().some(x => same(x, { q, f }));
export const dropSearch = i => put(savedSearches().filter((_, k) => k !== Number(i)));
// opening a saved search counts as looking: what is there now is no longer new
export function markSeen(q, f = {}, now = new Date().toISOString()) {
  const list = savedSearches(); let hit = false;
  for (const x of list) if (same(x, { q, f })) { x.seen = now; hit = true; }
  if (hit) put(list);
}
export const searchHref = x => `#/search?${new URLSearchParams({ q: x.q, ...(x.f ?? {}) })}`;

// how many posts match each saved search and are newer than the last look
export async function withNews(api, readFilters) {
  return Promise.all(savedSearches().map(async (x, i) => {
    const f = readFilters(x.f ?? {}), has = Object.values(f).some(v => v != null && v !== '' && v !== 'new');
    const posts = await Promise.resolve(api.listPosts({ q: x.q, filters: has ? f : null, limit: 60 })).catch(() => []);
    return { ...x, i, fresh: posts.filter(p => !p.mine && p.created_at > x.seen).length };
  }));
}

export const saveButton = (q, f) => (isSaved(q, f)
  ? `<span class="badge ok save-search">${esc(sw('isSaved'))}</span>`
  : `<button type="button" class="btn ghost inline save-search" data-action="save-search" data-q="${esc(q)}" data-f="${esc(JSON.stringify(f))}">${icon('heart')}${esc(sw('save'))}</button>`);

export const savedSearchList = list => (list.length ? `<section class="stack saved-searches" aria-labelledby="ss-h">
    <h2 id="ss-h">${esc(sw('title'))}</h2><p class="small muted">${esc(sw('hint'))}</p>
    ${list.map(x => `<div class="card flat row between ss-row"><a class="grow" href="${esc(searchHref(x))}"><b>${esc(x.q)}</b>${x.f?.city ? `<span class="small muted">&nbsp;· ${esc(x.f.city)}</span>` : ''}</a>
      ${x.fresh ? `<span class="badge request">${esc(sw('fresh', x.fresh))}</span>` : `<span class="small muted">${esc(sw('none'))}</span>`}
      <button type="button" class="ss-drop" data-action="drop-search" data-id="${x.i}" aria-label="${esc(sw('drop'))}: ${esc(x.q)}" title="${esc(sw('drop'))}">×</button></div>`).join('')}
  </section>` : '');
