"""
Enterprise-Level Comprehensive Error Handling and Logging System
Implements advanced logging, error tracking, and monitoring for AgriGenius
"""

import logging
import logging.handlers
import json
import traceback
import sys
import os
import time
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List, Callable
from contextlib import contextmanager
from functools import wraps
from dataclasses import dataclass
from enum import Enum
import threading
from collections import defaultdict, deque

from flask import request, g, jsonify, current_app, abort
from flask import Flask
import psutil


class LogLevel(Enum):
    """Log levels with numeric values"""
    DEBUG = 10
    INFO = 20
    WARNING = 30
    ERROR = 40
    CRITICAL = 50


@dataclass
class LogEntry:
    """Structured log entry"""
    timestamp: datetime
    level: LogLevel
    logger_name: str
    message: str
    module: str
    function: str
    line_number: int
    thread_id: int
    process_id: int
    request_id: Optional[str] = None
    user_id: Optional[str] = None
    ip_address: Optional[str] = None
    url: Optional[str] = None
    method: Optional[str] = None
    status_code: Optional[int] = None
    duration_ms: Optional[float] = None
    error_type: Optional[str] = None
    error_traceback: Optional[str] = None
    custom_data: Optional[Dict] = None


class StructuredLogger:
    """Enterprise-level structured logger with advanced features"""
    
    def __init__(self, name: str = 'Agrigenius'):
        self.name = name
        self.logger = logging.getLogger(name)
        self.request_context = {}
        self.performance_metrics = defaultdict(list)
        self.error_counts = defaultdict(int)
        self.log_buffer = deque(maxlen=10000)
        self._lock = threading.Lock()
        
        # Setup the logger
        self._setup_logger()
    
    def _setup_logger(self):
        """Setup logger with multiple handlers and formatters"""
        # Clear existing handlers
        self.logger.handlers.clear()
        
        # Set overall level
        self.logger.setLevel(logging.DEBUG)
        
        # JSON formatter for structured logging
        json_formatter = self._JSONFormatter()
        
        # Console handler with colored output
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(logging.INFO)
        console_formatter = self._ColoredFormatter()
        console_handler.setFormatter(console_formatter)
        
        # File handler for general logs
        file_handler = logging.handlers.RotatingFileHandler(
            filename='logs/application.log',
            maxBytes=50 * 1024 * 1024,  # 50MB
            backupCount=10,
            encoding='utf-8'
        )
        file_handler.setLevel(logging.DEBUG)
        file_handler.setFormatter(json_formatter)
        
        # Error file handler
        error_handler = logging.handlers.RotatingFileHandler(
            filename='logs/errors.log',
            maxBytes=25 * 1024 * 1024,  # 25MB
            backupCount=5,
            encoding='utf-8'
        )
        error_handler.setLevel(logging.ERROR)
        error_handler.setFormatter(json_formatter)
        
        # Security log handler
        security_handler = logging.handlers.RotatingFileHandler(
            filename='logs/security.log',
            maxBytes=25 * 1024 * 1024,  # 25MB
            backupCount=5,
            encoding='utf-8'
        )
        security_handler.setLevel(logging.WARNING)
        security_handler.setFormatter(json_formatter)
        
        # Performance log handler
        performance_handler = logging.handlers.RotatingFileHandler(
            filename='logs/performance.log',
            maxBytes=25 * 1024 * 1024,  # 25MB
            backupCount=5,
            encoding='utf-8'
        )
        performance_handler.setLevel(logging.INFO)
        performance_handler.setFormatter(json_formatter)
        
        # Add handlers to logger
        self.logger.addHandler(console_handler)
        self.logger.addHandler(file_handler)
        self.logger.addHandler(error_handler)
        self.logger.addHandler(security_handler)
        self.logger.addHandler(performance_handler)
    
    def _create_log_entry(self, level: LogLevel, message: str, **kwargs) -> LogEntry:
        """Create structured log entry"""
        # Get caller information
        frame = sys._getframe(3)  # Go up 3 frames to get the actual caller
        
        entry = LogEntry(
            timestamp=datetime.now(timezone.utc),
            level=level,
            logger_name=self.name,
            message=message,
            module=frame.f_code.co_filename,
            function=frame.f_code.co_name,
            line_number=frame.f_lineno,
            thread_id=threading.get_ident(),
            process_id=os.getpid(),
            **kwargs
        )
        
        return entry
    
    def _log(self, level: LogLevel, message: str, **kwargs):
        """Internal logging method"""
        entry = self._create_log_entry(level, message, **kwargs)
        
        # Add to buffer
        with self._lock:
            self.log_buffer.append(entry)
        
        # Call the standard logger
        log_message = json.dumps(self._serialize_entry(entry))
        self.logger.log(level.value, log_message)
        
        # Track error counts
        if level in [LogLevel.ERROR, LogLevel.CRITICAL]:
            self.error_counts[f"{entry.error_type or 'unknown'}"] += 1
    
    def _serialize_entry(self, entry: LogEntry) -> Dict[str, Any]:
        """Serialize log entry to dictionary"""
        return {
            'timestamp': entry.timestamp.isoformat(),
            'level': entry.level.name,
            'logger': entry.logger_name,
            'message': entry.message,
            'module': entry.module,
            'function': entry.function,
            'line_number': entry.line_number,
            'thread_id': entry.thread_id,
            'process_id': entry.process_id,
            'request_id': entry.request_id,
            'user_id': entry.user_id,
            'ip_address': entry.ip_address,
            'url': entry.url,
            'method': entry.method,
            'status_code': entry.status_code,
            'duration_ms': entry.duration_ms,
            'error_type': entry.error_type,
            'error_traceback': entry.error_traceback,
            'custom_data': entry.custom_data or {}
        }
    
    def debug(self, message: str, **kwargs):
        """Log debug message"""
        self._log(LogLevel.DEBUG, message, **kwargs)
    
    def info(self, message: str, **kwargs):
        """Log info message"""
        self._log(LogLevel.INFO, message, **kwargs)
    
    def warning(self, message: str, **kwargs):
        """Log warning message"""
        self._log(LogLevel.WARNING, message, **kwargs)
    
    def error(self, message: str, error: Exception = None, **kwargs):
        """Log error message"""
        error_info = {}
        if error:
            error_info['error_type'] = type(error).__name__
            error_info['error_traceback'] = traceback.format_exc()
        self._log(LogLevel.ERROR, message, error=error, **error_info, **kwargs)
    
    def critical(self, message: str, error: Exception = None, **kwargs):
        """Log critical message"""
        error_info = {}
        if error:
            error_info['error_type'] = type(error).__name__
            error_info['error_traceback'] = traceback.format_exc()
        self._log(LogLevel.CRITICAL, message, error=error, **error_info, **kwargs)
    
    def security(self, message: str, severity: str = 'medium', **kwargs):
        """Log security-related event"""
        self._log(LogLevel.WARNING, f"SECURITY [{severity.upper()}]: {message}", 
                 custom_data={'security_event': True, 'severity': severity}, **kwargs)
    
    def performance(self, operation: str, duration_ms: float, **kwargs):
        """Log performance metrics"""
        self.performance_metrics[operation].append(duration_ms)
        self._log(LogLevel.INFO, f"PERFORMANCE: {operation} took {duration_ms:.2f}ms",
                 duration_ms=duration_ms, custom_data={'operation': operation}, **kwargs)
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get logging statistics"""
        with self._lock:
            return {
                'total_logs': len(self.log_buffer),
                'error_counts': dict(self.error_counts),
                'performance_metrics': dict(self.performance_metrics),
                'recent_errors': [
                    entry.message for entry in list(self.log_buffer)[-10:]
                    if entry.level in [LogLevel.ERROR, LogLevel.CRITICAL]
                ]
            }
    
    class _JSONFormatter(logging.Formatter):
        """Custom JSON formatter for structured logging"""
        def format(self, record):
            try:
                # Parse the JSON log message created by StructuredLogger
                log_data = json.loads(record.getMessage())
                return json.dumps(log_data)
            except (json.JSONDecodeError, ValueError):
                # Fallback to standard formatting if not JSON
                return super().format(record)
    
    class _ColoredFormatter(logging.Formatter):
        """Colored console formatter"""
        COLORS = {
            'DEBUG': '\033[36m',    # Cyan
            'INFO': '\033[32m',     # Green
            'WARNING': '\033[33m',  # Yellow
            'ERROR': '\033[31m',    # Red
            'CRITICAL': '\033[35m', # Magenta
            'RESET': '\033[0m'      # Reset
        }
        
        def format(self, record):
            color = self.COLORS.get(record.levelname, self.COLORS['RESET'])
            reset = self.COLORS['RESET']
            
            # Remove colors if output is not a terminal
            if not sys.stdout.isatty():
                color = reset = ''
            
            record.levelname = f"{color}{record.levelname}{reset}"
            record.name = f"{record.name}"
            
            return super().format(record)


class ErrorTracker:
    """Advanced error tracking and analysis system"""
    
    def __init__(self, logger: StructuredLogger):
        self.logger = logger
        self.error_patterns = defaultdict(list)
        self.error_contexts = {}
        self.recovery_strategies = {}
    
    def track_error(self, error: Exception, context: Dict = None):
        """Track and analyze errors"""
        error_info = {
            'type': type(error).__name__,
            'message': str(error),
            'traceback': traceback.format_exc(),
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'context': context or {},
            'request_id': getattr(g, 'request_id', None),
            'user_id': getattr(g, 'user_id', None),
            'ip_address': request.remote_addr if request else None,
            'url': request.url if request else None,
            'method': request.method if request else None
        }
        
        # Analyze error pattern
        pattern_key = f"{error_info['type']}_{error_info['context'].get('endpoint', 'unknown')}"
        self.error_patterns[pattern_key].append(error_info)
        
        # Check if error is recurring
        if len(self.error_patterns[pattern_key]) > 5:
            self.logger.error(
                f"Recurring error detected: {pattern_key}",
                error=error,
                request_id=error_info['request_id'],
                user_id=error_info['user_id'],
                custom_data={'recurring_error': True, 'count': len(self.error_patterns[pattern_key])}
            )
        
        # Store context for recovery
        if context:
            self.error_contexts[pattern_key] = context
    
    def get_error_summary(self) -> Dict[str, Any]:
        """Get error summary and analysis"""
        summary = {
            'total_errors': sum(len(errors) for errors in self.error_patterns.values()),
            'error_types': {},
            'top_errors': [],
            'patterns': {}
        }
        
        # Analyze error types
        for pattern_key, errors in self.error_patterns.items():
            error_type = errors[0]['type']
            summary['error_types'][error_type] = summary['error_types'].get(error_type, 0) + len(errors)
        
        # Get top recurring errors
        for pattern_key, errors in self.error_patterns.items():
            if len(errors) > 2:  # Only show errors that occurred more than twice
                summary['top_errors'].append({
                    'pattern': pattern_key,
                    'count': len(errors),
                    'latest_error': errors[-1]['message'],
                    'first_occurrence': errors[0]['timestamp'],
                    'latest_occurrence': errors[-1]['timestamp']
                })
        
        return summary
    
    def suggest_recovery(self, error: Exception) -> Optional[str]:
        """Suggest recovery strategies for errors"""
        error_type = type(error).__name__
        
        recovery_strategies = {
            'ConnectionError': "Check network connectivity and API endpoints",
            'DatabaseError': "Verify database connection and query syntax",
            'ValidationError': "Review input data and validation rules",
            'PermissionError': "Check user permissions and access rights",
            'FileNotFoundError': "Verify file paths and permissions",
            'TimeoutError': "Increase timeout settings or optimize queries"
        }
        
        return recovery_strategies.get(error_type, "Review error details and logs for specific guidance")


class PerformanceMonitor:
    """System and application performance monitoring"""
    
    def __init__(self, logger: StructuredLogger):
        self.logger = logger
        self.metrics = defaultdict(list)
        self.alerts = []
        self.thresholds = {
            'response_time_ms': 1000,
            'cpu_usage_percent': 80,
            'memory_usage_percent': 85,
            'disk_usage_percent': 90,
            'database_connections': 100
        }
    
    def measure_execution_time(self, operation_name: str):
        """Decorator to measure execution time"""
        def decorator(func):
            @wraps(func)
            def wrapper(*args, **kwargs):
                start_time = time.time()
                try:
                    result = func(*args, **kwargs)
                    self._record_success(operation_name, start_time)
                    return result
                except Exception as e:
                    self._record_error(operation_name, start_time, e)
                    raise
            return wrapper
        return decorator
    
    def _record_success(self, operation_name: str, start_time: float):
        """Record successful operation"""
        duration = (time.time() - start_time) * 1000  # Convert to milliseconds
        
        self.metrics['execution_times'].append({
            'operation': operation_name,
            'duration_ms': duration,
            'status': 'success',
            'timestamp': datetime.now(timezone.utc).isoformat()
        })
        
        self.logger.performance(operation_name, duration)
        
        # Check for performance alerts
        if duration > self.thresholds['response_time_ms']:
            self.logger.warning(
                f"Slow operation detected: {operation_name}",
                custom_data={
                    'operation': operation_name,
                    'duration_ms': duration,
                    'threshold_ms': self.thresholds['response_time_ms']
                }
            )
    
    def _record_error(self, operation_name: str, start_time: float, error: Exception):
        """Record failed operation"""
        duration = (time.time() - start_time) * 1000
        
        self.metrics['execution_times'].append({
            'operation': operation_name,
            'duration_ms': duration,
            'status': 'error',
            'error_type': type(error).__name__,
            'error_message': str(error),
            'timestamp': datetime.now(timezone.utc).isoformat()
        })
        
        self.logger.error(f"Operation failed: {operation_name}", error=error)
    
    def check_system_resources(self):
        """Check system resource usage"""
        try:
            # CPU usage
            cpu_percent = psutil.cpu_percent(interval=1)
            self.metrics['cpu_usage'].append({
                'percent': cpu_percent,
                'timestamp': datetime.now(timezone.utc).isoformat()
            })
            
            if cpu_percent > self.thresholds['cpu_usage_percent']:
                self.logger.warning(
                    f"High CPU usage detected: {cpu_percent}%",
                    custom_data={'cpu_percent': cpu_percent, 'threshold': self.thresholds['cpu_usage_percent']}
                )
            
            # Memory usage
            memory = psutil.virtual_memory()
            memory_percent = memory.percent
            self.metrics['memory_usage'].append({
                'percent': memory_percent,
                'available_gb': memory.available / (1024**3),
                'total_gb': memory.total / (1024**3),
                'timestamp': datetime.now(timezone.utc).isoformat()
            })
            
            if memory_percent > self.thresholds['memory_usage_percent']:
                self.logger.warning(
                    f"High memory usage detected: {memory_percent}%",
                    custom_data={'memory_percent': memory_percent, 'threshold': self.thresholds['memory_usage_percent']}
                )
            
            # Disk usage
            disk = psutil.disk_usage('/')
            disk_percent = (disk.used / disk.total) * 100
            self.metrics['disk_usage'].append({
                'percent': disk_percent,
                'free_gb': disk.free / (1024**3),
                'total_gb': disk.total / (1024**3),
                'timestamp': datetime.now(timezone.utc).isoformat()
            })
            
            if disk_percent > self.thresholds['disk_usage_percent']:
                self.logger.warning(
                    f"High disk usage detected: {disk_percent}%",
                    custom_data={'disk_percent': disk_percent, 'threshold': self.thresholds['disk_usage_percent']}
                )
            
        except Exception as e:
            self.logger.error("Failed to check system resources", error=e)
    
    def get_performance_summary(self) -> Dict[str, Any]:
        """Get performance summary"""
        return {
            'recent_execution_times': self.metrics['execution_times'][-100:],
            'system_resources': {
                'cpu_usage': self.metrics['cpu_usage'][-1] if self.metrics['cpu_usage'] else None,
                'memory_usage': self.metrics['memory_usage'][-1] if self.metrics['memory_usage'] else None,
                'disk_usage': self.metrics['disk_usage'][-1] if self.metrics['disk_usage'] else None
            },
            'average_response_times': {
                operation: sum(times) / len(times)
                for operation, times in self._group_execution_times().items()
            }
        }
    
    def _group_execution_times(self) -> Dict[str, List[float]]:
        """Group execution times by operation"""
        grouped = defaultdict(list)
        for record in self.metrics['execution_times']:
            if record['status'] == 'success':
                grouped[record['operation']].append(record['duration_ms'])
        return grouped


class ErrorHandler:
    """Flask error handler with comprehensive error management"""
    
    def __init__(self, app: Flask, logger: StructuredLogger, error_tracker: ErrorTracker):
        self.app = app
        self.logger = logger
        self.error_tracker = error_tracker
        self._setup_error_handlers()
    
    def _setup_error_handlers(self):
        """Setup Flask error handlers"""
        
        @self.app.errorhandler(400)
        def bad_request(error):
            self.logger.warning("Bad request received", 
                              url=request.url, 
                              method=request.method,
                              user_agent=request.headers.get('User-Agent'))
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Bad Request',
                    'message': 'The request could not be understood or was missing required parameters',
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 400
            
            return self._render_error_page(400, "Bad Request", error.description)
        
        @self.app.errorhandler(401)
        def unauthorized(error):
            self.logger.warning("Unauthorized access attempt", 
                              url=request.url, 
                              ip_address=request.remote_addr)
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Unauthorized',
                    'message': 'Authentication is required to access this resource',
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 401
            
            return self._render_error_page(401, "Unauthorized", "Please log in to access this page")
        
        @self.app.errorhandler(403)
        def forbidden(error):
            self.logger.warning("Forbidden access attempt", 
                              url=request.url, 
                              ip_address=request.remote_addr,
                              user_id=getattr(g, 'user_id', None))
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Forbidden',
                    'message': 'You do not have permission to access this resource',
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 403
            
            return self._render_error_page(403, "Forbidden", "You do not have permission to access this page")
        
        @self.app.errorhandler(404)
        def not_found(error):
            self.logger.info("Page not found", 
                           url=request.url, 
                           method=request.method,
                           ip_address=request.remote_addr)
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Not Found',
                    'message': 'The requested resource was not found',
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 404
            
            return self._render_error_page(404, "Page Not Found", "The page you're looking for doesn't exist")
        
        @self.app.errorhandler(429)
        def rate_limit_exceeded(error):
            self.logger.warning("Rate limit exceeded", 
                              ip_address=request.remote_addr,
                              url=request.url)
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Rate Limit Exceeded',
                    'message': 'Too many requests. Please try again later',
                    'retry_after': getattr(error, 'retry_after', None),
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 429
            
            return self._render_error_page(429, "Too Many Requests", "Please slow down and try again later")
        
        @self.app.errorhandler(500)
        def internal_server_error(error):
            self.logger.critical("Internal server error", 
                               error=error,
                               url=request.url,
                               method=request.method,
                               ip_address=request.remote_addr,
                               user_agent=request.headers.get('User-Agent'))
            
            # Track the error
            self.error_tracker.track_error(error, {
                'endpoint': request.endpoint,
                'url': request.url,
                'method': request.method
            })
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    'error': 'Internal Server Error',
                    'message': 'An unexpected error occurred. Please try again later',
                    'request_id': getattr(g, 'request_id', None),
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 500
            
            return self._render_error_page(500, "Server Error", "Something went wrong on our end")
        
        @self.app.errorhandler(Exception)
        def handle_exception(error):
            self.logger.critical("Unhandled exception", 
                               error=error,
                               url=request.url,
                               method=request.method,
                               ip_address=request.remote_addr)
            
            # Track the error
            self.error_tracker.track_error(error, {
                'endpoint': request.endpoint,
                'url': request.url,
                'method': request.method
            })
            
            # In production, don't expose detailed error information
            if current_app.config.get('DEBUG'):
                error_details = {
                    'error_type': type(error).__name__,
                    'error_message': str(error),
                    'traceback': traceback.format_exc()
                }
            else:
                error_details = {
                    'error': 'Internal Server Error',
                    'message': 'An unexpected error occurred'
                }
            
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return jsonify({
                    **error_details,
                    'request_id': getattr(g, 'request_id', None),
                    'timestamp': datetime.now(timezone.utc).isoformat()
                }), 500
            
            return self._render_error_page(500, "Server Error", error_details.get('message', 'An error occurred'))
    
    def _render_error_page(self, status_code: int, title: str, message: str):
        """Render custom error page"""
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>{title} - AgriGenius</title>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {{ font-family: Arial, sans-serif; text-align: center; padding: 50px; }}
                .error-container {{ max-width: 600px; margin: 0 auto; }}
                .error-code {{ font-size: 72px; color: #d9534f; }}
                .error-title {{ font-size: 36px; margin: 20px 0; }}
                .error-message {{ font-size: 18px; color: #666; }}
                .home-link {{ margin-top: 30px; }}
                .home-link a {{ color: #5cb85c; text-decoration: none; }}
            </style>
        </head>
        <body>
            <div class="error-container">
                <div class="error-code">{status_code}</div>
                <h1 class="error-title">{title}</h1>
                <p class="error-message">{message}</p>
                <div class="home-link">
                    <a href="/">Return to Home</a>
                </div>
            </div>
        </body>
        </html>
        """, status_code


class RequestContextManager:
    """Manages request context for logging and monitoring"""
    
    def __init__(self, logger: StructuredLogger):
        self.logger = logger
    
    def before_request(self):
        """Setup request context before processing"""
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        g.request_id = request_id
        
        # Get user ID if logged in
        g.user_id = getattr(g, 'user', None) and getattr(g.user, 'id', None)
        
        # Store start time
        g.start_time = time.time()
        
        # Log request start
        self.logger.info(
            "Request started",
            request_id=request_id,
            url=request.url,
            method=request.method,
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent'),
            user_id=g.user_id
        )
    
    def after_request(self, response):
        """Log request completion"""
        if hasattr(g, 'start_time'):
            duration_ms = (time.time() - g.start_time) * 1000
            
            # Log successful request
            self.logger.info(
                "Request completed",
                request_id=getattr(g, 'request_id', None),
                url=request.url,
                method=request.method,
                status_code=response.status_code,
                duration_ms=duration_ms,
                user_id=getattr(g, 'user_id', None)
            )
        
        return response
    
    def on_exception(self, exception):
        """Handle exceptions during request processing"""
        if hasattr(g, 'start_time'):
            duration_ms = (time.time() - g.start_time) * 1000
            
            # Log failed request
            self.logger.error(
                "Request failed with exception",
                error=exception,
                request_id=getattr(g, 'request_id', None),
                url=request.url,
                method=request.method,
                duration_ms=duration_ms,
                user_id=getattr(g, 'user_id', None),
                ip_address=request.remote_addr
            )


@contextmanager
def error_handler(logger: StructuredLogger, operation: str):
    """Context manager for error handling"""
    try:
        yield
    except Exception as e:
        logger.error(f"Error in {operation}", error=e)
        raise


def setup_logging(app: Flask):
    """Setup comprehensive logging system for Flask app"""
    
    # Create logs directory
    os.makedirs('logs', exist_ok=True)
    
    # Initialize logger
    logger = StructuredLogger('Agrigenius')
    
    # Initialize components
    error_tracker = ErrorTracker(logger)
    performance_monitor = PerformanceMonitor(logger)
    error_handler = ErrorHandler(app, logger, error_tracker)
    context_manager = RequestContextManager(logger)
    
    # Setup Flask request/response hooks
    @app.before_request
    def before_request():
        context_manager.before_request()
    
    @app.after_request
    def after_request(response):
        return context_manager.after_request(response)
    
    # Setup periodic system monitoring
    def monitor_system():
        while True:
            try:
                performance_monitor.check_system_resources()
                time.sleep(60)  # Check every minute
            except Exception as e:
                logger.error("System monitoring error", error=e)
                time.sleep(60)
    
    # Start monitoring thread
    monitor_thread = threading.Thread(target=monitor_system, daemon=True)
    monitor_thread.start()
    
    return {
        'logger': logger,
        'error_tracker': error_tracker,
        'performance_monitor': performance_monitor,
        'error_handler': error_handler,
        'context_manager': context_manager
    }


# Utility decorators
def log_execution(logger: StructuredLogger, operation: str):
    """Decorator to log function execution"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            start_time = time.time()
            try:
                logger.debug(f"Starting {operation}")
                result = func(*args, **kwargs)
                duration_ms = (time.time() - start_time) * 1000
                logger.performance(operation, duration_ms)
                return result
            except Exception as e:
                duration_ms = (time.time() - start_time) * 1000
                logger.error(f"Failed {operation}", error=e, duration_ms=duration_ms)
                raise
        return wrapper
    return decorator


def track_errors(error_tracker: ErrorTracker, context: Dict = None):
    """Decorator to track function errors"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            try:
                return func(*args, **kwargs)
            except Exception as e:
                error_context = {
                    'function': func.__name__,
                    'args': str(args)[:200],  # Limit size
                    'kwargs': str(kwargs)[:200]
                }
                if context:
                    error_context.update(context)
                error_tracker.track_error(e, error_context)
                raise
        return wrapper
    return decorator