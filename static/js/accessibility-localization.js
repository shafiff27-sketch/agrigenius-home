/**
 * AgriGenius Accessibility & Localization Module
 * WCAG-compliant features with multi-language support (English & Bangla)
 */

class AccessibilityLocalizationManager {
    constructor() {
        this.currentLanguage = localStorage.getItem('agrigenius-language') || 'en';
        this.supportedLanguages = {
            'en': 'English',
            'bn': 'বাংলা'
        };
        this.translations = {};
        this.accessibilitySettings = this.loadAccessibilitySettings();
        this.init();
    }

    init() {
        this.setupAccessibilityFeatures();
        this.setupLanguageSupport();
        this.setupInclusiveDesign();
        this.loadTranslations();
        this.applyCurrentLanguage();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
    }

    /**
     * Accessibility Features Setup
     */
    setupAccessibilityFeatures() {
        // Skip to main content link
        this.createSkipToMainContent();
        
        // Focus management
        this.setupFocusManagement();
        
        // High contrast mode
        this.setupHighContrastMode();
        
        // Font size adjustment
        this.setupFontSizeAdjustment();
        
        // Motion preferences
        this.setupMotionPreferences();
        
        // Error announcements
        this.setupErrorAnnouncements();
    }

    createSkipToMainContent() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-to-main-content';
        skipLink.textContent = this.t('Skip to main content');
        skipLink.setAttribute('aria-label', this.t('Skip to main content'));
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Style the skip link
        const style = document.createElement('style');
        style.textContent = `
            .skip-to-main-content {
                position: absolute;
                top: -40px;
                left: 6px;
                background: var(--primary-green);
                color: white;
                padding: 8px 16px;
                text-decoration: none;
                border-radius: 4px;
                z-index: 1000;
                font-weight: bold;
                transition: top 0.3s;
            }
            
            .skip-to-main-content:focus {
                top: 6px;
            }
        `;
        document.head.appendChild(style);
    }

    setupFocusManagement() {
        // Enhanced focus indicators
        const style = document.createElement('style');
        style.textContent = `
            *:focus {
                outline: 3px solid var(--primary-green) !important;
                outline-offset: 2px;
                box-shadow: 0 0 0 5px rgba(45, 106, 79, 0.2) !important;
            }
            
            button:focus,
            a:focus,
            input:focus,
            select:focus,
            textarea:focus {
                transform: scale(1.02);
                transition: all 0.2s ease;
            }
            
            .high-contrast *:focus {
                outline: 4px solid #ffff00 !important;
                background-color: #000 !important;
                color: #fff !important;
            }
        `;
        document.head.appendChild(style);

        // Focus trapping for modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.handleEscapeKey(e);
            }
        });
    }

    setupHighContrastMode() {
        // Check for high contrast preference
        if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
            this.enableHighContrastMode();
        }

        // Listen for contrast preference changes
        if (window.matchMedia) {
            const contrastQuery = window.matchMedia('(prefers-contrast: high)');
            contrastQuery.addListener((e) => {
                if (e.matches) {
                    this.enableHighContrastMode();
                } else {
                    this.disableHighContrastMode();
                }
            });
        }
    }

    enableHighContrastMode() {
        document.body.classList.add('high-contrast');
        this.accessibilitySettings.highContrast = true;
        this.saveAccessibilitySettings();
    }

    disableHighContrastMode() {
        document.body.classList.remove('high-contrast');
        this.accessibilitySettings.highContrast = false;
        this.saveAccessibilitySettings();
    }

    setupFontSizeAdjustment() {
        // Check for font size preference
        const savedSize = this.accessibilitySettings.fontSize || 1;
        this.setFontSize(savedSize);
        
        // Add font size control to accessibility panel
        this.createFontSizeControls();
    }

    setFontSize(multiplier) {
        document.documentElement.style.fontSize = `${multiplier * 16}px`;
        this.accessibilitySettings.fontSize = multiplier;
        this.saveAccessibilitySettings();
        
        // Announce font size change
        this.announce(`${this.t('Font size changed to')} ${Math.round(multiplier * 100)}%`);
    }

    createFontSizeControls() {
        const controls = document.createElement('div');
        controls.className = 'font-size-controls';
        controls.innerHTML = `
            <label for="fontSizeRange">${this.t('Font Size')}:</label>
            <input type="range" 
                   id="fontSizeRange" 
                   min="0.8" 
                   max="1.5" 
                   step="0.1" 
                   value="${this.accessibilitySettings.fontSize || 1}"
                   aria-label="${this.t('Adjust font size')}">
            <span id="fontSizeDisplay">${Math.round((this.accessibilitySettings.fontSize || 1) * 100)}%</span>
        `;
        
        // Add event listener
        const range = controls.querySelector('#fontSizeRange');
        const display = controls.querySelector('#fontSizeDisplay');
        
        range.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            this.setFontSize(value);
            display.textContent = `${Math.round(value * 100)}%`;
        });
    }

    setupMotionPreferences() {
        // Check for reduced motion preference
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.enableReducedMotion();
        }

        // Listen for motion preference changes
        if (window.matchMedia) {
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addListener((e) => {
                if (e.matches) {
                    this.enableReducedMotion();
                } else {
                    this.disableReducedMotion();
                }
            });
        }
    }

    enableReducedMotion() {
        document.body.classList.add('reduce-motion');
        this.accessibilitySettings.reducedMotion = true;
        this.saveAccessibilitySettings();
        
        const style = document.createElement('style');
        style.id = 'reduce-motion-styles';
        style.textContent = `
            .reduce-motion *,
            .reduce-motion *::before,
            .reduce-motion *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
        `;
        document.head.appendChild(style);
    }

    disableReducedMotion() {
        document.body.classList.remove('reduce-motion');
        this.accessibilitySettings.reducedMotion = false;
        this.saveAccessibilitySettings();
        
        const style = document.getElementById('reduce-motion-styles');
        if (style) style.remove();
    }

    setupErrorAnnouncements() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'live-region';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);
    }

    announce(message) {
        const liveRegion = document.getElementById('live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            // Clear after announcement
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }

    /**
     * Language Support Setup
     */
    setupLanguageSupport() {
        this.createLanguageSelector();
        this.setupLanguageSwitching();
    }

    createLanguageSelector() {
        const selector = document.createElement('select');
        selector.id = 'language-selector';
        selector.className = 'language-selector';
        selector.setAttribute('aria-label', this.t('Select language'));
        
        Object.entries(this.supportedLanguages).forEach(([code, name]) => {
            const option = document.createElement('option');
            option.value = code;
            option.textContent = name;
            if (code === this.currentLanguage) {
                option.selected = true;
            }
            selector.appendChild(option);
        });
        
        // Add to navigation or accessibility panel
        this.addToAccessibilityPanel(selector);
    }

    setupLanguageSwitching() {
        const selector = document.getElementById('language-selector');
        if (selector) {
            selector.addEventListener('change', (e) => {
                this.switchLanguage(e.target.value);
            });
        }
    }

    switchLanguage(newLanguage) {
        if (this.supportedLanguages[newLanguage]) {
            this.currentLanguage = newLanguage;
            localStorage.setItem('agrigenius-language', newLanguage);
            this.applyCurrentLanguage();
            this.announce(`${this.t('Language changed to')} ${this.supportedLanguages[newLanguage]}`);
            
            // Update page language attribute
            document.documentElement.lang = newLanguage;
            
            // Trigger language change event
            window.dispatchEvent(new CustomEvent('languageChanged', {
                detail: { language: newLanguage }
            }));
        }
    }

    applyCurrentLanguage() {
        // Apply translations to elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.t(key);
            if (translation) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });
    }

    /**
     * Translation System
     */
    loadTranslations() {
        // Load translation files based on current language
        const translationFile = `translations/${this.currentLanguage}.json`;
        
        // In a real implementation, this would be an async fetch
        this.translations = this.getDefaultTranslations();
    }

    getDefaultTranslations() {
        const translations = {
            'en': {
                'Skip to main content': 'Skip to main content',
                'Font Size': 'Font Size',
                'Adjust font size': 'Adjust font size',
                'Language changed to': 'Language changed to',
                'Select language': 'Select language',
                'Accessibility Options': 'Accessibility Options',
                'High Contrast': 'High Contrast',
                'Reduce Motion': 'Reduce Motion',
                'Keyboard Navigation': 'Keyboard Navigation',
                'Screen Reader Support': 'Screen Reader Support',
                'Smart Agriculture Dashboard': 'Smart Agriculture Dashboard',
                'Marketplace': 'Marketplace',
                'Weather & Soil': 'Weather & Soil',
                'Knowledge Hub': 'Knowledge Hub',
                'Farm Efficiency': 'Farm Efficiency',
                'Water Usage': 'Water Usage',
                'Soil Health Index': 'Soil Health Index',
                'Yield Forecast': 'Yield Forecast'
            },
            'bn': {
                'Skip to main content': 'মূল বিষয়বস্তুতে যান',
                'Font Size': 'ফন্টের আকার',
                'Adjust font size': 'ফন্টের আকার সামঞ্জস্য করুন',
                'Language changed to': 'ভাষা পরিবর্তন করা হয়েছে',
                'Select language': 'ভাষা নির্বাচন করুন',
                'Accessibility Options': 'প্রবেশযোগ্যতা বিকল্পসমূহ',
                'High Contrast': 'উচ্চ কনট্রাস্ট',
                'Reduce Motion': 'গতি হ্রাস করুন',
                'Keyboard Navigation': 'কিবোর্ড নেভিগেশন',
                'Screen Reader Support': 'স্ক্রিন রিডার সাপোর্ট',
                'Smart Agriculture Dashboard': 'স্মার্ট কৃষি ড্যাশবোর্ড',
                'Marketplace': 'বাজার',
                'Weather & Soil': 'আবহাওয়া ও মাটি',
                'Knowledge Hub': 'জ্ঞান কেন্দ্র',
                'Farm Efficiency': 'খামার দক্ষতা',
                'Water Usage': 'পানির ব্যবহার',
                'Soil Health Index': 'মাটির স্বাস্থ্য সূচক',
                'Yield Forecast': 'ফসলের পূর্বাভাস'
            }
        };
        
        return translations[this.currentLanguage] || translations['en'];
    }

    t(key) {
        return this.translations[key] || key;
    }

    /**
     * Inclusive Design for Elderly Farmers
     */
    setupInclusiveDesign() {
        this.setupElderlyFriendlyFeatures();
        this.setupVoiceCommands();
        this.setupSimpleNavigation();
        this.setupLargeTouchTargets();
    }

    setupElderlyFriendlyFeatures() {
        // Add elderly-friendly styles
        const style = document.createElement('style');
        style.textContent = `
            .elderly-friendly {
                --base-font-size: 18px;
                --base-spacing: 1.5rem;
                --button-min-height: 48px;
                --button-min-width: 120px;
            }
            
            .elderly-friendly body {
                font-size: var(--base-font-size);
                line-height: 1.6;
                letter-spacing: 0.5px;
            }
            
            .elderly-friendly button,
            .elderly-friendly input,
            .elderly-friendly select,
            .elderly-friendly a {
                min-height: var(--button-min-height);
                min-width: var(--button-min-width);
                font-size: 1.1em;
                padding: var(--base-spacing);
                border-radius: 8px;
                transition: all 0.3s ease;
            }
            
            .elderly-friendly .btn {
                font-weight: 600;
                text-transform: none;
                letter-spacing: normal;
            }
            
            .elderly-friendly .form-control,
            .elderly-friendly .form-select {
                font-size: 1.2em;
                padding: 1rem;
                border-width: 2px;
            }
            
            .elderly-friendly .card {
                border-radius: 12px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            }
            
            .elderly-friendly .nav-link,
            .elderly-friendly .dropdown-item {
                padding: 1rem 1.5rem;
                font-size: 1.1em;
                border-radius: 8px;
                margin: 0.25rem 0;
            }
            
            .elderly-friendly .alert {
                padding: 1.5rem;
                font-size: 1.1em;
                border-radius: 8px;
            }
            
            .elderly-friendly .breadcrumb {
                font-size: 1.1em;
                padding: 1rem;
            }
            
            .elderly-friendly .modal-dialog {
                max-width: 90vw;
                margin: 2rem auto;
            }
            
            .elderly-friendly .modal-content {
                border-radius: 12px;
                padding: 2rem;
            }
            
            .elderly-friendly .table {
                font-size: 1.1em;
            }
            
            .elderly-friendly .table th,
            .elderly-friendly .table td {
                padding: 1rem;
            }
            
            .elderly-friendly .pagination {
                font-size: 1.2em;
            }
            
            .elderly-friendly .page-link {
                padding: 1rem 1.5rem;
                min-width: 48px;
                text-align: center;
            }
            
            /* High contrast focus indicators */
            .elderly-friendly *:focus {
                outline: 4px solid #ffff00 !important;
                outline-offset: 3px !important;
                background-color: #000 !important;
                color: #fff !important;
            }
        `;
        document.head.appendChild(style);
        
        // Check user preference or age
        this.detectElderlyUser();
    }

    detectElderlyUser() {
        // Simple heuristic - can be enhanced with user preferences
        const isElderly = this.checkForElderlyFeatures();
        if (isElderly) {
            this.enableElderlyMode();
        }
    }

    checkForElderlyFeatures() {
        // Check for enlarged text, reduced motion, etc.
        const hasLargeText = window.devicePixelRatio < 1;
        const prefersReducedMotion = window.matchMedia && 
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        return hasLargeText || prefersReducedMotion;
    }

    enableElderlyMode() {
        document.body.classList.add('elderly-friendly');
        this.accessibilitySettings.elderlyMode = true;
        this.saveAccessibilitySettings();
        
        this.announce(this.t('Elderly-friendly mode enabled'));
    }

    setupLargeTouchTargets() {
        // Ensure all interactive elements have adequate touch targets
        const style = document.createElement('style');
        style.textContent = `
            @media (max-width: 768px) {
                button,
                .btn,
                .nav-link,
                .dropdown-item,
                .pagination .page-link {
                    min-height: 48px !important;
                    min-width: 48px !important;
                    padding: 12px 16px !important;
                }
                
                .form-control,
                .form-select {
                    padding: 16px 12px !important;
                    font-size: 18px !important;
                }
                
                .checkbox,
                .radio {
                    transform: scale(1.2);
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Keyboard Navigation
     */
    setupKeyboardNavigation() {
        // Add keyboard shortcuts info
        this.createKeyboardShortcutsHelp();
        
        // Setup arrow key navigation for menus
        this.setupArrowKeyNavigation();
        
        // Setup tab order optimization
        this.optimizeTabOrder();
    }

    createKeyboardShortcutsHelp() {
        const shortcuts = [
            { key: 'Alt + 1', action: this.t('Smart Agriculture Dashboard') },
            { key: 'Alt + 2', action: this.t('Marketplace') },
            { key: 'Alt + 3', action: this.t('Weather & Soil') },
            { key: 'Alt + 4', action: this.t('Knowledge Hub') },
            { key: 'Alt + A', action: this.t('Accessibility Options') },
            { key: 'Escape', action: this.t('Close modal or dropdown') }
        ];
        
        const shortcutsDiv = document.createElement('div');
        shortcutsDiv.className = 'keyboard-shortcuts-help sr-only';
        shortcutsDiv.innerHTML = `
            <h3>${this.t('Keyboard Shortcuts')}</h3>
            <ul>
                ${shortcuts.map(shortcut => 
                    `<li><kbd>${shortcut.key}</kbd> - ${shortcut.action}</li>`
                ).join('')}
            </ul>
        `;
        document.body.appendChild(shortcutsDiv);
    }

    setupArrowKeyNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.altKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        window.location.href = '/smart-agriculture';
                        break;
                    case '2':
                        e.preventDefault();
                        window.location.href = '/marketplace';
                        break;
                    case '3':
                        e.preventDefault();
                        window.location.href = '/weather-soil';
                        break;
                    case '4':
                        e.preventDefault();
                        window.location.href = '/knowledge-hub';
                        break;
                    case 'a':
                        e.preventDefault();
                        this.showAccessibilityPanel();
                        break;
                }
            }
        });
    }

    optimizeTabOrder() {
        // Ensure logical tab order
        const focusableElements = document.querySelectorAll(
            'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        focusableElements.forEach((element, index) => {
            element.setAttribute('tabindex', index + 1);
        });
    }

    /**
     * Screen Reader Support
     */
    setupScreenReaderSupport() {
        // Add ARIA labels and descriptions
        this.enhanceSemanticMarkup();
        
        // Setup landmark roles
        this.addLandmarkRoles();
        
        // Add table headers and descriptions
        this.enhanceTables();
    }

    enhanceSemanticMarkup() {
        // Add labels to form elements
        document.querySelectorAll('input:not([id])').forEach((input, index) => {
            input.id = `input-${index}`;
        });
        
        document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])').forEach(input => {
            const label = input.closest('label') || 
                         document.querySelector(`label[for="${input.id}"]`);
            if (label) {
                input.setAttribute('aria-labelledby', label.id || `label-${input.id}`);
            }
        });
    }

    addLandmarkRoles() {
        const header = document.querySelector('header') || document.body.firstElementChild;
        if (header && !header.getAttribute('role')) {
            header.setAttribute('role', 'banner');
        }
        
        const nav = document.querySelector('nav') || document.querySelector('.navbar');
        if (nav && !nav.getAttribute('role')) {
            nav.setAttribute('role', 'navigation');
            nav.setAttribute('aria-label', 'Main navigation');
        }
        
        const main = document.querySelector('main') || document.querySelector('#main-content');
        if (main && !main.getAttribute('role')) {
            main.setAttribute('role', 'main');
        }
        
        const footer = document.querySelector('footer');
        if (footer && !footer.getAttribute('role')) {
            footer.setAttribute('role', 'contentinfo');
        }
    }

    enhanceTables() {
        document.querySelectorAll('table').forEach(table => {
            if (!table.getAttribute('summary')) {
                const caption = table.querySelector('caption');
                if (caption) {
                    table.setAttribute('summary', caption.textContent);
                }
            }
            
            table.querySelectorAll('th').forEach(th => {
                if (!th.getAttribute('scope')) {
                    if (th.parentElement.tagName === 'THEAD') {
                        th.setAttribute('scope', 'col');
                    } else {
                        th.setAttribute('scope', 'row');
                    }
                }
            });
        });
    }

    /**
     * Helper Methods
     */
    addToAccessibilityPanel(element) {
        let panel = document.getElementById('accessibility-panel');
        if (!panel) {
            panel = this.createAccessibilityPanel();
        }
        
        const controlsSection = panel.querySelector('.controls-section');
        if (controlsSection) {
            controlsSection.appendChild(element);
        }
    }

    createAccessibilityPanel() {
        const panel = document.createElement('div');
        panel.id = 'accessibility-panel';
        panel.className = 'accessibility-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-labelledby', 'accessibility-title');
        panel.innerHTML = `
            <div class="accessibility-content">
                <h2 id="accessibility-title">${this.t('Accessibility Options')}</h2>
                <div class="controls-section"></div>
                <button onclick="window.accessibilityManager.closeAccessibilityPanel()" 
                        class="btn btn-primary">${this.t('Close')}</button>
            </div>
        `;
        
        // Add panel styles
        const style = document.createElement('style');
        style.textContent = `
            .accessibility-panel {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 2rem;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.2);
                z-index: 10000;
                max-width: 90vw;
                max-height: 90vh;
                overflow-y: auto;
            }
            
            .sr-only {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0, 0, 0, 0);
                white-space: nowrap;
                border: 0;
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(panel);
        return panel;
    }

    showAccessibilityPanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.style.display = 'block';
            panel.focus();
            this.announce(this.t('Accessibility options panel opened'));
        }
    }

    closeAccessibilityPanel() {
        const panel = document.getElementById('accessibility-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    handleEscapeKey(e) {
        // Close modals, dropdowns, accessibility panel
        this.closeAccessibilityPanel();
        
        // Trigger escape on modals
        const modal = document.querySelector('.modal.show');
        if (modal) {
            const closeBtn = modal.querySelector('.btn-close, [data-bs-dismiss="modal"]');
            if (closeBtn) {
                closeBtn.click();
            }
        }
    }

    loadAccessibilitySettings() {
        const saved = localStorage.getItem('agrigenius-accessibility');
        return saved ? JSON.parse(saved) : {
            fontSize: 1,
            highContrast: false,
            reducedMotion: false,
            elderlyMode: false
        };
    }

    saveAccessibilitySettings() {
        localStorage.setItem('agrigenius-accessibility', JSON.stringify(this.accessibilitySettings));
    }
}

// Initialize accessibility and localization
document.addEventListener('DOMContentLoaded', () => {
    window.accessibilityManager = new AccessibilityLocalizationManager();
    
    // Add performance monitoring for accessibility features
    if ('performance' in window && 'mark' in performance) {
        performance.mark('accessibility-start');
        setTimeout(() => {
            performance.mark('accessibility-end');
            performance.measure('accessibility-init', 'accessibility-start', 'accessibility-end');
        }, 100);
    }
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityLocalizationManager;
}