/* Service worker mínimo de El tonto el bote: permite instalar la web
   como app (Android) y el acceso directo. No cachea el juego: la
   página y las salas van siempre a la red, como hasta ahora. */
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => { e.respondWith(fetch(e.request)); });
