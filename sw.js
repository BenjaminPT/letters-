/* letters- — сервис-воркер: оболочка работает офлайн, шрифты и Motion кэшируются при первом заходе. */
const VERSION = 'letters-v13';
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'render.js',
  'manifest.webmanifest',
  'favicon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'art/sitting.png',
  'art/laptop.png',
  'art/late.png',
  'textures/rough.jpg',
  'textures/scan.jpg',
  'textures/graphite.jpg',
  'textures/crease.jpg',
  'textures/tissue.jpg',
  'glyphs/botch.json',
  'glyphs/blobs.json',
  'glyphs/tallcut.json',
  'glyphs/wonky.json',
  'glyphs/laferme.json',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: false });
      const network = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) { network.catch(() => {}); return cached; }
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    })
  );
});
