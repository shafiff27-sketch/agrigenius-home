/**
 * AgriGenius Service Worker
 * Advanced caching strategies for offline support and performance optimization
 */

const CACHE_NAME = 'agrigenius-v1.0.0';
const STATIC_CACHE = 'agrigenius-static-v1';
const DYNAMIC_CACHE = 'agrigenius-dynamic-v1';
const RUNTIME_CACHE = 'agrigenius-runtime-v1';

// Critical resources to cache immediately
const STATIC_ASSETS = [
    '/',
    '/static/css/agricultural-theme.css',
    '/static/css/chat.min.css',
    '/static/js/chat.js',
    '/static/js/performance-optimization.js',
    '/static/images/sprout.png',
    '/manifest.json'
];

// API endpoints that benefit from caching
const API_CACHE_PATTERNS = [
    /\/api\/articles/,
    /\/smart-ag\/analytics/,
    /\/smart-ag\/crop-recommendations/
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                // Skip waiting to activate immediately
                return self.skipWaiting();
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker activating...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && 
                            cacheName !== DYNAMIC_CACHE && 
                            cacheName !== RUNTIME_CACHE) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                // Take control of all clients
                return self.clients.claim();
            })
    );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip Chrome extension requests
    if (url.protocol === 'chrome-extension:') {
        return;
    }
    
    // Determine caching strategy based on request type
    if (isStaticAsset(request.url)) {
        // Static assets: Cache First strategy
        event.respondWith(cacheFirstStrategy(request));
    } else if (isAPIRequest(request.url)) {
        // API requests: Network First with cache fallback
        event.respondWith(networkFirstStrategy(request));
    } else if (isImageRequest(request.url)) {
        // Images: Cache First with WebP support
        event.respondWith(imageCachingStrategy(request));
    } else {
        // Other requests: Stale While Revalidate
        event.respondWith(staleWhileRevalidateStrategy(request));
    }
});

/**
 * Cache First Strategy - for static assets
 */
async function cacheFirstStrategy(request) {
    try {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        const cache = await caches.open(STATIC_CACHE);
        cache.put(request, networkResponse.clone());
        return networkResponse;
    } catch (error) {
        console.error('Cache First strategy failed:', error);
        return new Response('Offline - Asset not available', { 
            status: 503, 
            statusText: 'Service Unavailable' 
        });
    }
}

/**
 * Network First Strategy - for API requests
 */
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Network failed, trying cache for:', request.url);
        
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            // Add offline indicator header
            const response = cachedResponse.clone();
            response.headers.set('X-Served-From', 'cache');
            return response;
        }
        
        // Return offline response for API requests
        return new Response(JSON.stringify({
            error: 'Offline',
            message: 'This content is not available offline',
            cached: false
        }), {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

/**
 * Image Caching Strategy - with WebP support
 */
async function imageCachingStrategy(request) {
    try {
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        
        // Try to convert to WebP if supported
        if (supportsWebP() && !request.url.includes('.webp')) {
            const webpUrl = request.url.replace(/\.(jpg|jpeg|png)$/i, '.webp');
            try {
                const webpResponse = await fetch(webpUrl);
                if (webpResponse.ok) {
                    const cache = await caches.open(RUNTIME_CACHE);
                    cache.put(request, webpResponse.clone());
                    return webpResponse;
                }
            } catch (webpError) {
                console.log('WebP version not available, using original');
            }
        }
        
        // Cache original image
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(request, networkResponse.clone());
        return networkResponse;
        
    } catch (error) {
        console.error('Image caching failed:', error);
        
        // Return placeholder image
        return new Response(getPlaceholderImage(), {
            headers: { 'Content-Type': 'image/svg+xml' }
        });
    }
}

/**
 * Stale While Revalidate Strategy - for other requests
 */
async function staleWhileRevalidateStrategy(request) {
    const cache = await caches.open(RUNTIME_CACHE);
    const cachedResponse = await cache.match(request);
    
    const fetchPromise = fetch(request).then(networkResponse => {
        cache.put(request, networkResponse.clone());
        return networkResponse;
    }).catch(error => {
        console.log('Network request failed:', error);
    });
    
    return cachedResponse || fetchPromise || new Response('Offline', { status: 503 });
}

/**
 * Helper functions
 */
function isStaticAsset(url) {
    return url.includes('/static/css/') || 
           url.includes('/static/js/') || 
           url.includes('/static/images/') ||
           url.includes('/manifest.json');
}

function isAPIRequest(url) {
    return url.includes('/api/') || url.includes('/smart-ag/');
}

function isImageRequest(url) {
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
}

function supportsWebP() {
    // This is a simplified check - in reality you'd test WebP support
    return true; // Assume support for modern browsers
}

function getPlaceholderImage() {
    return `
        <svg width="200" height="150" xmlns="http://www.w3.org/2000/svg">
            <rect width="200" height="150" fill="#f0f0f0"/>
            <text x="100" y="75" text-anchor="middle" fill="#999" font-family="Arial" font-size="14">
                Image Offline
            </text>
        </svg>
    `;
}

/**
 * Background Sync for offline actions
 */
self.addEventListener('sync', event => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {
    try {
        // Get pending actions from IndexedDB
        const pendingActions = await getPendingActions();
        
        for (const action of pendingActions) {
            try {
                await fetch(action.url, {
                    method: action.method,
                    headers: action.headers,
                    body: action.body
                });
                
                // Remove successful action
                await removePendingAction(action.id);
            } catch (error) {
                console.error('Background sync failed for action:', action, error);
            }
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

/**
 * Push notifications for agricultural alerts
 */
self.addEventListener('push', event => {
    if (event.data) {
        const data = event.data.json();
        
        const options = {
            body: data.body,
            icon: '/static/images/sprout.png',
            badge: '/static/images/sprout.png',
            tag: 'agricultural-alert',
            data: data.data,
            actions: [
                {
                    action: 'view',
                    title: 'View Details'
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss'
                }
            ]
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow('/smart-agriculture')
        );
    }
});

/**
 * IndexedDB helpers for offline data storage
 */
async function getPendingActions() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('AgrigeniusOffline', 1);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['pendingActions'], 'readonly');
            const store = transaction.objectStore('pendingActions');
            const getAll = store.getAll();
            
            getAll.onsuccess = () => resolve(getAll.result);
            getAll.onerror = () => reject(getAll.error);
        };
        
        request.onerror = () => reject(request.error);
    });
}

async function removePendingAction(id) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('AgrigeniusOffline', 1);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['pendingActions'], 'readwrite');
            const store = transaction.objectStore('pendingActions');
            const deleteRequest = store.delete(id);
            
            deleteRequest.onsuccess = () => resolve();
            deleteRequest.onerror = () => reject(deleteRequest.error);
        };
        
        request.onerror = () => reject(request.error);
    });
}

// Message handling for communication with main thread
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({ version: CACHE_NAME });
    }
    
    if (event.data && event.data.type === 'CACHE_URLS') {
        event.waitUntil(
            caches.open(DYNAMIC_CACHE).then(cache => {
                return cache.addAll(event.data.urls);
            })
        );
    }
});

console.log('AgriGenius Service Worker loaded successfully');