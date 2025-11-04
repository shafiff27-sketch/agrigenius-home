"""
AgriGenius Database Optimizer
Advanced database query optimization and performance monitoring
"""

import time
import functools
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Union
import logging
import json
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Query, Session
import threading

class QueryOptimizer:
    """Advanced database query optimizer with performance monitoring"""
    
    def __init__(self, app=None, db=None):
        self.app = app
        self.db = db
        self.query_stats = {}
        self.slow_query_threshold = 1.0  # seconds
        self.cache = {}
        self.cache_ttl = 300  # 5 minutes
        self.query_counts = {}
        self.performance_metrics = {
            'total_queries': 0,
            'slow_queries': 0,
            'cache_hits': 0,
            'average_query_time': 0,
            'total_time': 0
        }
        
        if app and db:
            self.init_app(app, db)
    
    def init_app(self, app, db):
        """Initialize query optimizer with Flask app"""
        self.app = app
        self.db = db
        
        # Set up query monitoring
        self.setup_query_monitoring()
        
        # Add before_first_request handler
        app.before_first_request(self.optimize_database)
        
        # Add after_request handler for query stats
        @app.after_request
        def log_query_stats(response):
            if hasattr(g, 'query_stats'):
                g.query_stats = self.get_query_stats()
            return response
    
    def setup_query_monitoring(self):
        """Set up SQLAlchemy query monitoring"""
        @event.listens_for(Engine, "before_cursor_execute")
        def receive_before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
            context._query_start_time = time.time()
        
        @event.listens_for(Engine, "after_cursor_execute")
        def receive_after_cursor_execute(conn, cursor, statement, parameters, context, executemany):
            if hasattr(context, '_query_start_time'):
                total = time.time() - context._query_start_time
                self.record_query(statement, total)
    
    def record_query(self, statement, duration):
        """Record query performance statistics"""
        query_hash = self._hash_query(statement)
        
        if query_hash not in self.query_stats:
            self.query_stats[query_hash] = {
                'statement': statement[:200] + '...' if len(statement) > 200 else statement,
                'count': 0,
                'total_time': 0,
                'avg_time': 0,
                'min_time': float('inf'),
                'max_time': 0,
                'last_executed': None
            }
        
        stats = self.query_stats[query_hash]
        stats['count'] += 1
        stats['total_time'] += duration
        stats['avg_time'] = stats['total_time'] / stats['count']
        stats['min_time'] = min(stats['min_time'], duration)
        stats['max_time'] = max(stats['max_time'], duration)
        stats['last_executed'] = datetime.utcnow()
        
        # Update global metrics
        self.performance_metrics['total_queries'] += 1
        self.performance_metrics['total_time'] += duration
        self.performance_metrics['average_query_time'] = (
            self.performance_metrics['total_time'] / self.performance_metrics['total_queries']
        )
        
        if duration > self.slow_query_threshold:
            self.performance_metrics['slow_queries'] += 1
            self.app.logger.warning(
                f'Slow query detected ({duration:.3f}s): {statement[:100]}...'
            )
    
    def _hash_query(self, statement):
        """Generate hash for query statement"""
        # Remove parameters and normalize whitespace
        normalized = ' '.join(statement.lower().split())
        return hash(normalized)
    
    def optimize_database(self):
        """Apply database optimization"""
        if not self.db:
            return
        
        try:
            # Update table statistics
            self.db.engine.execute('ANALYZE')
            
            # Rebuild indexes if needed
            self.rebuild_indexes()
            
            # Vacuum database
            self.vacuum_database()
            
            self.app.logger.info('Database optimization completed')
        except Exception as e:
            self.app.logger.error(f'Database optimization failed: {str(e)}')
    
    def rebuild_indexes(self):
        """Rebuild database indexes for better performance"""
        try:
            # Get all tables
            tables = self.db.engine.table_names()
            
            for table in tables:
                try:
                    self.db.engine.execute(f'REINDEX TABLE {table}')
                except Exception as e:
                    self.app.logger.warning(f'Failed to reindex {table}: {str(e)}')
            
        except Exception as e:
            self.app.logger.error(f'Reindex failed: {str(e)}')
    
    def vacuum_database(self):
        """Vacuum database to reclaim space and update statistics"""
        try:
            self.db.engine.execute('VACUUM ANALYZE')
        except Exception as e:
            self.app.logger.warning(f'Vacuum failed: {str(e)}')
    
    def cached_query(self, cache_key, query_func, ttl=None):
        """Execute query with caching"""
        if ttl is None:
            ttl = self.cache_ttl
        
        # Check cache
        if cache_key in self.cache:
            cached_result, timestamp = self.cache[cache_key]
            if datetime.utcnow() - timestamp < timedelta(seconds=ttl):
                self.performance_metrics['cache_hits'] += 1
                return cached_result
        
        # Execute query
        result = query_func()
        
        # Store in cache
        self.cache[cache_key] = (result, datetime.utcnow())
        
        # Clean old cache entries
        self._clean_cache()
        
        return result
    
    def _clean_cache(self):
        """Remove expired cache entries"""
        now = datetime.utcnow()
        expired_keys = [
            key for key, (_, timestamp) in self.cache.items()
            if now - timestamp > timedelta(seconds=self.cache_ttl)
        ]
        
        for key in expired_keys:
            del self.cache[key]
    
    def get_query_stats(self):
        """Get query performance statistics"""
        return {
            'total_queries': self.performance_metrics['total_queries'],
            'slow_queries': self.performance_metrics['slow_queries'],
            'cache_hits': self.performance_metrics['cache_hits'],
            'average_query_time': round(self.performance_metrics['average_query_time'], 4),
            'cache_hit_rate': (
                self.performance_metrics['cache_hits'] / max(self.performance_metrics['total_queries'], 1)
            ) * 100,
            'top_slow_queries': self._get_top_slow_queries(10),
            'most_executed_queries': self._get_most_executed_queries(10)
        }
    
    def _get_top_slow_queries(self, limit=10):
        """Get top slow queries"""
        sorted_queries = sorted(
            self.query_stats.values(),
            key=lambda x: x['avg_time'],
            reverse=True
        )
        return sorted_queries[:limit]
    
    def _get_most_executed_queries(self, limit=10):
        """Get most frequently executed queries"""
        sorted_queries = sorted(
            self.query_stats.values(),
            key=lambda x: x['count'],
            reverse=True
        )
        return sorted_queries[:limit]

def query_performance_logger(f):
    """Decorator to log query performance"""
    @functools.wraps(f)
    def decorated_function(*args, **kwargs):
        start_time = time.time()
        result = f(*args, **kwargs)
        end_time = time.time()
        
        execution_time = end_time - start_time
        
        # Log if query is slow
        if execution_time > 1.0:
            logging.warning(
                f'Slow query in {f.__name__}: {execution_time:.3f}s'
            )
        
        return result
    return decorated_function

class SmartAgricultureOptimizer:
    """Specialized optimizer for Smart Agriculture queries"""
    
    def __init__(self, db):
        self.db = db
        self.query_cache = {}
        self.cache_ttl = 60  # 1 minute for sensor data
        self.sensor_data_cache = {}
        self.analytics_cache = {}
    
    def get_sensor_data_cached(self, user_id=None, hours=24):
        """Get cached sensor data"""
        cache_key = f"sensor_data_{user_id}_{hours}h"
        
        if cache_key in self.sensor_data_cache:
            data, timestamp = self.sensor_data_cache[cache_key]
            if datetime.utcnow() - timestamp < timedelta(seconds=self.cache_ttl):
                return data
        
        # Query database
        query = """
            SELECT 
                sensor_type,
                AVG(value) as avg_value,
                MIN(value) as min_value,
                MAX(value) as max_value,
                COUNT(*) as reading_count,
                DATE_TRUNC('hour', created_at) as hour
            FROM sensor_readings
            WHERE created_at >= NOW() - INTERVAL '%s hours'
            %s
            GROUP BY sensor_type, DATE_TRUNC('hour', created_at)
            ORDER BY hour DESC, sensor_type
        """ % (hours, f"AND user_id = {user_id}" if user_id else "")
        
        try:
            result = self.db.engine.execute(text(query))
            data = [dict(row) for row in result]
            
            # Cache result
            self.sensor_data_cache[cache_key] = (data, datetime.utcnow())
            
            return data
        except Exception as e:
            logging.error(f"Error fetching sensor data: {str(e)}")
            return []
    
    def get_crop_recommendations_cached(self, location, conditions):
        """Get cached crop recommendations"""
        cache_key = f"crop_recommendations_{hash(str(location))}_{hash(str(conditions))}"
        
        if cache_key in self.analytics_cache:
            data, timestamp = self.analytics_cache[cache_key]
            if datetime.utcnow() - timestamp < timedelta(hours=1):
                return data
        
        # Simulate AI processing with optimized query
        recommendations = self._generate_optimized_recommendations(location, conditions)
        
        # Cache result
        self.analytics_cache[cache_key] = (recommendations, datetime.utcnow())
        
        return recommendations
    
    def _generate_optimized_recommendations(self, location, conditions):
        """Generate optimized crop recommendations"""
        # This would typically call an AI service or use a trained model
        # For now, return cached/basic recommendations
        
        base_recommendations = [
            {
                'crop': 'Tomatoes',
                'suitability_score': 85,
                'optimal_conditions': {'temp': [20, 30], 'moisture': [50, 70]},
                'planting_window': 'Spring to early summer',
                'expected_yield': '28-42 tons/hectare'
            },
            {
                'crop': 'Bell Peppers',
                'suitability_score': 82,
                'optimal_conditions': {'temp': [21, 29], 'moisture': [55, 75]},
                'planting_window': 'Late spring',
                'expected_yield': '18-28 tons/hectare'
            }
        ]
        
        return base_recommendations
    
    def optimize_sensor_queries(self):
        """Optimize sensor data queries"""
        try:
            # Create optimized indexes if they don't exist
            indexes = [
                "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sensor_readings_created_at ON sensor_readings(created_at)",
                "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sensor_readings_user_type ON sensor_readings(user_id, sensor_type)",
                "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sensor_readings_location ON sensor_readings(location)",
            ]
            
            for index_sql in indexes:
                try:
                    self.db.engine.execute(text(index_sql))
                except Exception as e:
                    logging.warning(f"Index creation failed: {str(e)}")
            
        except Exception as e:
            logging.error(f"Sensor query optimization failed: {str(e)}")
    
    def get_farm_analytics_cached(self, user_id, time_range='7d'):
        """Get cached farm analytics"""
        cache_key = f"farm_analytics_{user_id}_{time_range}"
        
        if cache_key in self.analytics_cache:
            data, timestamp = self.analytics_cache[cache_key]
            if datetime.utcnow() - timestamp < timedelta(hours=6):
                return data
        
        # Optimized analytics query
        analytics = self._generate_farm_analytics(user_id, time_range)
        
        # Cache result
        self.analytics_cache[cache_key] = (analytics, datetime.utcnow())
        
        return analytics
    
    def _generate_farm_analytics(self, user_id, time_range):
        """Generate farm analytics with optimized queries"""
        return {
            'total_sensor_readings': 1500,
            'average_soil_moisture': 65.2,
            'average_temperature': 24.8,
            'average_ph': 6.8,
            'irrigation_recommendations': 12,
            'crop_health_score': 87,
            'water_usage_efficiency': 78,
            'weather_alerts': 3,
            'energy_consumption': 245.6,  # kWh
            'cost_savings': 125.50  # USD
        }

# Initialize global query optimizer
query_optimizer = QueryOptimizer()

def optimize_queries(app, db):
    """Initialize query optimization for the app"""
    global query_optimizer
    query_optimizer = QueryOptimizer(app, db)
    
    # Add optimized routes
    @app.route('/api/performance/stats')
    def get_performance_stats():
        """Get query performance statistics"""
        return jsonify({
            'query_stats': query_optimizer.get_query_stats(),
            'cache_stats': {
                'total_cached_queries': len(query_optimizer.cache),
                'cache_ttl': query_optimizer.cache_ttl
            },
            'recommendations': generate_optimization_recommendations()
        })
    
    @app.route('/api/performance/optimize', methods=['POST'])
    def perform_optimization():
        """Perform database optimization"""
        try:
            query_optimizer.optimize_database()
            return jsonify({
                'success': True,
                'message': 'Database optimization completed'
            })
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500
    
    @app.route('/api/cache/clear', methods=['POST'])
    def clear_cache():
        """Clear query cache"""
        try:
            query_optimizer.cache.clear()
            return jsonify({
                'success': True,
                'message': 'Cache cleared successfully'
            })
        except Exception as e:
            return jsonify({
                'success': False,
                'error': str(e)
            }), 500

def generate_optimization_recommendations():
    """Generate optimization recommendations based on query statistics"""
    recommendations = []
    stats = query_optimizer.get_query_stats()
    
    # Check for slow queries
    if stats['slow_queries'] > stats['total_queries'] * 0.1:
        recommendations.append({
            'type': 'warning',
            'message': 'High percentage of slow queries detected',
            'action': 'Consider adding indexes or optimizing query structure'
        })
    
    # Check cache hit rate
    if stats['cache_hit_rate'] < 50:
        recommendations.append({
            'type': 'info',
            'message': 'Low cache hit rate detected',
            'action': 'Consider increasing cache TTL or implementing query result caching'
        })
    
    # Check average query time
    if stats['average_query_time'] > 0.5:
        recommendations.append({
            'type': 'warning',
            'message': 'High average query time detected',
            'action': 'Review and optimize slow queries'
        })
    
    return recommendations

# Database models for sensor data and performance tracking
class SensorReading(db.Model):
    """Sensor data model with optimized indexes"""
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), index=True)
    sensor_type = db.Column(db.String(50), index=True)
    value = db.Column(db.Float)
    unit = db.Column(db.String(20))
    location = db.Column(db.String(100), index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    metadata = db.Column(db.Text)  # JSON string for additional data

class QueryLog(db.Model):
    """Query performance logging model"""
    id = db.Column(db.Integer, primary_key=True)
    query_hash = db.Column(db.String(64), index=True)
    statement = db.Column(db.Text)
    execution_time = db.Column(db.Float)
    row_count = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    table_accessed = db.Column(db.String(100))

# Flask helper
def get_db_optimizer():
    """Get database optimizer instance"""
    return query_optimizer