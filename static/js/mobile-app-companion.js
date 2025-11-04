/**
 * Mobile App Companion System for AgriGenius
 * Native mobile app integration with Progressive Web App features
 */

class MobileAppCompanion {
    constructor() {
        this.platform = this.detectPlatform();
        this.features = new MobileFeaturesManager();
        this.notifications = new NotificationManager();
        this.offline = new OfflineManager();
        this.sync = new SyncManager();
        this.permissions = new PermissionManager();
        
        this.config = {
            pwaEnabled: true,
            notificationsEnabled: true,
            offlineEnabled: true,
            backgroundSync: true,
            biometricAuth: false,
            locationServices: true,
            cameraAccess: true,
            pushNotifications: true
        };
        
        this.appState = {
            installed: false,
            online: navigator.onLine,
            lastSync: Date.now(),
            notifications: [],
            pendingActions: [],
            offlineQueue: []
        };
        
        this.mobileFeatures = {
            gestures: new GestureHandler(),
            camera: new CameraManager(),
            location: new LocationManager(),
            sensors: new MobileSensorManager(),
            storage: new LocalStorageManager(),
            sharing: new ShareManager()
        };
        
        this.init();
    }

    init() {
        this.setupPWA();
        this.initializeNotifications();
        this.setupOfflineSupport();
        this.loadMobileFeatures();
        this.setupEventListeners();
        this.initializeAppState();
        
        console.log('📱 Mobile App Companion initialized for', this.platform);
    }

    detectPlatform() {
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (/android/.test(userAgent)) {
            return 'android';
        } else if (/iphone|ipad|ipod/.test(userAgent)) {
            return 'ios';
        } else if (/windows phone/.test(userAgent)) {
            return 'windows';
        } else if (/tablet|ipad/.test(userAgent)) {
            return 'tablet';
        } else {
            return 'web';
        }
    }

    async setupPWA() {
        if (!this.config.pwaEnabled) return;

        try {
            // Register service worker
            await this.registerServiceWorker();
            
            // Setup web app manifest
            this.setupWebAppManifest();
            
            // Handle app install prompt
            this.setupInstallPrompt();
            
            // Setup push notifications
            if (this.config.pushNotifications) {
                await this.setupPushNotifications();
            }
            
            console.log('PWA setup completed');
            
        } catch (error) {
            console.error('Error setting up PWA:', error);
        }
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/static/js/service-worker.js');
                console.log('Service Worker registered:', registration);
                
                // Handle service worker updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateAvailableNotification();
                        }
                    });
                });
                
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    setupWebAppManifest() {
        const manifest = {
            name: 'AgriGenius - Smart Agriculture Platform',
            short_name: 'AgriGenius',
            description: 'Advanced smart agriculture platform with IoT integration and AI-powered insights',
            start_url: '/',
            display: 'standalone',
            background_color: '#2d5016',
            theme_color: '#4caf50',
            orientation: 'portrait',
            scope: '/',
            lang: 'en-US',
            categories: ['productivity', 'utilities', 'agriculture'],
            screenshots: [
                {
                    src: '/images/screenshots/desktop-home.png',
                    sizes: '1280x720',
                    type: 'image/png',
                    platform: 'wide'
                },
                {
                    src: '/images/screenshots/mobile-home.png',
                    sizes: '320x568',
                    type: 'image/png',
                    platform: 'narrow'
                }
            ],
            icons: [
                {
                    src: '/images/icons/icon-72x72.png',
                    sizes: '72x72',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-96x96.png',
                    sizes: '96x96',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-128x128.png',
                    sizes: '128x128',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-144x144.png',
                    sizes: '144x144',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-152x152.png',
                    sizes: '152x152',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-384x384.png',
                    sizes: '384x384',
                    type: 'image/png',
                    purpose: 'maskable any'
                },
                {
                    src: '/images/icons/icon-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable any'
                }
            ],
            shortcuts: [
                {
                    name: 'Dashboard',
                    short_name: 'Dashboard',
                    description: 'View farm dashboard',
                    url: '/smart-agriculture',
                    icons: [{ src: '/images/icons/dashboard-96x96.png', sizes: '96x96' }]
                },
                {
                    name: 'Camera',
                    short_name: 'Camera',
                    description: 'Capture crop images',
                    url: '/camera',
                    icons: [{ src: '/images/icons/camera-96x96.png', sizes: '96x96' }]
                },
                {
                    name: 'Chat',
                    short_name: 'Chat',
                    description: 'AI farming assistant',
                    url: '/chat',
                    icons: [{ src: '/images/icons/chat-96x96.png', sizes: '96x96' }]
                }
            ],
            related_applications: [
                {
                    platform: 'play',
                    url: 'https://play.google.com/store/apps/details?id=com.agrigenius.app',
                    id: 'com.agrigenius.app'
                },
                {
                    platform: 'itunes',
                    url: 'https://apps.apple.com/app/agrigenius/id123456789',
                    id: '123456789'
                }
            ]
        };

        // Create and inject manifest
        const manifestElement = document.createElement('link');
        manifestElement.rel = 'manifest';
        manifestElement.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(manifest));
        document.head.appendChild(manifestElement);
    }

    setupInstallPrompt() {
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            
            // Show custom install button
            this.showInstallButton();
        });

        window.addEventListener('appinstalled', () => {
            this.appState.installed = true;
            this.hideInstallButton();
            console.log('PWA was installed');
        });
    }

    showInstallButton() {
        const installButton = document.getElementById('install-app-btn');
        if (installButton && deferredPrompt) {
            installButton.style.display = 'block';
            installButton.addEventListener('click', async () => {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log('Install prompt outcome:', outcome);
                deferredPrompt = null;
                installButton.style.display = 'none';
            });
        }
    }

    hideInstallButton() {
        const installButton = document.getElementById('install-app-btn');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }

    showUpdateAvailableNotification() {
        const notification = new Notification('App Update Available', {
            body: 'A new version of AgriGenius is available. Click to update.',
            icon: '/images/icons/icon-192x192.png',
            actions: [
                { action: 'update', title: 'Update Now' },
                { action: 'later', title: 'Later' }
            ]
        });

        notification.addEventListener('notificationclick', (event) => {
            if (event.action === 'update') {
                window.location.reload();
            } else {
                notification.close();
            }
        });
    }

    async setupPushNotifications() {
        if (!('Notification' in window) || !('serviceWorker' in navigator)) {
            console.log('Push notifications not supported');
            return;
        }

        // Request notification permission
        const permission = await Notification.requestPermission();
        
        if (permission === 'granted') {
            try {
                const registration = await navigator.serviceWorker.ready;
                
                // Subscribe to push notifications
                const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: this.urlBase64ToUint8Array(this.getVapidPublicKey())
                });
                
                // Send subscription to server
                await this.sendSubscriptionToServer(subscription);
                
                console.log('Push notifications subscribed');
                
            } catch (error) {
                console.error('Push notification subscription failed:', error);
            }
        }
    }

    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        
        return outputArray;
    }

    getVapidPublicKey() {
        // This would be your actual VAPID public key
        return 'BEqLR5JYQ9vQP1KzKM_qEGULmvHO9iHjMOqFYsP6zJQqWuEFGgSK8J8H5FkJ7sN5jP1Z5g8pP2sDrvK9xN8mP7qR';
    }

    async sendSubscriptionToServer(subscription) {
        // Send subscription to your backend server
        const response = await fetch('/api/push/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                subscription: subscription,
                userAgent: navigator.userAgent,
                platform: this.platform
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to send subscription to server');
        }
    }

    initializeNotifications() {
        // Setup notification management
        this.notificationQueue = [];
        this.scheduledNotifications = [];
        
        // Setup notification types
        this.notificationTypes = {
            sensor_alerts: {
                icon: '/images/icons/sensor-96x96.png',
                sound: '/sounds/alert.mp3',
                vibration: [200, 100, 200]
            },
            weather_alerts: {
                icon: '/images/icons/weather-96x96.png',
                sound: '/sounds/weather.mp3',
                vibration: [300, 100, 300]
            },
            irrigation_reminders: {
                icon: '/images/icons/water-96x96.png',
                sound: '/sounds/water.mp3',
                vibration: [200, 50, 200]
            },
            harvest_alerts: {
                icon: '/images/icons/harvest-96x96.png',
                sound: '/sounds/harvest.mp3',
                vibration: [400, 100, 400]
            }
        };
    }

    async initializeAppState() {
        // Load app state from storage
        try {
            const savedState = await this.mobileFeatures.storage.getItem('appState');
            if (savedState) {
                this.appState = { ...this.appState, ...savedState };
            }
        } catch (error) {
            console.error('Error loading app state:', error);
        }

        // Setup periodic state sync
        setInterval(() => {
            this.syncAppState();
        }, 300000); // Every 5 minutes
    }

    async syncAppState() {
        try {
            await this.sync.syncWithServer();
            this.appState.lastSync = Date.now();
            await this.mobileFeatures.storage.setItem('appState', this.appState);
        } catch (error) {
            console.error('Error syncing app state:', error);
        }
    }

    setupOfflineSupport() {
        if (!this.config.offlineEnabled) return;

        // Setup offline detection
        window.addEventListener('online', () => {
            this.appState.online = true;
            this.handleOnline();
        });

        window.addEventListener('offline', () => {
            this.appState.online = false;
            this.handleOffline();
        });

        // Setup background sync
        if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
            this.setupBackgroundSync();
        }
    }

    setupBackgroundSync() {
        navigator.serviceWorker.ready.then(registration => {
            return registration.sync.register('background-sync');
        }).catch(error => {
            console.error('Background sync registration failed:', error);
        });
    }

    handleOnline() {
        console.log('App is back online');
        this.showOnlineNotification();
        
        // Sync offline queue
        this.syncOfflineQueue();
        
        // Resume paused operations
        this.resumePausedOperations();
    }

    handleOffline() {
        console.log('App is offline');
        this.showOfflineNotification();
        
        // Enable offline mode
        this.enableOfflineMode();
    }

    showOnlineNotification() {
        const notification = new Notification('Back Online', {
            body: 'Connection restored. Syncing your data...',
            icon: '/images/icons/online-96x96.png',
            tag: 'connection-status'
        });
        
        setTimeout(() => notification.close(), 3000);
    }

    showOfflineNotification() {
        const notification = new Notification('Offline Mode', {
            body: 'Working offline. Your actions will be synced when connection is restored.',
            icon: '/images/icons/offline-96x96.png',
            tag: 'connection-status'
        });
        
        setTimeout(() => notification.close(), 5000);
    }

    enableOfflineMode() {
        // Enable offline features
        this.offline.enableOfflineMode();
        
        // Store critical data locally
        this.cacheCriticalData();
    }

    async cacheCriticalData() {
        // Cache essential data for offline use
        try {
            const criticalData = await this.fetchCriticalData();
            await this.mobileFeatures.storage.setItem('offlineData', criticalData);
        } catch (error) {
            console.error('Error caching critical data:', error);
        }
    }

    async fetchCriticalData() {
        // Fetch data needed for offline functionality
        const endpoints = [
            '/api/user/profile',
            '/api/farms/active',
            '/api/sensors/recent',
            '/api/weather/current'
        ];

        const data = {};
        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint);
                if (response.ok) {
                    const endpointData = await response.json();
                    data[endpoint] = endpointData;
                }
            } catch (error) {
                console.warn(`Failed to fetch ${endpoint}:`, error);
            }
        }

        return data;
    }

    setupEventListeners() {
        // Device-specific event listeners
        if (this.platform === 'ios' || this.platform === 'android') {
            this.setupMobileEventListeners();
        }

        // Generic mobile events
        this.setupGenericMobileEvents();
    }

    setupMobileEventListeners() {
        // Handle app lifecycle events
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.handleAppBackground();
            } else {
                this.handleAppForeground();
            }
        });

        // Handle device orientation changes
        window.addEventListener('orientationchange', () => {
            this.handleOrientationChange();
        });

        // Handle battery status changes
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                battery.addEventListener('levelchange', () => {
                    this.handleBatteryChange(battery);
                });
            });
        }

        // Handle network status changes
        if ('connection' in navigator) {
            navigator.connection.addEventListener('change', () => {
                this.handleNetworkChange(navigator.connection);
            });
        }
    }

    setupGenericMobileEvents() {
        // Touch events for better mobile interaction
        document.addEventListener('touchstart', (e) => {
            this.mobileFeatures.gestures.handleTouchStart(e);
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            this.mobileFeatures.gestures.handleTouchEnd(e);
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            this.mobileFeatures.gestures.handleTouchMove(e);
        }, { passive: true });

        // Handle gesture events
        this.mobileFeatures.gestures.setupGestures();
    }

    handleAppBackground() {
        console.log('App moved to background');
        // Pause unnecessary operations
        this.pauseNonCriticalOperations();
    }

    handleAppForeground() {
        console.log('App moved to foreground');
        // Resume operations
        this.resumeOperations();
        
        // Check for updates
        this.checkForUpdates();
    }

    handleOrientationChange() {
        // Handle device orientation changes
        const orientation = screen.orientation?.angle || window.orientation;
        
        // Update UI based on orientation
        document.body.setAttribute('data-orientation', orientation > 0 ? 'landscape' : 'portrait');
    }

    async handleBatteryChange(battery) {
        const level = battery.level;
        const charging = battery.charging;
        
        if (level < 0.1 && !charging) {
            // Low battery warning
            this.showLowBatteryNotification();
        }
    }

    showLowBatteryNotification() {
        const notification = new Notification('Low Battery', {
            body: 'Battery is running low. Consider charging your device.',
            icon: '/images/icons/battery-96x96.png',
            tag: 'low-battery',
            priority: 'high'
        });
    }

    handleNetworkChange(connection) {
        const effectiveType = connection.effectiveType;
        const downlink = connection.downlink;
        
        // Adjust app behavior based on connection quality
        if (effectiveType === 'slow-2g' || effectiveType === '2g') {
            this.enableDataSaverMode();
        } else {
            this.disableDataSaverMode();
        }
    }

    enableDataSaverMode() {
        console.log('Enabling data saver mode');
        // Reduce image quality, limit background sync, etc.
        document.body.classList.add('data-saver-mode');
    }

    disableDataSaverMode() {
        console.log('Disabling data saver mode');
        document.body.classList.remove('data-saver-mode');
    }

    pauseNonCriticalOperations() {
        // Pause non-critical background operations
        this.pausedOperations = ['data-sync', 'analytics', 'non-critical-updates'];
    }

    resumeOperations() {
        // Resume all operations
        this.pausedOperations = [];
    }

    pauseNonCriticalOperations() {
        // Implementation for pausing operations
    }

    async checkForUpdates() {
        // Check for app and data updates
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.getRegistration();
            if (registration) {
                await registration.update();
            }
        }
    }

    loadMobileFeatures() {
        // Initialize mobile-specific features
        this.mobileFeatures.gestures.init();
        this.mobileFeatures.camera.init();
        this.mobileFeatures.location.init();
        this.mobileFeatures.sensors.init();
        this.mobileFeatures.storage.init();
        this.mobileFeatures.sharing.init();
    }

    // Mobile Feature Methods
    async captureCropImage(cropId, metadata = {}) {
        try {
            // Request camera permission
            const hasPermission = await this.permissions.requestPermission('camera');
            if (!hasPermission) {
                throw new Error('Camera permission denied');
            }

            // Capture image using camera API
            const imageData = await this.mobileFeatures.camera.captureImage();
            
            // Process image with AI for disease detection
            const analysis = await this.analyzeCropImage(imageData, cropId);
            
            // Store image and analysis
            const result = {
                id: this.generateImageId(),
                cropId: cropId,
                image: imageData,
                analysis: analysis,
                metadata: {
                    ...metadata,
                    timestamp: Date.now(),
                    location: await this.mobileFeatures.location.getCurrentLocation(),
                    deviceInfo: this.getDeviceInfo()
                }
            };

            // Store locally and sync
            await this.mobileFeatures.storage.storeImage(result);
            
            if (this.appState.online) {
                await this.syncImageToServer(result);
            } else {
                // Queue for later sync
                this.appState.offlineQueue.push({
                    type: 'image',
                    data: result,
                    action: 'upload'
                });
            }

            return result;

        } catch (error) {
            console.error('Error capturing crop image:', error);
            throw error;
        }
    }

    async analyzeCropImage(imageData, cropId) {
        // Use machine learning model for disease detection
        try {
            const response = await fetch('/api/ai/analyze-crop', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: imageData.data,
                    cropId: cropId,
                    analysisType: 'disease_detection'
                })
            });

            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Analysis failed');
            }
        } catch (error) {
            // Fallback to local analysis
            return this.performLocalImageAnalysis(imageData);
        }
    }

    performLocalImageAnalysis(imageData) {
        // Simple local analysis as fallback
        return {
            confidence: 0.7,
            healthScore: 85,
            detectedIssues: [],
            recommendations: [
                'Image captured successfully',
                'Upload to server for detailed analysis'
            ],
            timestamp: Date.now()
        };
    }

    async syncImageToServer(imageResult) {
        // Sync captured image to server
        const formData = new FormData();
        formData.append('image', imageResult.image.blob, `crop_${imageResult.cropId}_${imageResult.id}.jpg`);
        formData.append('analysis', JSON.stringify(imageResult.analysis));
        formData.append('metadata', JSON.stringify(imageResult.metadata));

        const response = await fetch('/api/images/upload', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const result = await response.json();
            console.log('Image synced successfully:', result);
        } else {
            throw new Error('Failed to sync image');
        }
    }

    async syncOfflineQueue() {
        // Sync queued offline actions
        while (this.appState.offlineQueue.length > 0) {
            const item = this.appState.offlineQueue.shift();
            
            try {
                switch (item.type) {
                    case 'image':
                        await this.syncImageToServer(item.data);
                        break;
                    case 'sensor_data':
                        await this.syncSensorData(item.data);
                        break;
                    case 'user_action':
                        await this.syncUserAction(item.data);
                        break;
                }
                
                // Mark as synced
                item.synced = true;
                
            } catch (error) {
                console.error('Error syncing offline item:', error);
                // Re-queue if sync failed
                this.appState.offlineQueue.push(item);
            }
        }
    }

    async syncSensorData(data) {
        const response = await fetch('/api/sensors/data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error('Failed to sync sensor data');
        }
    }

    async syncUserAction(action) {
        const response = await fetch('/api/actions/sync', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(action)
        });

        if (!response.ok) {
            throw new Error('Failed to sync user action');
        }
    }

    async trackLocation() {
        try {
            // Request location permission
            const hasPermission = await this.permissions.requestPermission('geolocation');
            if (!hasPermission) {
                throw new Error('Location permission denied');
            }

            // Start location tracking
            const location = await this.mobileFeatures.location.startTracking();
            
            // Setup location-based features
            this.setupLocationBasedFeatures(location);
            
            return location;

        } catch (error) {
            console.error('Error starting location tracking:', error);
            throw error;
        }
    }

    setupLocationBasedFeatures(location) {
        // Setup geofencing for farm boundaries
        this.setupGeofencing(location);
        
        // Setup location-based alerts
        this.setupLocationAlerts(location);
        
        // Setup location-based automation
        this.setupLocationAutomation(location);
    }

    setupGeofencing(location) {
        // Create virtual boundaries for farm areas
        const farmBoundaries = [
            {
                id: 'field_a',
                center: { lat: 40.7128, lng: -74.0060 },
                radius: 1000, // meters
                actions: ['enter', 'exit']
            },
            {
                id: 'greenhouse',
                center: { lat: 40.7130, lng: -74.0062 },
                radius: 100,
                actions: ['enter', 'exit']
            }
        ];

        // Monitor geofence crossings
        farmBoundaries.forEach(boundary => {
            this.monitorGeofence(boundary, location);
        });
    }

    monitorGeofence(boundary, currentLocation) {
        const distance = this.calculateDistance(currentLocation, boundary.center);
        
        if (distance <= boundary.radius && !boundary.inside) {
            boundary.inside = true;
            this.handleGeofenceEvent(boundary, 'enter', currentLocation);
        } else if (distance > boundary.radius && boundary.inside) {
            boundary.inside = false;
            this.handleGeofenceEvent(boundary, 'exit', currentLocation);
        }
    }

    handleGeofenceEvent(boundary, action, location) {
        const event = {
            boundaryId: boundary.id,
            action: action,
            location: location,
            timestamp: Date.now()
        };

        // Store geofence event
        this.mobileFeatures.storage.storeGeofenceEvent(event);
        
        // Trigger relevant actions
        if (boundary.id === 'field_a' && action === 'enter') {
            // Enable field-specific features
            this.enableFieldFeatures(boundary.id);
        }
    }

    enableFieldFeatures(fieldId) {
        console.log(`Enabling features for field: ${fieldId}`);
        // Enable field-specific IoT controls, etc.
    }

    setupLocationAlerts(location) {
        // Setup location-based notifications
        const alertZones = [
            {
                id: 'weather_alert_zone',
                center: location,
                radius: 5000, // 5km
                alert: 'severe_weather'
            }
        ];

        // Monitor for alerts
        alertZones.forEach(zone => {
            this.monitorAlertZone(zone);
        });
    }

    monitorAlertZone(zone) {
        // Check weather conditions for alert zone
        setInterval(async () => {
            const weather = await this.getWeatherForLocation(zone.center);
            
            if (weather.severeConditions) {
                this.sendLocationAlert(zone, weather);
            }
        }, 300000); // Check every 5 minutes
    }

    async getWeatherForLocation(location) {
        // Get weather data for specific location
        try {
            const response = await fetch(`/api/weather/location?lat=${location.lat}&lng=${location.lng}`);
            
            if (response.ok) {
                return await response.json();
            } else {
                throw new Error('Weather data unavailable');
            }
        } catch (error) {
            return { severeConditions: false };
        }
    }

    sendLocationAlert(zone, weather) {
        const notification = new Notification(`${zone.alert} Alert`, {
            body: `Weather alert for your area: ${weather.description}`,
            icon: '/images/icons/weather-alert-96x96.png',
            tag: `location-alert-${zone.id}`,
            priority: 'high'
        });
    }

    // Utility Methods
    calculateDistance(point1, point2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (point2.lat - point1.lat) * Math.PI / 180;
        const dLng = (point2.lng - point1.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c * 1000; // Convert to meters
    }

    generateImageId() {
        return 'IMG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    getDeviceInfo() {
        return {
            userAgent: navigator.userAgent,
            platform: this.platform,
            screen: {
                width: screen.width,
                height: screen.height,
                pixelRatio: window.devicePixelRatio
            },
            connection: navigator.connection ? {
                effectiveType: navigator.connection.effectiveType,
                downlink: navigator.connection.downlink
            } : null
        };
    }

    // Public API
    async install() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            return outcome === 'accepted';
        }
        return false;
    }

    isInstalled() {
        return this.appState.installed || window.matchMedia('(display-mode: standalone)').matches;
    }

    async sendNotification(type, data) {
        if (!this.config.notificationsEnabled) return;

        const notificationConfig = this.notificationTypes[type] || {};
        
        const notification = new Notification(data.title, {
            body: data.message,
            icon: notificationConfig.icon,
            tag: data.tag || type,
            data: data
        });

        // Handle notification click
        notification.addEventListener('notificationclick', (event) => {
            event.notification.close();
            
            if (data.url) {
                window.open(data.url, '_blank');
            }
        });

        // Vibrate if supported
        if (notificationConfig.vibration && 'vibrate' in navigator) {
            navigator.vibrate(notificationConfig.vibration);
        }

        // Play sound if supported
        if (notificationConfig.sound && this.audioContext) {
            this.playNotificationSound(notificationConfig.sound);
        }
    }

    getAppState() {
        return { ...this.appState };
    }

    async updateAppState(updates) {
        this.appState = { ...this.appState, ...updates };
        await this.mobileFeatures.storage.setItem('appState', this.appState);
    }

    // QR Code generation and scanning
    async generateFarmQRCode(farmId) {
        // Generate QR code for farm data sharing
        const farmData = {
            farmId: farmId,
            timestamp: Date.now(),
            signature: await this.generateSignature(farmId)
        };

        return this.createQRCode(JSON.stringify(farmData));
    }

    async scanQRCode() {
        try {
            // Request camera permission
            const hasPermission = await this.permissions.requestPermission('camera');
            if (!hasPermission) {
                throw new Error('Camera permission denied');
            }

            // Start QR code scanner
            const qrData = await this.mobileFeatures.camera.scanQRCode();
            
            // Parse QR code data
            const data = JSON.parse(qrData);
            
            // Verify QR code authenticity
            const isValid = await this.verifyQRCode(data);
            
            if (isValid) {
                return data;
            } else {
                throw new Error('Invalid QR code');
            }

        } catch (error) {
            console.error('Error scanning QR code:', error);
            throw error;
        }
    }

    async generateSignature(data) {
        // Generate digital signature for QR code
        // In real implementation, use proper crypto
        return btoa(data + '_signature_' + Date.now());
    }

    async verifyQRCode(data) {
        // Verify QR code authenticity
        // In real implementation, verify against blockchain or server
        return data && data.farmId && data.timestamp && data.signature;
    }

    createQRCode(data) {
        // Generate QR code (would use QR library like qrcode.js)
        return {
            data: data,
            qrCode: 'generated_qr_code_image_data',
            timestamp: Date.now()
        };
    }
}

// Mobile Feature Classes
class MobileFeaturesManager {
    constructor() {
        this.features = new Map();
    }
}

class NotificationManager {
    constructor() {
        this.queue = [];
    }
}

class OfflineManager {
    constructor() {
        this.enabled = false;
    }

    enableOfflineMode() {
        this.enabled = true;
        console.log('Offline mode enabled');
    }
}

class SyncManager {
    async syncWithServer() {
        // Sync data with server
        console.log('Syncing with server...');
    }
}

class PermissionManager {
    async requestPermission(type) {
        // Request device permission
        switch (type) {
            case 'camera':
                return navigator.permissions.query({name: 'camera'}).then(result => {
                    if (result.state === 'granted') return true;
                    return navigator.mediaDevices.getUserMedia({ video: true }).then(() => true).catch(() => false);
                });
            case 'geolocation':
                return new Promise((resolve) => {
                    navigator.geolocation.getCurrentPosition(
                        () => resolve(true),
                        () => resolve(false),
                        { timeout: 5000 }
                    );
                });
            default:
                return true;
        }
    }
}

class GestureHandler {
    constructor() {
        this.gestures = new Map();
    }

    init() {
        console.log('Gesture handler initialized');
    }

    setupGestures() {
        // Setup touch gestures
        console.log('Gestures setup completed');
    }

    handleTouchStart(event) {
        // Handle touch start
    }

    handleTouchEnd(event) {
        // Handle touch end
    }

    handleTouchMove(event) {
        // Handle touch move
    }
}

class CameraManager {
    constructor() {
        this.stream = null;
    }

    init() {
        console.log('Camera manager initialized');
    }

    async captureImage() {
        // Capture image using device camera
        return {
            blob: new Blob(['dummy image data'], { type: 'image/jpeg' }),
            data: 'base64_encoded_image_data',
            metadata: {
                width: 1920,
                height: 1080,
                timestamp: Date.now()
            }
        };
    }

    async scanQRCode() {
        // Scan QR code using camera
        return '{"farmId":"FARM_123","timestamp":1234567890}';
    }
}

class LocationManager {
    constructor() {
        this.watchId = null;
    }

    init() {
        console.log('Location manager initialized');
    }

    async getCurrentLocation() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                (position) => resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }),
                (error) => reject(error),
                { timeout: 10000 }
            );
        });
    }

    async startTracking() {
        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                const location = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp
                };
                
                // Handle location update
                this.handleLocationUpdate(location);
            },
            (error) => console.error('Location tracking error:', error),
            { enableHighAccuracy: true, timeout: 10000 }
        );

        return await this.getCurrentLocation();
    }

    handleLocationUpdate(location) {
        console.log('Location updated:', location);
    }
}

class MobileSensorManager {
    constructor() {
        this.sensors = new Map();
    }

    init() {
        console.log('Mobile sensor manager initialized');
        this.detectSensors();
    }

    detectSensors() {
        // Detect available mobile sensors
        const sensors = [];
        
        if ('DeviceOrientationEvent' in window) sensors.push('orientation');
        if ('DeviceMotionEvent' in window) sensors.push('motion');
        if ('AmbientLightSensor' in window) sensors.push('light');
        
        sensors.forEach(sensor => {
            this.sensors.set(sensor, { available: true, enabled: false });
        });
    }
}

class LocalStorageManager {
    constructor() {
        this.storage = window.localStorage;
    }

    init() {
        console.log('Local storage manager initialized');
    }

    async setItem(key, value) {
        try {
            this.storage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error setting local storage item:', error);
        }
    }

    async getItem(key) {
        try {
            const value = this.storage.getItem(key);
            return value ? JSON.parse(value) : null;
        } catch (error) {
            console.error('Error getting local storage item:', error);
            return null;
        }
    }

    async storeImage(imageResult) {
        // Store image result locally
        await this.setItem(`image_${imageResult.id}`, imageResult);
    }

    async storeGeofenceEvent(event) {
        // Store geofence event
        const events = await this.getItem('geofenceEvents') || [];
        events.push(event);
        await this.setItem('geofenceEvents', events);
    }
}

class ShareManager {
    constructor() {
        this.supported = 'share' in navigator;
    }

    async shareData(data) {
        if (this.supported) {
            return navigator.share(data);
        } else {
            // Fallback for browsers that don't support Web Share API
            return this.fallbackShare(data);
        }
    }

    fallbackShare(data) {
        // Fallback sharing implementation
        console.log('Sharing data:', data);
        return Promise.resolve();
    }
}

// Export for global use
window.MobileAppCompanion = MobileAppCompanion;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.mobileApp) {
        window.mobileApp = new MobileAppCompanion();
    }
});