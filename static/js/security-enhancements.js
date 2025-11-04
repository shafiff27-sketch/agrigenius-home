/**
 * AgriGenius Security & Data Integrity Enhancement Module
 * Advanced security features including HTTPS enforcement, form validation, and role-based access
 */

class SecurityManager {
    constructor() {
        this.currentUser = null;
        this.userRole = 'guest';
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
        this.failedAttempts = new Map();
        this.blockedIPs = new Set();
        this.securityHeaders = {
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
        };
        this.init();
    }

    init() {
        this.setupSecurityHeaders();
        this.enforceHTTPS();
        this.setupFormValidation();
        this.setupRoleBasedAccess();
        this.setupSessionManagement();
        this.setupBotDetection();
        this.monitorSecurity();
        console.log('🔐 Security Manager Initialized');
    }

    setupSecurityHeaders() {
        // Add security headers to all requests
        this.addSecurityHeadersToDocument();
        
        // Monitor for CSP violations
        if ('security' in window) {
            window.security.addEventListener('securitypolicyviolation', (e) => {
                this.logSecurityViolation('CSP Violation', {
                    violatedDirective: e.violatedDirective,
                    blockedURI: e.blockedURI,
                    sourceFile: e.sourceFile,
                    lineNumber: e.lineNumber
                });
            });
        }
    }

    addSecurityHeadersToDocument() {
        // Inject CSP and other security headers
        const securityMeta = document.createElement('meta');
        securityMeta.httpEquiv = 'Content-Security-Policy';
        securityMeta.content = `
            default-src 'self';
            script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://cdn.jsdelivr.net;
            style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com;
            img-src 'self' data: https:;
            font-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com;
            connect-src 'self' https:;
            frame-src 'none';
            object-src 'none';
            base-uri 'self';
            form-action 'self';
            upgrade-insecure-requests;
        `;
        document.head.appendChild(securityMeta);

        // Add HSTS hint
        const hstsMeta = document.createElement('meta');
        hstsMeta.httpEquiv = 'Strict-Transport-Security';
        hstsMeta.content = 'max-age=31536000; includeSubDomains; preload';
        document.head.appendChild(hstsMeta);
    }

    enforceHTTPS() {
        // Force HTTPS in production
        if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
            window.location.replace('https:' + window.location.href.substring(window.location.protocol.length));
        }

        // Monitor for mixed content
        window.addEventListener('load', () => {
            this.checkMixedContent();
        });
    }

    checkMixedContent() {
        // Check for HTTP resources on HTTPS page
        const resources = document.querySelectorAll('script[src], link[href], img[src], iframe[src]');
        resources.forEach(resource => {
            const url = resource.src || resource.href;
            if (url && url.startsWith('http:')) {
                this.logSecurityViolation('Mixed Content', {
                    url: url,
                    element: resource.tagName
                });
            }
        });
    }

    setupFormValidation() {
        this.createAdvancedFormValidator();
        this.setupRealTimeValidation();
        this.enableCSRFProtection();
        this.setupInputSanitization();
    }

    createAdvancedFormValidator() {
        const validator = {
            // Email validation with stricter rules
            validateEmail: (email) => {
                const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                return emailRegex.test(email);
            },

            // Phone number validation for Bangladesh
            validatePhone: (phone) => {
                const bangladeshPhoneRegex = /^(\+8801|01)[3-9]\d{8}$/;
                return bangladeshPhoneRegex.test(phone.replace(/\s+/g, ''));
            },

            // National ID validation
            validateNationalID: (nid) => {
                const nidRegex = /^\d{10}|\d{13}|\d{17}|\d{19}$/;
                return nidRegex.test(nid);
            },

            // Strong password validation
            validatePassword: (password) => {
                const minLength = 8;
                const hasUpperCase = /[A-Z]/.test(password);
                const hasLowerCase = /[a-z]/.test(password);
                const hasNumbers = /\d/.test(password);
                const hasNonalphas = /\W/.test(password);
                
                const errors = [];
                if (password.length < minLength) {
                    errors.push(`Password must be at least ${minLength} characters long`);
                }
                if (!hasUpperCase) {
                    errors.push('Password must contain at least one uppercase letter');
                }
                if (!hasLowerCase) {
                    errors.push('Password must contain at least one lowercase letter');
                }
                if (!hasNumbers) {
                    errors.push('Password must contain at least one number');
                }
                if (!hasNonalphas) {
                    errors.push('Password must contain at least one special character');
                }

                return {
                    isValid: errors.length === 0,
                    errors: errors,
                    score: this.calculatePasswordScore(password)
                };
            },

            // File validation for security
            validateFile: (file, allowedTypes, maxSize) => {
                const errors = [];
                const extension = file.name.split('.').pop().toLowerCase();
                
                if (!allowedTypes.includes(extension)) {
                    errors.push(`File type .${extension} is not allowed`);
                }
                
                if (file.size > maxSize) {
                    errors.push(`File size exceeds maximum limit of ${this.formatFileSize(maxSize)}`);
                }

                // Check for malicious file signatures
                if (this.isMaliciousFile(file)) {
                    errors.push('File appears to be malicious');
                }

                return {
                    isValid: errors.length === 0,
                    errors: errors
                };
            },

            // SQL injection prevention
            sanitizeSQLInput: (input) => {
                const sqlPatterns = [
                    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
                    /(\b(UNION|OR|AND)\b\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?)/gi,
                    /(--|\/\*|\*\/|;)/g
                ];

                let sanitized = input;
                sqlPatterns.forEach(pattern => {
                    sanitized = sanitized.replace(pattern, '');
                });

                return sanitized;
            },

            // XSS prevention
            sanitizeHTML: (input) => {
                const allowedTags = ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li'];
                const allowedAttributes = [];
                
                // Simple HTML escape
                const div = document.createElement('div');
                div.textContent = input;
                return div.innerHTML;
            }
        };

        // Make validator globally available
        window.formValidator = validator;
    }

    calculatePasswordScore(password) {
        let score = 0;
        
        // Length score
        score += Math.min(password.length * 2, 30);
        
        // Character variety score
        if (/[a-z]/.test(password)) score += 10;
        if (/[A-Z]/.test(password)) score += 10;
        if (/[0-9]/.test(password)) score += 10;
        if (/[^a-zA-Z0-9]/.test(password)) score += 10;
        
        // Penalize common patterns
        if (/(.)\1{2,}/.test(password)) score -= 15; // Repeated characters
        if (/123|234|345|456|567|678|789/.test(password)) score -= 15; // Sequential numbers
        if (/abc|bcd|cde|def|efg|fgh/.test(password)) score -= 15; // Sequential letters
        
        return Math.max(0, Math.min(100, score));
    }

    isMaliciousFile(file) {
        // Simple malicious file detection
        const maliciousPatterns = [
            /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.com$/i, /\.pif$/i,
            /\.scr$/i, /\.vbs$/i, /\.js$/i, /\.jar$/i, /\.php$/i
        ];

        return maliciousPatterns.some(pattern => pattern.test(file.name));
    }

    setupRealTimeValidation() {
        // Add real-time validation to forms
        document.addEventListener('input', (e) => {
            const field = e.target;
            if (field.matches('input, textarea, select')) {
                this.validateField(field);
            }
        });

        // Add validation styles
        this.injectValidationStyles();
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldType = field.type || field.tagName.toLowerCase();
        let isValid = true;
        let message = '';

        // Remove existing validation classes
        field.classList.remove('is-valid', 'is-invalid');

        // Validate based on field type and attributes
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'This field is required';
        } else if (fieldType === 'email' && value) {
            isValid = window.formValidator.validateEmail(value);
            if (!isValid) message = 'Please enter a valid email address';
        } else if (field.dataset.phone && value) {
            isValid = window.formValidator.validatePhone(value);
            if (!isValid) message = 'Please enter a valid Bangladesh phone number';
        } else if (field.dataset.nid && value) {
            isValid = window.formValidator.validateNationalID(value);
            if (!isValid) message = 'Please enter a valid National ID';
        } else if (field.type === 'password' && value) {
            const validation = window.formValidator.validatePassword(value);
            isValid = validation.isValid;
            if (!isValid) message = validation.errors[0];
        }

        // Add appropriate class
        if (value) { // Only validate non-empty fields
            field.classList.add(isValid ? 'is-valid' : 'is-invalid');
            
            // Show/hide validation message
            let feedback = field.parentNode.querySelector('.invalid-feedback');
            if (!isValid && !feedback) {
                feedback = document.createElement('div');
                feedback.className = 'invalid-feedback';
                field.parentNode.appendChild(feedback);
            }
            if (feedback) {
                feedback.textContent = message;
                feedback.style.display = isValid ? 'none' : 'block';
            }
        }
    }

    injectValidationStyles() {
        const styles = `
            .is-valid {
                border-color: #28a745;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3e%3cpath fill='%2328a745' d='m2.3 6.73.94-.94 1.96 1.96 2.66-2.66.94.94-3.6 3.6z'/%3e%3c/svg%3e");
                background-repeat: no-repeat;
                background-position: right calc(0.375em + 0.1875rem) center;
                background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
            }
            
            .is-invalid {
                border-color: #dc3545;
                background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' width='12' height='12' fill='none' stroke='%23dc3545'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath d='m5.8 4.6 1.4 1.4M7.2 7.4 5.8 6'/%3e%3c/svg%3e");
                background-repeat: no-repeat;
                background-position: right calc(0.375em + 0.1875rem) center;
                background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
            }
            
            .invalid-feedback {
                display: none;
                width: 100%;
                margin-top: 0.25rem;
                font-size: 0.875em;
                color: #dc3545;
            }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    enableCSRFProtection() {
        // Add CSRF token to forms
        const csrfToken = this.generateCSRFToken();
        
        // Add token to meta tag for JavaScript access
        const metaTag = document.createElement('meta');
        metaTag.name = 'csrf-token';
        metaTag.content = csrfToken;
        document.head.appendChild(metaTag);

        // Add token to forms
        document.querySelectorAll('form').forEach(form => {
            if (!form.querySelector('input[name="csrf_token"]')) {
                const tokenInput = document.createElement('input');
                tokenInput.type = 'hidden';
                tokenInput.name = 'csrf_token';
                tokenInput.value = csrfToken;
                form.appendChild(tokenInput);
            }
        });
    }

    generateCSRFToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    setupInputSanitization() {
        // Sanitize all form inputs before submission
        document.addEventListener('submit', (e) => {
            const form = e.target;
            if (form.matches('form')) {
                this.sanitizeFormInputs(form);
            }
        });
    }

    sanitizeFormInputs(form) {
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            if (input.type !== 'hidden' && input.value) {
                // Sanitize based on input type
                if (input.type === 'text' || input.tagName === 'TEXTAREA') {
                    input.value = window.formValidator.sanitizeHTML(input.value);
                }
                // Add more sanitization rules as needed
            }
        });
    }

    setupRoleBasedAccess() {
        this.defineUserRoles();
        this.setupAccessControls();
        this.monitorAccessPermissions();
    }

    defineUserRoles() {
        this.userRoles = {
            'guest': {
                name: 'Guest',
                permissions: ['view_public_content'],
                restrictions: ['no_login_required']
            },
            'farmer': {
                name: 'Farmer',
                permissions: [
                    'view_own_profile',
                    'edit_own_profile',
                    'access_marketplace',
                    'use_ai_tools',
                    'apply_subsidies',
                    'join_community',
                    'post_articles'
                ],
                restrictions: ['limited_admin_access']
            },
            'expert': {
                name: 'Agricultural Expert',
                permissions: [
                    'view_own_profile',
                    'edit_own_profile',
                    'access_marketplace',
                    'use_ai_tools',
                    'apply_subsidies',
                    'join_community',
                    'post_articles',
                    'verify_articles',
                    'moderate_community',
                    'answer_questions'
                ],
                restrictions: ['no_system_config']
            },
            'admin': {
                name: 'Administrator',
                permissions: [
                    'view_own_profile',
                    'edit_own_profile',
                    'access_marketplace',
                    'use_ai_tools',
                    'apply_subsidies',
                    'join_community',
                    'post_articles',
                    'verify_articles',
                    'moderate_community',
                    'answer_questions',
                    'manage_users',
                    'manage_content',
                    'view_analytics',
                    'system_config'
                ],
                restrictions: []
            },
            'super_admin': {
                name: 'Super Administrator',
                permissions: ['*'], // All permissions
                restrictions: []
            }
        };
    }

    setupAccessControls() {
        // Check permissions before allowing actions
        window.hasPermission = (permission) => {
            return this.checkPermission(permission);
        };

        // Restrict UI elements based on permissions
        this.restrictUIElements();
    }

    checkPermission(permission) {
        const userPermissions = this.userRoles[this.userRole]?.permissions || [];
        return userPermissions.includes('*') || userPermissions.includes(permission);
    }

    restrictUIElements() {
        // Add data-permission attributes to elements
        document.querySelectorAll('[data-permission]').forEach(element => {
            const requiredPermission = element.dataset.permission;
            if (!this.checkPermission(requiredPermission)) {
                element.style.display = 'none';
            }
        });
    }

    monitorAccessPermissions() {
        // Log unauthorized access attempts
        document.addEventListener('click', (e) => {
            const element = e.target.closest('[data-permission]');
            if (element && !this.checkPermission(element.dataset.permission)) {
                this.logSecurityViolation('Unauthorized Access Attempt', {
                    permission: element.dataset.permission,
                    userRole: this.userRole,
                    element: element.tagName,
                    timestamp: new Date().toISOString()
                });
            }
        });
    }

    setupSessionManagement() {
        this.sessionData = {
            startTime: Date.now(),
            lastActivity: Date.now(),
            timeoutId: null
        };

        // Activity tracking
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                this.updateActivity();
            }, true);
        });

        // Session timeout
        this.resetSessionTimeout();
    }

    updateActivity() {
        this.sessionData.lastActivity = Date.now();
        this.resetSessionTimeout();
    }

    resetSessionTimeout() {
        if (this.sessionData.timeoutId) {
            clearTimeout(this.sessionData.timeoutId);
        }

        this.sessionData.timeoutId = setTimeout(() => {
            this.handleSessionTimeout();
        }, this.sessionTimeout);
    }

    handleSessionTimeout() {
        this.showSessionTimeoutWarning();
    }

    showSessionTimeoutWarning() {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Session Timeout Warning</h5>
                    </div>
                    <div class="modal-body">
                        <p>Your session will expire in 5 minutes due to inactivity.</p>
                        <p>Would you like to extend your session?</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" onclick="window.securityManager.logout()">
                            Logout
                        </button>
                        <button type="button" class="btn btn-primary" onclick="window.securityManager.extendSession()">
                            Extend Session
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();

        // Auto-logout after warning period
        setTimeout(() => {
            if (modal.parentNode) {
                this.logout();
            }
        }, 5 * 60 * 1000);
    }

    extendSession() {
        this.sessionData.startTime = Date.now();
        this.sessionData.lastActivity = Date.now();
        this.resetSessionTimeout();
        
        // Close modal
        const modal = document.querySelector('.modal.show');
        if (modal) {
            bootstrap.Modal.getInstance(modal)?.hide();
        }
    }

    logout() {
        // Clear session data
        this.currentUser = null;
        this.userRole = 'guest';
        
        // Clear session storage
        sessionStorage.clear();
        
        // Redirect to login
        window.location.href = '/login';
    }

    setupBotDetection() {
        this.botIndicators = {
            pageLoadTime: Date.now(),
            clickPatterns: [],
            formSubmissions: 0,
            scrollPatterns: [],
            requestIntervals: []
        };

        this.detectBotBehavior();
    }

    detectBotBehavior() {
        // Detect rapid form submissions
        document.addEventListener('submit', (e) => {
            const now = Date.now();
            const timeSinceLastSubmission = now - (this.botIndicators.lastSubmission || 0);
            
            if (timeSinceLastSubmission < 1000) { // Less than 1 second
                this.flagAsPotentialBot('Rapid form submissions');
            }
            
            this.botIndicators.lastSubmission = now;
            this.botIndicators.formSubmissions++;
        });

        // Detect unusual click patterns
        document.addEventListener('click', (e) => {
            const now = Date.now();
            this.botIndicators.clickPatterns.push(now);
            
            // Check for clicking patterns
            if (this.botIndicators.clickPatterns.length > 10) {
                const recentClicks = this.botIndicators.clickPatterns.slice(-10);
                const intervals = [];
                
                for (let i = 1; i < recentClicks.length; i++) {
                    intervals.push(recentClicks[i] - recentClicks[i-1]);
                }
                
                const averageInterval = intervals.reduce((a, b) => a + b) / intervals.length;
                if (averageInterval < 100) { // Less than 100ms average
                    this.flagAsPotentialBot('Suspicious click patterns');
                }
            }
            
            // Keep only last 20 clicks
            if (this.botIndicators.clickPatterns.length > 20) {
                this.botIndicators.clickPatterns = this.botIndicators.clickPatterns.slice(-20);
            }
        });

        // Detect headless browser
        this.detectHeadlessBrowser();
    }

    detectHeadlessBrowser() {
        // Check for headless browser indicators
        const indicators = [
            !window.navigator.webdriver && !('phantom' in window),
            typeof window._phantom === 'undefined' && typeof window.callPhantom === 'undefined',
            typeof window.outerHeight === 'undefined' || window.outerHeight === 0,
            typeof window.outerWidth === 'undefined' || window.outerWidth === 0
        ];

        if (indicators.filter(Boolean).length > 2) {
            this.flagAsPotentialBot('Headless browser detected');
        }
    }

    flagAsPotentialBot(reason) {
        const userAgent = navigator.userAgent;
        const ip = 'unknown'; // Would be obtained from server
        
        this.logSecurityViolation('Potential Bot Activity', {
            reason: reason,
            userAgent: userAgent,
            ip: ip,
            timestamp: new Date().toISOString(),
            indicators: this.botIndicators
        });

        // Implement rate limiting
        this.implementRateLimiting(userAgent);
    }

    implementRateLimiting(identifier) {
        const now = Date.now();
        const windowTime = 60000; // 1 minute
        const maxRequests = 100;

        if (!this.rateLimitData) {
            this.rateLimitData = new Map();
        }

        const userRequests = this.rateLimitData.get(identifier) || [];
        
        // Remove old requests outside the time window
        const recentRequests = userRequests.filter(timestamp => now - timestamp < windowTime);
        
        if (recentRequests.length >= maxRequests) {
            this.blockUser(identifier, 'Rate limit exceeded');
            return;
        }

        recentRequests.push(now);
        this.rateLimitData.set(identifier, recentRequests);
    }

    blockUser(identifier, reason) {
        this.logSecurityViolation('User Blocked', {
            identifier: identifier,
            reason: reason,
            timestamp: new Date().toISOString()
        });

        // In a real application, this would be handled server-side
        alert('You have been blocked due to suspicious activity. Please contact support.');
    }

    monitorSecurity() {
        // Monitor for security events
        setInterval(() => {
            this.checkSecurityHealth();
        }, 60000); // Check every minute
    }

    checkSecurityHealth() {
        const health = {
            timestamp: new Date().toISOString(),
            httpsEnforced: window.location.protocol === 'https:',
            csrfToken: document.querySelector('meta[name="csrf-token"]') !== null,
            cspActive: document.querySelector('meta[http-equiv="Content-Security-Policy"]') !== null,
            formValidation: typeof window.formValidator !== 'undefined',
            userRole: this.userRole,
            sessionActive: this.sessionData.lastActivity > Date.now() - this.sessionTimeout
        };

        // Log health check
        console.log('Security Health Check:', health);
    }

    logSecurityViolation(type, details) {
        const log = {
            type: type,
            details: details,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        // In a real application, this would send to security monitoring service
        console.warn('Security Violation:', log);
        
        // Store in localStorage for debugging
        const violations = JSON.parse(localStorage.getItem('agrigenius-security-violations') || '[]');
        violations.push(log);
        
        // Keep only last 100 violations
        if (violations.length > 100) {
            violations.splice(0, violations.length - 100);
        }
        
        localStorage.setItem('agrigenius-security-violations', JSON.stringify(violations));
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Public API
    setUserRole(role) {
        if (this.userRoles[role]) {
            this.userRole = role;
            this.restrictUIElements();
        }
    }

    getSecurityReport() {
        return {
            violations: JSON.parse(localStorage.getItem('agrigenius-security-violations') || '[]'),
            rateLimits: Object.fromEntries(this.rateLimitData || []),
            sessionInfo: this.sessionData,
            currentRole: this.userRole
        };
    }

    clearSecurityLogs() {
        localStorage.removeItem('agrigenius-security-violations');
        this.showNotification('Security logs cleared', 'info');
    }
}

// Initialize security manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.securityManager = new SecurityManager();
});

// Add security event listeners
window.addEventListener('error', (e) => {
    if (window.securityManager) {
        window.securityManager.logSecurityViolation('JavaScript Error', {
            message: e.message,
            filename: e.filename,
            lineno: e.lineno,
            colno: e.colno,
            error: e.error
        });
    }
});

window.addEventListener('unhandledrejection', (e) => {
    if (window.securityManager) {
        window.securityManager.logSecurityViolation('Unhandled Promise Rejection', {
            reason: e.reason
        });
    }
});

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SecurityManager;
}