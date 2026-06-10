/* QC 工具箱 · service worker（殼快取 + HTML network-first）。展示版。 */
const CACHE = 'qctoolbox-v2';
const SHELL = [
  './', './index.html', './manifest.json', './icon.svg',
  './fabqc/index.html', './fabqc/css/app.css',
  './fabqc/js/codes.js', './fabqc/js/scoring.js', './fabqc/js/model.js', './fabqc/js/db.js',
  './fabqc/js/photos.js', './fabqc/js/signature.js', './fabqc/js/auth.js', './fabqc/js/demo.js', './fabqc/js/app.js',
  './card-measure/index.html', './cut-loss/index.html', './cut-loss/marker_basic.js', './dye-moisture/index.html',
  './receipt-log/index.html'
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(()=>{})); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const req = e.request;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept')||'').includes('text/html');
  if (isHTML) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => m)));
  }
});
