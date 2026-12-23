/* Dibuat oleh tools/buat-sw.mjs. Jangan disunting langsung. */
const CACHE = 'rpaced-07b4085ff075';
const BERKAS = [
 "./",
 "css/admin.css",
 "css/app.css",
 "css/dev.css",
 "fonts/plus-jakarta-sans.woff2",
 "icons/apple-touch-icon.png",
 "icons/ikon-192.png",
 "icons/ikon-512.png",
 "icons/ikon.svg",
 "icons/maskable-512.png",
 "js/ai.js",
 "js/akses.js",
 "js/app.js",
 "js/auth.js",
 "js/config.js",
 "js/contoh.js",
 "js/datauji.js",
 "js/db.js",
 "js/laporan.js",
 "js/model.js",
 "js/olah.js",
 "js/pwa.js",
 "js/rencana.js",
 "js/rujukan.js",
 "js/store.js",
 "js/util.js",
 "js/views/admin.js",
 "js/views/bersama.js",
 "js/views/dev.js",
 "js/views/gambar.js",
 "js/views/guru.js",
 "js/views/peneliti.js",
 "js/views/umum.js",
 "manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('rpaced-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'pakai-sekarang') self.skipWaiting(); });

/* Hanya berkas aplikasi sendiri yang dilayani dari cache. Permintaan ke layanan lain tidak disentuh. */
self.addEventListener('fetch', e => {
  const { request: r } = e, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;
  const kunci = r.mode === 'navigate' ? './' : r;
  e.respondWith(caches.open(CACHE).then(c => c.match(kunci, { ignoreSearch: true })).then(x => x || fetch(r)));
});
