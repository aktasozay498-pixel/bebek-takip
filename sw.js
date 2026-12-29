// Bebek Takip — çevrimdışı çalışma için servis dosyası.
// Uygulama dosyalarını önbelleğe alır; internet olmadan da açılır.
const CACHE = 'bebek-takip-v2';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(anahtarlar => Promise.all(anahtarlar.filter(a => a !== CACHE).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cevap => {
      const ag = fetch(e.request).then(yanit => {
        if (yanit && yanit.status === 200 && yanit.type === 'basic') {
          const kopya = yanit.clone();
          caches.open(CACHE).then(c => c.put(e.request, kopya));
        }
        return yanit;
      }).catch(() => cevap);
      return cevap || ag;
    })
  );
});
