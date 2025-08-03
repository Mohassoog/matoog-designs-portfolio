const CACHE_NAME = 'matoog-designs-v1';
const urlsToCache = [
    '/',
    'index.html',
    'styles.css',
    'script.js',
    '404.html',
    'manifest.json',
    'images/profile-photo.jpg',
    'images/placeholder.png',
    'images/og-image.jpg',
    'images/favicon.ico',
    'images/apple-touch-icon.png',
    'images/icon-192x192.png',
    'images/icon-512x512.png',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
    'images/project-1.jpg',
    'images/project-2.jpg',
    'images/project-3.jpg',
    'images/project-4.jpg',
    'images/project-5.jpg',
    'images/project-6.jpg'
];

// Install event
self.addEventListener('install', function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
    );
});

// Fetch event
self.addEventListener('fetch', function(event) {
    // Use a "Stale-While-Revalidate" strategy for performance and freshness.
    event.respondWith(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.match(event.request).then(function(response) {
                // Fetch from network in the background to update the cache.
                const fetchPromise = fetch(event.request).then(function(networkResponse) {
                    // If we get a valid response, update the cache for next time.
                    // We only cache requests from our own origin to be safe.
                    if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith(self.location.origin)) {
                        cache.put(event.request, networkResponse.clone());
                    }
                    return networkResponse;
                }).catch(error => {
                    // Network request failed, probably offline.
                    // The initial `response` from cache (if it exists) will be used.
                    console.warn('Fetch failed; returning cached response instead.', error);
                });

                // Return the cached response immediately if available,
                // otherwise, wait for the network response.
                return response || fetchPromise;
            });
        })
    );
});

// Activate event
self.addEventListener('activate', function(event) {
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
}); 