/* Meollo — service worker. Cache-first del shell + contenido para leer offline. */
var VERSION = 'meollo-v1';
var CORE = [
  './',
  './index.html',
  './app/app.js',
  './app/styles.css',
  './manifest.webmanifest',
  './content/index.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      // Precache del núcleo. Los JSON de libros se cachean al vuelo al abrirlos.
      return Promise.all(CORE.map(function (u) {
        return cache.add(u).catch(function () {});
      }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === VERSION ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) {
        // refresco en segundo plano
        fetch(req).then(function (res) {
          if (res && res.ok) caches.open(VERSION).then(function (c) { c.put(req, res.clone()); });
        }).catch(function () {});
        return cached;
      }
      return fetch(req).then(function (res) {
        if (res && res.ok && (req.url.indexOf('/content/') > -1 || req.destination === 'document' || req.destination === 'script' || req.destination === 'style')) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.destination === 'document') return caches.match('./index.html');
      });
    })
  );
});
