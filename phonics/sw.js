// Keeps the lessons on the device, so they work without internet.
const NAME = 'allears-2', FILES = ['./', 'manifest.json', 'words-1.mp3', 'words-2.mp3', 'words-3.mp3', 'say.mp3', 'scene.jpg', 'hare.jpg', 'sheet-s.jpg', 'sheet-m.jpg', 'sheet-l.jpg', 'icon-192.png', ...'sun sock spoon seal moon mouse milk mushroom lion leaf lemon lamp'.split(' ').map(w => w + '.jpg')];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('allears-') && n != NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method != 'GET') return; const own = new URL(e.request.url).origin == location.origin;
  if (e.request.mode == 'navigate') return e.respondWith(fetch(e.request).catch(() => caches.match('./')));
  if (own) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
