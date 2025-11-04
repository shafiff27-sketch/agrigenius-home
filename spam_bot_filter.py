"""
Enterprise-Level Spam and Bot Detection System
Implements comprehensive spam filtering and bot detection for AgriGenius
"""

import re
import hashlib
import time
import ipaddress
from typing import Dict, List, Optional, Set, Tuple
from datetime import datetime, timedelta
from collections import defaultdict, deque
import requests

from flask import request, current_app, jsonify
from flask_login import current_user


class SpamDetectionEngine:
    """Advanced spam detection and filtering engine"""
    
    def __init__(self):
        # Spam patterns and rules
        self.spam_patterns = {
            # Common spam keywords
            'keywords': [
                'viagra', 'casino', 'lottery', 'winner', 'congratulations',
                'free money', 'click here', 'limited time', 'act now',
                'urgent', 'weight loss', 'diet pills', 'make money fast',
                'earn $', 'work from home', 'investment opportunity'
            ],
            
            # Suspicious URL patterns
            'suspicious_urls': [
                r'bit\.ly',
                r'tinyurl\.com',
                r'goo\.gl',
                r't\.co',
                r'track\.',
                r'click\..*\.com',
                r'out\.',
                r'redirect'
            ],
            
            # Excessive capitalization patterns
            'excessive_caps': r'[A-Z]{10,}',
            
            # Repeated characters patterns
            'repeated_chars': r'(.)\1{4,}',
            
            # Suspicious email patterns
            'suspicious_emails': [
                r'noreply@',
                r'no-reply@',
                r'donotreply@',
                r'admin@.*\.tk',
                r'admin@.*\.ml',
                r'admin@.*\.ga'
            ]
        }
        
        # Language and content analysis
        self.content_thresholds = {
            'min_text_length': 10,
            'max_text_length': 10000,
            'min_sentence_length': 5,
            'max_repeated_words': 3,
            'max_urls': 3,
            'min_words_between_urls': 10
        }
        
        # User behavior patterns
        self.behavior_patterns = {
            'rapid_posting': {'count': 5, 'time_window': 300},  # 5 posts in 5 minutes
            'rapid_commenting': {'count': 10, 'time_window': 600},  # 10 comments in 10 minutes
            'identical_content': {'count': 3, 'time_window': 1800},  # 3 identical posts in 30 minutes
        }
    
    def analyze_content(self, content: str, content_type: str = 'text') -> Dict[str, any]:
        """Analyze content for spam indicators"""
        results = {
            'is_spam': False,
            'confidence': 0.0,
            'reasons': [],
            'score': 0,
            'analysis': {}
        }
        
        if not content or len(content.strip()) < self.content_thresholds['min_text_length']:
            results['reasons'].append('Content too short')
            results['score'] += 30
        
        # Keyword analysis
        keyword_score = self._analyze_keywords(content)
        if keyword_score > 0:
            results['score'] += keyword_score
            results['analysis']['keyword_matches'] = keyword_score
        
        # URL analysis
        url_score = self._analyze_urls(content)
        if url_score > 0:
            results['score'] += url_score
            results['analysis']['url_analysis'] = url_score
        
        # Language analysis
        language_score = self._analyze_language(content)
        if language_score > 0:
            results['score'] += language_score
            results['analysis']['language_analysis'] = language_score
        
        # Pattern analysis
        pattern_score = self._analyze_patterns(content)
        if pattern_score > 0:
            results['score'] += pattern_score
            results['analysis']['pattern_analysis'] = pattern_score
        
        # Content type specific analysis
        type_score = self._analyze_content_type(content, content_type)
        if type_score > 0:
            results['score'] += type_score
            results['analysis']['content_type_analysis'] = type_score
        
        # Calculate confidence
        results['confidence'] = min(results['score'] / 100.0, 1.0)
        
        # Determine if content is spam (threshold: 0.5 confidence)
        results['is_spam'] = results['confidence'] >= 0.5
        
        return results
    
    def _analyze_keywords(self, content: str) -> int:
        """Analyze content for spam keywords"""
        score = 0
        content_lower = content.lower()
        
        for keyword in self.spam_patterns['keywords']:
            if keyword in content_lower:
                score += 10
                if len(keyword.split()) > 1:  # Multi-word keywords score higher
                    score += 5
        
        return min(score, 50)  # Cap at 50 points
    
    def _analyze_urls(self, content: str) -> int:
        """Analyze content for suspicious URLs"""
        score = 0
        urls = re.findall(r'https?://[^\s]+', content)
        
        if len(urls) > self.content_thresholds['max_urls']:
            score += (len(urls) - self.content_thresholds['max_urls']) * 10
        
        for url in urls:
            for pattern in self.spam_patterns['suspicious_urls']:
                if re.search(pattern, url, re.IGNORECASE):
                    score += 15
                    break
        
        return min(score, 30)  # Cap at 30 points
    
    def _analyze_language(self, content: str) -> int:
        """Analyze language patterns"""
        score = 0
        
        # Check for excessive capitalization
        if re.search(self.spam_patterns['excessive_caps'], content):
            score += 15
        
        # Check for repeated characters
        if re.search(self.spam_patterns['repeated_chars'], content):
            score += 10
        
        # Check sentence structure
        sentences = re.split(r'[.!?]+', content)
        short_sentences = [s for s in sentences if len(s.strip()) < self.content_thresholds['min_sentence_length']]
        
        if len(short_sentences) > len(sentences) * 0.6:  # More than 60% short sentences
            score += 10
        
        return min(score, 25)  # Cap at 25 points
    
    def _analyze_patterns(self, content: str) -> int:
        """Analyze suspicious patterns"""
        score = 0
        
        # Check for suspicious email patterns
        emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', content)
        for email in emails:
            for pattern in self.spam_patterns['suspicious_emails']:
                if re.search(pattern, email, re.IGNORECASE):
                    score += 10
                    break
        
        # Check for unusual spacing or formatting
        if re.search(r'\s{3,}', content):  # Multiple consecutive spaces
            score += 5
        
        # Check for unusual character combinations
        if re.search(r'[!]{3,}', content):  # Multiple exclamation marks
            score += 5
        
        return min(score, 20)  # Cap at 20 points
    
    def _analyze_content_type(self, content: str, content_type: str) -> int:
        """Analyze content based on type"""
        score = 0
        
        if content_type == 'comment':
            # Comments should be shorter
            if len(content) > 1000:
                score += 10
        elif content_type == 'article':
            # Articles should have more substance
            if len(content) < 100:
                score += 20
        
        return min(score, 15)  # Cap at 15 points


class BotDetectionSystem:
    """Advanced bot detection and prevention system"""
    
    def __init__(self):
        self.user_agents = {
            'suspicious': [
                'bot', 'crawler', 'spider', 'scraper',
                'python-requests', 'urllib', 'curl',
                'wget', 'headless', 'phantom', 'selenium'
            ],
            'allowed': [
                'googlebot', 'bingbot', 'slurp', 'duckduckbot'
            ]
        }
        
        self.ip_reputation = {}
        self.request_patterns = defaultdict(deque)
        self.known_bots = set()
        self.trusted_ips = set()
        
        # Behavioral thresholds
        self.thresholds = {
            'requests_per_minute': 60,
            'requests_per_hour': 1000,
            'same_endpoint_requests': 10,
            'response_time_threshold': 0.5,  # seconds
            'session_duration_threshold': 30  # seconds for very short sessions
        }
    
    def analyze_request(self, request_data: Dict) -> Dict[str, any]:
        """Analyze a request for bot characteristics"""
        results = {
            'is_bot': False,
            'confidence': 0.0,
            'bot_type': 'unknown',
            'reasons': [],
            'actions': []
        }
        
        # IP-based analysis
        ip_score = self._analyze_ip_address(request_data.get('ip_address'))
        if ip_score > 0:
            results['confidence'] += ip_score * 0.3
            results['reasons'].append(f"Suspicious IP: {ip_score}")
        
        # User agent analysis
        ua_score, ua_type = self._analyze_user_agent(request_data.get('user_agent'))
        if ua_score > 0:
            results['confidence'] += ua_score * 0.3
            results['reasons'].append(f"User agent: {ua_type}")
            if ua_type != 'human':
                results['bot_type'] = ua_type
        
        # Behavioral analysis
        behavior_score = self._analyze_behavior(request_data)
        if behavior_score > 0:
            results['confidence'] += behavior_score * 0.4
            results['reasons'].append(f"Behavioral patterns: {behavior_score}")
        
        # Determine if request is from a bot
        results['is_bot'] = results['confidence'] >= 0.6
        
        # Set actions based on detection
        if results['is_bot']:
            if results['confidence'] >= 0.8:
                results['actions'].append('block')
            elif results['confidence'] >= 0.7:
                results['actions'].append('challenge')
            else:
                results['actions'].append('monitor')
        
        return results
    
    def _analyze_ip_address(self, ip_address: str) -> float:
        """Analyze IP address for suspicious patterns"""
        if not ip_address:
            return 0.5  # Unknown IP
        
        score = 0.0
        
        # Check if IP is in private ranges (might be local bots)
        try:
            ip_obj = ipaddress.ip_address(ip_address)
            if ip_obj.is_private:
                score += 0.1
        except:
            score += 0.3  # Invalid IP format
        
        # Check known data centers (AWS, Google Cloud, etc.)
        datacenter_ranges = [
            '3.', '13.', '14.', '15.', '16.', '17.', '18.', '19.',
            '20.', '21.', '22.', '23.', '24.', '25.', '26.', '27.'
        ]
        if any(ip_address.startswith(prefix) for prefix in datacenter_ranges):
            score += 0.2
        
        # Check IP reputation (simplified)
        if ip_address in self.ip_reputation:
            reputation = self.ip_reputation[ip_address]
            if reputation < 0.5:  # Bad reputation
                score += 0.4
        
        return min(score, 1.0)
    
    def _analyze_user_agent(self, user_agent: str) -> Tuple[float, str]:
        """Analyze user agent string"""
        if not user_agent:
            return 0.5, 'suspicious'
        
        score = 0.0
        ua_lower = user_agent.lower()
        
        # Check for known bot patterns
        for bot_pattern in self.user_agents['suspicious']:
            if bot_pattern in ua_lower:
                score += 0.7
                return score, 'bot'
        
        # Check for allowed bots
        for allowed_bot in self.user_agents['allowed']:
            if allowed_bot in ua_lower:
                return 0.0, 'allowed_bot'
        
        # Check for empty or minimal user agent
        if len(user_agent) < 10:
            score += 0.3
        
        # Check for suspicious patterns
        suspicious_patterns = [
            'headless', 'phantom', 'selenium', 'automation',
            'python', 'java', 'scraper'
        ]
        
        for pattern in suspicious_patterns:
            if pattern in ua_lower:
                score += 0.4
        
        return min(score, 1.0), 'suspicious' if score > 0 else 'human'
    
    def _analyze_behavior(self, request_data: Dict) -> float:
        """Analyze request behavior patterns"""
        score = 0.0
        ip = request_data.get('ip_address', 'unknown')
        
        # Track request patterns
        current_time = time.time()
        
        # Initialize tracking for this IP if needed
        if ip not in self.request_patterns:
            self.request_patterns[ip] = deque(maxlen=1000)
        
        # Add current request
        self.request_patterns[ip].append({
            'timestamp': current_time,
            'endpoint': request_data.get('endpoint'),
            'method': request_data.get('method'),
            'response_time': request_data.get('response_time', 0),
            'session_duration': request_data.get('session_duration', 0)
        })
        
        requests = list(self.request_patterns[ip])
        
        # Check request frequency
        recent_requests = [r for r in requests if current_time - r['timestamp'] < 60]
        if len(recent_requests) > self.thresholds['requests_per_minute']:
            score += 0.3
        
        # Check for rapid-fire requests to same endpoint
        same_endpoint = [r for r in recent_requests if r['endpoint'] == request_data.get('endpoint')]
        if len(same_endpoint) > self.thresholds['same_endpoint_requests']:
            score += 0.4
        
        # Check response times (bots often have very consistent times)
        if len(requests) >= 5:
            response_times = [r['response_time'] for r in requests[-10:]]
            if max(response_times) - min(response_times) < 0.1:  # Very consistent
                score += 0.2
        
        # Check session duration (very short sessions might indicate bots)
        if request_data.get('session_duration', 0) < self.thresholds['session_duration_threshold']:
            score += 0.1
        
        return min(score, 1.0)
    
    def check_ip_reputation(self, ip_address: str) -> Dict:
        """Check IP reputation from external sources"""
        # This would integrate with services like:
        # - VirusTotal
        # - AbuseIPDB
        # - Spamhaus
        # - Project Honeypot
        
        reputation = {
            'is_blacklisted': False,
            'risk_score': 0.0,
            'sources': [],
            'last_checked': datetime.utcnow()
        }
        
        # For now, return a basic reputation check
        # In production, integrate with actual reputation services
        suspicious_ranges = ['192.168.', '10.', '172.']
        if any(ip_address.startswith(range_val) for range_val in suspicious_ranges):
            reputation['sources'].append('Internal check: Private IP')
        
        return reputation


class ContentFilter:
    """Content filtering and moderation system"""
    
    def __init__(self):
        self.profanity_patterns = []
        self.custom_filters = {}
        self.moderation_queue = deque()
        
        # Load default profanity patterns (you'd load from a file in production)
        self.profanity_patterns = [
            r'\b(hate|stupid|idiot)\b',  # Example patterns
            r'\b(dumb|lame|awful)\b'
        ]
        
        # Agricultural-specific content rules
        self.agricultural_rules = {
            'pesticide_spam': {
                'pattern': r'(buy|order|purchase).*(pesticide|herbicide|insecticide)',
                'action': 'flag',
                'reason': 'Potential pesticide sales spam'
            },
            'loan_spam': {
                'pattern': r'(loan|credit|finance).*(farm|farming|agricultural)',
                'action': 'flag',
                'reason': 'Potential loan scam targeting farmers'
            }
        }
    
    def filter_content(self, content: str, content_type: str = 'text') -> Dict:
        """Filter content for inappropriate material"""
        results = {
            'is_appropriate': True,
            'filtered_content': content,
            'flags': [],
            'actions': []
        }
        
        # Apply profanity filter
        profanity_result = self._filter_profanity(content)
        if profanity_result['found']:
            results['flags'].extend(profanity_result['flags'])
            results['filtered_content'] = profanity_result['cleaned_content']
        
        # Apply custom filters
        for filter_name, filter_config in self.custom_filters.items():
            filter_result = self._apply_custom_filter(content, filter_config)
            if filter_result['triggered']:
                results['flags'].append(filter_result['flag'])
        
        # Apply agricultural-specific rules
        for rule_name, rule_config in self.agricultural_rules.items():
            rule_result = self._apply_agricultural_rule(content, rule_config)
            if rule_result['triggered']:
                results['flags'].append(rule_result['flag'])
                results['actions'].append(rule_config['action'])
        
        # Add to moderation queue if flagged
        if results['flags']:
            results['is_appropriate'] = False
            self._add_to_moderation_queue(content, results['flags'])
        
        return results
    
    def _filter_profanity(self, content: str) -> Dict:
        """Filter profanity from content"""
        flags = []
        cleaned_content = content
        
        for pattern in self.profanity_patterns:
            matches = re.finditer(pattern, content, re.IGNORECASE)
            for match in matches:
                flags.append(f"Profanity detected: {match.group()}")
                cleaned_content = cleaned_content.replace(match.group(), '*' * len(match.group()))
        
        return {
            'found': len(flags) > 0,
            'flags': flags,
            'cleaned_content': cleaned_content
        }
    
    def _apply_custom_filter(self, content: str, filter_config: Dict) -> Dict:
        """Apply a custom content filter"""
        pattern = filter_config.get('pattern')
        if not pattern:
            return {'triggered': False}
        
        if re.search(pattern, content, re.IGNORECASE):
            return {
                'triggered': True,
                'flag': filter_config.get('flag', 'Custom filter triggered')
            }
        
        return {'triggered': False}
    
    def _apply_agricultural_rule(self, content: str, rule_config: Dict) -> Dict:
        """Apply agricultural-specific content rules"""
        pattern = rule_config.get('pattern')
        if not pattern:
            return {'triggered': False}
        
        if re.search(pattern, content, re.IGNORECASE):
            return {
                'triggered': True,
                'flag': rule_config.get('reason', 'Agricultural rule triggered')
            }
        
        return {'triggered': False}
    
    def _add_to_moderation_queue(self, content: str, flags: List[str]):
        """Add content to moderation queue"""
        self.moderation_queue.append({
            'content': content[:200] + '...' if len(content) > 200 else content,
            'flags': flags,
            'timestamp': datetime.utcnow(),
            'reviewed': False
        })
        
        # Limit queue size
        if len(self.moderation_queue) > 1000:
            self.moderation_queue.popleft()


class SpamBotFilter:
    """Combined spam and bot filtering system"""
    
    def __init__(self):
        self.spam_engine = SpamDetectionEngine()
        self.bot_detector = BotDetectionSystem()
        self.content_filter = ContentFilter()
        self.whitelist = set()
        self.blacklist = set()
        
        # Statistics
        self.stats = {
            'total_requests': 0,
            'spam_detected': 0,
            'bots_blocked': 0,
            'content_filtered': 0,
            'last_reset': datetime.utcnow()
        }
    
    def process_request(self, request_data: Dict) -> Dict:
        """Process a request through all filters"""
        self.stats['total_requests'] += 1
        
        results = {
            'allowed': True,
            'actions': [],
            'reasons': [],
            'confidence': 0.0
        }
        
        # Check whitelist first
        if self._is_whitelisted(request_data):
            return results
        
        # Check blacklist
        if self._is_blacklisted(request_data):
            results['allowed'] = False
            results['actions'].append('block')
            results['reasons'].append('IP blacklisted')
            return results
        
        # Bot detection
        bot_results = self.bot_detector.analyze_request(request_data)
        if bot_results['is_bot']:
            self.stats['bots_blocked'] += 1
            results['actions'].extend(bot_results['actions'])
            results['reasons'].extend([f"Bot detected: {reason}" for reason in bot_results['reasons']])
            results['confidence'] += bot_results['confidence'] * 0.6
        
        # Content filtering (if applicable)
        if 'content' in request_data:
            content_results = self.content_filter.filter_content(
                request_data['content'], 
                request_data.get('content_type', 'text')
            )
            
            if not content_results['is_appropriate']:
                self.stats['content_filtered'] += 1
                results['actions'].extend(content_results['actions'])
                results['reasons'].extend(content_results['flags'])
        
        # Spam detection (if applicable)
        if 'content' in request_data:
            spam_results = self.spam_engine.analyze_content(
                request_data['content'],
                request_data.get('content_type', 'text')
            )
            
            if spam_results['is_spam']:
                self.stats['spam_detected'] += 1
                results['actions'].append('flag')
                results['reasons'].extend(spam_results['reasons'])
                results['confidence'] += spam_results['confidence'] * 0.4
        
        # Final decision
        if 'block' in results['actions']:
            results['allowed'] = False
        elif results['confidence'] >= 0.7:
            results['actions'].append('challenge')
        
        return results
    
    def _is_whitelisted(self, request_data: Dict) -> bool:
        """Check if request is from whitelisted source"""
        # Check IP whitelist
        if request_data.get('ip_address') in self.whitelist:
            return True
        
        # Check user agent whitelist
        user_agent = request_data.get('user_agent', '').lower()
        if any(bot in user_agent for bot in self.bot_detector.user_agents['allowed']):
            return True
        
        return False
    
    def _is_blacklisted(self, request_data: Dict) -> bool:
        """Check if request is from blacklisted source"""
        return request_data.get('ip_address') in self.blacklist
    
    def get_statistics(self) -> Dict:
        """Get spam/bot filtering statistics"""
        return {
            **self.stats,
            'queue_size': len(self.content_filter.moderation_queue),
            'recent_blocks': len([a for a in ['block'] if a in self.stats])
        }
    
    def add_to_whitelist(self, ip_address: str):
        """Add IP to whitelist"""
        self.whitelist.add(ip_address)
    
    def add_to_blacklist(self, ip_address: str):
        """Add IP to blacklist"""
        self.blacklist.add(ip_address)


# Global spam/bot filter instance
spam_bot_filter = SpamBotFilter()


def filter_request(request, content: str = None, content_type: str = 'text'):
    """Decorator for filtering requests"""
    def decorator(f):
        def decorated_function(*args, **kwargs):
            # Collect request data
            request_data = {
                'ip_address': request.headers.get('X-Forwarded-For', request.remote_addr),
                'user_agent': request.headers.get('User-Agent', ''),
                'endpoint': request.endpoint,
                'method': request.method,
                'content': content,
                'content_type': content_type
            }
            
            # Process through filters
            results = spam_bot_filter.process_request(request_data)
            
            # Handle blocking
            if not results['allowed']:
                if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                    return jsonify({
                        'error': 'Request blocked',
                        'reasons': results['reasons']
                    }), 403
                else:
                    return "Access denied", 403
            
            # Handle challenges (could implement CAPTCHA here)
            if 'challenge' in results['actions']:
                # For now, just log the challenge
                print(f"🚨 Challenge triggered for {request_data['ip_address']}: {results['reasons']}")
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator