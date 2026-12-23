/* Membuat docs/sw.js: daftar berkas dan versi cache dihitung dari isi berkas. Jalankan: npm run sw */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const akar = new URL('../docs/', import.meta.url);
const lewati = /(^|\/)\.|^(sw\.js|CNAME|404\.html|fonts\/OFL\.txt)$/;
const berkas = readdirSync(akar, { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => `${f.parentPath ?? f.path}/${f.name}`.replace(/\/+/g, '/').slice(akar.pathname.length ? decodeURIComponent(akar.pathname).length : 0))
  .filter(f => !lewati.test(f)).sort();
const h = createHash('sha256');
for (const f of berkas) h.update(f).update(readFileSync(new URL(encodeURI(f), akar)));
const versi = h.digest('hex').slice(0, 12);

writeFileSync(new URL('sw.js', akar), `/* Dibuat oleh tools/buat-sw.mjs. Jangan disunting langsung. */
const CACHE = 'rpaced-${versi}';
const BERKAS = ${JSON.stringify(['./', ...berkas.filter(f => f !== 'index.html')], null, 1)};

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
`);
console.log(`sw.js: ${berkas.length} berkas, versi ${versi}`);
