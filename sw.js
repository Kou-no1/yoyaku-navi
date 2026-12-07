/* 要約ナビ: scoped offline shell; never caches student text or API data. */
'use strict';
const VERSION = '2.6.0';
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'manabitane-yoyaku-navi:' + SCOPE + ':';
const CACHE = CACHE_PREFIX + VERSION;
const SHELL = new URL('./index.html', SCOPE).href;
const HOME = new URL('./', SCOPE).href;
const MANIFEST = new URL('./manifest.webmanifest', SCOPE).href;
const ICON = new URL('./icon.svg', SCOPE).href;
const GUIDE = new URL('./guide.html', SCOPE).href;
const DEPENDENCIES = [
  'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone@7.26.10/babel.min.js',
];
const ASSETS = [SHELL, MANIFEST, ICON, GUIDE, ...DEPENDENCIES];
self.addEventListener('install', event => {
  // All-or-nothing: a partial cache must not masquerade as an offline-ready app.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(ASSETS.map(url => new Request(url, {
      cache: 'reload',
      mode: new URL(url).origin === new URL(SCOPE).origin ? 'same-origin' : 'cors',
      credentials: 'omit'
    })))
  ).catch(async error => { await caches.delete(CACHE); throw error; }));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const canonical = url.origin + url.pathname;
  // A controlled client may fetch other apps' resources. Intercept only our own known shell URLs.
  if (request.mode === 'navigate' && (canonical === SHELL || canonical === HOME || canonical === GUIDE)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) return response;
      } catch (_) { /* fall back to the coherent, versioned shell */ }
      const cache = await caches.open(CACHE);
      return (await cache.match(canonical === GUIDE ? GUIDE : SHELL)) || new Response('オフライン用データがありません。通信を確認してください。', {
        status: 503, headers: {'Content-Type':'text/plain; charset=utf-8'}
      });
    })());
    return;
  }
  if (!ASSETS.includes(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request, {ignoreVary:true})) || fetch(request);
  })());
});
