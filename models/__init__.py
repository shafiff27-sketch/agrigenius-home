# Agricultural Domain Models
"""
Enhanced agricultural domain models with proper relationships,
validation, and production-ready patterns.
"""

from datetime import datetime, timezone
from typing import Optional, Dict, Any
import json
import uuid

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, text
from sqlalchemy.orm import validates
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import UserMixin

db = SQLAlchemy()


class TimestampMixin:
    """Mixin for adding created_at and updated_at timestamps"""
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), 
                          onupdate=lambda: datetime.now(timezone.utc), nullable=False)


class User(UserMixin, TimestampMixin, db.Model):
    """Enhanced User model with proper validation and relationships"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    
    # Role-based access control
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    is_admin = db.Column(db.Boolean, default=False, nullable=False)
    is_doc_poster = db.Column(db.Boolean, default=False, nullable=False)
    
    # Profile information
    first_name = db.Column(db.String(50), nullable=True)
    last_name = db.Column(db.String(50), nullable=True)
    avatar_url = db.Column(db.String(500), nullable=True)
    bio = db.Column(db.Text, nullable=True)
    location = db.Column(db.String(100), nullable=True)
    farm_size = db.Column(db.Float, nullable=True)  # in acres/hectares
    farm_type = db.Column(db.String(50), nullable=True)
    
    # Settings
    preferred_units = db.Column(db.String(10), default='metric')  # metric, imperial
    language = db.Column(db.String(10), default='en')
    timezone = db.Column(db.String(50), default='UTC')
    
    # Relationships
    articles = db.relationship('Article', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    docs = db.relationship('Documentation', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    products = db.relationship('Product', backref='seller', lazy='dynamic', cascade='all, delete-orphan')
    
    # Community relationships
    posts = db.relationship('CommunityPost', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    comments = db.relationship('PostComment', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    votes = db.relationship('Vote', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    memberships = db.relationship('CommunityMembership', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    # Tutorial relationships
    tutorial_series = db.relationship('TutorialSeries', backref='instructor', lazy='dynamic', cascade='all, delete-orphan')
    tutorial_progress = db.relationship('TutorialProgress', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    # Resources
    shared_resources = db.relationship('SharedResource', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    
    # Chat relationships
    conversations = db.relationship('Conversation', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    memories = db.relationship('UserMemory', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    ai_mode_preferences = db.relationship('UserAIModePreference', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    # Engagement
    likes = db.relationship('Like', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    saved_articles = db.relationship('SavedArticle', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    comments_relation = db.relationship('Comment', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    # Karma system
    karma = db.relationship('UserKarma', uselist=False, backref='user', cascade='all, delete-orphan')
    
    @validates('username')
    def validate_username(self, key, username):
        if not username or len(username) < 3:
            raise ValueError('Username must be at least 3 characters long')
        if len(username) > 80:
            raise ValueError('Username must be less than 80 characters')
        return username
    
    @validates('email')
    def validate_email(self, key, email):
        if email and '@' not in email:
            raise ValueError('Invalid email address')
        return email
    
    def set_password(self, password: str):
        """Set password hash"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password: str) -> bool:
        """Check password against hash"""
        return check_password_hash(self.password_hash, password)
    
    def get_full_name(self) -> str:
        """Get user's full name"""
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.username
    
    def has_permission(self, permission: str) -> bool:
        """Check if user has specific permission"""
        if self.is_admin:
            return True
        
        permissions = {
            'post_documents': self.is_doc_poster,
            'moderate': self.is_admin,
            'create_tutorials': self.is_admin or self.is_doc_poster,
            'manage_marketplace': self.is_admin
        }
        
        return permissions.get(permission, False)
    
    def get_engagement_score(self) -> int:
        """Calculate user engagement score"""
        score = 0
        score += len([a for a in self.articles if a.verified]) * 10
        score += len([d for d in self.docs if d.verified]) * 15
        score += self.karma.total_karma if self.karma else 0
        return score
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert user to dictionary"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.get_full_name(),
            'is_admin': self.is_admin,
            'is_doc_poster': self.is_doc_poster,
            'avatar_url': self.avatar_url,
            'bio': self.bio,
            'location': self.location,
            'farm_size': self.farm_size,
            'farm_type': self.farm_type,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'engagement_score': self.get_engagement_score()
        }
    
    def __repr__(self):
        return f'<User {self.username}>'


class Article(TimestampMixin, db.Model):
    """Enhanced Article model with content management features"""
    __tablename__ = 'articles'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    slug = db.Column(db.String(220), unique=True, index=True)
    content = db.Column(db.Text, nullable=False)
    excerpt = db.Column(db.Text, nullable=True)
    
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Content management
    status = db.Column(db.String(20), default='published')  # draft, published, archived
    verified = db.Column(db.Boolean, default=False, index=True)
    featured = db.Column(db.Boolean, default=False, index=True)
    
    # SEO and categorization
    category = db.Column(db.String(50), nullable=True, index=True)
    tags = db.Column(db.Text, nullable=True)  # JSON string of tags
    
    # Media attachments
    image_url = db.Column(db.String(500), nullable=True)
    video_url = db.Column(db.String(500), nullable=True)
    audio_url = db.Column(db.String(500), nullable=True)
    file_type = db.Column(db.String(50))  # 'image', 'video', 'audio', 'none'
    
    # Engagement metrics
    views = db.Column(db.Integer, default=0, index=True)
    likes = db.Column(db.Integer, default=0, index=True)
    shares = db.Column(db.Integer, default=0)
    
    # Reading time estimation
    reading_time = db.Column(db.Integer, nullable=True)  # in minutes
    
    # Relationships
    comments = db.relationship('Comment', backref='article', lazy='dynamic', cascade='all, delete-orphan')
    likes_relation = db.relationship('Like', backref='article', lazy='dynamic', cascade='all, delete-orphan')
    saved_by = db.relationship('SavedArticle', backref='article', lazy='dynamic', cascade='all, delete-orphan')
    
    @validates('title')
    def validate_title(self, key, title):
        if not title or len(title) < 3:
            raise ValueError('Title must be at least 3 characters long')
        if len(title) > 200:
            raise ValueError('Title must be less than 200 characters')
        return title
    
    def calculate_reading_time(self) -> int:
        """Calculate estimated reading time in minutes"""
        if not self.content:
            return 1
        
        # Average reading speed: 200 words per minute
        word_count = len(self.content.split())
        return max(1, round(word_count / 200))
    
    def generate_slug(self) -> str:
        """Generate URL-friendly slug from title"""
        import re
        slug = re.sub(r'[^\w\s-]', '', self.title.lower())
        slug = re.sub(r'[-\s]+', '-', slug)
        return slug[:200]  # Ensure slug length is within limits
    
    def get_tags_list(self) -> list:
        """Get tags as list"""
        if not self.tags:
            return []
        try:
            return json.loads(self.tags)
        except (json.JSONDecodeError, TypeError):
            return []
    
    def set_tags_list(self, tags: list):
        """Set tags from list"""
        self.tags = json.dumps(tags) if tags else None
    
    def increment_views(self):
        """Increment view count"""
        self.views += 1
        db.session.commit()
    
    def increment_likes(self):
        """Increment like count"""
        self.likes += 1
        db.session.commit()
    
    def decrement_likes(self):
        """Decrement like count"""
        self.likes = max(0, self.likes - 1)
        db.session.commit()
    
    def to_dict(self, include_content: bool = False) -> Dict[str, Any]:
        """Convert article to dictionary"""
        data = {
            'id': self.id,
            'title': self.title,
            'slug': self.slug,
            'excerpt': self.excerpt,
            'author': self.author.get_full_name() if self.author else None,
            'category': self.category,
            'tags': self.get_tags_list(),
            'image_url': self.image_url,
            'video_url': self.video_url,
            'audio_url': self.audio_url,
            'file_type': self.file_type,
            'views': self.views,
            'likes': self.likes,
            'reading_time': self.reading_time or self.calculate_reading_time(),
            'verified': self.verified,
            'featured': self.featured,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_content:
            data['content'] = self.content
        
        return data
    
    def save(self):
        """Save article with automatic slug generation and reading time calculation"""
        if not self.slug:
            self.slug = self.generate_slug()
        
        self.reading_time = self.calculate_reading_time()
        
        # Generate excerpt if not provided
        if not self.excerpt and self.content:
            self.excerpt = self.content[:200] + ('...' if len(self.content) > 200 else '')
        
        db.session.add(self)
        db.session.commit()
    
    def __repr__(self):
        return f'<Article {self.title}>'


class Product(TimestampMixin, db.Model):
    """Enhanced Product model for marketplace functionality"""
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False, index=True)
    slug = db.Column(db.String(220), unique=True, index=True)
    description = db.Column(db.Text, nullable=False)
    short_description = db.Column(db.Text, nullable=True)
    
    price = db.Column(db.Float, nullable=False, index=True)
    compare_at_price = db.Column(db.Float, nullable=True)  # For showing discounts
    
    category = db.Column(db.String(100), nullable=False, index=True)
    subcategory = db.Column(db.String(100), nullable=True, index=True)
    
    seller_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Inventory
    stock_quantity = db.Column(db.Integer, default=1, index=True)
    low_stock_threshold = db.Column(db.Integer, default=5)
    track_inventory = db.Column(db.Boolean, default=True)
    
    # Availability
    is_available = db.Column(db.Boolean, default=True, index=True)
    is_featured = db.Column(db.Boolean, default=False, index=True)
    
    # Media
    primary_image_url = db.Column(db.String(500), nullable=True)
    image_urls = db.Column(db.Text, nullable=True)  # JSON string of additional images
    
    # Product specifications
    specifications = db.Column(db.Text, nullable=True)  # JSON string of specs
    weight = db.Column(db.Float, nullable=True)
    dimensions = db.Column(db.String(100), nullable=True)
    
    # SEO
    meta_title = db.Column(db.String(200), nullable=True)
    meta_description = db.Column(db.String(300), nullable=True)
    
    # Engagement metrics
    views = db.Column(db.Integer, default=0, index=True)
    likes = db.Column(db.Integer, default=0, index=True)
    
    # Relationships
    seller = db.relationship('User', backref='products_relation', lazy='joined')
    
    @validates('name')
    def validate_name(self, key, name):
        if not name or len(name) < 3:
            raise ValueError('Product name must be at least 3 characters long')
        return name
    
    def generate_slug(self) -> str:
        """Generate URL-friendly slug"""
        import re
        slug = re.sub(r'[^\w\s-]', '', self.name.lower())
        slug = re.sub(r'[-\s]+', '-', slug)
        return slug[:200]
    
    def is_low_stock(self) -> bool:
        """Check if product is low on stock"""
        return self.stock_quantity <= self.low_stock_threshold
    
    def is_out_of_stock(self) -> bool:
        """Check if product is out of stock"""
        return self.stock_quantity <= 0
    
    def get_discount_percentage(self) -> int:
        """Calculate discount percentage"""
        if not self.compare_at_price or self.compare_at_price <= self.price:
            return 0
        return int(((self.compare_at_price - self.price) / self.compare_at_price) * 100)
    
    def get_images_list(self) -> list:
        """Get additional images as list"""
        if not self.image_urls:
            return []
        try:
            return json.loads(self.image_urls)
        except (json.JSONDecodeError, TypeError):
            return []
    
    def set_images_list(self, images: list):
        """Set additional images from list"""
        self.image_urls = json.dumps(images) if images else None
    
    def get_specifications_dict(self) -> Dict[str, Any]:
        """Get specifications as dictionary"""
        if not self.specifications:
            return {}
        try:
            return json.loads(self.specifications)
        except (json.JSONDecodeError, TypeError):
            return {}
    
    def set_specifications_dict(self, specs: Dict[str, Any]):
        """Set specifications from dictionary"""
        self.specifications = json.dumps(specs) if specs else None
    
    def increment_views(self):
        """Increment view count"""
        self.views += 1
        db.session.commit()
    
    def save(self):
        """Save product with automatic slug generation"""
        if not self.slug:
            self.slug = self.generate_slug()
        
        # Generate short description if not provided
        if not self.short_description and self.description:
            self.short_description = self.description[:150] + ('...' if len(self.description) > 150 else '')
        
        db.session.add(self)
        db.session.commit()
    
    def to_dict(self, include_seller: bool = False) -> Dict[str, Any]:
        """Convert product to dictionary"""
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'short_description': self.short_description,
            'price': self.price,
            'compare_at_price': self.compare_at_price,
            'category': self.category,
            'subcategory': self.subcategory,
            'primary_image_url': self.primary_image_url,
            'images': self.get_images_list(),
            'stock_quantity': self.stock_quantity,
            'is_available': self.is_available,
            'is_featured': self.is_featured,
            'is_low_stock': self.is_low_stock(),
            'is_out_of_stock': self.is_out_of_stock(),
            'discount_percentage': self.get_discount_percentage(),
            'specifications': self.get_specifications_dict(),
            'weight': self.weight,
            'dimensions': self.dimensions,
            'views': self.views,
            'likes': self.likes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_seller and self.seller:
            data['seller'] = {
                'id': self.seller.id,
                'username': self.seller.username,
                'full_name': self.seller.get_full_name()
            }
        
        return data
    
    def __repr__(self):
        return f'<Product {self.name}>'


class Conversation(TimestampMixin, db.Model):
    """Enhanced Conversation model for chat functionality"""
    __tablename__ = 'conversations'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    session_id = db.Column(db.String(100), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False, default='New Chat')
    
    # AI interaction state
    ai_mode_id = db.Column(db.Integer, db.ForeignKey('ai_modes.id'), nullable=True)
    is_active = db.Column(db.Boolean, default=True, index=True)
    is_pinned = db.Column(db.Boolean, default=False, index=True)
    
    # Message metadata
    message_count = db.Column(db.Integer, default=0, index=True)
    last_message_at = db.Column(db.DateTime, nullable=True)
    
    # Relationships
    messages = db.relationship('ChatMessage', backref='conversation', 
                              lazy='dynamic', cascade='all, delete-orphan',
                              order_by='ChatMessage.timestamp')
    ai_mode = db.relationship('AIMode', backref='conversations')
    
    def update_message_count(self):
        """Update message count"""
        self.message_count = self.messages.count()
        self.last_message_at = self.messages.order_by(ChatMessage.timestamp.desc()).first().timestamp if self.messages.first() else None
        db.session.commit()
    
    def to_dict(self, include_messages: bool = False) -> Dict[str, Any]:
        """Convert conversation to dictionary"""
        data = {
            'id': self.id,
            'title': self.title,
            'message_count': self.message_count,
            'is_active': self.is_active,
            'is_pinned': self.is_pinned,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'last_message_at': self.last_message_at.isoformat() if self.last_message_at else None
        }
        
        if self.ai_mode:
            data['ai_mode'] = {
                'id': self.ai_mode.id,
                'name': self.ai_mode.name,
                'display_name': self.ai_mode.display_name
            }
        
        if include_messages:
            data['messages'] = [msg.to_dict() for msg in self.messages.all()]
        
        return data
    
    def __repr__(self):
        return f'<Conversation {self.title}>'


class AIMode(TimestampMixin, db.Model):
    """AI Mode configuration model"""
    __tablename__ = 'ai_modes'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True, index=True)
    display_name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    
    # UI configuration
    icon = db.Column(db.String(50), nullable=False)
    color = db.Column(db.String(20), nullable=False)
    is_active = db.Column(db.Boolean, default=True, index=True)
    
    # Behavior configuration
    system_prompt = db.Column(db.Text, nullable=True)
    temperature = db.Column(db.Float, default=0.7)
    max_tokens = db.Column(db.Integer, default=1000)
    
    # Usage tracking
    usage_count = db.Column(db.Integer, default=0)
    
    def increment_usage(self):
        """Increment usage count"""
        self.usage_count += 1
        db.session.commit()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert AI mode to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'display_name': self.display_name,
            'description': self.description,
            'icon': self.icon,
            'color': self.color,
            'is_active': self.is_active,
            'usage_count': self.usage_count,
            'system_prompt': self.system_prompt,
            'temperature': self.temperature,
            'max_tokens': self.max_tokens
        }
    
    def __repr__(self):
        return f'<AIMode {self.name}>'


# Additional utility models for community features
class CommunityPost(TimestampMixin, db.Model):
    """Reddit-style community posts"""
    __tablename__ = 'community_posts'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(300), nullable=False, index=True)
    content = db.Column(db.Text, nullable=True)
    url = db.Column(db.String(500), nullable=True)
    post_type = db.Column(db.String(20), default='text', index=True)  # text, link, image, video
    
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    community_id = db.Column(db.Integer, db.ForeignKey('sub_communities.id'), nullable=True)
    
    # Voting
    upvotes = db.Column(db.Integer, default=0, index=True)
    downvotes = db.Column(db.Integer, default=0, index=True)
    score = db.Column(db.Integer, default=0, index=True)
    
    # Status
    comment_count = db.Column(db.Integer, default=0, index=True)
    is_stickied = db.Column(db.Boolean, default=False, index=True)
    is_locked = db.Column(db.Boolean, default=False, index=True)
    is_deleted = db.Column(db.Boolean, default=False, index=True)
    
    def update_score(self):
        """Update post score based on votes"""
        self.score = self.upvotes - self.downvotes
        db.session.commit()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert post to dictionary"""
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'url': self.url,
            'post_type': self.post_type,
            'upvotes': self.upvotes,
            'downvotes': self.downvotes,
            'score': self.score,
            'comment_count': self.comment_count,
            'is_stickied': self.is_stickied,
            'is_locked': self.is_locked,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def __repr__(self):
        return f'<CommunityPost {self.title[:50]}>'


# Database utilities
def init_db(app):
    """Initialize database with application"""
    db.init_app(app)
    
    with app.app_context():
        db.create_all()
        
        # Initialize default AI modes if they don't exist
        if AIMode.query.count() == 0:
            default_modes = [
                {
                    'name': 'learn',
                    'display_name': 'Learn',
                    'description': 'Focus on educational content and agricultural learning',
                    'icon': 'fa-graduation-cap',
                    'color': '#4CAF50',
                    'system_prompt': 'You are an agricultural educator. Focus on teaching and explaining concepts clearly.',
                    'temperature': 0.7,
                    'max_tokens': 1500
                },
                {
                    'name': 'analyze',
                    'display_name': 'Analyze',
                    'description': 'Data analysis and agricultural insights',
                    'icon': 'fa-chart-line',
                    'color': '#FF9800',
                    'system_prompt': 'You are a data analyst specializing in agriculture. Focus on insights and analysis.',
                    'temperature': 0.5,
                    'max_tokens': 1000
                },
                {
                    'name': 'assist',
                    'display_name': 'Assist',
                    'description': 'General farming assistance and advice',
                    'icon': 'fa-robot',
                    'color': '#9C27B0',
                    'system_prompt': 'You are a helpful farming assistant. Provide practical advice and solutions.',
                    'temperature': 0.8,
                    'max_tokens': 1200
                },
                {
                    'name': 'creative',
                    'display_name': 'Creative',
                    'description': 'Innovative farming ideas and creative solutions',
                    'icon': 'fa-lightbulb',
                    'color': '#E91E63',
                    'system_prompt': 'You are a creative agricultural innovator. Think outside the box and propose novel ideas.',
                    'temperature': 0.9,
                    'max_tokens': 1500
                }
            ]
            
            for mode_data in default_modes:
                mode = AIMode(**mode_data)
                db.session.add(mode)
            
            db.session.commit()
            app.logger.info('Default AI modes initialized')


def get_or_create_user_session(session_id: str) -> str:
    """Get or create a session ID for anonymous users"""
    if not session_id:
        session_id = str(uuid.uuid4())
    return session_id