"""
Enterprise-Level Security Middleware for AgriGenius
Implements advanced security features, threat protection, and monitoring
"""

import os
import re
import time
import json
import hmac
import hashlib
import secrets
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Set
from functools import wraps
from urllib.parse import urlparse

from flask import request, jsonify, session, g, current_app, abort, make_response
from werkzeug.exceptions import RequestEntityTooLarge
import bleach


class SecurityManager:
    """Enterprise security manager with comprehensive threat protection"""
    
    def __init__(self, app=None):
        self.app = app
        self.blocked_ips = set()
        self.suspicious_ips = {}
        self.rate_limits = {}
        self.threat_log = []
        self.security_events = []
        
        # Security configuration
        self.max_requests_per_minute = 120
        self.max_requests_per_hour = 1000
        self.block_threshold = 10
        self.suspicious_threshold = 5
        
        # Known malicious patterns
        self.sql_injection_patterns = [
            r'(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b)',
            r'(\b(UNION|OR|AND)\b\s+\d+\s*=\s*\d+)',
            r'(\b(OR|AND)\b\s+[\'"]\w+[\'"]\s*=\s*[\'"]\w+[\'"])',
            r'(\bEXEC(UTE)?\b)',
            r'(\bDECLARE\b)',
            r'(\bCAST\(|\bCHAR\(|\bASCII\()',
        ]
        
        self.xss_patterns = [
            r'<script[^>]*>.*?</script>',
            r'javascript:',
            r'on\w+\s*=\s*["\'][^"\']*["\']',
            r'<iframe[^>]*>.*?</iframe>',
            r'<object[^>]*>.*?</object>',
            r'<embed[^>]*>.*?</embed>',
            r'<applet[^>]*>.*?</applet>',
            r'<meta[^>]*>.*?</meta>',
            r'<link[^>]*>.*?</link>',
            r'<style[^>]*>.*?</style>',
            r'<img[^>]*src\s*=\s*["\']javascript:',
        ]
        
        self.path_traversal_patterns = [
            r'\.\./',
            r'\.\.\\',
            r'%2e%2e%2f',
            r'%2e%2e%5c',
        ]
        
        self.bot_patterns = [
            r'bot',
            r'crawler',
            r'spider',
            r'scraper',
            r'crawling',
        ]
        
        if app is not None:
            self.init_app(app)
    
    def init_app(self, app):
        """Initialize security manager with Flask app"""
        self.app = app
        app.security_manager = self
        
        # Register hooks
        app.before_request(self.before_request)
        app.after_request(self.after_request)
        app.teardown_appcontext(self.teardown_appcontext)
    
    def before_request(self):
        """Process request before handling"""
        g.request_start_time = time.time()
        
        # Get client IP
        client_ip = self.get_client_ip()
        g.client_ip = client_ip
        
        # Security checks
        if self.is_blocked_ip(client_ip):
            self.log_security_event('IP_BLOCKED', client_ip, 'Blocked IP attempted access')
            abort(403)
        
        # Rate limiting
        if not self.check_rate_limit(client_ip):
            self.log_security_event('RATE_LIMIT_EXCEEDED', client_ip, 'Rate limit exceeded')
            return jsonify({
                'error': 'Rate limit exceeded',
                'message': 'Too many requests. Please try again later.',
                'retry_after': 3600
            }), 429
        
        # Threat detection
        if self.detect_threats():
            self.log_security_event('THREAT_DETECTED', client_ip, 'Malicious pattern detected')
            abort(403)
        
        # Bot detection
        if self.detect_bot():
            self.log_security_event('BOT_DETECTED', client_ip, 'Malicious bot detected')
            abort(403)
    
    def after_request(self, response):
        """Process response after handling"""
        # Add comprehensive security headers
        self.add_security_headers(response)
        
        # Log request for monitoring
        self.log_request(response)
        
        return response
    
    def teardown_appcontext(self, exception):
        """Clean up after request"""
        pass
    
    def get_client_ip(self) -> str:
        """Get real client IP address"""
        # Check for X-Forwarded-For header (for reverse proxy)
        if 'X-Forwarded-For' in request.headers:
            # Get the first IP (original client)
            forwarded_ips = request.headers['X-Forwarded-For'].split(',')
            return forwarded_ips[0].strip()
        
        # Check for X-Real-IP header
        if 'X-Real-IP' in request.headers:
            return request.headers['X-Real-IP']
        
        # Fallback to remote_addr
        return request.remote_addr or 'unknown'
    
    def is_blocked_ip(self, ip: str) -> bool:
        """Check if IP is in blocked list"""
        return ip in self.blocked_ips
    
    def check_rate_limit(self, ip: str) -> bool:
        """Check rate limiting for IP"""
        current_time = time.time()
        
        # Initialize IP tracking if not exists
        if ip not in self.rate_limits:
            self.rate_limits[ip] = {
                'minute_requests': [],
                'hour_requests': []
            }
        
        # Clean old requests
        minute_ago = current_time - 60
        hour_ago = current_time - 3600
        
        self.rate_limits[ip]['minute_requests'] = [
            req_time for req_time in self.rate_limits[ip]['minute_requests']
            if req_time > minute_ago
        ]
        
        self.rate_limits[ip]['hour_requests'] = [
            req_time for req_time in self.rate_limits[ip]['hour_requests']
            if req_time > hour_ago
        ]
        
        # Add current request
        self.rate_limits[ip]['minute_requests'].append(current_time)
        self.rate_limits[ip]['hour_requests'].append(current_time)
        
        # Check limits
        if len(self.rate_limits[ip]['minute_requests']) > self.max_requests_per_minute:
            self.suspicious_ips[ip] = self.suspicious_ips.get(ip, 0) + 1
            return False
        
        if len(self.rate_limits[ip]['hour_requests']) > self.max_requests_per_hour:
            self.suspicious_ips[ip] = self.suspicious_ips.get(ip, 0) + 1
            return False
        
        return True
    
    def detect_threats(self) -> bool:
        """Detect various security threats in request"""
        # Check URL
        url = request.url.lower()
        
        # SQL injection detection
        for pattern in self.sql_injection_patterns:
            if re.search(pattern, url, re.IGNORECASE):
                return True
        
        # XSS detection
        for pattern in self.xss_patterns:
            if re.search(pattern, url, re.IGNORECASE):
                return True
        
        # Path traversal detection
        for pattern in self.path_traversal_patterns:
            if re.search(pattern, url, re.IGNORECASE):
                return True
        
        # Check query parameters
        for key, value in request.args.items():
            if isinstance(value, str):
                value_lower = value.lower()
                
                # SQL injection in parameters
                for pattern in self.sql_injection_patterns:
                    if re.search(pattern, value_lower, re.IGNORECASE):
                        return True
                
                # XSS in parameters
                for pattern in self.xss_patterns:
                    if re.search(pattern, value_lower, re.IGNORECASE):
                        return True
        
        # Check form data
        if request.form:
            for key, value in request.form.items():
                if isinstance(value, str):
                    value_lower = value.lower()
                    
                    # SQL injection in form data
                    for pattern in self.sql_injection_patterns:
                        if re.search(pattern, value_lower, re.IGNORECASE):
                            return True
                    
                    # XSS in form data
                    for pattern in self.xss_patterns:
                        if re.search(pattern, value_lower, re.IGNORECASE):
                            return True
        
        # Check JSON data
        if request.is_json and request.json:
            json_str = json.dumps(request.json).lower()
            
            for pattern in self.sql_injection_patterns + self.xss_patterns:
                if re.search(pattern, json_str, re.IGNORECASE):
                    return True
        
        return False
    
    def detect_bot(self) -> bool:
        """Detect malicious bots"""
        user_agent = request.headers.get('User-Agent', '').lower()
        
        # Check against bot patterns
        for pattern in self.bot_patterns:
            if pattern in user_agent:
                # Check if it's a known good bot
                good_bots = [
                    'googlebot', 'bingbot', 'yandexbot', 'baiduspider',
                    'facebookexternalhit', 'twitterbot', 'linkedinbot',
                    'whatsapp', 'telegram'
                ]
                
                is_good_bot = any(good_bot in user_agent for good_bot in good_bots)
                
                if not is_good_bot:
                    return True
        
        return False
    
    def add_security_headers(self, response):
        """Add comprehensive security headers to response"""
        # Content Security Policy (Enhanced)
        csp = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://apis.google.com; "
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://fonts.googleapis.com; "
            "img-src 'self' data: https: http:; "
            "font-src 'self' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://fonts.gstatic.com; "
            "connect-src 'self' https://api.openrouter.ai https://openrouter.ai https://api.weather.gov https://api.openweathermap.org; "
            "frame-src 'none'; "
            "object-src 'none'; "
            "base-uri 'self'; "
            "form-action 'self'; "
            "upgrade-insecure-requests"
        )
        response.headers['Content-Security-Policy'] = csp
        
        # Security headers
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response.headers['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=(), payment=()'
        
        # HSTS (only for HTTPS)
        if request.is_secure or os.environ.get('FLASK_ENV') == 'production':
            response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload'
        
        # Cache control for sensitive pages
        if request.endpoint and any(endpoint in request.endpoint for endpoint in 
                                   ['login', 'signup', 'dashboard', 'profile', 'admin']):
            response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate, private'
            response.headers['Pragma'] = 'no-cache'
            response.headers['Expires'] = '0'
        
        return response
    
    def log_security_event(self, event_type: str, ip: str, description: str, details: Dict = None):
        """Log security events for monitoring"""
        event = {
            'timestamp': datetime.utcnow().isoformat(),
            'event_type': event_type,
            'ip_address': ip,
            'user_agent': request.headers.get('User-Agent', ''),
            'endpoint': request.endpoint,
            'method': request.method,
            'url': request.url,
            'description': description,
            'details': details or {}
        }
        
        self.security_events.append(event)
        
        # Keep only last 1000 events
        if len(self.security_events) > 1000:
            self.security_events = self.security_events[-1000:]
        
        # Log to application logger
        current_app.logger.warning(f'Security Event: {event_type} - {description} - IP: {ip}')
        
        # Check for threshold violations
        if ip in self.suspicious_ips:
            if self.suspicious_ips[ip] >= self.block_threshold:
                self.blocked_ips.add(ip)
                self.log_security_event('IP_AUTO_BLOCKED', ip, 'IP automatically blocked due to suspicious activity')
    
    def log_request(self, response):
        """Log request for monitoring and analytics"""
        if hasattr(g, 'request_start_time'):
            response_time = time.time() - g.request_start_time
            
            # Log slow requests
            if response_time > 2.0:  # 2 seconds
                current_app.logger.warning(f'Slow request: {request.method} {request.url} took {response_time:.2f}s')
            
            # Log large responses
            if response.content_length and response.content_length > 1024 * 1024:  # 1MB
                current_app.logger.info(f'Large response: {request.method} {request.url} size: {response.content_length} bytes')
    
    def block_ip(self, ip: str, reason: str = 'Manual block'):
        """Block an IP address"""
        self.blocked_ips.add(ip)
        self.log_security_event('IP_MANUAL_BLOCK', ip, reason)
    
    def unblock_ip(self, ip: str):
        """Unblock an IP address"""
        self.blocked_ips.discard(ip)
        if ip in self.suspicious_ips:
            del self.suspicious_ips[ip]
        self.log_security_event('IP_UNBLOCKED', ip, 'IP manually unblocked')
    
    def get_security_events(self, limit: int = 100) -> List[Dict]:
        """Get recent security events"""
        return self.security_events[-limit:]
    
    def get_blocked_ips(self) -> Set[str]:
        """Get list of blocked IPs"""
        return self.blocked_ips.copy()
    
    def get_suspicious_ips(self) -> Dict[str, int]:
        """Get suspicious IPs and their violation counts"""
        return self.suspicious_ips.copy()


class InputValidator:
    """Enterprise input validation and sanitization"""
    
    @staticmethod
    def sanitize_html(content: str, allowed_tags: List[str] = None) -> str:
        """Sanitize HTML content using bleach"""
        if not content:
            return ""
        
        # Default allowed tags for agricultural content
        default_tags = [
            'p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li', 
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            'a', 'img', 'blockquote', 'code', 'pre'
        ]
        
        # Default allowed attributes
        default_attrs = {
            'a': ['href', 'title', 'rel'],
            'img': ['src', 'alt', 'title', 'width', 'height'],
            '*': ['class', 'id']
        }
        
        tags = allowed_tags or default_tags
        
        # Clean the content
        cleaned = bleach.clean(
            content,
            tags=tags,
            attributes=default_attrs,
            protocols=['http', 'https', 'mailto'],
            strip=True
        )
        
        return cleaned
    
    @staticmethod
    def validate_email(email: str) -> bool:
        """Enhanced email validation"""
        if not email:
            return False
        
        import re
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return bool(re.match(pattern, email)) and len(email) <= 254
    
    @staticmethod
    def validate_phone(phone: str) -> bool:
        """Validate phone number format"""
        if not phone:
            return False
        
        # Remove all non-digit characters
        cleaned = re.sub(r'\D', '', phone)
        
        # Check length (7-15 digits)
        return 7 <= len(cleaned) <= 15
    
    @staticmethod
    def validate_url(url: str) -> bool:
        """Validate URL format"""
        if not url:
            return False
        
        try:
            result = urlparse(url)
            return all([result.scheme, result.netloc]) and result.scheme in ['http', 'https']
        except:
            return False
    
    @staticmethod
    def sanitize_filename(filename: str) -> str:
        """Sanitize filename for security"""
        if not filename:
            return ""
        
        # Remove path separators and dangerous characters
        filename = re.sub(r'[\\/:*?"<>|]', '', filename)
        
        # Limit length
        if len(filename) > 255:
            name, ext = os.path.splitext(filename)
            filename = name[:250-len(ext)] + ext
        
        return filename
    
    @staticmethod
    def validate_coordinates(lat: float, lng: float) -> bool:
        """Validate latitude and longitude coordinates"""
        try:
            return (-90 <= lat <= 90) and (-180 <= lng <= 180)
        except (TypeError, ValueError):
            return False


# Security decorators
def require_https(f):
    """Decorator to require HTTPS for sensitive endpoints"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not request.is_secure and os.environ.get('FLASK_ENV') == 'production':
            return jsonify({
                'error': 'HTTPS Required',
                'message': 'This endpoint requires a secure connection'
            }), 403
        return f(*args, **kwargs)
    return decorated_function


def require_api_key(f):
    """Decorator to require API key for API endpoints"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        if not api_key or api_key != current_app.config.get('API_KEY'):
            return jsonify({
                'error': 'Invalid API Key',
                'message': 'Valid API key is required'
            }), 401
        return f(*args, **kwargs)
    return decorated_function


def validate_json_schema(schema_dict):
    """Decorator to validate JSON schema"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not request.is_json:
                return jsonify({'error': 'JSON required'}), 400
            
            data = request.get_json()
            if not data:
                return jsonify({'error': 'Invalid JSON'}), 400
            
            # Basic validation (can be extended with jsonschema library)
            for field, field_type in schema_dict.items():
                if field not in data:
                    return jsonify({'error': f'Missing field: {field}'}), 400
                
                if field_type == 'string' and not isinstance(data[field], str):
                    return jsonify({'error': f'Field {field} must be string'}), 400
                elif field_type == 'int' and not isinstance(data[field], int):
                    return jsonify({'error': f'Field {field} must be integer'}), 400
                elif field_type == 'float' and not isinstance(data[field], (int, float)):
                    return jsonify({'error': f'Field {field} must be number'}), 400
                elif field_type == 'bool' and not isinstance(data[field], bool):
                    return jsonify({'error': f'Field {field} must be boolean'}), 400
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator