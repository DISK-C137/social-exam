const VER = 'v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(Promise.all([caches.open('shell-' + VER).then(c => c.addAll(SHELL)), caches.open('bank').then(c => c.add('./bank.json'))]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== 'shell-' + VER && k !== 'bank').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/bank.json')) {
    // network first so new questions arrive, cache fallback when offline
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open('bank').then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open('shell-' + VER).then(x => x.put(e.request, c)); return n; })));
});
