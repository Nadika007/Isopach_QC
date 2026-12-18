// Coal Quality Schema_2602 — mode offline.
// Cache-first: aplikasi langsung dibuka dari memori HP (tidak menunggu sinyal).
// Kalau ada sinyal, versi baru diunduh di belakang layar dan dipakai saat dibuka berikutnya.
// Naikkan VERSION setiap kali index.html diperbarui (mis. schema baru).
const VERSION = 'cq-2602-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }          // langsung dari HP, update di belakang
    return (await net) || c.match('./index.html');       // belum ada di cache → coba internet
  }));
});
