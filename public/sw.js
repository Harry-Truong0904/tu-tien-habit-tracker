const C = 'tt-__VERSION__';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(C).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()),
));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('tt-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const cached = () => caches.open(C).then((c) => c.match(r.mode === 'navigate' ? './index.html' : r));
  // trang: ưu tiên mạng để nhận bản mới, mất mạng thì lấy cache
  e.respondWith(r.mode === 'navigate'
    ? fetch(r).then((res) => (res.ok ? res : cached().then((c) => c || res))).catch(cached)
    : cached().then((c) => c || fetch(r)));
});
