/* Service worker de El tonto el bote.
   - Permite instalar la web como app (Android) y el acceso directo.
   - Las voces de las preguntas (audios/*.mp3) se guardan en el dispositivo
     tras la primera descarga (Pedro, 2026-12-21: recursos dentro o
     cacheados, no pedirlos al servidor cada vez). En la tele la página
     además las precarga poco a poco en segundo plano.
   - El juego (página y salas) NO se cachea: va siempre a la red, para que
     cada actualización se vea al abrir, como hasta ahora.
   Si Instinct regraba voces con el mismo nombre, subir la versión de la
   caché (bote-audios-v2) para que se vuelvan a descargar. */
const CACHE_AUDIOS = 'bote-audios-v1';

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const nombre of await caches.keys()) {
      if (nombre.startsWith('bote-audios-') && nombre !== CACHE_AUDIOS) await caches.delete(nombre);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const esAudio = e.request.method === 'GET'
    && url.origin === self.location.origin
    && /\/audios\/[a-z]+-\d{2}\.mp3$/.test(url.pathname);
  if (!esAudio) { e.respondWith(fetch(e.request)); return; }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_AUDIOS);
    const guardado = await cache.match(e.request);
    if (guardado) return guardado;
    const respuesta = await fetch(e.request);
    if (respuesta.ok) cache.put(e.request, respuesta.clone()).catch(() => {});
    return respuesta;
  })());
});
