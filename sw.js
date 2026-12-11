// Service worker: guarda a casca do app para abrir offline. Os dados vêm da API e ficam no localStorage.
const CACHE = 'favoritos-v16';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return; // a API e os HEAD de conferência de versão passam direto
  // página (navegação): sempre pergunta ao servidor se mudou (11/12: a versão nova demorava a chegar por causa do cache do navegador)
  const nav = e.request.mode === 'navigate', req = nav ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : e.request;
  e.respondWith(
    fetch(req)
      .then((r) => { if (nav && r.redirected) r = new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers }); const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
