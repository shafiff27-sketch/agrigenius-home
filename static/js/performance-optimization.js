/**
 * AgriGenius Performance Optimization Module
 * Optimizes performance for rural network coverage and slower connections
 */

class PerformanceOptimizer {
    constructor() {
        this.isSlowConnection = this.detectSlowConnection();
        this.init();
    }

    init() {
        this.setupLazyLoading();
        this.setupImageOptimization();
        this.setupCDNIntegration();
        this.setupConnectionAwareLoading();
        this.setupServiceWorkerCaching();
        this.optimizeForRuralCoverage();
    }

    /**
     * Detect slow connections using Network Information API
     */
    detectSlowConnection() {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            const slowTypes = ['slow-2g', '2g'];
            return slowTypes.includes(connection.effectiveType) || connection.downlink < 1.5;
        }
        return false;
    }

    /**
     * Setup lazy loading for images and content
     */
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        this.loadImageWithFallback(img);
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });

            // Observe all images with data-src attribute
            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });

            // Lazy load content sections
            const contentObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadContentSection(entry.target);
                        contentObserver.unobserve(entry.target);
                    }
                });
            }, {
                rootMargin: '100px 0px'
            });

            document.querySelectorAll('[data-lazy-load]').forEach(section => {
                contentObserver.observe(section);
            });
        }
    }

    /**
     * Load image with WebP support and fallback
     */
    loadImageWithFallback(img) {
        const src = img.dataset.src;
        const webpSrc = img.dataset.webp || src.replace(/\.(jpg|jpeg|png)$/i, '.webp');

        // Check WebP support
        if (this.supportsWebP()) {
            this.loadImage(webpSrc, img, () => {
                this.loadImage(src, img); // Fallback to original
            });
        } else {
            this.loadImage(src, img);
        }
    }

    supportsWebP() {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }

    loadImage(url, img, fallback) {
        const tempImg = new Image();
        tempImg.onload = () => {
            img.src = url;
            img.classList.remove('loading-skeleton');
        };
        tempImg.onerror = () => {
            if (fallback) fallback();
        };
        tempImg.src = url;
    }

    /**
     * Setup CDN integration with intelligent fallbacks
     */
    setupCDNIntegration() {
        this.cdnEndpoints = [
            'https://cdn.jsdelivr.net',
            'https://unpkg.com',
            'https://cdnjs.cloudflare.com'
        ];

        // Preload critical resources based on connection speed
        if (!this.isSlowConnection) {
            this.preloadCriticalResources();
        }
    }

    preloadCriticalResources() {
        const criticalResources = [
            'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
            'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
            'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js'
        ];

        criticalResources.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = url;
            link.as = url.includes('.css') ? 'style' : 'script';
            document.head.appendChild(link);
        });
    }

    /**
     * Connection-aware resource loading
     */
    setupConnectionAwareLoading() {
        if ('connection' in navigator) {
            navigator.connection.addEventListener('change', () => {
                this.adaptToConnection();
            });
        }
    }

    adaptToConnection() {
        const connection = navigator.connection;
        if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            this.enableLowBandwidthMode();
        } else if (connection.effectiveType === '3g') {
            this.enableMediumBandwidthMode();
        } else {
            this.enableHighBandwidthMode();
        }
    }

    enableLowBandwidthMode() {
        document.body.classList.add('low-bandwidth');
        this.reduceImageQuality();
        this.disableNonEssentialAnimations();
        this.enableTextBasedLoading();
    }

    enableMediumBandwidthMode() {
        document.body.classList.add('medium-bandwidth');
        this.useCompressedImages();
    }

    enableHighBandwidthMode() {
        document.body.classList.add('high-bandwidth');
        this.useHighQualityImages();
        this.enableAllAnimations();
    }

    /**
     * Optimize for rural network coverage
     */
    optimizeForRuralCoverage() {
        // Implement progressive loading
        this.setupProgressiveLoading();
        
        // Cache essential resources
        this.cacheEssentialResources();
        
        // Enable offline-first approach for critical features
        this.setupOfflineFirstApproach();
    }

    setupProgressiveLoading() {
        // Critical above-the-fold content loads first
        const criticalCSS = `
            .loading-skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: loading 1.5s infinite;
            }
            @keyframes loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
        `;
        
        const style = document.createElement('style');
        style.textContent = criticalCSS;
        document.head.appendChild(style);
    }

    cacheEssentialResources() {
        if ('serviceWorker' in navigator && 'caches' in window) {
            caches.open('agrigenius-essential').then(cache => {
                cache.addAll([
                    '/',
                    '/static/css/agricultural-theme.css',
                    '/static/js/chat.js'
                ]);
            });
        }
    }

    setupOfflineFirstApproach() {
        // Store critical data in localStorage for offline access
        const criticalData = {
            userPreferences: {},
            recentSearches: [],
            offlineMode: false
        };

        localStorage.setItem('agrigenius_critical_data', JSON.stringify(criticalData));
    }

    /**
     * Setup Service Worker for advanced caching
     */
    setupServiceWorkerCaching() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered:', registration);
                    this.setupAdvancedCaching();
                })
                .catch(error => console.log('SW registration failed:', error));
        }
    }

    setupAdvancedCaching() {
        // Cache-first strategy for static assets
        const cacheFirstUrls = [
            '/static/css/',
            '/static/js/',
            '/static/images/'
        ];

        // Network-first strategy for dynamic content
        const networkFirstUrls = [
            '/api/',
            '/smart-ag/'
        ];

        this.cachingStrategies = {
            cacheFirst: cacheFirstUrls,
            networkFirst: networkFirstUrls
        };
    }

    /**
     * Image optimization methods
     */
    setupImageOptimization() {
        this.imageCompressionQuality = this.isSlowConnection ? 0.6 : 0.8;
        this.setupResponsiveImages();
    }

    setupResponsiveImages() {
        // Use srcset for responsive images
        document.querySelectorAll('img[srcset]').forEach(img => {
            const srcset = img.srcset;
            const sources = srcset.split(',').map(source => source.trim());
            
            // Serve appropriate image based on viewport and connection
            const optimalSource = this.selectOptimalImageSource(sources);
            if (optimalSource) {
                img.src = optimalSource.split(' ')[0];
            }
        });
    }

    selectOptimalImageSource(sources) {
        if (this.isSlowConnection) {
            // Return smallest available image
            return sources.find(source => source.includes('320w')) || sources[0];
        }
        return sources[sources.length - 1]; // Return largest for fast connections
    }

    reduceImageQuality() {
        document.querySelectorAll('img').forEach(img => {
            img.style.filter = 'blur(1px)';
            img.style.transition = 'filter 0.3s ease';
        });
    }

    useCompressedImages() {
        document.querySelectorAll('img[data-compressed]').forEach(img => {
            img.src = img.dataset.compressed;
        });
    }

    useHighQualityImages() {
        document.querySelectorAll('img[data-hd]').forEach(img => {
            img.src = img.dataset.hd;
        });
        document.querySelectorAll('img').forEach(img => {
            img.style.filter = 'none';
        });
    }

    disableNonEssentialAnimations() {
        document.body.classList.add('reduce-motion');
    }

    enableAllAnimations() {
        document.body.classList.remove('reduce-motion');
    }

    enableTextBasedLoading() {
        // Replace heavy visuals with text equivalents for slow connections
        document.querySelectorAll('[data-text-replace]').forEach(element => {
            element.textContent = element.dataset.textReplace;
        });
    }

    loadContentSection(section) {
        const loader = section.querySelector('.content-loader');
        if (loader) {
            loader.style.display = 'block';
        }

        // Simulate content loading
        setTimeout(() => {
            if (loader) loader.style.display = 'none';
            section.classList.add('loaded');
        }, 500);
    }

    /**
     * Performance monitoring
     */
    monitorPerformance() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    this.logPerformanceMetrics(perfData);
                }, 0);
            });
        }
    }

    logPerformanceMetrics(perfData) {
        const metrics = {
            domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
            loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
            totalTime: perfData.loadEventEnd - perfData.fetchStart
        };

        console.log('Performance Metrics:', metrics);

        // Send metrics to analytics if needed
        if (metrics.totalTime > 3000) {
            console.warn('Slow page load detected:', metrics);
        }
    }

    /**
     * Utility methods for rural optimization
     */
    compressText(text) {
        // Simple text compression for slow connections
        return text.replace(/\s+/g, ' ').trim();
    }

    preloadNextPage() {
        // Preload likely next page for better UX
        if (document.referrer.includes('/marketplace')) {
            this.preloadResource('/smart-agriculture');
        } else if (document.referrer.includes('/crops')) {
            this.preloadResource('/weather-soil');
        }
    }

    preloadResource(url) {
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = url;
        document.head.appendChild(link);
    }
}

// CSS for performance optimization
const performanceCSS = `
    /* Low bandwidth optimizations */
    .low-bandwidth img {
        image-rendering: pixelated;
        image-rendering: -moz-crisp-edges;
        image-rendering: crisp-edges;
    }
    
    .low-bandwidth .fade-in {
        opacity: 1 !important;
        transform: none !important;
    }
    
    /* Reduce motion for accessibility and performance */
    .reduce-motion *,
    .reduce-motion *::before,
    .reduce-motion *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
    
    /* Loading skeleton styles */
    .content-loader {
        display: none;
        text-align: center;
        padding: 2rem;
    }
    
    .content-section {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .content-section.loaded {
        opacity: 1;
    }
    
    /* Progressive enhancement */
    .high-bandwidth .parallax {
        background-attachment: fixed;
    }
    
    .low-bandwidth .parallax {
        background-attachment: scroll;
    }
`;

// Inject performance CSS
if (document.head) {
    const style = document.createElement('style');
    style.textContent = performanceCSS;
    document.head.appendChild(style);
}

// Initialize performance optimizer
document.addEventListener('DOMContentLoaded', () => {
    window.performanceOptimizer = new PerformanceOptimizer();
    
    // Preload next likely page after idle time
    if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
            window.performanceOptimizer.preloadNextPage();
        });
    } else {
        setTimeout(() => {
            window.performanceOptimizer.preloadNextPage();
        }, 2000);
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceOptimizer;
}