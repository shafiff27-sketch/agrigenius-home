/**
 * Advanced Resource Bundler for AgriGenius
 * Provides dynamic bundling, compression, and optimization for rural network conditions
 * 
 * Features:
 * - Dynamic bundle loading based on page context
 * - CDN integration with automatic fallbacks
 * - Advanced compression (CSS/JS/HTML)
 * - Network-aware loading strategies
 * - Bundle analytics and performance tracking
 */

class AgriGeniusResourceBundler {
    constructor(options = {}) {
        this.options = {
            enableCDN: true,
            enableCompression: true,
            enableAnalytics: true,
            bundleAnalytics: [],
            networkThreshold: '2g', // Skip heavy bundles on 2g
            ...options
        };
        
        this.bundles = new Map();
        this.loadedBundles = new Set();
        this.compressionCache = new Map();
        this.analytics = {
            bundlesLoaded: 0,
            totalSize: 0,
            loadTimes: [],
            cacheHits: 0,
            compressionRatio: 0
        };
        
        this.init();
    }
    
    async init() {
        console.log('[Bundle] Initializing AgriGenius Resource Bundler');
        
        // Detect network conditions
        this.networkInfo = this.getNetworkInfo();
        console.log('[Bundle] Network conditions:', this.networkInfo);
        
        // Initialize bundle definitions
        this.initializeBundles();
        
        // Set up performance monitoring
        this.setupPerformanceMonitoring();
        
        // Load critical bundles immediately
        await this.loadCriticalBundles();
        
        // Set up lazy loading for non-critical bundles
        this.setupLazyLoading();
        
        console.log('[Bundle] Resource bundler initialized successfully');
    }
    
    getNetworkInfo() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        
        if (connection) {
            return {
                effectiveType: connection.effectiveType,
                downlink: connection.downlink,
                rtt: connection.rtt,
                saveData: connection.saveData
            };
        }
        
        return {
            effectiveType: '4g', // Default assumption
            downlink: 10,
            rtt: 50,
            saveData: false
        };
    }
    
    initializeBundles() {
        // Define application bundles with priority and dependencies
        this.bundles.set('core', {
            id: 'core',
            name: 'Core Application',
            priority: 'critical',
            resources: [
                '/static/css/agricultural-theme.css',
                '/static/js/performance-optimizer.js'
            ],
            compressed: true,
            preload: true
        });
        
        this.bundles.set('ui', {
            id: 'ui',
            name: 'UI Components',
            priority: 'high',
            resources: [
                'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js',
                'https://unpkg.com/aos@2.3.1/dist/aos.js',
                '/static/js/chat.js'
            ],
            compressed: true,
            dependencies: ['core']
        });
        
        this.bundles.set('charts', {
            id: 'charts',
            name: 'Charts & Analytics',
            priority: 'medium',
            resources: [
                'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js',
                'https://cdn.jsdelivr.net/npm/date-fns@2.29.3/index.min.js'
            ],
            compressed: true,
            dependencies: ['ui'],
            networkAware: true // Skip on slow connections
        });
        
        this.bundles.set('smart-agriculture', {
            id: 'smart-agriculture',
            name: 'Smart Agriculture Features',
            priority: 'high',
            resources: [
                '/static/rag-chatbot/src/api/routes.js',
                '/static/rag-chatbot/src/chatbot/embeddings.js',
                '/static/rag-chatbot/src/chatbot/rag.js'
            ],
            compressed: true,
            dependencies: ['ui']
        });
        
        this.bundles.set('marketplace', {
            id: 'marketplace',
            name: 'Marketplace Features',
            priority: 'low',
            resources: [
                '/static/js/marketplace.js',
                '/static/js/payment.js',
                '/static/js/bidding.js'
            ],
            compressed: true,
            dependencies: ['ui'],
            lazy: true
        });
        
        this.bundles.set('community', {
            id: 'community',
            name: 'Community Features',
            priority: 'low',
            resources: [
                '/static/js/community.js',
                '/static/js/discussions.js'
            ],
            compressed: true,
            dependencies: ['ui'],
            lazy: true
        });
    }
    
    setupPerformanceMonitoring() {
        // Monitor bundle load times
        if (window.PerformanceObserver) {
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (entry.name.includes('bundle')) {
                        this.analytics.loadTimes.push({
                            bundle: entry.name,
                            loadTime: entry.duration,
                            timestamp: Date.now()
                        });
                    }
                }
            });
            observer.observe({ entryTypes: ['resource', 'measure'] });
        }
        
        // Monitor network conditions changes
        if (navigator.connection) {
            navigator.connection.addEventListener('change', () => {
                this.networkInfo = this.getNetworkInfo();
                console.log('[Bundle] Network conditions changed:', this.networkInfo);
                this.adaptLoadingStrategy();
            });
        }
    }
    
    async loadCriticalBundles() {
        const criticalBundles = ['core', 'ui'];
        
        for (const bundleId of criticalBundles) {
            if (!this.loadedBundles.has(bundleId)) {
                await this.loadBundle(bundleId);
            }
        }
    }
    
    async loadBundle(bundleId) {
        const bundle = this.bundles.get(bundleId);
        if (!bundle) {
            console.warn(`[Bundle] Bundle not found: ${bundleId}`);
            return;
        }
        
        // Check dependencies
        if (bundle.dependencies) {
            for (const depId of bundle.dependencies) {
                if (!this.loadedBundles.has(depId)) {
                    await this.loadBundle(depId);
                }
            }
        }
        
        // Network-aware loading
        if (bundle.networkAware && this.shouldSkipOnNetwork()) {
            console.log(`[Bundle] Skipping ${bundleId} due to slow network`);
            return;
        }
        
        try {
            console.log(`[Bundle] Loading bundle: ${bundleId}`);
            const startTime = performance.now();
            
            // Load all resources in the bundle
            const loadPromises = bundle.resources.map(resource => this.loadResource(resource, bundle.compressed));
            await Promise.all(loadPromises);
            
            const loadTime = performance.now() - startTime;
            this.analytics.bundlesLoaded++;
            this.analytics.loadTimes.push({ bundle: bundleId, loadTime });
            
            this.loadedBundles.add(bundleId);
            console.log(`[Bundle] Successfully loaded ${bundleId} in ${loadTime.toFixed(2)}ms`);
            
        } catch (error) {
            console.error(`[Bundle] Failed to load bundle ${bundleId}:`, error);
        }
    }
    
    async loadResource(url, compressed = false) {
        // Check cache first
        const cacheKey = this.getCacheKey(url);
        if (this.compressionCache.has(cacheKey)) {
            this.analytics.cacheHits++;
            return this.compressionCache.get(cacheKey);
        }
        
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            let content = await response.text();
            let finalContent = content;
            
            // Apply compression if enabled and supported
            if (compressed && this.options.enableCompression) {
                finalContent = await this.compressContent(content, this.getContentType(url));
                
                if (finalContent.length < content.length) {
                    this.analytics.compressionRatio += (content.length - finalContent.length) / content.length;
                }
            }
            
            // Execute or inject resource based on type
            await this.executeResource(url, finalContent);
            
            // Cache compressed content
            this.compressionCache.set(cacheKey, finalContent);
            this.analytics.totalSize += finalContent.length;
            
            return finalContent;
            
        } catch (error) {
            console.error(`[Bundle] Failed to load resource ${url}:`, error);
            
            // Try fallback CDN or local version
            const fallbackUrl = this.getFallbackUrl(url);
            if (fallbackUrl !== url) {
                return this.loadResource(fallbackUrl, compressed);
            }
            
            throw error;
        }
    }
    
    getCacheKey(url) {
        return `bundle_${btoa(url).replace(/[^a-zA-Z0-9]/g, '')}`;
    }
    
    getContentType(url) {
        if (url.endsWith('.css') || url.includes('text/css')) return 'css';
        if (url.endsWith('.js') || url.includes('application/javascript')) return 'js';
        if (url.includes('text/html') || url.includes('.html')) return 'html';
        return 'text';
    }
    
    async compressContent(content, type) {
        try {
            switch (type) {
                case 'css':
                    return this.compressCSS(content);
                case 'js':
                    return this.compressJS(content);
                case 'html':
                    return this.compressHTML(content);
                default:
                    return content;
            }
        } catch (error) {
            console.warn('[Bundle] Compression failed, using original content:', error);
            return content;
        }
    }
    
    compressCSS(css) {
        // Remove comments
        css = css.replace(/\/\*[\s\S]*?\*\//g, '');
        
        // Remove unnecessary whitespace
        css = css.replace(/\s+/g, ' ');
        css = css.replace(/;\s*}/g, '}'); // Remove last semicolon in rules
        css = css.replace(/{\s*/g, '{'); // Remove space after opening brace
        css = css.replace(/;\s*/g, ';'); // Remove space after semicolons
        css = css.replace(/,\s*/g, ','); // Remove space after commas
        css = css.replace(/:\s*/g, ':'); // Remove space after colons
        
        return css.trim();
    }
    
    compressJS(js) {
        // Remove single-line comments (but not URLs)
        js = js.replace(/(^|[^:])\/\/[^.*][^\n]*/g, '$1');
        
        // Remove multi-line comments
        js = js.replace(/\/\*[\s\S]*?\*\//g, '');
        
        // Remove unnecessary whitespace
        js = js.replace(/\s+/g, ' ');
        js = js.replace(/;\s*}/g, '}');
        js = js.replace(/{\s*/g, '{');
        js = js.replace(/;\s*/g, ';');
        js = js.replace(/,\s*/g, ',');
        js = js.replace(/:\s*/g, ':');
        js = js.replace(/\(\s*/g, '(');
        js = js.replace(/\s*\)/g, ')');
        
        return js.trim();
    }
    
    compressHTML(html) {
        // Remove comments
        html = html.replace(/<!--[\s\S]*?-->/g, '');
        
        // Remove unnecessary whitespace between tags
        html = html.replace(/>\s+</g, '><');
        
        // Remove extra whitespace
        html = html.replace(/\s+/g, ' ');
        
        return html.trim();
    }
    
    async executeResource(url, content) {
        const contentType = this.getContentType(url);
        
        try {
            switch (contentType) {
                case 'css':
                    this.injectCSS(content);
                    break;
                case 'js':
                    this.executeJS(content);
                    break;
                case 'html':
                    this.injectHTML(content);
                    break;
                default:
                    console.log(`[Bundle] Unknown content type for ${url}`);
            }
        } catch (error) {
            console.error(`[Bundle] Failed to execute resource ${url}:`, error);
        }
    }
    
    injectCSS(css) {
        const style = document.createElement('style');
        style.textContent = css;
        style.setAttribute('data-bundle', 'injected');
        document.head.appendChild(style);
    }
    
    executeJS(js) {
        // Use eval for dynamic execution (consider CSP implications)
        try {
            // Create a new function scope
            const func = new Function(js);
            func.call(window);
        } catch (error) {
            console.error('[Bundle] JavaScript execution failed:', error);
        }
    }
    
    injectHTML(html) {
        // For HTML content, we might want to inject into specific containers
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        // Execute any scripts in the HTML
        const scripts = tempDiv.querySelectorAll('script');
        scripts.forEach(script => {
            if (script.src) {
                // External script
                const newScript = document.createElement('script');
                newScript.src = script.src;
                document.head.appendChild(newScript);
            } else {
                // Inline script
                try {
                    new Function(script.textContent).call(window);
                } catch (error) {
                    console.error('[Bundle] Inline script execution failed:', error);
                }
            }
        });
    }
    
    getFallbackUrl(url) {
        // Implement CDN fallbacks
        const fallbacks = {
            'https://cdn.jsdelivr.net/npm/bootstrap': '/static/js/bootstrap.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/font-awesome': '/static/css/font-awesome.min.css',
            'https://unpkg.com/aos': '/static/js/aos.js'
        };
        
        for (const [pattern, fallback] of Object.entries(fallbacks)) {
            if (url.startsWith(pattern)) {
                return fallback;
            }
        }
        
        return url;
    }
    
    shouldSkipOnNetwork() {
        if (!this.networkInfo) return false;
        
        // Skip heavy bundles on slow connections
        const slowConnections = ['slow-2g', '2g'];
        if (slowConnections.includes(this.networkInfo.effectiveType)) {
            return true;
        }
        
        // Respect user's data saving preference
        if (this.networkInfo.saveData) {
            return true;
        }
        
        return false;
    }
    
    setupLazyLoading() {
        // Set up Intersection Observer for lazy loading
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bundleId = entry.target.dataset.bundleId;
                    if (bundleId && !this.loadedBundles.has(bundleId)) {
                        this.loadBundle(bundleId);
                        observer.unobserve(entry.target);
                    }
                }
            });
        }, {
            rootMargin: '50px' // Start loading when 50px away
        });
        
        // Observe elements that trigger lazy bundle loading
        document.querySelectorAll('[data-bundle-lazy]').forEach(element => {
            observer.observe(element);
        });
    }
    
    adaptLoadingStrategy() {
        // Adapt loading strategy based on network conditions
        if (this.shouldSkipOnNetwork()) {
            console.log('[Bundle] Adapting to slow network - prioritizing critical bundles only');
            
            // Only load critical bundles on slow connections
            const criticalBundles = ['core'];
            const loadedBundles = Array.from(this.loadedBundles);
            
            // Unload non-critical bundles if they were loaded
            loadedBundles.forEach(bundleId => {
                if (!criticalBundles.includes(bundleId)) {
                    this.unloadBundle(bundleId);
                }
            });
        }
    }
    
    unloadBundle(bundleId) {
        const bundle = this.bundles.get(bundleId);
        if (bundle) {
            // Remove bundle resources from DOM
            bundle.resources.forEach(resource => {
                this.removeResource(resource);
            });
            
            this.loadedBundles.delete(bundleId);
            console.log(`[Bundle] Unloaded bundle: ${bundleId}`);
        }
    }
    
    removeResource(url) {
        const contentType = this.getContentType(url);
        
        switch (contentType) {
            case 'css':
                const styles = document.querySelectorAll(`style[data-bundle="injected"]`);
                styles.forEach(style => {
                    if (style.textContent.includes(url)) {
                        style.remove();
                    }
                });
                break;
            case 'js':
                // JavaScript removal is complex due to execution side effects
                console.log(`[Bundle] Note: Cannot cleanly remove JS bundle: ${url}`);
                break;
        }
    }
    
    // Public API methods
    async loadBundleByName(bundleName) {
        // Find bundle by name (case-insensitive)
        for (const [id, bundle] of this.bundles) {
            if (bundle.name.toLowerCase().includes(bundleName.toLowerCase())) {
                return this.loadBundle(id);
            }
        }
        
        throw new Error(`Bundle not found: ${bundleName}`);
    }
    
    getBundleStatus(bundleId) {
        return {
            loaded: this.loadedBundles.has(bundleId),
            size: this.getBundleSize(bundleId),
            loadTime: this.getBundleLoadTime(bundleId)
        };
    }
    
    getBundleSize(bundleId) {
        const bundle = this.bundles.get(bundleId);
        if (!bundle) return 0;
        
        let totalSize = 0;
        for (const resource of bundle.resources) {
            const cacheKey = this.getCacheKey(resource);
            if (this.compressionCache.has(cacheKey)) {
                totalSize += this.compressionCache.get(cacheKey).length;
            }
        }
        
        return totalSize;
    }
    
    getBundleLoadTime(bundleId) {
        const loadTimes = this.analytics.loadTimes.filter(entry => entry.bundle === bundleId);
        return loadTimes.length > 0 ? loadTimes[loadTimes.length - 1].loadTime : 0;
    }
    
    getAnalytics() {
        return {
            ...this.analytics,
            loadedBundles: Array.from(this.loadedBundles),
            networkInfo: this.networkInfo,
            totalCompressionRatio: this.analytics.bundlesLoaded > 0 ? 
                this.analytics.compressionRatio / this.analytics.bundlesLoaded : 0
        };
    }
    
    preloadCriticalResources() {
        // Preload resources that will be needed soon
        const criticalResources = [
            '/static/images/sprout.png',
            '/manifest.json',
            '/static/css/agricultural-theme.css'
        ];
        
        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = this.getResourceType(resource);
            document.head.appendChild(link);
        });
    }
    
    getResourceType(url) {
        if (url.endsWith('.css')) return 'style';
        if (url.endsWith('.js')) return 'script';
        if (url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg')) return 'image';
        if (url.endsWith('.woff') || url.endsWith('.woff2')) return 'font';
        return 'fetch';
    }
}

// Initialize global bundler instance
window.agriGeniusBundler = new AgriGeniusResourceBundler({
    enableCDN: true,
    enableCompression: true,
    enableAnalytics: true
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AgriGeniusResourceBundler;
}