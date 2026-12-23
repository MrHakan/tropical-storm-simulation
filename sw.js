/* Offline support. Once Storm Card has been opened it keeps working without a connection. The network is
   asked first, so a new version is picked up as soon as there is one to be had. */
const CACHE = 'storm-card-2';
/* tests/site.test.js checks that this list matches the files the page needs */
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'styles/fonts.css', 'styles/main.css',
  'fonts/archivo-latin.woff2', 'fonts/archivo-turkish.woff2', 'fonts/archivo-italic-latin.woff2', 'fonts/archivo-italic-turkish.woff2',
  'fonts/besley-latin.woff2', 'fonts/besley-turkish.woff2', 'fonts/besley-italic-latin.woff2', 'fonts/besley-italic-turkish.woff2',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png',
  'src/app.js', 'src/barograph.js',
  'src/chart/card-layer.js', 'src/chart/chart.js', 'src/chart/pen.js', 'src/chart/ship-layer.js', 'src/chart/storm-layer.js',
  'src/i18n/en.js', 'src/i18n/handbook.en.js', 'src/i18n/handbook.tr.js', 'src/i18n/index.js', 'src/i18n/tr.js',
  'src/model/angles.js', 'src/model/card.js', 'src/model/method.js', 'src/model/random.js', 'src/model/sheet.js', 'src/model/storm.js', 'src/model/watches.js', 'src/model/world.js',
  'src/ui/bench.js', 'src/ui/dom.js', 'src/ui/figures.js', 'src/ui/format.js', 'src/ui/handbook.js', 'src/ui/watch.js', 'src/ui/worked.js'
];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n !== CACHE && /^(trs|storm-card)-/.test(n)).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(request, copy))); }
    return response;
  }).catch(() => caches.match(request, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
