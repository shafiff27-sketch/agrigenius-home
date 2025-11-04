"""
AgriGenius Accessibility Module
Provides WCAG-compliant features including text scaling, high contrast modes, 
and enhanced support for elderly farmers and users with disabilities.
"""

import os
import json
from flask import request, session, g
from typing import Dict, Any, Optional

class AccessibilityManager:
    """Manages accessibility features across the application"""
    
    def __init__(self):
        self.config = {
            'text_scaling': {
                'min': 0.8,
                'max': 2.0,
                'default': 1.0,
                'steps': [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.5, 1.7, 2.0]
            },
            'high_contrast': {
                'modes': ['default', 'high_contrast', 'dark_mode', 'colorblind_friendly'],
                'css_files': {
                    'default': 'static/css/agrigenius.css',
                    'high_contrast': 'static/css/accessibility/high-contrast.css',
                    'dark_mode': 'static/css/accessibility/dark-mode.css',
                    'colorblind_friendly': 'static/css/accessibility/colorblind.css'
                }
            },
            'font_options': {
                'sizes': ['small', 'medium', 'large', 'extra_large'],
                'families': ['default', 'dyslexic_friendly', 'simple'],
                'line_heights': ['normal', 'loose', 'extra_loose']
            },
            'motion_settings': {
                'reduce_motion': True,
                'default_duration': '0.3s'
            }
        }
    
    def get_user_accessibility_settings(self) -> Dict[str, Any]:
        """Retrieve user's accessibility preferences from session"""
        settings = session.get('accessibility_settings', {})
        
        # Set defaults if not found
        defaults = {
            'text_scale': 1.0,
            'high_contrast_mode': 'default',
            'font_size': 'medium',
            'font_family': 'default',
            'line_height': 'normal',
            'reduce_motion': False,
            'focus_indicators': True,
            'audio_feedback': False,
            'simplified_navigation': False
        }
        
        defaults.update(settings)
        return defaults
    
    def update_accessibility_settings(self, new_settings: Dict[str, Any]) -> Dict[str, Any]:
        """Update user's accessibility preferences"""
        current_settings = self.get_user_accessibility_settings()
        current_settings.update(new_settings)
        session['accessibility_settings'] = current_settings
        return current_settings
    
    def get_accessibility_css(self) -> str:
        """Generate dynamic CSS based on user's accessibility settings"""
        settings = self.get_user_accessibility_settings()
        
        css_vars = {
            '--text-scale': settings['text_scale'],
            '--font-size-base': self._get_font_size_px(settings['font_size']),
            '--line-height': self._get_line_height(settings['line_height']),
            '--motion-duration': '0s' if settings['reduce_motion'] else '0.3s'
        }
        
        # Generate CSS variables
        css = ":root {\n"
        for var, value in css_vars.items():
            css += f"  {var}: {value};\n"
        css += "}\n"
        
        # Add responsive text scaling
        css += """
        /* Accessibility Text Scaling */
        .accessibility-scaled {
            font-size: calc(1rem * var(--text-scale));
        }
        
        .accessibility-scaled h1 {
            font-size: calc(2.5rem * var(--text-scale));
        }
        
        .accessibility-scaled h2 {
            font-size: calc(2rem * var(--text-scale));
        }
        
        .accessibility-scaled h3 {
            font-size: calc(1.5rem * var(--text-scale));
        }
        
        /* Focus Indicators */
        .focus-visible,
        *:focus-visible {
            outline: 3px solid #4CAF50 !important;
            outline-offset: 2px !important;
        }
        
        /* Reduced Motion */
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
        """
        
        return css
    
    def _get_font_size_px(self, font_size: str) -> str:
        """Convert font size to pixels"""
        sizes = {
            'small': '14px',
            'medium': '16px',
            'large': '18px',
            'extra_large': '20px'
        }
        return sizes.get(font_size, '16px')
    
    def _get_line_height(self, line_height: str) -> str:
        """Get line height value"""
        heights = {
            'normal': '1.5',
            'loose': '1.8',
            'extra_loose': '2.0'
        }
        return heights.get(line_height, '1.5')
    
    def get_accessibility_html(self) -> str:
        """Generate accessibility control HTML"""
        settings = self.get_user_accessibility_settings()
        
        return f"""
        <!-- Accessibility Controls -->
        <div class="accessibility-toolbar" role="toolbar" aria-label="Accessibility Tools">
            <div class="accessibility-controls">
                <!-- Text Size Controls -->
                <div class="control-group">
                    <label for="text-size-select">Text Size:</label>
                    <select id="text-size-select" onchange="updateTextSize(this.value)" 
                            aria-label="Adjust text size">
                        <option value="0.8" {'selected' if settings['text_scale'] == 0.8 else ''}>Small</option>
                        <option value="1.0" {'selected' if settings['text_scale'] == 1.0 else ''}>Medium</option>
                        <option value="1.2" {'selected' if settings['text_scale'] == 1.2 else ''}>Large</option>
                        <option value="1.5" {'selected' if settings['text_scale'] == 1.5 else ''}>Extra Large</option>
                        <option value="2.0" {'selected' if settings['text_scale'] == 2.0 else ''}>Maximum</option>
                    </select>
                </div>
                
                <!-- High Contrast Toggle -->
                <div class="control-group">
                    <button type="button" class="accessibility-btn" 
                            onclick="toggleHighContrast()" 
                            aria-pressed="{settings['high_contrast_mode'] != 'default'}"
                            aria-label="Toggle high contrast mode">
                        🎨 High Contrast
                    </button>
                </div>
                
                <!-- Focus Indicators -->
                <div class="control-group">
                    <label>
                        <input type="checkbox" 
                               {'checked' if settings['focus_indicators'] else ''}
                               onchange="toggleFocusIndicators(this.checked)"
                               aria-label="Enhanced focus indicators">
                        Focus Indicators
                    </label>
                </div>
                
                <!-- Reduce Motion -->
                <div class="control-group">
                    <label>
                        <input type="checkbox" 
                               {'checked' if settings['reduce_motion'] else ''}
                               onchange="toggleReduceMotion(this.checked)"
                               aria-label="Reduce animations">
                        Reduce Motion
                    </label>
                </div>
            </div>
        </div>
        
        <script>
        function updateTextSize(scale) {{
            fetch('/accessibility/update', {{
                method: 'POST',
                headers: {{
                    'Content-Type': 'application/json',
                }},
                body: JSON.stringify({{ text_scale: parseFloat(scale) }})
            }}).then(() => location.reload());
        }}
        
        function toggleHighContrast() {{
            fetch('/accessibility/update', {{
                method: 'POST',
                headers: {{
                    'Content-Type': 'application/json',
                }},
                body: JSON.stringify({{ 
                    high_contrast_mode: 'high_contrast' 
                }})
            }}).then(() => location.reload());
        }}
        
        function toggleFocusIndicators(enabled) {{
            fetch('/accessibility/update', {{
                method: 'POST',
                headers: {{
                    'Content-Type': 'application/json',
                }},
                body: JSON.stringify({{ focus_indicators: enabled }})
            }});
        }}
        
        function toggleReduceMotion(enabled) {{
            fetch('/accessibility/update', {{
                method: 'POST',
                headers: {{
                    'Content-Type': 'application/json',
                }},
                body: JSON.stringify({{ reduce_motion: enabled }})
            }});
        }}
        </script>
        """

class LocalizationManager:
    """Manages multi-language support including English and Bangla"""
    
    def __init__(self):
        self.current_language = 'en'
        self.supported_languages = {
            'en': 'English',
            'bn': 'বাংলা'  # Bangla
        }
        self.translations = self._load_translations()
    
    def _load_translations(self) -> Dict[str, Dict[str, str]]:
        """Load translation files"""
        translations = {
            'en': {
                # Navigation
                'home': 'Home',
                'articles': 'Articles',
                'documentation': 'Documentation',
                'marketplace': 'Marketplace',
                'community': 'Community',
                'chat': 'Chat',
                'profile': 'Profile',
                'login': 'Login',
                'signup': 'Sign Up',
                'logout': 'Logout',
                
                # Accessibility
                'accessibility': 'Accessibility',
                'text_size': 'Text Size',
                'high_contrast': 'High Contrast',
                'focus_indicators': 'Focus Indicators',
                'reduce_motion': 'Reduce Motion',
                'language': 'Language',
                
                # Common Actions
                'search': 'Search',
                'filter': 'Filter',
                'sort': 'Sort',
                'save': 'Save',
                'cancel': 'Cancel',
                'submit': 'Submit',
                'edit': 'Edit',
                'delete': 'Delete',
                'view': 'View',
                'download': 'Download',
                'upload': 'Upload',
                
                # Agriculture Specific
                'crop_information': 'Crop Information',
                'soil_analysis': 'Soil Analysis',
                'weather_forecast': 'Weather Forecast',
                'farm_management': 'Farm Management',
                'market_prices': 'Market Prices',
                'farming_tips': 'Farming Tips',
                'disease_detection': 'Disease Detection',
                'irrigation_schedule': 'Irrigation Schedule',
                
                # Messages
                'welcome_message': 'Welcome to AgriGenius - Your Smart Agriculture Platform',
                'loading': 'Loading...',
                'error_occurred': 'An error occurred. Please try again.',
                'no_results': 'No results found',
                'access_denied': 'Access Denied',
                'invalid_input': 'Invalid input provided',
                
                # Elderly Farmer Friendly
                'easy_reading': 'Easy Reading Mode',
                'simple_interface': 'Simple Interface',
                'large_buttons': 'Large Buttons',
                'clear_navigation': 'Clear Navigation'
            },
            'bn': {
                # Navigation
                'home': 'হোম',
                'articles': 'নিবন্ধসমূহ',
                'documentation': 'ডকুমেন্টেশন',
                'marketplace': 'বাজার',
                'community': 'কমিউনিটি',
                'chat': 'চ্যাট',
                'profile': 'প্রোফাইল',
                'login': 'লগইন',
                'signup': 'সাইনআপ',
                'logout': 'লগআউট',
                
                # Accessibility
                'accessibility': 'প্রবেশযোগ্যতা',
                'text_size': 'টেক্সটের আকার',
                'high_contrast': 'উচ্চ বৈপরীত্য',
                'focus_indicators': 'ফোকাস নির্দেশক',
                'reduce_motion': 'গতি হ্রাস',
                'language': 'ভাষা',
                
                # Common Actions
                'search': 'অনুসন্ধান',
                'filter': 'ফিল্টার',
                'sort': 'সাজান',
                'save': 'সংরক্ষণ',
                'cancel': 'বাতিল',
                'submit': 'জমা দিন',
                'edit': 'সম্পাদনা',
                'delete': 'মুছে ফেলুন',
                'view': 'দেখুন',
                'download': 'ডাউনলোড',
                'upload': 'আপলোড',
                
                # Agriculture Specific
                'crop_information': 'ফসলের তথ্য',
                'soil_analysis': 'মাটির বিশ্লেষণ',
                'weather_forecast': 'আবহাওয়ার পূর্বাভাস',
                'farm_management': 'খামার ব্যবস্থাপনা',
                'market_prices': 'বাজার দর',
                'farming_tips': 'চাষাবাদ পরামর্শ',
                'disease_detection': 'রোগ শনাক্তকরণ',
                'irrigation_schedule': 'সেচের সময়সূচী',
                
                # Messages
                'welcome_message': 'এগ্রিজেনিয়াসে স্বাগতম - আপনার স্মার্ট কৃষি প্ল্যাটফর্ম',
                'loading': 'লোড হচ্ছে...',
                'error_occurred': 'একটি ত্রুটি ঘটেছে। আবার চেষ্টা করুন।',
                'no_results': 'কোনো ফলাফল পাওয়া যায়নি',
                'access_denied': 'প্রবেশ নিষিদ্ধ',
                'invalid_input': 'অবৈধ ইনপুট প্রদান করা হয়েছে',
                
                # Elderly Farmer Friendly
                'easy_reading': 'সহজ পড়ার মোড',
                'simple_interface': 'সরল ইন্টারফেস',
                'large_buttons': 'বড় বোতাম',
                'clear_navigation': 'স্পষ্ট নেভিগেশন'
            }
        }
        return translations
    
    def get_current_language(self) -> str:
        """Get current language from session"""
        return session.get('language', 'en')
    
    def set_language(self, language: str) -> str:
        """Set current language"""
        if language in self.supported_languages:
            session['language'] = language
            self.current_language = language
        return language
    
    def t(self, key: str, default: str = None) -> str:
        """Translate text to current language"""
        lang = self.get_current_language()
        translation = self.translations.get(lang, {}).get(key)
        
        if not translation:
            # Fallback to English
            translation = self.translations.get('en', {}).get(key)
            
        return translation or (default or key)
    
    def get_language_selector_html(self) -> str:
        """Generate language selector HTML"""
        current_lang = self.get_current_language()
        
        html = '<div class="language-selector">'
        html += f'<label for="language-select">{self.t("language")}:</label>'
        html += f'<select id="language-select" onchange="changeLanguage(this.value)" aria-label="{self.t("language")}">'
        
        for code, name in self.supported_languages.items():
            selected = 'selected' if code == current_lang else ''
            html += f'<option value="{code}" {selected}>{name}</option>'
        
        html += '</select></div>'
        
        html += """
        <script>
        function changeLanguage(lang) {
            fetch('/localization/set', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ language: lang })
            }).then(() => location.reload());
        }
        </script>
        """
        
        return html

# Global instances
accessibility_manager = AccessibilityManager()
localization_manager = LocalizationManager()

# Flask integration helpers
def before_request():
    """Set up accessibility and localization for each request"""
    g.accessibility_settings = accessibility_manager.get_user_accessibility_settings()
    g.current_language = localization_manager.get_current_language()
    g.t = localization_manager.t

def get_accessibility_settings():
    """Get current user's accessibility settings"""
    return getattr(g, 'accessibility_settings', accessibility_manager.get_user_accessibility_settings())

def get_current_language():
    """Get current language"""
    return getattr(g, 'current_language', localization_manager.get_current_language())