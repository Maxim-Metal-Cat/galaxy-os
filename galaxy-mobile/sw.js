/* GalaxyOS Mobile 26.12 — офлайн-кэш. Меняйте CACHE при обновлении файлов. */
var CACHE = 'galaxyos-mobile-26.12.0';
var FILES = [
  './', './index.html', './manifest.webmanifest', './css/mobile.css',
  './js/icons.js', './js/app.js',
  './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png',
  './assets/wallpapers/galaxy.svg', './assets/wallpapers/aurora.svg', './assets/wallpapers/sunset.svg',
  './assets/wallpapers/midnight.svg', './assets/wallpapers/graphite.svg'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Сначала сеть (чтобы обновления были видны сразу), при отсутствии сети — кэш.
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true });
  }));
});
