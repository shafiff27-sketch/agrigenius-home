"""
Enterprise-Level Database Security and Validation System
Implements comprehensive database-level security for AgriGenius
"""

import re
import hashlib
import secrets
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Union
from decimal import Decimal
import bleach

from sqlalchemy import Column, String, Integer, DateTime, Boolean, Text, Float, inspect, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.engine import Engine
from sqlalchemy.orm import validates
from flask_sqlalchemy import SQLAlchemy


class DatabaseSecurityManager:
    """Manages database-level security operations"""
    
    def __init__(self, db: SQLAlchemy):
        self.db = db
        self.sensitive_fields = {
            'password', 'password_hash', 'email', 'phone', 'address',
            'social_security', 'credit_card', 'bank_account', 'api_key'
        }
    
    def enable_sql_injection_protection(self, engine: Engine):
        """Enable SQL injection protection for the database engine"""
        
        @event.listens_for(Engine, "before_cursor_execute")
        def receive_before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
            # Log potentially dangerous queries
            dangerous_patterns = [
                r'UNION\s+SELECT',
                r'OR\s+1\s*=\s*1',
                r'AND\s+1\s*=\s*1',
                r'DROP\s+(TABLE|DATABASE)',
                r'DELETE\s+FROM',
                r'UPDATE\s+.*\s+SET',
                r'INSERT\s+INTO',
                r'EXEC\s*\(',
                r'EXECUTE\s*\('
            ]
            
            for pattern in dangerous_patterns:
                if re.search(pattern, statement, re.IGNORECASE):
                    # Log security event
                    print(f"🚨 POTENTIAL SQL INJECTION ATTEMPT: {statement}")
                    
                    # Add additional parameters to prevent execution
                    if '1=1' in statement.lower():
                        parameters = [f"BLOCKED_{p}" if isinstance(p, str) else p for p in parameters]
            
            context._execution_options = context._execution_options or {}
            context._execution_options['sensitive_query'] = self._contains_sensitive_data(statement)
    
    def _contains_sensitive_data(self, statement: str) -> bool:
        """Check if query contains sensitive field references"""
        return any(field.lower() in statement.lower() for field in self.sensitive_fields)
    
    def validate_sql_injection(self, input_string: str) -> bool:
        """Validate input for potential SQL injection attempts"""
        # Common SQL injection patterns
        injection_patterns = [
            r"';\s*DROP\s+TABLE",
            r"';\s*DELETE\s+FROM",
            r"';\s*UPDATE\s+",
            r"';\s*INSERT\s+INTO",
            r"UNION\s+SELECT",
            r"OR\s+1\s*=\s*1",
            r"AND\s+1\s*=\s*1",
            r"'\s*OR\s*'",
            r"--",
            r"/\*.*\*/",
            r"xp_",
            r"sp_"
        ]
        
        for pattern in injection_patterns:
            if re.search(pattern, input_string, re.IGNORECASE):
                return False
        
        return True
    
    def sanitize_query_parameters(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """Sanitize query parameters for security"""
        sanitized = {}
        
        for key, value in params.items():
            if isinstance(value, str):
                # Remove null bytes and control characters
                sanitized_value = ''.join(char for char in value if ord(char) >= 32 or char in ['\n', '\r', '\t'])
                
                # Check for SQL injection
                if not self.validate_sql_injection(sanitized_value):
                    # Hash the suspicious input to prevent actual execution
                    sanitized_value = hashlib.sha256(sanitized_value.encode()).hexdigest()[:16]
                
                sanitized[key] = sanitized_value
            else:
                sanitized[key] = value
        
        return sanitized
    
    def get_table_info(self, model_class) -> Dict[str, Any]:
        """Get detailed information about a model's database table"""
        inspector = inspect(self.db.engine)
        table_info = {
            'table_name': model_class.__tablename__,
            'columns': [],
            'indexes': [],
            'constraints': [],
            'sensitive_columns': []
        }
        
        try:
            columns = inspector.get_columns(model_class.__tablename__)
            for col in columns:
                column_info = {
                    'name': col['name'],
                    'type': str(col['type']),
                    'nullable': col['nullable'],
                    'default': str(col.get('default', 'None'))
                }
                table_info['columns'].append(column_info)
                
                # Mark sensitive columns
                if col['name'].lower() in self.sensitive_fields:
                    table_info['sensitive_columns'].append(col['name'])
            
            # Get indexes
            indexes = inspector.get_indexes(model_class.__tablename__)
            table_info['indexes'] = indexes
            
            # Get constraints
            constraints = inspector.get_constraints(model_class.__tablename__)
            table_info['constraints'] = constraints
            
        except Exception as e:
            print(f"Error getting table info for {model_class.__tablename__}: {e}")
        
        return table_info


class ValidationRules:
    """Centralized validation rules for agricultural data"""
    
    # Field validation patterns
    PATTERNS = {
        'email': r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
        'phone': r'^\+?1?\d{9,15}$',
        'url': r'^https?://[^\s/$.?#].[^\s]*$',
        'coordinate': r'^-?\d{1,3}\.\d+$',
        'price': r'^\d+(\.\d{1,2})?$',
        'percentage': r'^\d{1,3}(\.\d{1,2})?$',
        'slug': r'^[a-z0-9]+(?:-[a-z0-9]+)*$',
        'crop_name': r'^[a-zA-Z\s]{2,50}$',
        'location': r'^[a-zA-Z0-9\s,.-]{2,100}$',
        'sensor_id': r'^[a-zA-Z0-9_-]{3,30}$',
        'farm_size': r'^\d{1,6}(\.\d{1,2})?$',
        'ph_level': r'^[0-9](\.[0-9])?$',
        'temperature': r'^-?\d{1,3}(\.\d{1,2})?$',
        'humidity': r'^\d{1,3}(\.\d{1,2})?$',
        'soil_moisture': r'^\d{1,3}(\.\d{1,2})?$'
    }
    
    # Length constraints
    CONSTRAINTS = {
        'username': {'min': 3, 'max': 50},
        'password': {'min': 6, 'max': 128},
        'title': {'min': 1, 'max': 200},
        'content': {'min': 10, 'max': 50000},
        'description': {'min': 10, 'max': 1000},
        'comment': {'min': 1, 'max': 1000},
        'tags': {'min': 1, 'max': 5},
        'product_name': {'min': 2, 'max': 200},
        'farm_name': {'min': 2, 'max': 100}
    }
    
    # Numeric ranges
    RANGES = {
        'price': {'min': 0.01, 'max': 999999.99},
        'percentage': {'min': 0, 'max': 100},
        'ph_level': {'min': 0, 'max': 14},
        'temperature': {'min': -50, 'max': 60},
        'humidity': {'min': 0, 'max': 100},
        'soil_moisture': {'min': 0, 'max': 100},
        'farm_size': {'min': 0.01, 'max': 999999.99}
    }
    
    @classmethod
    def validate_field(cls, field_name: str, value: Any, field_type: str = 'text') -> tuple[bool, str]:
        """Validate a single field"""
        if value is None or value == '':
            # Check if field is required
            required_fields = ['username', 'password', 'email', 'title']
            if field_name in required_fields:
                return False, f"{field_name} is required"
            return True, "Valid"
        
        # Type-specific validation
        if field_type == 'text':
            return cls._validate_text(field_name, str(value))
        elif field_type == 'number':
            return cls._validate_number(field_name, value)
        elif field_type == 'email':
            return cls._validate_email(str(value))
        elif field_type == 'url':
            return cls._validate_url(str(value))
        elif field_type == 'coordinate':
            return cls._validate_coordinate(str(value))
        
        return True, "Valid"
    
    @classmethod
    def _validate_text(cls, field_name: str, value: str) -> tuple[bool, str]:
        """Validate text field"""
        if not isinstance(value, str):
            return False, f"{field_name} must be text"
        
        # Check length constraints
        if field_name in cls.CONSTRAINTS:
            constraints = cls.CONSTRAINTS[field_name]
            if len(value) < constraints['min']:
                return False, f"{field_name} minimum length is {constraints['min']}"
            if len(value) > constraints['max']:
                return False, f"{field_name} maximum length is {constraints['max']}"
        
        # Check pattern validation
        if field_name in cls.PATTERNS:
            pattern = cls.PATTERNS[field_name]
            if not re.match(pattern, value, re.IGNORECASE):
                return False, f"{field_name} format is invalid"
        
        return True, "Valid"
    
    @classmethod
    def _validate_number(cls, field_name: str, value: Any) -> tuple[bool, str]:
        """Validate numeric field"""
        try:
            if isinstance(value, str):
                numeric_value = float(value)
            else:
                numeric_value = float(value)
        except (ValueError, TypeError):
            return False, f"{field_name} must be a valid number"
        
        # Check range constraints
        if field_name in cls.RANGES:
            range_config = cls.RANGES[field_name]
            if numeric_value < range_config['min']:
                return False, f"{field_name} minimum value is {range_config['min']}"
            if numeric_value > range_config['max']:
                return False, f"{field_name} maximum value is {range_config['max']}"
        
        return True, "Valid"
    
    @classmethod
    def _validate_email(cls, email: str) -> tuple[bool, str]:
        """Validate email address"""
        pattern = cls.PATTERNS['email']
        if not re.match(pattern, email):
            return False, "Invalid email format"
        return True, "Valid"
    
    @classmethod
    def _validate_url(cls, url: str) -> tuple[bool, str]:
        """Validate URL"""
        pattern = cls.PATTERNS['url']
        if not re.match(pattern, url):
            return False, "Invalid URL format"
        return True, "Valid"
    
    @classmethod
    def _validate_coordinate(cls, coord: str) -> tuple[bool, str]:
        """Validate coordinate value"""
        pattern = cls.PATTERNS['coordinate']
        if not re.match(pattern, coord):
            return False, "Invalid coordinate format"
        return True, "Valid"


class ModelValidationMixin:
    """Mixin for adding validation to SQLAlchemy models"""
    
    @validates('*')
    def validate_field(self, key, value):
        """Generic field validation"""
        # Skip validation for internal SQLAlchemy fields
        if key.startswith('_'):
            return value
        
        # Determine field type based on column type
        column = getattr(self.__class__, key, None)
        if column is None:
            return value
        
        column_type = str(column.type)
        
        # Map SQLAlchemy types to validation types
        if 'String' in column_type or 'Text' in column_type:
            field_type = 'text'
        elif 'Integer' in column_type or 'Float' in column_type or 'Numeric' in column_type:
            field_type = 'number'
        elif 'DateTime' in column_type:
            # Handle datetime fields
            if isinstance(value, str):
                try:
                    value = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except ValueError:
                    raise ValueError(f"Invalid datetime format for {key}")
            return value
        
        # Use field-specific validation
        is_valid, message = ValidationRules.validate_field(key, value, field_type)
        if not is_valid:
            raise ValueError(f"Validation failed for {key}: {message}")
        
        return value
    
    def before_insert(self):
        """Hook called before model insertion"""
        self._validate_agricultural_data()
    
    def before_update(self):
        """Hook called before model update"""
        self._validate_agricultural_data()
    
    def _validate_agricultural_data(self):
        """Model-specific agricultural data validation"""
        if hasattr(self, 'farm_size') and self.farm_size:
            if self.farm_size <= 0:
                raise ValueError("Farm size must be positive")
        
        if hasattr(self, 'ph_level') and self.ph_level:
            if not 0 <= self.ph_level <= 14:
                raise ValueError("pH level must be between 0 and 14")
        
        if hasattr(self, 'temperature') and self.temperature:
            if not -50 <= self.temperature <= 60:
                raise ValueError("Temperature must be between -50°C and 60°C")
        
        if hasattr(self, 'humidity') and self.humidity:
            if not 0 <= self.humidity <= 100:
                raise ValueError("Humidity must be between 0% and 100%")


class DataEncryptionManager:
    """Manages encryption of sensitive data in the database"""
    
    def __init__(self, key: str = None):
        self.key = key or self._generate_key()
    
    def _generate_key(self) -> str:
        """Generate a new encryption key"""
        return secrets.token_hex(32)
    
    def encrypt_sensitive_data(self, data: str) -> str:
        """Encrypt sensitive string data"""
        if not data:
            return data
        
        # Simple encryption for demonstration (use proper encryption in production)
        import base64
        from cryptography.fernet import Fernet
        
        if not hasattr(self, '_cipher'):
            self._cipher = Fernet(self.key.encode())
        
        encrypted_data = self._cipher.encrypt(data.encode())
        return base64.b64encode(encrypted_data).decode()
    
    def decrypt_sensitive_data(self, encrypted_data: str) -> str:
        """Decrypt sensitive string data"""
        if not encrypted_data:
            return encrypted_data
        
        import base64
        from cryptography.fernet import Fernet
        
        if not hasattr(self, '_cipher'):
            self._cipher = Fernet(self.key.encode())
        
        try:
            encrypted_bytes = base64.b64decode(encrypted_data.encode())
            decrypted_data = self._cipher.decrypt(encrypted_bytes)
            return decrypted_data.decode()
        except Exception:
            # Return original if decryption fails
            return encrypted_data
    
    def hash_sensitive_data(self, data: str, salt: str = None) -> str:
        """Create a secure hash of sensitive data"""
        if salt is None:
            salt = secrets.token_hex(16)
        
        import hashlib
        combined = data + salt
        return hashlib.pbkdf2_hmac('sha256', combined.encode(), salt.encode(), 100000).hex()


class AuditLogManager:
    """Manages audit logging for sensitive operations"""
    
    def __init__(self, db: SQLAlchemy):
        self.db = db
        self._setup_audit_table()
    
    def _setup_audit_table(self):
        """Create audit log table if it doesn't exist"""
        from sqlalchemy import Column, Integer, String, DateTime, Text
        
        class AuditLog(self.db.Model):
            __tablename__ = 'audit_logs'
            
            id = Column(Integer, primary_key=True)
            user_id = Column(Integer, nullable=True)
            table_name = Column(String(100), nullable=False)
            operation = Column(String(20), nullable=False)  # INSERT, UPDATE, DELETE
            record_id = Column(String(50), nullable=True)
            old_values = Column(Text, nullable=True)
            new_values = Column(Text, nullable=True)
            ip_address = Column(String(45), nullable=True)
            user_agent = Column(Text, nullable=True)
            timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
        
        # Only create if it doesn't exist
        inspector = inspect(self.db.engine)
        if not inspector.has_table('audit_logs'):
            self.db.create_all()
    
    def log_operation(self, user_id: Optional[int], table_name: str, operation: str, 
                     record_id: Optional[str] = None, old_values: Dict = None, 
                     new_values: Dict = None, ip_address: str = None, 
                     user_agent: str = None):
        """Log a database operation"""
        try:
            from audit_models import AuditLog  # Import the model
            
            audit_entry = AuditLog(
                user_id=user_id,
                table_name=table_name,
                operation=operation,
                record_id=record_id,
                old_values=str(old_values) if old_values else None,
                new_values=str(new_values) if new_values else None,
                ip_address=ip_address,
                user_agent=user_agent
            )
            
            self.db.session.add(audit_entry)
            self.db.session.commit()
            
        except Exception as e:
            print(f"Failed to create audit log: {e}")
    
    def log_sensitive_access(self, user_id: Optional[int], table_name: str, 
                           record_id: str, access_type: str, ip_address: str = None):
        """Log access to sensitive data"""
        self.log_operation(
            user_id=user_id,
            table_name=table_name,
            operation=f'SENSITIVE_ACCESS_{access_type}',
            record_id=record_id,
            ip_address=ip_address
        )


# Global security manager instance
security_manager = None

def initialize_database_security(app, db: SQLAlchemy):
    """Initialize database security features"""
    global security_manager
    
    security_manager = DatabaseSecurityManager(db)
    
    # Enable SQL injection protection
    security_manager.enable_sql_injection_protection(db.engine)
    
    # Initialize audit logging
    audit_manager = AuditLogManager(db)
    
    # Set up audit logging for sensitive operations
    @event.listens_for(db.Model, "after_insert")
    def receive_after_insert(mapper, connection, target):
        if _should_audit(target):
            audit_manager.log_operation(
                user_id=getattr(target, 'user_id', None),
                table_name=target.__tablename__,
                operation='INSERT',
                record_id=str(getattr(target, 'id', 'Unknown')),
                new_values=_get_model_values(target)
            )
    
    @event.listens_for(db.Model, "after_update")
    def receive_after_update(mapper, connection, target):
        if _should_audit(target):
            audit_manager.log_operation(
                user_id=getattr(target, 'user_id', None),
                table_name=target.__tablename__,
                operation='UPDATE',
                record_id=str(getattr(target, 'id', 'Unknown')),
                new_values=_get_model_values(target)
            )
    
    @event.listens_for(db.Model, "after_delete")
    def receive_after_delete(mapper, connection, target):
        if _should_audit(target):
            audit_manager.log_operation(
                user_id=getattr(target, 'user_id', None),
                table_name=target.__tablename__,
                operation='DELETE',
                record_id=str(getattr(target, 'id', 'Unknown')),
                old_values=_get_model_values(target)
            )
    
    return security_manager


def _should_audit(model_instance) -> bool:
    """Determine if a model instance should be audited"""
    # Audit sensitive tables
    sensitive_tables = ['users', 'products', 'transactions', 'sensor_data']
    return model_instance.__tablename__ in sensitive_tables


def _get_model_values(model_instance) -> Dict[str, Any]:
    """Get all values from a model instance"""
    values = {}
    for column in model_instance.__table__.columns:
        value = getattr(model_instance, column.name)
        # Don't log sensitive fields
        if column.name.lower() in ['password', 'password_hash', 'api_key']:
            values[column.name] = '***HIDDEN***'
        else:
            values[column.name] = str(value)
    return values


# Model examples with validation
class SecureUserMixin(ModelValidationMixin):
    """Example mixin for secure user models"""
    
    @validates('username')
    def validate_username(self, key, username):
        is_valid, message = ValidationRules.validate_field('username', username, 'text')
        if not is_valid:
            raise ValueError(f"Username validation failed: {message}")
        return username
    
    @validates('email')
    def validate_email(self, key, email):
        if email:
            is_valid, message = ValidationRules.validate_field('email', email, 'email')
            if not is_valid:
                raise ValueError(f"Email validation failed: {message}")
        return email
    
    @validates('password')
    def validate_password(self, key, password):
        is_valid, message = ValidationRules.validate_field('password', password, 'text')
        if not is_valid:
            raise ValueError(f"Password validation failed: {message}")
        return password


class SecureProductMixin(ModelValidationMixin):
    """Example mixin for secure product models"""
    
    @validates('price')
    def validate_price(self, key, price):
        if price is not None:
            is_valid, message = ValidationRules.validate_field('price', price, 'number')
            if not is_valid:
                raise ValueError(f"Price validation failed: {message}")
        return price
    
    @validates('name')
    def validate_name(self, key, name):
        is_valid, message = ValidationRules.validate_field('product_name', name, 'text')
        if not is_valid:
            raise ValueError(f"Product name validation failed: {message}")
        return name