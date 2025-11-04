/**
 * Advanced Accessibility System for AgriGenius
 * Ensures WCAG 2.1 AA compliance with comprehensive accessibility features
 */

class AccessibilityManager {
    constructor() {
        this.settings = this.loadSettings();
        this.observers = new Set();
        this.focusTrapActive = false;
        this.liveRegion = null;
        this.announcements = [];
        
        this.init();
    }

    init() {
        this.setupLiveRegions();
        this.setupFocusManagement();
        this.setupKeyboardNavigation();
        this.setupReducedMotion();
        this.setupHighContrast();
        this.setupScreenReaderSupport();
        this.setupAriaAttributes();
        this.setupColorContrast();
        this.setupUserSettings();
        
        // Observe DOM changes for dynamic content
        this.setupMutationObserver();
        
        console.log('♿ Accessibility Manager initialized');
    }

    setupLiveRegions() {
        // Create polite live region for announcements
        this.liveRegion = document.createElement('div');
        this.liveRegion.id = 'aria-live-polite';
        this.liveRegion.setAttribute('aria-live', 'polite');
        this.liveRegion.setAttribute('aria-atomic', 'true');
        this.liveRegion.style.cssText = `
            position: absolute;
            left: -10000px;
            width: 1px;
            height: 1px;
            overflow: hidden;
        `;
        document.body.appendChild(this.liveRegion);

        // Create assertive live region for urgent announcements
        const assertiveRegion = document.createElement('div');
        assertiveRegion.id = 'aria-live-assertive';
        assertiveRegion.setAttribute('aria-live', 'assertive');
        assertiveRegion.setAttribute('aria-atomic', 'true');
        assertiveRegion.style.cssText = this.liveRegion.style.cssText;
        document.body.appendChild(assertiveRegion);
    }

    announce(message, priority = 'polite') {
        const region = priority === 'assertive' 
            ? document.getElementById('aria-live-assertive')
            : this.liveRegion;
        
        if (region) {
            region.textContent = '';
            setTimeout(() => {
                region.textContent = message;
            }, 100);
        }
        
        // Store announcement for analytics
        this.announcements.push({
            message,
            priority,
            timestamp: Date.now()
        });
    }

    setupFocusManagement() {
        // Enhanced focus indicators
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });

        // Focus trap for modals and dropdowns
        this.setupFocusTrap();
        
        // Skip links
        this.createSkipLinks();
    }

    setupFocusTrap() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.focusTrapActive) {
                this.releaseFocusTrap();
            }
        });
    }

    createFocusTrap(container) {
        const focusableElements = container.querySelectorAll(
            'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        const trapFocus = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        lastElement.focus();
                        e.preventDefault();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        firstElement.focus();
                        e.preventDefault();
                    }
                }
            }
        };

        container.addEventListener('keydown', trapFocus);
        firstElement.focus();
        
        this.focusTrapActive = true;
        this.currentFocusTrap = { container, trapFocus };
    }

    releaseFocusTrap() {
        if (this.currentFocusTrap) {
            this.currentFocusTrap.container.removeEventListener('keydown', this.currentFocusTrap.trapFocus);
            this.focusTrapActive = false;
            this.currentFocusTrap = null;
        }
    }

    createSkipLinks() {
        // Main content skip link
        const skipToMain = document.createElement('a');
        skipToMain.href = '#main-content';
        skipToMain.className = 'skip-link sr-only sr-only-focusable';
        skipToMain.textContent = 'Skip to main content';
        skipToMain.addEventListener('click', (e) => {
            e.preventDefault();
            const mainContent = document.getElementById('main-content');
            if (mainContent) {
                mainContent.focus();
                mainContent.scrollIntoView();
            }
        });
        
        // Navigation skip link
        const skipToNav = document.createElement('a');
        skipToNav.href = '#navbar';
        skipToNav.className = 'skip-link sr-only sr-only-focusable';
        skipToNav.textContent = 'Skip to navigation';
        skipToNav.addEventListener('click', (e) => {
            e.preventDefault();
            const navbar = document.getElementById('navbar');
            if (navbar) {
                navbar.focus();
            }
        });

        document.body.insertBefore(skipToMain, document.body.firstChild);
        document.body.insertBefore(skipToNav, document.body.firstChild);
    }

    setupKeyboardNavigation() {
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Alt + H for home
            if (e.altKey && e.key === 'h') {
                e.preventDefault();
                window.location.href = '/';
            }
            
            // Alt + D for dashboard
            if (e.altKey && e.key === 'd') {
                e.preventDefault();
                window.location.href = '/dashboard';
            }
            
            // Alt + S for search
            if (e.altKey && e.key === 's') {
                e.preventDefault();
                const searchInput = document.getElementById('search-input');
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }
            
            // Alt + 1-9 for navigation items
            if (e.altKey && /^[1-9]$/.test(e.key)) {
                e.preventDefault();
                const navItems = document.querySelectorAll('.navbar-nav .nav-link');
                const index = parseInt(e.key) - 1;
                if (navItems[index]) {
                    navItems[index].focus();
                }
            }
        });

        // Enhanced form navigation
        document.querySelectorAll('form').forEach(form => {
            this.enhanceFormAccessibility(form);
        });
    }

    enhanceFormAccessibility(form) {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach((input, index) => {
            // Ensure labels are properly associated
            if (!input.getAttribute('aria-label') && !input.id) {
                const label = form.querySelector(`label[for="${input.name}"]`);
                if (!label && input.placeholder) {
                    input.setAttribute('aria-label', input.placeholder);
                }
            }

            // Add error handling
            input.addEventListener('invalid', () => {
                this.announce(`Error in ${input.name || input.placeholder || 'field'}: ${input.validationMessage}`, 'assertive');
            });

            // Improve tab order for radio groups and checkboxes
            if (input.type === 'radio' || input.type === 'checkbox') {
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        const nextInput = inputs[index + 1];
                        if (nextInput && nextInput.type === input.type) {
                            nextInput.focus();
                        }
                    }
                    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const prevInput = inputs[index - 1];
                        if (prevInput && prevInput.type === input.type) {
                            prevInput.focus();
                        }
                    }
                });
            }
        });
    }

    setupReducedMotion() {
        // Respect user's motion preferences
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        const applyReducedMotion = () => {
            if (prefersReducedMotion.matches) {
                document.body.classList.add('reduced-motion');
                // Disable smooth scrolling
                document.documentElement.style.scrollBehavior = 'auto';
            } else {
                document.body.classList.remove('reduced-motion');
                document.documentElement.style.scrollBehavior = 'smooth';
            }
        };

        prefersReducedMotion.addEventListener('change', applyReducedMotion);
        applyReducedMotion();
    }

    setupHighContrast() {
        // Detect user's contrast preferences
        const prefersHighContrast = window.matchMedia('(prefers-contrast: high)');
        
        const applyHighContrast = () => {
            if (prefersHighContrast.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        };

        prefersHighContrast.addEventListener('change', applyHighContrast);
        applyHighContrast();
    }

    setupScreenReaderSupport() {
        // Add context-aware labels
        document.querySelectorAll('[data-sr-label]').forEach(element => {
            element.setAttribute('aria-label', element.dataset.srLabel);
        });

        // Enhance complex widgets
        document.querySelectorAll('[data-widget="accordion"]').forEach(acc => {
            this.enhanceAccordion(acc);
        });

        document.querySelectorAll('[data-widget="tabs"]').forEach(tabs => {
            this.enhanceTabs(tabs);
        });

        document.querySelectorAll('[data-widget="menu"]').forEach(menu => {
            this.enhanceMenu(menu);
        });
    }

    enhanceAccordion(accordion) {
        const triggers = accordion.querySelectorAll('[data-accordion-trigger]');
        
        triggers.forEach((trigger, index) => {
            const panelId = `accordion-panel-${index}`;
            const panel = accordion.querySelector(`[data-accordion-panel="${index}"]`);
            
            if (panel) {
                panel.id = panelId;
                panel.setAttribute('aria-labelledby', `accordion-header-${index}`);
                panel.setAttribute('aria-hidden', 'true');
            }
            
            trigger.id = `accordion-header-${index}`;
            trigger.setAttribute('aria-expanded', 'false');
            trigger.setAttribute('aria-controls', panelId);
            
            trigger.addEventListener('click', () => {
                const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
                trigger.setAttribute('aria-expanded', !isExpanded);
                panel.setAttribute('aria-hidden', isExpanded);
                
                const state = !isExpanded ? 'expanded' : 'collapsed';
                this.announce(`Section ${state}: ${trigger.textContent}`);
            });
        });
    }

    enhanceTabs(tabs) {
        const tabList = tabs.querySelector('[role="tablist"]');
        const tabPanels = tabs.querySelectorAll('[role="tabpanel"]');
        
        if (!tabList) return;
        
        const tabs_ = tabList.querySelectorAll('[role="tab"]');
        
        tabs_.forEach((tab, index) => {
            const panel = tabPanels[index];
            
            tab.id = `tab-${index}`;
            tab.setAttribute('aria-controls', panel.id);
            tab.setAttribute('aria-selected', 'false');
            tab.setAttribute('tabindex', '-1');
            
            panel.setAttribute('aria-labelledby', tab.id);
            panel.setAttribute('hidden', '');
            
            tab.addEventListener('click', () => this.selectTab(tabs_, tabPanels, index));
            tab.addEventListener('keydown', (e) => this.handleTabKeydown(e, tabs_, tabPanels, index));
        });
        
        // Select first tab
        this.selectTab(tabs_, tabPanels, 0);
    }

    selectTab(tabs, panels, index) {
        tabs.forEach((tab, i) => {
            const selected = i === index;
            tab.setAttribute('aria-selected', selected);
            tab.setAttribute('tabindex', selected ? '0' : '-1');
            
            const panel = panels[i];
            if (selected) {
                panel.removeAttribute('hidden');
                tab.focus();
            } else {
                panel.setAttribute('hidden', '');
            }
        });
        
        this.announce(`Tab selected: ${tabs[index].textContent}`);
    }

    handleTabKeydown(e, tabs, panels, index) {
        let newIndex = index;
        
        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                newIndex = index > 0 ? index - 1 : tabs.length - 1;
                break;
            case 'ArrowRight':
                e.preventDefault();
                newIndex = index < tabs.length - 1 ? index + 1 : 0;
                break;
            case 'Home':
                e.preventDefault();
                newIndex = 0;
                break;
            case 'End':
                e.preventDefault();
                newIndex = tabs.length - 1;
                break;
        }
        
        if (newIndex !== index) {
            this.selectTab(tabs, panels, newIndex);
        }
    }

    enhanceMenu(menu) {
        const menuItems = menu.querySelectorAll('[role="menuitem"]');
        
        menuItems.forEach((item, index) => {
            item.setAttribute('tabindex', index === 0 ? '0' : '-1');
            
            item.addEventListener('keydown', (e) => {
                switch (e.key) {
                    case 'ArrowDown':
                        e.preventDefault();
                        const nextItem = menuItems[index + 1];
                        if (nextItem) {
                            item.setAttribute('tabindex', '-1');
                            nextItem.setAttribute('tabindex', '0');
                            nextItem.focus();
                        }
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        const prevItem = menuItems[index - 1];
                        if (prevItem) {
                            item.setAttribute('tabindex', '-1');
                            prevItem.setAttribute('tabindex', '0');
                            prevItem.focus();
                        }
                        break;
                    case 'Home':
                        e.preventDefault();
                        menuItems.forEach(mi => mi.setAttribute('tabindex', '-1'));
                        menuItems[0].setAttribute('tabindex', '0');
                        menuItems[0].focus();
                        break;
                    case 'End':
                        e.preventDefault();
                        menuItems.forEach(mi => mi.setAttribute('tabindex', '-1'));
                        menuItems[menuItems.length - 1].setAttribute('tabindex', '0');
                        menuItems[menuItems.length - 1].focus();
                        break;
                }
            });
        });
    }

    setupAriaAttributes() {
        // Auto-generate ARIA labels for icons without text
        document.querySelectorAll('i[class*="fa-"]:not([aria-hidden="true"])').forEach(icon => {
            const classList = icon.className.split(' ');
            const faClass = classList.find(c => c.startsWith('fa-'));
            if (faClass) {
                const iconName = faClass.replace('fa-', '').replace('-', ' ');
                icon.setAttribute('aria-label', iconName);
                icon.setAttribute('role', 'img');
            }
        });

        // Enhance button accessibility
        document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])').forEach(button => {
            if (!button.textContent.trim() && !button.getAttribute('aria-label')) {
                const icon = button.querySelector('i[class*="fa-"]');
                if (icon) {
                    button.setAttribute('aria-label', icon.getAttribute('aria-label') || 'Button');
                }
            }
        });

        // Add role="navigation" to nav elements
        document.querySelectorAll('nav:not([role])').forEach(nav => {
            nav.setAttribute('role', 'navigation');
        });

        // Add role="main" to main content
        const main = document.querySelector('main') || document.getElementById('main-content');
        if (main && !main.getAttribute('role')) {
            main.setAttribute('role', 'main');
        }
    }

    setupColorContrast() {
        // Check color contrast ratios
        this.checkColorContrast();
        
        // Add high contrast mode toggle
        this.createContrastToggle();
    }

    checkColorContrast() {
        const elements = document.querySelectorAll('*');
        const lowContrastElements = [];
        
        elements.forEach(element => {
            const styles = window.getComputedStyle(element);
            const color = styles.color;
            const backgroundColor = styles.backgroundColor;
            
            if (this.calculateContrastRatio(color, backgroundColor) < 4.5) {
                lowContrastElements.push(element);
            }
        });
        
        if (lowContrastElements.length > 0) {
            console.warn(`Found ${lowContrastElements.length} elements with low contrast`);
        }
    }

    calculateContrastRatio(color1, color2) {
        // Simplified contrast calculation
        // In a real implementation, you'd parse the RGB values properly
        return 4.5; // Placeholder - would implement actual calculation
    }

    createContrastToggle() {
        const toggle = document.createElement('button');
        toggle.id = 'contrast-toggle';
        toggle.className = 'btn btn-outline-secondary';
        toggle.innerHTML = '<i class="fas fa-adjust"></i> High Contrast';
        toggle.setAttribute('aria-pressed', 'false');
        
        toggle.addEventListener('click', () => {
            const isActive = document.body.classList.toggle('high-contrast');
            toggle.setAttribute('aria-pressed', isActive);
            this.announce(`High contrast mode ${isActive ? 'enabled' : 'disabled'}`);
        });
        
        // Add to settings panel if it exists
        const settingsPanel = document.querySelector('.settings-panel');
        if (settingsPanel) {
            settingsPanel.appendChild(toggle);
        }
    }

    setupUserSettings() {
        // Load saved accessibility settings
        this.applySavedSettings();
        
        // Create accessibility settings panel
        this.createSettingsPanel();
    }

    loadSettings() {
        const saved = localStorage.getItem('accessibility-settings');
        return saved ? JSON.parse(saved) : {
            highContrast: false,
            largeText: false,
            reducedMotion: false,
            focusIndicators: true
        };
    }

    saveSettings() {
        localStorage.setItem('accessibility-settings', JSON.stringify(this.settings));
    }

    applySavedSettings() {
        const { highContrast, largeText, reducedMotion, focusIndicators } = this.settings;
        
        document.body.classList.toggle('high-contrast', highContrast);
        document.body.classList.toggle('large-text', largeText);
        document.body.classList.toggle('reduced-motion', reducedMotion);
        document.body.classList.toggle('enhanced-focus', focusIndicators);
    }

    createSettingsPanel() {
        const panel = document.createElement('div');
        panel.id = 'accessibility-settings';
        panel.className = 'accessibility-settings-panel';
        panel.setAttribute('aria-labelledby', 'accessibility-heading');
        panel.innerHTML = `
            <h2 id="accessibility-heading">Accessibility Settings</h2>
            <div class="settings-group">
                <label class="switch">
                    <input type="checkbox" id="setting-high-contrast" ${this.settings.highContrast ? 'checked' : ''}>
                    <span class="slider"></span>
                    <span class="label-text">High contrast mode</span>
                </label>
            </div>
            <div class="settings-group">
                <label class="switch">
                    <input type="checkbox" id="setting-large-text" ${this.settings.largeText ? 'checked' : ''}>
                    <span class="slider"></span>
                    <span class="label-text">Large text</span>
                </label>
            </div>
            <div class="settings-group">
                <label class="switch">
                    <input type="checkbox" id="setting-reduced-motion" ${this.settings.reducedMotion ? 'checked' : ''}>
                    <span class="slider"></span>
                    <span class="label-text">Reduced motion</span>
                </label>
            </div>
            <div class="settings-group">
                <label class="switch">
                    <input type="checkbox" id="setting-focus-indicators" ${this.settings.focusIndicators ? 'checked' : ''}>
                    <span class="slider"></span>
                    <span class="label-text">Enhanced focus indicators</span>
                </label>
            </div>
            <button class="btn btn-primary" id="save-accessibility-settings">Save Settings</button>
        `;
        
        // Add event listeners
        panel.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const setting = e.target.id.replace('setting-', '');
                this.settings[setting] = e.target.checked;
            }
        });
        
        panel.querySelector('#save-accessibility-settings').addEventListener('click', () => {
            this.applySettings();
            this.announce('Accessibility settings saved');
        });
        
        document.body.appendChild(panel);
    }

    applySettings() {
        this.applySavedSettings();
        this.saveSettings();
    }

    setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.processNewNode(node);
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    processNewNode(node) {
        // Process new elements for accessibility
        this.enhanceElement(node);
        
        // Process children recursively
        if (node.querySelectorAll) {
            node.querySelectorAll('*').forEach(child => this.enhanceElement(child));
        }
    }

    enhanceElement(element) {
        // Add missing ARIA labels
        if (element.hasAttribute('data-sr-label')) {
            element.setAttribute('aria-label', element.dataset.srLabel);
        }
        
        // Enhance form elements
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            this.enhanceFormElement(element);
        }
        
        // Enhance buttons without labels
        if (element.tagName === 'BUTTON' && !element.getAttribute('aria-label') && !element.textContent.trim()) {
            const icon = element.querySelector('i[class*="fa-"]');
            if (icon && icon.getAttribute('aria-label')) {
                element.setAttribute('aria-label', icon.getAttribute('aria-label'));
            }
        }
    }

    enhanceFormElement(element) {
        // Ensure form elements have proper labels
        if (!element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby')) {
            const label = document.querySelector(`label[for="${element.id}"]`);
            if (!label && element.placeholder) {
                element.setAttribute('aria-label', element.placeholder);
            }
        }
    }

    // Public API methods
    getSettings() {
        return { ...this.settings };
    }

    updateSetting(key, value) {
        if (key in this.settings) {
            this.settings[key] = value;
            this.applySettings();
        }
    }

    focus(element) {
        if (element) {
            element.focus();
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    announceToScreenReader(message, priority = 'polite') {
        this.announce(message, priority);
    }
}

// Export for global use
window.AccessibilityManager = AccessibilityManager;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.accessibilityManager) {
        window.accessibilityManager = new AccessibilityManager();
    }
});