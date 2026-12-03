/* PocketHead · service worker (v1.3)
   Primero la red (para tener siempre la última versión) y, sin conexión, la copia guardada.
   Solo toca los archivos de la propia app: las llamadas a Gemini pasan directas a la red. */
const C = 'pockethead-v26.12.14';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
const SHELL = new Set(FILES.map(f => new URL(f, self.registration.scope).href));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('pockethead-') === 0 && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url); u.search = ''; u.hash = '';
  if (!SHELL.has(u.href)) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(u.href, cp)); }
    return res;
  }).catch(() => caches.match(u.href)));
});
