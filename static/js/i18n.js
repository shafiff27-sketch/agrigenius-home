/**
 * Advanced Internationalization (i18n) System for AgriGenius
 * Supports multiple languages with dynamic switching and accessibility
 */

class AgriGeniusI18n {
    constructor() {
        this.currentLanguage = localStorage.getItem('agrigenius-language') || 'en';
        this.supportedLanguages = {
            'en': { name: 'English', flag: '🇺🇸', rtl: false },
            'es': { name: 'Español', flag: '🇪🇸', rtl: false },
            'fr': { name: 'Français', flag: '🇫🇷', rtl: false },
            'de': { name: 'Deutsch', flag: '🇩🇪', rtl: false },
            'pt': { name: 'Português', flag: '🇧🇷', rtl: false },
            'ar': { name: 'العربية', flag: '🇸🇦', rtl: true },
            'zh': { name: '中文', flag: '🇨🇳', rtl: false },
            'ja': { name: '日本語', flag: '🇯🇵', rtl: false },
            'ru': { name: 'Русский', flag: '🇷🇺', rtl: false },
            'hi': { name: 'हिन्दी', flag: '🇮🇳', rtl: false }
        };
        
        this.translations = {};
        this.observers = [];
        this.isLoading = false;
        
        this.init();
    }

    async init() {
        try {
            await this.loadTranslations(this.currentLanguage);
            this.setupLanguageSelector();
            this.setupAutoDetection();
            this.setupAccessibility();
            this.applyLanguage(this.currentLanguage);
            console.log('🌍 AgriGenius i18n system initialized');
        } catch (error) {
            console.error('Failed to initialize i18n:', error);
        }
    }

    async loadTranslations(language) {
        if (this.translations[language]) {
            return this.translations[language];
        }

        try {
            this.isLoading = true;
            const response = await fetch(`/static/translations/${language}.json`);
            
            if (!response.ok) {
                throw new Error(`Failed to load translations for ${language}`);
            }
            
            this.translations[language] = await response.json();
            this.isLoading = false;
            return this.translations[language];
        } catch (error) {
            console.error(`Error loading translations for ${language}:`, error);
            this.isLoading = false;
            return this.getFallbackTranslations();
        }
    }

    getFallbackTranslations() {
        return {
            'common': {
                'loading': 'Loading...',
                'error': 'Error',
                'success': 'Success',
                'warning': 'Warning',
                'info': 'Information',
                'cancel': 'Cancel',
                'confirm': 'Confirm',
                'save': 'Save',
                'edit': 'Edit',
                'delete': 'Delete',
                'search': 'Search',
                'filter': 'Filter',
                'sort': 'Sort',
                'previous': 'Previous',
                'next': 'Next',
                'back': 'Back',
                'forward': 'Forward',
                'home': 'Home',
                'dashboard': 'Dashboard',
                'profile': 'Profile',
                'settings': 'Settings',
                'help': 'Help',
                'contact': 'Contact',
                'logout': 'Logout',
                'login': 'Login',
                'signup': 'Sign Up'
            },
            'agriculture': {
                'smart_farming': 'Smart Farming',
                'ai_assistant': 'AI Assistant',
                'sensor_monitoring': 'Sensor Monitoring',
                'weather_analysis': 'Weather Analysis',
                'crop_recommendations': 'Crop Recommendations',
                'irrigation_control': 'Irrigation Control',
                'farm_analytics': 'Farm Analytics',
                'soil_analysis': 'Soil Analysis',
                'pest_detection': 'Pest Detection',
                'harvest_optimization': 'Harvest Optimization'
            },
            'community': {
                'articles': 'Articles',
                'tutorials': 'Tutorials',
                'forum': 'Forum',
                'success_stories': 'Success Stories',
                'expert_advice': 'Expert Advice',
                'knowledge_sharing': 'Knowledge Sharing',
                'farmer_network': 'Farmer Network',
                'best_practices': 'Best Practices'
            },
            'accessibility': {
                'skip_to_content': 'Skip to main content',
                'skip_to_navigation': 'Skip to navigation',
                'keyboard_help': 'Keyboard navigation help',
                'screen_reader_help': 'Screen reader help',
                'high_contrast_mode': 'High contrast mode',
                'large_text_mode': 'Large text mode',
                'reduce_motion': 'Reduce motion',
                'focus_indicators': 'Enhanced focus indicators'
            }
        };
    }

    async switchLanguage(language) {
        if (!this.supportedLanguages[language]) {
            console.warn(`Unsupported language: ${language}`);
            return;
        }

        if (this.isLoading) {
            console.log('Translations are still loading, please wait...');
            return;
        }

        try {
            localStorage.setItem('agrigenius-language', language);
            this.currentLanguage = language;
            
            await this.loadTranslations(language);
            this.applyLanguage(language);
            this.notifyObservers();
            
            // Update page title
            document.title = this.get('accessibility.application_title', 'AgriGenius - Smart Farming Platform');
            
            // Announce language change to screen readers
            this.announceToScreenReader(`Language changed to ${this.supportedLanguages[language].name}`);
            
            console.log(`🌍 Switched to ${this.supportedLanguages[language].name}`);
        } catch (error) {
            console.error('Error switching language:', error);
        }
    }

    applyLanguage(language) {
        const langConfig = this.supportedLanguages[language];
        
        // Set document language and direction
        document.documentElement.lang = language;
        document.documentElement.dir = langConfig.rtl ? 'rtl' : 'ltr';
        
        // Apply CSS classes for RTL support
        document.body.classList.toggle('rtl', langConfig.rtl);
        
        // Update all translatable elements
        this.updatePageTranslations();
    }

    updatePageTranslations() {
        // Update elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.dataset.i18n;
            const translation = this.get(key);
            
            if (translation) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = translation;
                } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = translation;
                } else if (element.hasAttribute('aria-label')) {
                    element.setAttribute('aria-label', translation);
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update meta descriptions
        const metaDescription = this.get('meta.description');
        if (metaDescription) {
            let meta = document.querySelector('meta[name="description"]');
            if (!meta) {
                meta = document.createElement('meta');
                meta.name = 'description';
                document.head.appendChild(meta);
            }
            meta.content = metaDescription;
        }

        // Update page title
        const title = this.get('meta.title');
        if (title) {
            document.title = title;
        }
    }

    get(key, fallback = '') {
        const keys = key.split('.');
        let value = this.translations[this.currentLanguage];
        
        for (const k of keys) {
            if (value && typeof value === 'object' && k in value) {
                value = value[k];
            } else {
                return fallback;
            }
        }
        
        return typeof value === 'string' ? value : fallback;
    }

    pluralize(key, count, fallback = '') {
        const pluralKey = count === 1 ? `${key}.singular` : `${key}.plural`;
        const translation = this.get(pluralKey);
        
        if (translation) {
            return translation.replace('{{count}}', count.toString());
        }
        
        return this.get(key, fallback).replace('{{count}}', count.toString());
    }

    format(key, params = {}, fallback = '') {
        let translation = this.get(key, fallback);
        
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{{${param}}}`, params[param]);
        });
        
        return translation;
    }

    setupLanguageSelector() {
        // Create language selector if it doesn't exist
        let selector = document.getElementById('language-selector');
        if (!selector) {
            selector = document.createElement('div');
            selector.id = 'language-selector';
            selector.className = 'language-selector dropdown';
            
            // Create dropdown structure
            selector.innerHTML = `
                <button class="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Select language">
                    <span class="language-flag">${this.supportedLanguages[this.currentLanguage].flag}</span>
                    <span class="language-name">${this.supportedLanguages[this.currentLanguage].name}</span>
                </button>
                <ul class="dropdown-menu" role="menu" aria-label="Language options">
                </ul>
            `;
        }

        // Populate language options
        const dropdownMenu = selector.querySelector('.dropdown-menu');
        dropdownMenu.innerHTML = '';
        
        Object.entries(this.supportedLanguages).forEach(([code, config]) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <a class="dropdown-item language-option" href="#" data-language="${code}" role="menuitem">
                    <span class="language-flag">${config.flag}</span>
                    <span class="language-name">${config.name}</span>
                    ${code === this.currentLanguage ? '<i class="fas fa-check ms-2" aria-label="Current language"></i>' : ''}
                </a>
            `;
            dropdownMenu.appendChild(li);
        });

        // Add event listeners
        selector.querySelectorAll('.language-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.preventDefault();
                const language = option.dataset.language;
                this.switchLanguage(language);
            });
        });

        // Add to navbar or settings area
        const navbar = document.querySelector('.navbar-nav:last-child');
        if (navbar) {
            const li = document.createElement('li');
            li.className = 'nav-item dropdown';
            li.appendChild(selector);
            navbar.appendChild(li);
        }
    }

    setupAutoDetection() {
        // Detect browser language
        const browserLang = navigator.language.split('-')[0];
        
        // Only auto-detect if user hasn't manually selected a language
        const userLang = localStorage.getItem('agrigenius-language');
        if (!userLang && this.supportedLanguages[browserLang]) {
            // Show language detection message
            setTimeout(() => {
                this.showLanguageDetectionMessage(browserLang);
            }, 2000);
        }
    }

    showLanguageDetectionMessage(detectedLang) {
        const detectedLangName = this.supportedLanguages[detectedLang].name;
        const currentLangName = this.supportedLanguages[this.currentLanguage].name;
        
        const message = this.format('accessibility.language_detected', {
            detected: detectedLangName,
            current: currentLangName
        });
        
        if (confirm(message)) {
            this.switchLanguage(detectedLang);
        }
    }

    setupAccessibility() {
        // Set up accessibility announcements
        this.setupAriaLiveRegion();
        this.setupKeyboardNavigation();
        this.setupFocusManagement();
    }

    setupAriaLiveRegion() {
        let liveRegion = document.getElementById('i18n-announcements');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'i18n-announcements';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.style.position = 'absolute';
            liveRegion.style.left = '-10000px';
            liveRegion.style.width = '1px';
            liveRegion.style.height = '1px';
            liveRegion.style.overflow = 'hidden';
            document.body.appendChild(liveRegion);
        }
    }

    announceToScreenReader(message) {
        const liveRegion = document.getElementById('i18n-announcements');
        if (liveRegion) {
            liveRegion.textContent = '';
            setTimeout(() => {
                liveRegion.textContent = message;
            }, 100);
        }
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Alt + L for language selector
            if (e.altKey && e.key === 'l') {
                e.preventDefault();
                const languageSelector = document.getElementById('language-selector');
                if (languageSelector) {
                    const button = languageSelector.querySelector('button');
                    if (button) {
                        button.focus();
                        button.click();
                    }
                }
            }
        });
    }

    setupFocusManagement() {
        // Ensure focus management when language changes
        this.onLanguageChange(() => {
            // Move focus to language selector after change
            setTimeout(() => {
                const languageSelector = document.getElementById('language-selector');
                if (languageSelector) {
                    const button = languageSelector.querySelector('button');
                    if (button) {
                        button.focus();
                    }
                }
            }, 100);
        });
    }

    onLanguageChange(callback) {
        this.observers.push(callback);
    }

    notifyObservers() {
        this.observers.forEach(callback => {
            try {
                callback(this.currentLanguage);
            } catch (error) {
                console.error('Error in i18n observer:', error);
            }
        });
    }

    // Accessibility helpers
    announce(text, priority = 'polite') {
        this.announceToScreenReader(text);
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }

    getSupportedLanguages() {
        return Object.keys(this.supportedLanguages);
    }

    isRTL() {
        return this.supportedLanguages[this.currentLanguage].rtl;
    }

    // Utility methods
    formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat(this.currentLanguage, {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        return new Intl.DateTimeFormat(this.currentLanguage, {
            ...defaultOptions,
            ...options
        }).format(new Date(date));
    }

    formatNumber(number, options = {}) {
        return new Intl.NumberFormat(this.currentLanguage, options).format(number);
    }
}

// Export for global use
window.AgriGeniusI18n = AgriGeniusI18n;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.agriI18n) {
        window.agriI18n = new AgriGeniusI18n();
    }
});