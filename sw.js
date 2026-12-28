/* Service worker de Precios del chino
   Estrategia: primero la red para el HTML (para tomar cambios),
   y cache como respaldo cuando no hay señal. */
const VERSION = 'chino-2026-12-28-v42-horario-corrido-si-falta-cierre';
const CACHE = VERSION;

const ARCHIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './splash.jpg',
  './carnes/001.jpg',
  './carnes/002.jpg',
  './carnes/003.jpg',
  './carnes/004.jpg',
  './carnes/005.jpg',
  './carnes/006.jpg',
  './carnes/007.jpg',
  './carnes/008.jpg',
  './carnes/009.jpg',
  './carnes/010.jpg'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // El lector de códigos (unpkg): cache primero, es una librería fija
  if (url.hostname.includes('unpkg.com')) {
    evento.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copia = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
        return res;
      }).catch(() => hit))
    );
    return;
  }

  // HTML y archivos propios: red primero, cache si falla
  if (url.origin === self.location.origin) {
    evento.respondWith(
      fetch(req, { cache: 'no-store' }).then((res) => {
        const copia = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
  }
});
