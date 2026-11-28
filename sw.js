// Service Worker Inteligente - Mely & Yuli Coffee Fashion
// Este código detecta y aplica actualizaciones automáticamente.

const CACHE_NAME = 'mely-yuli-auto-v2'; // Cambié a v2 para forzar actualización

const ARCHIVOS_CACHE = [
    './',
    './index.html',
    './manifest.json',
    './logo.jpg',
    './foto1.jpg',
    './foto2.jpg',
    './foto3.jpg',
    './foto4.jpg',
    './foto5.jpg',
    './datos.json'  // <-- NUEVO: Para que el menú funcione offline
];

// 1. Instalación
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.all(
                ARCHIVOS_CACHE.map((archivo) =>
                    cache.add(archivo).catch((err) => {
                        console.warn('Aviso: No se pudo guardar en caché:', archivo);
                    })
                )
            );
        }).then(() => self.skipWaiting())
    );
});

// 2. Activación
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((nombres) => {
            return Promise.all(
                nombres.map((nombre) => {
                    if (nombre !== CACHE_NAME) {
                        return caches.delete(nombre);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// 3. Fetch: Estrategia "Stale-While-Revalidate"
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request).then((respuestaCache) => {
            const fetchPromise = fetch(event.request).then((respuestaRed) => {
                if (respuestaRed && respuestaRed.status === 200) {
                    const copia = respuestaRed.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, copia);
                    });
                }
                return respuestaRed;
            }).catch(() => {
                return null; 
            });

            return respuestaCache || fetchPromise;
        }).catch(() => {
            if (event.request.mode === 'navigate') {
                return caches.match('./index.html');
            }
        })
    );
});