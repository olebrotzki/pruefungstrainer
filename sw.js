// Service Worker des Prüfungstrainers: alles einmal laden, danach ohne Netz.
// Neue Version = neuer Hash: dann wird neu geladen und der alte Cache gelöscht.
const CACHE = 'pt-dd24934f265f';
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pt-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Schriften von Google: nur online
  // Seite: erst Netz (für Updates), bei Funkloch sofort aus dem Cache; alles andere: Cache zuerst
  if (e.request.mode === 'navigate') {
    e.respondWith(Promise.race([
      fetch(e.request).then((r) => { if (!r.ok) return null; const c = r.clone(); caches.open(CACHE).then((ca) => ca.put('index.html', c)); return r; }),
      new Promise((res) => setTimeout(res, 2500)),
    ]).then((r) => r || caches.match('index.html')).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
