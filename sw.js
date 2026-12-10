// Lets Nekir open without internet, so the shop till keeps working when the connection drops.
// Fresh first: pages and unversioned files always come from the network when there is one, so an update is
// never hidden behind an old copy. Files with ?v=… never change, so the kept copy is used straight away.
// Only the app's own files and the pinned scripts it loads are kept — never people's data.
const CACHE = 'nekir-app-1';
const own = url => url.origin === self.location.origin;
const pinned = url => (own(url) && url.searchParams.has('v')) || (url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/'));
const keyOf = (req, url) => (req.mode === 'navigate' ? new URL('./', self.registration.scope).href : url.href);

async function keep(key, res) {
  const c = await caches.open(CACHE), url = new URL(key);
  if (url.searchParams.has('v')) for (const old of await c.keys()) { const o = new URL(old.url); if (o.pathname === url.pathname && o.origin === url.origin && o.search !== url.search) await c.delete(old); }
  await c.put(key, res);
}
async function fresh(req, key, event) {
  const net = fetch(req).then(res => { if (res.ok && res.type === 'basic') event.waitUntil(keep(key, res.clone())); return res; });
  const kept = await caches.match(key);
  if (!kept) return net;
  const slow = new Promise(r => setTimeout(() => r(null), 8000));      // a connection that hangs is no connection
  return (await Promise.race([net.catch(() => null), slow])) ?? kept;
}
async function fixed(req, key, event) {
  const kept = await caches.match(key);
  if (kept) return kept;
  const res = await fetch(req);
  if (res.ok) event.waitUntil(keep(key, res.clone()));
  return res;
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('nekir-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
// the first visit loaded its files before this worker existed; the page sends their addresses to be kept
self.addEventListener('message', e => {
  if (!Array.isArray(e.data?.keep)) return;
  e.waitUntil(Promise.all(e.data.keep.slice(0, 120).map(async u => {
    const url = new URL(u);
    if (!(own(url) || pinned(url)) || await caches.match(url.href)) return;
    const res = await fetch(url.href).catch(() => null);
    if (res?.ok) await keep(url.href, res);
  })));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || !(own(url) || pinned(url)) || !url.href.startsWith('http')) return;
  if (own(url) && !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((pinned(url) ? fixed : fresh)(req, keyOf(req, url), e));
});
