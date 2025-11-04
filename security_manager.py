"""
AgriGenius Security Manager
Enterprise-grade security enhancements including HTTPS enforcement, 
form validation, role-based access control, and spam protection.
"""

import os
import re
import hashlib
import secrets
import time
import functools
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple
from flask import request, session, g, current_app, abort
from werkzeug.security import generate_password_hash, check_password_hash
import bleach
import requests
from dataclasses import dataclass

@dataclass
class SecurityThreat:
    """Represents a security threat detected by the system"""
    threat_type: str
    severity: str  # 'low', 'medium', 'high', 'critical'
    details: str
    timestamp: datetime
    user_ip: str
    user_agent: str
    action_taken: str

class SecurityManager:
    """Comprehensive security management system"""
    
    def __init__(self, app=None):
        self.app = app
        if app:
            self.init_app(app)
        
        # Security configurations
        self.config = {
            'max_login_attempts': 5,
            'lockout_duration': 900,  # 15 minutes
            'session_timeout': 3600,  # 1 hour
            'password_min_length': 8,
            'require_https': True,
            'csrf_protection': True,
            'rate_limiting': {
                'login': {'max': 5, 'window': 300},  # 5 attempts per 5 minutes
                'api': {'max': 100, 'window': 3600},  # 100 requests per hour
                'contact': {'max': 10, 'window': 3600}  # 10 messages per hour
            },
            'blocked_ips': set(),
            'suspicious_patterns': [
                r'<script.*?>.*?</script>',  # XSS attempts
                r'javascript:',  # JavaScript injection
                r'on\w+\s*=',  # Event handlers
                r'union.*?select',  # SQL injection
                r'\bunion\b.*?\bselect\b',  # Union injection
                r'\bor\b.*?\b1=1\b',  # OR injection
                r'\bdrop\s+table\b',  # Drop table attempts
                r'\bdelete\s+from\b',  # Delete attempts
            ]
        }
        
        # Threat detection storage
        self.threat_log: List[SecurityThreat] = []
        self.failed_attempts: Dict[str, List[datetime]] = {}
        
        # IP reputation service (example integration)
        self.ip_reputation_api = "https://api.ip reputation.com"
        self.api_key = os.environ.get('IP_REPUTATION_API_KEY')
    
    def init_app(self, app):
        """Initialize security manager with Flask app"""
        app.before_request(self._before_request)
        app.after_request(self._after_request)
        
        # Add security headers decorator
        app.jinja_env.globals['csrf_token'] = self.generate_csrf_token
        
        # Register error handlers
        app.errorhandler(403)(self._forbidden_handler)
        app.errorhandler(429)(self._rate_limit_handler)
    
    def _before_request(self):
        """Security checks before each request"""
        g.start_time = time.time()
        
        # Check IP reputation
        client_ip = self.get_client_ip()
        if self.is_blocked_ip(client_ip):
            abort(403)
        
        # Rate limiting
        if not self.check_rate_limit(client_ip):
            abort(429)
        
        # HTTPS enforcement
        if self.config['require_https'] and not request.is_secure:
            if request.endpoint not in ['static', 'health']:
                abort(403)
        
        # Session security
        self.validate_session()
        
        # CSRF protection for state-changing requests
        if (self.config['csrf_protection'] and 
            request.method in ['POST', 'PUT', 'DELETE', 'PATCH'] and 
            not self.verify_csrf_token()):
            abort(403)
    
    def _after_request(self, response):
        """Add security headers after each request"""
        # Security headers
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response.headers['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()'
        
        # Content Security Policy
        response.headers['Content-Security-Policy'] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; "
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; "
            "img-src 'self' data: https:; "
            "font-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; "
            "connect-src 'self' https:; "
            "frame-src 'none';"
        )
        
        # Remove server header
        response.headers.pop('Server', None)
        
        return response
    
    def get_client_ip(self) -> str:
        """Get the real client IP address"""
        # Check for proxy headers
        if request.headers.get('X-Forwarded-For'):
            return request.headers.get('X-Forwarded-For').split(',')[0].strip()
        elif request.headers.get('X-Real-IP'):
            return request.headers.get('X-Real-IP')
        else:
            return request.remote_addr or '0.0.0.0'
    
    def is_blocked_ip(self, ip: str) -> bool:
        """Check if IP is blocked"""
        return ip in self.config['blocked_ips']
    
    def check_rate_limit(self, identifier: str, endpoint: str = None) -> bool:
        """Check if request is within rate limits"""
        if not endpoint:
            endpoint = request.endpoint or 'unknown'
        
        rate_config = self.config['rate_limiting'].get(endpoint, 
                           self.config['rate_limiting']['api'])
        
        max_requests = rate_config['max']
        window_seconds = rate_config['window']
        
        current_time = datetime.utcnow()
        
        if identifier not in self.failed_attempts:
            self.failed_attempts[identifier] = []
        
        # Clean old attempts
        cutoff_time = current_time - timedelta(seconds=window_seconds)
        self.failed_attempts[identifier] = [
            attempt for attempt in self.failed_attempts[identifier]
            if attempt > cutoff_time
        ]
        
        # Check limit
        if len(self.failed_attempts[identifier]) >= max_requests:
            self.log_threat('rate_limit', 'medium', 
                          f'Rate limit exceeded for {identifier} on {endpoint}')
            return False
        
        # Add current attempt
        self.failed_attempts[identifier].append(current_time)
        return True
    
    def validate_session(self):
        """Validate and secure session"""
        if 'user_id' in session:
            # Check session timeout
            if 'last_activity' in session:
                last_activity = session['last_activity']
                if datetime.utcnow() - last_activity > timedelta(seconds=self.config['session_timeout']):
                    session.clear()
                    return
            
            # Update last activity
            session['last_activity'] = datetime.utcnow()
            
            # Check for session hijacking
            if 'user_agent' not in session:
                session['user_agent'] = request.headers.get('User-Agent', '')
            elif session['user_agent'] != request.headers.get('User-Agent', ''):
                session.clear()
                self.log_threat('session_hijack', 'high', 
                              'Session hijacking attempt detected')
                return
    
    def verify_csrf_token(self) -> bool:
        """Verify CSRF token"""
        token = session.get('csrf_token')
        if not token:
            return False
        
        form_token = request.form.get('csrf_token') or request.headers.get('X-CSRFToken')
        return token == form_token
    
    def generate_csrf_token(self) -> str:
        """Generate CSRF token"""
        if 'csrf_token' not in session:
            session['csrf_token'] = secrets.token_urlsafe(32)
        return session['csrf_token']
    
    def validate_password(self, password: str) -> Tuple[bool, List[str]]:
        """Validate password strength"""
        errors = []
        
        if len(password) < self.config['password_min_length']:
            errors.append(f'Password must be at least {self.config["password_min_length"]} characters long')
        
        if not re.search(r'[A-Z]', password):
            errors.append('Password must contain at least one uppercase letter')
        
        if not re.search(r'[a-z]', password):
            errors.append('Password must contain at least one lowercase letter')
        
        if not re.search(r'\d', password):
            errors.append('Password must contain at least one number')
        
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            errors.append('Password must contain at least one special character')
        
        return len(errors) == 0, errors
    
    def sanitize_input(self, input_text: str, allowed_tags: List[str] = None) -> str:
        """Sanitize user input to prevent XSS and injection"""
        if not input_text:
            return ""
        
        # Clean HTML tags
        allowed_tags = allowed_tags or ['b', 'i', 'em', 'strong', 'u']
        cleaned = bleach.clean(input_text, tags=allowed_tags, strip=True)
        
        # Check for suspicious patterns
        for pattern in self.config['suspicious_patterns']:
            if re.search(pattern, cleaned, re.IGNORECASE):
                self.log_threat('input_sanitization', 'medium', 
                              f'Suspicious pattern detected: {pattern}')
                cleaned = bleach.clean(cleaned, tags=[], strip=True)
                break
        
        return cleaned
    
    def check_ip_reputation(self, ip: str) -> Dict[str, any]:
        """Check IP reputation using external service"""
        if not self.api_key:
            return {'status': 'unknown', 'score': 0}
        
        try:
            response = requests.get(
                f"{self.ip_reputation_api}/check/{ip}",
                headers={'Authorization': f'Bearer {self.api_key}'},
                timeout=5
            )
            
            if response.status_code == 200:
                return response.json()
        except requests.RequestException:
            pass
        
        return {'status': 'unknown', 'score': 0}
    
    def log_threat(self, threat_type: str, severity: str, details: str):
        """Log security threat"""
        threat = SecurityThreat(
            threat_type=threat_type,
            severity=severity,
            details=details,
            timestamp=datetime.utcnow(),
            user_ip=self.get_client_ip(),
            user_agent=request.headers.get('User-Agent', ''),
            action_taken='blocked' if severity in ['high', 'critical'] else 'logged'
        )
        
        self.threat_log.append(threat)
        
        # Keep only last 1000 threats
        if len(self.threat_log) > 1000:
            self.threat_log = self.threat_log[-1000:]
        
        # Take immediate action for critical threats
        if severity == 'critical':
            self.config['blocked_ips'].add(threat.user_ip)
        
        # Log to application logger
        if self.app:
            self.app.logger.warning(f'Security threat [{severity}]: {threat_type} - {details}')

class RoleBasedAccessControl:
    """Role-based access control system"""
    
    def __init__(self):
        # Define roles and permissions
        self.roles = {
            'guest': {
                'permissions': ['view_public_content'],
                'description': 'Unauthenticated user'
            },
            'user': {
                'permissions': [
                    'view_public_content', 'create_content', 'edit_own_content',
                    'comment', 'participate_community', 'access_marketplace'
                ],
                'description': 'Standard authenticated user'
            },
            'contributor': {
                'permissions': [
                    'view_public_content', 'create_content', 'edit_own_content',
                    'comment', 'participate_community', 'access_marketplace',
                    'verify_content', 'moderate_community'
                ],
                'description': 'Content contributor with moderation rights'
            },
            'moderator': {
                'permissions': [
                    'view_public_content', 'create_content', 'edit_own_content',
                    'comment', 'participate_community', 'access_marketplace',
                    'verify_content', 'moderate_community', 'manage_users',
                    'edit_any_content', 'delete_content'
                ],
                'description': 'Community moderator'
            },
            'admin': {
                'permissions': ['*'],  # All permissions
                'description': 'System administrator'
            }
        }
    
    def has_permission(self, user_role: str, permission: str) -> bool:
        """Check if role has specific permission"""
        if user_role not in self.roles:
            return False
        
        role_permissions = self.roles[user_role]['permissions']
        return '*' in role_permissions or permission in role_permissions
    
    def check_permission(self, permission: str, user_role: str = None):
        """Decorator to check permissions"""
        def decorator(f):
            def decorated_function(*args, **kwargs):
                # Get user role from session or current_user
                if not user_role:
                    if hasattr(g, 'current_user') and g.current_user:
                        if g.current_user.is_admin:
                            user_role = 'admin'
                        elif g.current_user.is_doc_poster:
                            user_role = 'contributor'
                        else:
                            user_role = 'user'
                    else:
                        user_role = 'guest'
                
                if not self.has_permission(user_role, permission):
                    abort(403)
                
                return f(*args, **kwargs)
            return decorated_function
        return decorator

class SpamProtection:
    """Anti-spam protection system"""
    
    def __init__(self):
        self.content_cache: Dict[str, List[datetime]] = {}
        self.user_activities: Dict[str, List[Dict]] = {}
        self.spam_keywords = [
            'buy now', 'click here', 'limited time', 'free money', 'work from home',
            'casino', 'lottery', 'porn', 'viagra', 'weight loss', 'get rich quick'
        ]
    
    def detect_spam_content(self, content: str) -> Tuple[bool, List[str]]:
        """Detect potential spam in content"""
        content_lower = content.lower()
        spam_indicators = []
        
        # Check for spam keywords
        for keyword in self.spam_keywords:
            if keyword in content_lower:
                spam_indicators.append(f'Spam keyword: {keyword}')
        
        # Check for excessive punctuation
        if content.count('!') > 5 or content.count('?') > 5:
            spam_indicators.append('Excessive punctuation')
        
        # Check for all caps
        words = content.split()
        caps_words = [word for word in words if word.isupper() and len(word) > 2]
        if len(caps_words) > len(words) * 0.3:  # More than 30% caps
            spam_indicators.append('Excessive use of capital letters')
        
        # Check for link shorteners
        link_shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl']
        for shortener in link_shorteners:
            if shortener in content_lower:
                spam_indicators.append(f'Link shortener detected: {shortener}')
        
        return len(spam_indicators) > 0, spam_indicators
    
    def rate_limit_activity(self, user_id: str, activity_type: str, limit: int = 10) -> bool:
        """Rate limit user activities"""
        current_time = datetime.utcnow()
        cutoff_time = current_time - timedelta(hours=1)
        
        if user_id not in self.user_activities:
            self.user_activities[user_id] = []
        
        # Clean old activities
        self.user_activities[user_id] = [
            activity for activity in self.user_activities[user_id]
            if activity['timestamp'] > cutoff_time
        ]
        
        # Count activities in the last hour
        recent_activities = [
            activity for activity in self.user_activities[user_id]
            if activity['type'] == activity_type
        ]
        
        if len(recent_activities) >= limit:
            return False
        
        # Record this activity
        self.user_activities[user_id].append({
            'type': activity_type,
            'timestamp': current_time
        })
        
        return True

# Global instances
security_manager = SecurityManager()
rbac = RoleBasedAccessControl()
spam_protection = SpamProtection()

# Flask integration decorators
def require_permission(permission: str):
    """Require specific permission to access endpoint"""
    return rbac.check_permission(permission)

def login_required_fresh(f):
    """Require fresh login for sensitive operations"""
    @functools.wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            abort(401)
        
        # Check if login is recent (within last 15 minutes for sensitive operations)
        if 'last_login_check' not in session:
            session['last_login_check'] = datetime.utcnow()
        
        last_check = session['last_login_check']
        if datetime.utcnow() - last_check > timedelta(minutes=15):
            session.clear()
            abort(401)
        
        session['last_login_check'] = datetime.utcnow()
        return f(*args, **kwargs)
    return decorated_function

def csrf_protect(f):
    """CSRF protection decorator"""
    @functools.wraps(f)
    def decorated_function(*args, **kwargs):
        if request.method in ['POST', 'PUT', 'DELETE', 'PATCH']:
            if not security_manager.verify_csrf_token():
                abort(403)
        return f(*args, **kwargs)
    return decorated_function