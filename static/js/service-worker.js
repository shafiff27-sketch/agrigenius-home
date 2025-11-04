// Enhanced Service Worker for AgriGenius Enterprise PWA
// Provides advanced caching, offline support, and background synchronization

const CACHE_NAME = 'agrigenius-v1.2.0';
const STATIC_CACHE = 'agrigenius-static-v1.2.0';
const DYNAMIC_CACHE = 'agrigenius-dynamic-v1.2.0';
const API_CACHE = 'agrigenius-api-v1.2.0';
const IMAGE_CACHE = 'agrigenius-images-v1.2.0';

// Critical resources to cache immediately
const STATIC_ASSETS = [
    '/',
    '/static/css/agricultural-theme.css',
    '/static/css/style.css',
    '/static/js/performance-optimizer.js',
    '/manifest.json',
    '/static/images/sprout.png',
    // CDN resources with fallbacks
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Poppins:wght@300;400;500;600;700;800&display=swap'
];

// Install event - cache critical resources
self.addEventListener('install', event => {
    console.log('[SW] Installing AgriGenius Service Worker...');
    
    event.waitUntil(
        Promise.all([
            // Cache static assets
            caches.open(STATIC_CACHE)
                .then(cache => {
                    console.log('[SW] Caching static assets');
                    return cache.addAll(STATIC_ASSETS);
                })
                .catch(error => console.error('[SW] Failed to cache static assets:', error)),
            
            // Skip waiting to activate immediately
            self.skipWaiting()
        ])
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('[SW] Activating AgriGenius Service Worker...');
    
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (![
                            CACHE_NAME,
                            STATIC_CACHE,
                            DYNAMIC_CACHE,
                            API_CACHE,
                            IMAGE_CACHE
                        ].includes(cacheName)) {
                            console.log('[SW] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            
            // Take control of all pages immediately
            self.clients.claim()
        ])
    );
});

// Fetch event - implement smart caching strategies
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Handle different types of requests with appropriate strategies
    if (isStaticAsset(request)) {
        event.respondWith(handleStaticAsset(request));
    } else if (isAPIRequest(request)) {
        event.respondWith(handleAPIRequest(request));
    } else if (isImageRequest(request)) {
        event.respondWith(handleImageRequest(request));
    } else if (isNavigationRequest(request)) {
        event.respondWith(handleNavigationRequest(request));
    } else {
        event.respondWith(handleDynamicRequest(request));
    }
});

// Smart caching strategies
function isStaticAsset(request) {
    return request.destination === 'style' ||
           request.destination === 'script' ||
           request.destination === 'font' ||
           request.url.includes('/static/') ||
           request.url.includes('.css') ||
           request.url.includes('.js');
}

function isAPIRequest(request) {
    return request.url.includes('/api/') ||
           request.url.includes('/smart-ag/') ||
           request.url.includes('/chat');
}

function isImageRequest(request) {
    return request.destination === 'image' ||
           request.url.includes('.png') ||
           request.url.includes('.jpg') ||
           request.url.includes('.jpeg') ||
           request.url.includes('.gif') ||
           request.url.includes('.webp');
}

function isNavigationRequest(request) {
    return request.mode === 'navigate' ||
           (request.method === 'GET' && request.headers.get('accept').includes('text/html'));
}

// Cache First strategy for static assets
async function handleStaticAsset(request) {
    try {
        const cache = await caches.open(STATIC_CACHE);
        const cachedResponse = await cache.match(request);
        
        if (cachedResponse) {
            // Update cache in background
            fetch(request).then(response => {
                if (response.ok) {
                    cache.put(request, response.clone());
                }
            }).catch(console.log('[SW] Background update failed for:', request.url));
            
            return cachedResponse;
        }
        
        // If not in cache, fetch and cache
        const response = await fetch(request);
        if (response.ok) {
            cache.put(request, response.clone());
        }
        return response;
        
    } catch (error) {
        console.error('[SW] Static asset fetch failed:', error);
        
        // Return offline fallback for CSS/JS
        if (request.destination === 'style' || request.destination === 'script') {
            return new Response('/* Offline fallback */', {
                headers: { 'Content-Type': request.destination === 'style' ? 'text/css' : 'application/javascript' }
            });
        }
        
        throw error;
    }
}

// Network First strategy for API requests
async function handleAPIRequest(request) {
    try {
        const response = await fetch(request);
        
        if (response.ok) {
            // Cache successful API responses for short period
            const cache = await caches.open(API_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
        
    } catch (error) {
        console.log('[SW] API request failed, trying cache:', request.url);
        
        const cache = await caches.open(API_CACHE);
        const cachedResponse = await cache.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline API response
        return new Response(JSON.stringify({
            error: 'Offline - cached data not available',
            message: 'You are currently offline. Some features may be limited.'
        }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Cache First with background update for images
async function handleImageRequest(request) {
    try {
        const cache = await caches.open(IMAGE_CACHE);
        const cachedResponse = await cache.match(request);
        
        if (cachedResponse) {
            // Update image in background
            fetch(request).then(response => {
                if (response.ok) {
                    cache.put(request, response.clone());
                }
            }).catch(console.log('[SW] Background image update failed'));
            
            return cachedResponse;
        }
        
        const response = await fetch(request);
        if (response.ok) {
            cache.put(request, response.clone());
        }
        return response;
        
    } catch (error) {
        console.error('[SW] Image fetch failed:', error);
        
        // Return placeholder image
        return new Response('<svg width="300" height="200" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999">Image unavailable offline</text></svg>', {
            headers: { 'Content-Type': 'image/svg+xml' }
        });
    }
}

// Network First for navigation, with cache fallback
async function handleNavigationRequest(request) {
    try {
        const response = await fetch(request);
        
        if (response.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
        
    } catch (error) {
        console.log('[SW] Navigation request failed, serving cached page');
        
        const cache = await caches.open(DYNAMIC_CACHE);
        
        // Try to serve cached version of the specific page
        let cachedResponse = await cache.match(request);
        
        if (!cachedResponse) {
            // Fallback to homepage for SPA routing
            cachedResponse = await cache.match('/');
        }
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Ultimate fallback - offline page
        return new Response(getOfflinePage(), {
            headers: { 'Content-Type': 'text/html' }
        });
    }
}

// Stale While Revalidate for dynamic content
async function handleDynamicRequest(request) {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    const fetchPromise = fetch(request).then(response => {
        if (response.ok) {
            cache.put(request, response.clone());
        }
        return response;
    }).catch(error => {
        console.log('[SW] Dynamic request failed:', error);
        return null;
    });
    
    // Return cached version immediately if available
    return cachedResponse || fetchPromise || new Response('Content unavailable offline', {
        status: 503,
        headers: { 'Content-Type': 'text/plain' }
    });
}

// Offline page HTML
function getOfflinePage() {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgriGenius - Offline</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        body { 
            background: linear-gradient(135deg, #2d6a4f 0%, #52b788 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-family: 'Inter', sans-serif;
        }
        .offline-container {
            text-align: center;
            max-width: 500px;
            padding: 2rem;
        }
        .offline-icon {
            font-size: 4rem;
            margin-bottom: 1rem;
            color: #fff;
        }
        .offline-card {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 2rem;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .btn-offline {
            background: rgba(255, 255, 255, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 8px;
            text-decoration: none;
            display: inline-block;
            margin: 0.5rem;
            transition: all 0.3s ease;
        }
        .btn-offline:hover {
            background: rgba(255, 255, 255, 0.3);
            color: white;
            transform: translateY(-2px);
        }
    </style>
</head>
<body>
    <div class="offline-container">
        <div class="offline-card">
            <div class="offline-icon">
                <i class="fas fa-wifi-slash"></i>
            </div>
            <h1 class="mb-3">You're Offline</h1>
            <p class="lead mb-4">
                No internet connection detected. Don't worry, you can still access some features!
            </p>
            
            <div class="mb-4">
                <h5>Available Offline:</h5>
                <ul class="list-unstyled">
                    <li><i class="fas fa-check text-success me-2"></i>Previously viewed pages</li>
                    <li><i class="fas fa-check text-success me-2"></i>Dashboard data</li>
                    <li><i class="fas fa-check text-success me-2"></i>AI assistant conversations</li>
                    <li><i class="fas fa-check text-success me-2"></i>Saved articles</li>
                </ul>
            </div>
            
            <div class="d-flex justify-content-center flex-wrap">
                <a href="/" class="btn-offline">
                    <i class="fas fa-home me-2"></i>Go Home
                </a>
                <a href="/dashboard" class="btn-offline">
                    <i class="fas fa-chart-line me-2"></i>Dashboard
                </a>
                <button onclick="window.location.reload()" class="btn-offline">
                    <i class="fas fa-sync me-2"></i>Retry
                </button>
            </div>
            
            <p class="mt-4 text-white-50">
                <i class="fas fa-info-circle me-2"></i>
                We'll automatically sync when you're back online
            </p>
        </div>
    </div>
    
    <script>
        // Check for connection restoration
        function checkConnection() {
            if (navigator.onLine) {
                window.location.reload();
            }
        }
        
        // Listen for online event
        window.addEventListener('online', () => {
            setTimeout(checkConnection, 1000);
        });
        
        // Periodic connection check
        setInterval(checkConnection, 30000);
    </script>
</body>
</html>`;
}

// Background sync for when connection is restored
self.addEventListener('sync', event => {
    console.log('[SW] Background sync triggered:', event.tag);
    
    if (event.tag === 'background-sync') {
        event.waitUntil(performBackgroundSync());
    }
});

async function performBackgroundSync() {
    try {
        // Sync pending data when connection is restored
        const cache = await caches.open(DYNAMIC_CACHE);
        
        // Example: Sync user activities, sensor data, etc.
        console.log('[SW] Performing background synchronization');
        
        // Notify the main app about successful sync
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
            client.postMessage({
                type: 'BACKGROUND_SYNC_COMPLETE',
                timestamp: Date.now()
            });
        });
        
    } catch (error) {
        console.error('[SW] Background sync failed:', error);
    }
}

// Push notifications for farming alerts
self.addEventListener('push', event => {
    console.log('[SW] Push notification received:', event);
    
    let notificationData = {
        title: 'AgriGenius Alert',
        body: 'You have a new farming update',
        icon: '/static/images/sprout.png',
        badge: '/static/images/sprout.png',
        tag: 'agrigenius-notification',
        requireInteraction: true,
        actions: [
            {
                action: 'view',
                title: 'View Details',
                icon: '/static/images/sprout.png'
            },
            {
                action: 'dismiss',
                title: 'Dismiss'
            }
        ]
    };
    
    if (event.data) {
        const pushData = event.data.json();
        notificationData = { ...notificationData, ...pushData };
    }
    
    event.waitUntil(
        self.registration.showNotification(notificationData.title, notificationData)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    console.log('[SW] Notification clicked:', event);
    
    event.notification.close();
    
    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow('/dashboard')
        );
    } else if (event.action === 'dismiss') {
        // Just close the notification
        return;
    } else {
        // Default action - open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Periodic background sync for farming data
self.addEventListener('periodicsync', event => {
    console.log('[SW] Periodic sync triggered:', event.tag);
    
    if (event.tag === 'farm-data-sync') {
        event.waitUntil(syncFarmData());
    }
});

async function syncFarmData() {
    try {
        // Sync sensor data, weather updates, etc.
        console.log('[SW] Syncing farm data...');
        
        // This would typically make API calls to update cached data
        const response = await fetch('/api/sync-farm-data');
        if (response.ok) {
            console.log('[SW] Farm data synced successfully');
        }
        
    } catch (error) {
        console.error('[SW] Farm data sync failed:', error);
    }
}

// Message handling from main app
self.addEventListener('message', event => {
    console.log('[SW] Message received from main app:', event.data);
    
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
                
            case 'CACHE_URLS':
                // Pre-cache specific URLs
                event.waitUntil(
                    caches.open(DYNAMIC_CACHE).then(cache => {
                        return cache.addAll(event.data.urls);
                    })
                );
                break;
                
            case 'CLEAR_CACHE':
                // Clear specific cache
                event.waitUntil(
                    caches.delete(event.data.cacheName)
                );
                break;
                
            case 'GET_CACHE_SIZE':
                // Calculate cache size
                event.waitUntil(
                    getCacheSize().then(size => {
                        event.ports[0].postMessage({ size });
                    })
                );
                break;
        }
    }
});

// Helper function to calculate cache size
async function getCacheSize() {
    let totalSize = 0;
    const caches = await caches.keys();
    
    for (const cacheName of caches) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            if (response) {
                const blob = await response.blob();
                totalSize += blob.size;
            }
        }
    }
    
    return totalSize;
}

// Cache management utilities
async function clearOldCaches() {
    const cacheNames = await caches.keys();
    const oldCaches = cacheNames.filter(name => 
        !name.includes('v1.2.0') && 
        name.startsWith('agrigenius-')
    );
    
    await Promise.all(
        oldCaches.map(cacheName => caches.delete(cacheName))
    );
    
    console.log('[SW] Cleared old caches:', oldCaches);
}

// Error handling
self.addEventListener('error', event => {
    console.error('[SW] Service Worker error:', event.error);
});

self.addEventListener('unhandledrejection', event => {
    console.error('[SW] Unhandled promise rejection:', event.reason);
});

// Log service worker status
console.log('[SW] AgriGenius Service Worker loaded successfully');
console.log('[SW] Version: 1.2.0');
console.log('[SW] Features: Advanced caching, offline support, background sync, push notifications');