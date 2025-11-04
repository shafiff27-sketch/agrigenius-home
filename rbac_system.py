"""
Enterprise-Level Role-Based Access Control (RBAC) System
Implements granular permissions and role hierarchy for AgriGenius
"""

from functools import wraps
from typing import Dict, List, Set, Optional, Callable, Any
from flask import abort, request, current_app
from flask_login import current_user


class PermissionManager:
    """Centralized permission management system"""
    
    # Define all available permissions
    PERMISSIONS = {
        # User management
        'user.view': 'View user profiles',
        'user.edit': 'Edit own profile',
        'user.delete': 'Delete own account',
        'user.admin': 'Administer users (view, edit, delete others)',
        
        # Content management
        'content.create': 'Create articles and documentation',
        'content.edit': 'Edit own content',
        'content.delete': 'Delete own content',
        'content.moderate': 'Moderate and verify content',
        'content.admin': 'Administer all content',
        
        # Community features
        'community.join': 'Join communities',
        'community.create': 'Create communities',
        'community.moderate': 'Moderate community posts',
        'community.admin': 'Administer communities',
        
        # Marketplace
        'marketplace.view': 'View marketplace',
        'marketplace.sell': 'Sell products',
        'marketplace.buy': 'Purchase products',
        'marketplace.moderate': 'Moderate marketplace listings',
        'marketplace.admin': 'Administer marketplace',
        
        # Tutorials
        'tutorial.view': 'View tutorials',
        'tutorial.enroll': 'Enroll in tutorials',
        'tutorial.create': 'Create tutorials',
        'tutorial.manage': 'Manage tutorial content',
        
        # Resources
        'resources.view': 'View resources',
        'resources.upload': 'Upload resources',
        'resources.moderate': 'Moderate resources',
        
        # AI/Chat features
        'chat.use': 'Use AI chatbot',
        'chat.manage': 'Manage chat history',
        
        # Sensor data
        'sensors.view': 'View sensor data',
        'sensors.manage': 'Manage sensor settings',
        'sensors.admin': 'Administer sensor systems',
        
        # Administrative
        'admin.dashboard': 'Access admin dashboard',
        'admin.settings': 'Modify system settings',
        'admin.logs': 'View system logs',
        'admin.backup': 'Manage backups',
    }
    
    # Define role hierarchies with permissions
    ROLE_PERMISSIONS = {
        'anonymous': set([
            'user.view',
            'content.view',
            'tutorial.view',
            'resources.view',
            'chat.use',
            'sensors.view',
        ]),
        
        'registered': set([
            'anonymous',
            'user.edit',
            'content.create',
            'content.edit',
            'content.delete',
            'community.join',
            'marketplace.view',
            'marketplace.buy',
            'tutorial.enroll',
            'resources.upload',
            'chat.manage',
        ]).union(flatten_permissions(['anonymous'])),
        
        'verified': set([
            'registered',
            'content.moderate',
            'community.create',
            'tutorial.create',
            'marketplace.sell',
        ]).union(flatten_permissions(['registered'])),
        
        'moderator': set([
            'verified',
            'community.moderate',
            'marketplace.moderate',
            'resources.moderate',
            'sensors.manage',
        ]).union(flatten_permissions(['verified'])),
        
        'admin': set([
            'moderator',
            'user.admin',
            'content.admin',
            'community.admin',
            'marketplace.admin',
            'tutorial.manage',
            'admin.dashboard',
            'admin.settings',
            'admin.logs',
            'admin.backup',
            'sensors.admin',
        ]).union(flatten_permissions(['moderator'])),
    }
    
    @classmethod
    def get_permissions(cls, role: str) -> Set[str]:
        """Get all permissions for a role"""
        return cls.ROLE_PERMISSIONS.get(role, set())
    
    @classmethod
    def has_permission(cls, user_role: str, permission: str) -> bool:
        """Check if a role has a specific permission"""
        role_permissions = cls.get_permissions(user_role)
        return permission in role_permissions
    
    @classmethod
    def validate_permission(cls, permission: str) -> bool:
        """Validate that a permission exists"""
        return permission in cls.PERMISSIONS


def flatten_permissions(roles: List[str]) -> Set[str]:
    """Flatten permissions from role hierarchy"""
    permissions = set()
    for role in roles:
        permissions = permissions.union(PermissionManager.get_permissions(role))
    return permissions


def require_permission(permission: str):
    """Decorator to require specific permission"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                abort(401, 'Authentication required')
            
            user_role = get_user_role(current_user)
            if not PermissionManager.has_permission(user_role, permission):
                abort(403, f'Permission denied: {permission} required')
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def require_any_permission(permissions: List[str]):
    """Decorator to require at least one of the specified permissions"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                abort(401, 'Authentication required')
            
            user_role = get_user_role(current_user)
            has_any = any(PermissionManager.has_permission(user_role, perm) for perm in permissions)
            
            if not has_any:
                abort(403, f'One of the following permissions required: {", ".join(permissions)}')
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def require_all_permissions(permissions: List[str]):
    """Decorator to require all of the specified permissions"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                abort(401, 'Authentication required')
            
            user_role = get_user_role(current_user)
            has_all = all(PermissionManager.has_permission(user_role, perm) for perm in permissions)
            
            if not has_all:
                abort(403, f'All of the following permissions required: {", ".join(permissions)}')
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def get_user_role(user) -> str:
    """Determine user's role based on their permissions and status"""
    if not user.is_authenticated:
        return 'anonymous'
    
    if not user.is_active:
        return 'anonymous'
    
    if user.is_admin:
        return 'admin'
    
    if user.is_doc_poster:
        return 'verified'
    
    # Check if user has completed verification process
    if has_completed_verification(user):
        return 'verified'
    
    return 'registered'


def has_completed_verification(user) -> bool:
    """Check if user has completed verification requirements"""
    # This could include email verification, profile completion, etc.
    # For now, we'll consider users with verified email as verified
    return user.email is not None


class ResourceAccessControl:
    """Resource-level access control for specific content"""
    
    @staticmethod
    def can_view_content(user, content) -> bool:
        """Check if user can view specific content"""
        if not user.is_authenticated:
            # Anonymous users can only view verified content
            return content.get('verified', False)
        
        user_role = get_user_role(user)
        
        # Admin can view everything
        if user_role == 'admin':
            return True
        
        # Users can always view their own content
        if content.get('author_id') == user.id:
            return True
        
        # Verified users can view verified content
        if content.get('verified', False):
            return True
        
        return False
    
    @staticmethod
    def can_edit_content(user, content) -> bool:
        """Check if user can edit specific content"""
        if not user.is_authenticated:
            return False
        
        user_role = get_user_role(user)
        
        # Admin can edit everything
        if user_role == 'admin':
            return True
        
        # Users can edit their own content
        if content.get('author_id') == user.id:
            return True
        
        # Moderators can edit verified content
        if user_role in ['moderator', 'admin'] and content.get('verified', False):
            return True
        
        return False
    
    @staticmethod
    def can_delete_content(user, content) -> bool:
        """Check if user can delete specific content"""
        if not user.is_authenticated:
            return False
        
        user_role = get_user_role(user)
        
        # Admin can delete everything
        if user_role == 'admin':
            return True
        
        # Users can delete their own content
        if content.get('author_id') == user.id:
            return True
        
        # Moderators can delete unverified content
        if user_role in ['moderator', 'admin'] and not content.get('verified', False):
            return True
        
        return False


class APIRateLimiter:
    """Enhanced rate limiting for API endpoints"""
    
    def __init__(self):
        self.request_history = {}
        self.rate_limits = {
            'default': {'requests': 100, 'window': 3600},  # 100 requests per hour
            'api': {'requests': 1000, 'window': 3600},     # 1000 requests per hour
            'search': {'requests': 50, 'window': 3600},    # 50 searches per hour
            'upload': {'requests': 10, 'window': 3600},    # 10 uploads per hour
            'chat': {'requests': 200, 'window': 3600},     # 200 chat messages per hour
        }
    
    def is_rate_limited(self, user_id: Optional[str], endpoint: str, ip_address: str) -> bool:
        """Check if request is rate limited"""
        import time
        current_time = time.time()
        
        # Determine rate limit tier
        if 'api' in endpoint:
            tier = 'api'
        elif 'search' in endpoint:
            tier = 'search'
        elif 'upload' in endpoint or 'post_article' in endpoint:
            tier = 'upload'
        elif 'chat' in endpoint:
            tier = 'chat'
        else:
            tier = 'default'
        
        limit_config = self.rate_limits[tier]
        max_requests = limit_config['requests']
        window_size = limit_config['window']
        
        # Create identifier for rate limiting
        identifier = f"{user_id or ip_address}:{tier}"
        
        # Initialize history if not exists
        if identifier not in self.request_history:
            self.request_history[identifier] = []
        
        # Clean old requests
        self.request_history[identifier] = [
            req_time for req_time in self.request_history[identifier]
            if current_time - req_time < window_size
        ]
        
        # Check if limit exceeded
        if len(self.request_history[identifier]) >= max_requests:
            return True
        
        # Add current request
        self.request_history[identifier].append(current_time)
        return False
    
    def get_remaining_requests(self, user_id: Optional[str], endpoint: str, ip_address: str) -> int:
        """Get remaining requests in current window"""
        import time
        current_time = time.time()
        
        # Determine rate limit tier
        if 'api' in endpoint:
            tier = 'api'
        elif 'search' in endpoint:
            tier = 'search'
        elif 'upload' in endpoint or 'post_article' in endpoint:
            tier = 'upload'
        elif 'chat' in endpoint:
            tier = 'chat'
        else:
            tier = 'default'
        
        limit_config = self.rate_limits[tier]
        max_requests = limit_config['requests']
        window_size = limit_config['window']
        
        identifier = f"{user_id or ip_address}:{tier}"
        
        if identifier not in self.request_history:
            return max_requests
        
        # Clean old requests
        self.request_history[identifier] = [
            req_time for req_time in self.request_history[identifier]
            if current_time - req_time < window_size
        ]
        
        return max(0, max_requests - len(self.request_history[identifier]))


class InputValidationEngine:
    """Enterprise-level input validation and sanitization"""
    
    # Validation patterns
    PATTERNS = {
        'username': r'^[a-zA-Z0-9_]{3,50}$',
        'email': r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
        'phone': r'^\+?1?\d{9,15}$',
        'slug': r'^[a-z0-9]+(?:-[a-z0-9]+)*$',
        'coordinate': r'^-?\d{1,3}\.\d+$',
        'price': r'^\d+(\.\d{1,2})?$',
        'url': r'^https?://[^\s/$.?#].[^\s]*$',
    }
    
    # Length constraints
    CONSTRAINTS = {
        'title': {'min': 1, 'max': 200},
        'content': {'min': 10, 'max': 10000},
        'description': {'min': 10, 'max': 1000},
        'username': {'min': 3, 'max': 50},
        'password': {'min': 6, 'max': 128},
        'comment': {'min': 1, 'max': 1000},
        'tags': {'max': 5, 'max_length': 50},
    }
    
    @classmethod
    def validate_input(cls, field_type: str, value: str) -> tuple[bool, str]:
        """Validate input against field type constraints"""
        if not value:
            return False, "Value is required"
        
        # Check length constraints
        if field_type in cls.CONSTRAINTS:
            constraints = cls.CONSTRAINTS[field_type]
            
            if 'min' in constraints and len(value) < constraints['min']:
                return False, f"Minimum length is {constraints['min']} characters"
            
            if 'max' in constraints and len(value) > constraints['max']:
                return False, f"Maximum length is {constraints['max']} characters"
        
        # Check pattern validation
        if field_type in cls.PATTERNS:
            import re
            pattern = cls.PATTERNS[field_type]
            if not re.match(pattern, value):
                return False, f"Invalid format for {field_type}"
        
        return True, "Valid"
    
    @classmethod
    def sanitize_html(cls, content: str, allowed_tags: List[str] = None) -> str:
        """Sanitize HTML content using bleach"""
        import bleach
        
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
    
    @classmethod
    def sanitize_filename(cls, filename: str) -> str:
        """Sanitize filename for security"""
        import re
        
        if not filename:
            return ""
        
        # Remove path separators and dangerous characters
        filename = re.sub(r'[\\/:*?"<>|]', '', filename)
        
        # Limit length
        if len(filename) > 255:
            name, ext = os.path.splitext(filename)
            filename = name[:250-len(ext)] + ext
        
        return filename


# Global instances
rate_limiter = APIRateLimiter()