// Advanced Performance Optimizer for AgriGenius Enterprise
// Provides comprehensive lazy loading, CDN integration, and network optimization

class AgriGeniusPerformanceOptimizer {
    constructor() {
        this.config = {
            // Lazy loading thresholds
            rootMargin: '50px 0px',
            threshold: 0.1,
            
            // CDN configuration
            cdnUrls: {
                jsdelivr: 'https://cdn.jsdelivr.net',
                unpkg: 'https://unpkg.com',
                cdnjs: 'https://cdnjs.cloudflare.com',
                jsdelivr_npm: 'https://cdn.jsdelivr.net/npm',
                cdnjs_ajax: 'https://cdnjs.cloudflare.com/ajax'
            },
            
            // Image optimization
            supportedFormats: ['webp', 'avif', 'jpeg', 'png'],
            qualitySettings: {
                webp: 0.85,
                jpeg: 0.8,
                png: 0.9
            },
            
            // Network conditions
            networkThresholds: {
                slow: { downlink: 0.4, rtt: 300 },
                medium: { downlink: 1.5, rtt: 150 },
                fast: { downlink: 10, rtt: 50 }
            }
        };
        
        this.observer = null;
        this.performanceMetrics = {};
        this.isInitialized = false;
        
        this.init();
    }
    
    async init() {
        if (this.isInitialized) return;
        
        console.log('[Performance] Initializing AgriGenius Performance Optimizer...');
        
        // Initialize components
        await this.initLazyLoading();
        await this.initImageOptimization();
        await this.initResourceBundling();
        await this.initNetworkOptimization();
        await this.initCompression();
        
        // Start performance monitoring
        this.startPerformanceMonitoring();
        
        this.isInitialized = true;
        console.log('[Performance] Performance Optimizer initialized successfully');
    }
    
    // ==========================================
    // LAZY LOADING SYSTEM
    // ==========================================
    
    async initLazyLoading() {
        if (!('IntersectionObserver' in window)) {
            console.warn('[Performance] IntersectionObserver not supported, falling back to basic lazy loading');
            this.initBasicLazyLoading();
            return;
        }
        
        // Create intersection observer for lazy loading
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            {
                rootMargin: this.config.rootMargin,
                threshold: this.config.threshold
            }
        );
        
        // Observe all lazy-loadable elements
        this.observeElements();
        
        console.log('[Performance] Advanced lazy loading initialized');
    }
    
    observeElements() {
        // Images
        const images = document.querySelectorAll('img[data-src], img[data-srcset]');
        images.forEach(img => this.observer.observe(img));
        
        // Background images
        const bgImages = document.querySelectorAll('[data-bg-src]');
        bgImages.forEach(el => this.observer.observe(el));
        
        // Iframes
        const iframes = document.querySelectorAll('iframe[data-src]');
        iframes.forEach(iframe => this.observer.observe(iframe));
        
        // Videos
        const videos = document.querySelectorAll('video[data-src]');
        videos.forEach(video => this.observer.observe(video));
        
        // Components with data-lazy attribute
        const lazyComponents = document.querySelectorAll('[data-lazy]');
        lazyComponents.forEach(component => this.observer.observe(component));
        
        // Charts and visualizations
        const charts = document.querySelectorAll('[data-chart], canvas[data-lazy]');
        charts.forEach(chart => this.observer.observe(chart));
        
        console.log(`[Performance] Observing ${images.length + bgImages.length + iframes.length + videos.length + lazyComponents.length + charts.length} lazy-loadable elements`);
    }
    
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                this.loadElement(entry.target);
                this.observer.unobserve(entry.target);
            }
        });
    }
    
    loadElement(element) {
        const tagName = element.tagName.toLowerCase();
        
        switch (tagName) {
            case 'img':
                this.loadImage(element);
                break;
            case 'iframe':
                this.loadIframe(element);
                break;
            case 'video':
                this.loadVideo(element);
                break;
            default:
                if (element.dataset.bgSrc) {
                    this.loadBackgroundImage(element);
                } else if (element.dataset.lazy) {
                    this.loadLazyComponent(element);
                }
                break;
        }
    }
    
    loadImage(img) {
        if (img.dataset.srcset) {
            img.srcset = img.dataset.srcset;
        }
        if (img.dataset.src) {
            img.src = img.dataset.src;
        }
        
        img.classList.add('loaded');
        img.classList.remove('lazy-loading');
        
        // Handle loading states
        img.onload = () => {
            img.classList.add('loaded');
            img.classList.remove('lazy-loading');
            this.trackPerformance('image-load', performance.now());
        };
        
        img.onerror = () => {
            img.classList.add('error');
            img.classList.remove('lazy-loading');
            console.error('[Performance] Failed to load image:', img.src);
        };
        
        // Remove data attributes
        delete img.dataset.src;
        delete img.dataset.srcset;
    }
    
    loadBackgroundImage(element) {
        const bgSrc = element.dataset.bgSrc;
        if (bgSrc) {
            element.style.backgroundImage = `url(${bgSrc})`;
            element.classList.add('bg-loaded');
            delete element.dataset.bgSrc;
            this.trackPerformance('bg-image-load', performance.now());
        }
    }
    
    loadIframe(iframe) {
        if (iframe.dataset.src) {
            iframe.src = iframe.dataset.src;
            iframe.classList.add('iframe-loaded');
            delete iframe.dataset.src;
            this.trackPerformance('iframe-load', performance.now());
        }
    }
    
    loadVideo(video) {
        if (video.dataset.src) {
            video.src = video.dataset.src;
            video.load();
            video.classList.add('video-loaded');
            delete video.dataset.src;
            this.trackPerformance('video-load', performance.now());
        }
    }
    
    loadLazyComponent(element) {
        const componentType = element.dataset.lazy;
        
        switch (componentType) {
            case 'chart':
                this.loadChart(element);
                break;
            case 'map':
                this.loadMap(element);
                break;
            case 'widget':
                this.loadWidget(element);
                break;
            default:
                console.warn('[Performance] Unknown lazy component type:', componentType);
        }
    }
    
    loadChart(canvas) {
        // Lazy load Chart.js and initialize chart
        this.loadScript('/static/js/chart.min.js').then(() => {
            if (window.Chart && canvas.dataset.chartData) {
                const ctx = canvas.getContext('2d');
                const chartData = JSON.parse(canvas.dataset.chartData);
                
                new Chart(ctx, {
                    type: chartData.type || 'line',
                    data: chartData.data,
                    options: chartData.options || {}
                });
                
                canvas.classList.add('chart-loaded');
                delete canvas.dataset.chartData;
                this.trackPerformance('chart-load', performance.now());
            }
        });
    }
    
    loadMap(element) {
        // Lazy load map libraries
        this.loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js')
            .then(() => this.loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'))
            .then(() => {
                if (window.L && element.dataset.mapConfig) {
                    const config = JSON.parse(element.dataset.mapConfig);
                    const map = L.map(element).setView(config.center, config.zoom);
                    
                    L.tileLayer(config.tileLayer, config.tileOptions).addTo(map);
                    element.classList.add('map-loaded');
                    delete element.dataset.mapConfig;
                    this.trackPerformance('map-load', performance.now());
                }
            });
    }
    
    loadWidget(element) {
        // Lazy load specific widgets
        const widgetType = element.dataset.widgetType;
        
        switch (widgetType) {
            case 'weather':
                this.loadWeatherWidget(element);
                break;
            case 'market':
                this.loadMarketWidget(element);
                break;
            case 'sensor':
                this.loadSensorWidget(element);
                break;
        }
    }
    
    initBasicLazyLoading() {
        // Fallback for browsers without IntersectionObserver
        const loadVisibleImages = () => {
            const images = document.querySelectorAll('img[data-src]');
            
            images.forEach(img => {
                const rect = img.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0) {
                    this.loadImage(img);
                }
            });
        };
        
        // Load on scroll
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(loadVisibleImages, 100);
        });
        
        // Load on resize
        window.addEventListener('resize', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(loadVisibleImages, 100);
        });
        
        // Initial load
        loadVisibleImages();
    }
    
    // ==========================================
    // IMAGE OPTIMIZATION
    // ==========================================
    
    async initImageOptimization() {
        console.log('[Performance] Initializing image optimization...');
        
        // Check WebP support
        await this.checkWebPSupport();
        
        // Optimize existing images
        this.optimizeImages();
        
        // Set up responsive image handling
        this.setupResponsiveImages();
        
        console.log('[Performance] Image optimization initialized');
    }
    
    async checkWebPSupport() {
        return new Promise((resolve) => {
            const webP = new Image();
            webP.onload = webP.onerror = () => {
                this.supportsWebP = (webP.height === 2);
                console.log('[Performance] WebP support:', this.supportsWebP);
                resolve(this.supportsWebP);
            };
            webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
        });
    }
    
    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Add loading="lazy" for browsers that support it
            if (!img.hasAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
            }
            
            // Generate responsive srcset
            if (img.dataset.generateSrcset) {
                this.generateResponsiveSrcset(img);
            }
            
            // Compress on load
            img.addEventListener('load', () => {
                this.compressImage(img);
            });
        });
    }
    
    generateResponsiveSrcset(img) {
        const baseSrc = img.src;
        const baseUrl = baseSrc.split('?')[0];
        const widths = [400, 800, 1200, 1600];
        
        const srcset = widths.map(width => {
            const url = `${baseUrl}?w=${width}&q=${this.getOptimalQuality(width)}`;
            return `${url} ${width}w`;
        }).join(', ');
        
        img.srcset = srcset;
        img.sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';
    }
    
    getOptimalQuality(width) {
        if (width <= 400) return 0.9;
        if (width <= 800) return 0.8;
        if (width <= 1200) return 0.7;
        return 0.6;
    }
    
    compressImage(img) {
        // Use Canvas API to compress images
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        
        ctx.drawImage(img, 0, 0);
        
        // Convert to WebP if supported and beneficial
        if (this.supportsWebP && img.src.includes('.jpg') || img.src.includes('.jpeg')) {
            canvas.toBlob((blob) => {
                if (blob && blob.size < img.naturalWidth * img.naturalHeight * 0.8) {
                    const webpUrl = URL.createObjectURL(blob);
                    img.src = webpUrl;
                }
            }, 'image/webp', 0.85);
        }
    }
    
    setupResponsiveImages() {
        // Handle responsive images with picture element
        const pictures = document.querySelectorAll('picture');
        
        pictures.forEach(picture => {
            const sources = picture.querySelectorAll('source');
            const img = picture.querySelector('img');
            
            sources.forEach(source => {
                if (this.supportsWebP && source.type === 'image/webp') {
                    source.media = source.media || '(min-width: 0px)';
                }
            });
        });
    }
    
    // ==========================================
    // RESOURCE BUNDLING
    // ==========================================
    
    async initResourceBundling() {
        console.log('[Performance] Initializing resource bundling...');
        
        // Bundle critical CSS
        await this.bundleCriticalCSS();
        
        // Bundle non-critical JavaScript
        await this.bundleNonCriticalJS();
        
        // Preload critical resources
        this.preloadCriticalResources();
        
        console.log('[Performance] Resource bundling initialized');
    }
    
    async bundleCriticalCSS() {
        // Find and inline critical CSS
        const criticalCSS = `
            /* Critical above-the-fold styles */
            body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
            .navbar { background: #4CAF50; color: white; padding: 1rem; }
            .hero-section { min-height: 60vh; background: linear-gradient(135deg, #4CAF50, #81C784); }
            .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }
            .card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin: 1rem 0; }
        `;
        
        const style = document.createElement('style');
        style.textContent = criticalCSS;
        document.head.appendChild(style);
    }
    
    async bundleNonCriticalJS() {
        // Load non-critical JavaScript after page load
        window.addEventListener('load', () => {
            setTimeout(() => {
                this.loadNonCriticalScripts();
            }, 100);
        });
    }
    
    loadNonCriticalScripts() {
        const scripts = [
            '/static/js/chat.js',
            '/static/js/marketplace.js',
            '/static/js/community.js'
        ];
        
        scripts.forEach(src => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            document.head.appendChild(script);
        });
    }
    
    preloadCriticalResources() {
        const criticalResources = [
            { href: '/static/css/agricultural-theme.css', as: 'style' },
            { href: '/images/sprout.png', as: 'image' },
            { href: '/static/js/performance-optimizer.js', as: 'script' }
        ];
        
        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource.href;
            link.as = resource.as;
            document.head.appendChild(link);
        });
    }
    
    // ==========================================
    // NETWORK OPTIMIZATION
    // ==========================================
    
    async initNetworkOptimization() {
        console.log('[Performance] Initializing network optimization...');
        
        // Detect network conditions
        await this.detectNetworkConditions();
        
        // Optimize based on connection speed
        this.optimizeForConnection();
        
        // Setup intelligent prefetching
        this.setupIntelligentPrefetch();
        
        console.log('[Performance] Network optimization initialized');
    }
    
    async detectNetworkConditions() {
        if ('connection' in navigator) {
            const connection = navigator.connection;
            this.connectionInfo = {
                effectiveType: connection.effectiveType,
                downlink: connection.downlink,
                rtt: connection.rtt,
                saveData: connection.saveData
            };
            
            console.log('[Performance] Network conditions:', this.connectionInfo);
        } else {
            // Fallback: estimate based on performance timing
            this.connectionInfo = this.estimateConnectionSpeed();
        }
    }
    
    estimateConnectionSpeed() {
        const timing = performance.timing;
        const connectionTime = timing.responseStart - timing.navigationStart;
        
        let effectiveType = '4g';
        if (connectionTime > 5000) {
            effectiveType = '2g';
        } else if (connectionTime > 2000) {
            effectiveType = '3g';
        } else if (connectionTime > 1000) {
            effectiveType = '4g';
        }
        
        return {
            effectiveType,
            downlink: 10,
            rtt: 100,
            saveData: false
        };
    }
    
    optimizeForConnection() {
        const { effectiveType, downlink } = this.connectionInfo;
        
        // Adjust image quality based on connection
        if (effectiveType === '2g' || effectiveType === 'slow-2g') {
            this.adjustForSlowConnection();
        } else if (effectiveType === '3g') {
            this.adjustForMediumConnection();
        } else {
            this.adjustForFastConnection();
        }
    }
    
    adjustForSlowConnection() {
        // For slow connections, prioritize content and minimize non-essential resources
        console.log('[Performance] Optimizing for slow connection');
        
        // Reduce image quality
        document.documentElement.style.setProperty('--image-quality', '0.6');
        
        // Disable animations
        document.documentElement.style.setProperty('--animation-duration', '0s');
        
        // Lazy load more aggressively
        if (this.observer) {
            this.observer.disconnect();
            this.observer = new IntersectionObserver(
                (entries) => this.handleIntersection(entries),
                {
                    rootMargin: '200px 0px',
                    threshold: 0.5
                }
            );
            this.observeElements();
        }
    }
    
    adjustForMediumConnection() {
        console.log('[Performance] Optimizing for medium connection');
        
        document.documentElement.style.setProperty('--image-quality', '0.8');
        document.documentElement.style.setProperty('--animation-duration', '0.3s');
    }
    
    adjustForFastConnection() {
        console.log('[Performance] Optimizing for fast connection');
        
        document.documentElement.style.setProperty('--image-quality', '1.0');
        document.documentElement.style.setProperty('--animation-duration', '0.5s');
        
        // Preload next page resources
        this.prefetchNextPageResources();
    }
    
    setupIntelligentPrefetch() {
        // Prefetch resources based on user behavior
        let hoverTimeout;
        
        document.addEventListener('mouseover', (e) => {
            const link = e.target.closest('a[href]');
            if (link) {
                clearTimeout(hoverTimeout);
                hoverTimeout = setTimeout(() => {
                    this.prefetchResource(link.href);
                }, 100);
            }
        });
        
        // Prefetch on touch start for mobile
        document.addEventListener('touchstart', (e) => {
            const link = e.target.closest('a[href]');
            if (link) {
                this.prefetchResource(link.href);
            }
        });
    }
    
    prefetchResource(url) {
        if (this.connectionInfo.effectiveType === '2g') return;
        
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = url;
        document.head.appendChild(link);
    }
    
    prefetchNextPageResources() {
        const nextPageUrls = [
            '/marketplace',
            '/articles',
            '/knowledge-hub',
            '/community'
        ];
        
        nextPageUrls.forEach(url => {
            this.prefetchResource(url);
        });
    }
    
    // ==========================================
    // COMPRESSION & MINIFICATION
    // ==========================================
    
    async initCompression() {
        console.log('[Performance] Initializing compression...');
        
        // Enable Brotli/Gzip compression for text resources
        this.setupCompression();
        
        // Minify inline styles and scripts
        this.minifyInlineContent();
        
        console.log('[Performance] Compression initialized');
    }
    
    setupCompression() {
        // Add compression hints to the server
        const meta = document.createElement('meta');
        meta.httpEquiv = 'Content-Encoding';
        meta.content = 'gzip, br';
        document.head.appendChild(meta);
        
        // Set content-type hints for compression
        const compressionHints = {
            'text/css': ['br', 'gzip'],
            'application/javascript': ['br', 'gzip'],
            'text/html': ['gzip']
        };
        
        Object.entries(compressionHints).forEach(([type, encodings]) => {
            const hint = document.createElement('meta');
            hint.httpEquiv = `Content-Encoding-${type}`;
            hint.content = encodings.join(', ');
            document.head.appendChild(hint);
        });
    }
    
    minifyInlineContent() {
        // Minify inline styles
        const styles = document.querySelectorAll('style');
        styles.forEach(style => {
            style.textContent = this.minifyCSS(style.textContent);
        });
        
        // Minify inline scripts (excluding critical ones)
        const scripts = document.querySelectorAll('script:not([data-critical])');
        scripts.forEach(script => {
            if (script.textContent && script.textContent.length > 1000) {
                script.textContent = this.minifyJS(script.textContent);
            }
        });
    }
    
    minifyCSS(css) {
        // Basic CSS minification
        return css
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/\s*([{}:;,])\s*/g, '$1') // Remove spaces around selectors
            .replace(/;\s*}/g, '}') // Remove last semicolon in blocks
            .trim();
    }
    
    minifyJS(js) {
        // Basic JS minification (production build tools would do better)
        return js
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
            .replace(/\/\/.*$/gm, '') // Remove line comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .trim();
    }
    
    // ==========================================
    // UTILITY FUNCTIONS
    // ==========================================
    
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    
    trackPerformance(type, startTime) {
        const duration = performance.now() - startTime;
        this.performanceMetrics[type] = (this.performanceMetrics[type] || 0) + duration;
        
        // Send to analytics if available
        if (window.gtag) {
            window.gtag('event', 'timing_complete', {
                name: type,
                value: Math.round(duration)
            });
        }
    }
    
    startPerformanceMonitoring() {
        // Monitor Core Web Vitals
        if ('PerformanceObserver' in window) {
            // Largest Contentful Paint
            const lcpObserver = new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                const lastEntry = entries[entries.length - 1];
                console.log('[Performance] LCP:', lastEntry.startTime);
            });
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            
            // First Input Delay
            const fidObserver = new PerformanceObserver((entryList) => {
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    console.log('[Performance] FID:', entry.processingStart - entry.startTime);
                });
            });
            fidObserver.observe({ entryTypes: ['first-input'] });
            
            // Cumulative Layout Shift
            const clsObserver = new PerformanceObserver((entryList) => {
                let clsValue = 0;
                const entries = entryList.getEntries();
                entries.forEach(entry => {
                    if (!entry.hadRecentInput) {
                        clsValue += entry.value;
                    }
                });
                console.log('[Performance] CLS:', clsValue);
            });
            clsObserver.observe({ entryTypes: ['layout-shift'] });
        }
        
        // Monitor resource loading
        window.addEventListener('load', () => {
            setTimeout(() => {
                const navigation = performance.getEntriesByType('navigation')[0];
                const resources = performance.getEntriesByType('resource');
                
                console.log('[Performance] Page Load Time:', navigation.loadEventEnd - navigation.fetchStart);
                console.log('[Performance] DOM Content Loaded:', navigation.domContentLoadedEventEnd - navigation.fetchStart);
                console.log('[Performance] Total Resources:', resources.length);
                
                // Report slow resources
                resources.forEach(resource => {
                    const loadTime = resource.responseEnd - resource.startTime;
                    if (loadTime > 1000) {
                        console.warn('[Performance] Slow resource:', resource.name, loadTime);
                    }
                });
            }, 0);
        });
    }
    
    // ==========================================
    // PUBLIC API
    // ==========================================
    
    // Method to manually trigger lazy loading
    triggerLazyLoad() {
        this.observeElements();
    }
    
    // Method to optimize images on demand
    optimizeImagesOnDemand() {
        this.optimizeImages();
    }
    
    // Method to get performance metrics
    getMetrics() {
        return {
            ...this.performanceMetrics,
            connection: this.connectionInfo,
            webpSupport: this.supportsWebP,
            timestamp: Date.now()
        };
    }
}

// Initialize performance optimizer
window.addEventListener('DOMContentLoaded', () => {
    window.agriGeniusOptimizer = new AgriGeniusPerformanceOptimizer();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AgriGeniusPerformanceOptimizer;
}