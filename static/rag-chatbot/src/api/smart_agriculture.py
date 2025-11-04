from flask import Blueprint, request, jsonify
import requests
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import math
from werkzeug.utils import secure_filename

# Import existing RAG components
from chatbot.hybrid_retriever import get_retriever
from chatbot.rag import generate_answer

smart_ag_bp = Blueprint('smart_agriculture', __name__)

# ========================================
# INTELLIGENT CROP RECOMMENDATION SYSTEM
# ========================================

class CropRecommendationEngine:
    """AI-powered crop recommendation system"""
    
    def __init__(self):
        self.crop_database = {
            'tomatoes': {
                'optimal_temp': (20, 30),
                'optimal_ph': (6.0, 7.0),
                'optimal_humidity': (60, 80),
                'optimal_moisture': (60, 80),
                'season': ['spring', 'summer'],
                'days_to_harvest': 70,
                'water_requirement': 'high',
                'fertilizer_npk': (5, 10, 5),
                'spacing': '60-90cm',
                'companion_plants': ['basil', 'marigold'],
                'pest_resistance': 'medium',
                'yield_per_hectare': '25-50 tons'
            },
            'corn': {
                'optimal_temp': (18, 32),
                'optimal_ph': (6.0, 7.0),
                'optimal_humidity': (50, 70),
                'optimal_moisture': (60, 80),
                'season': ['spring', 'summer'],
                'days_to_harvest': 120,
                'water_requirement': 'high',
                'fertilizer_npk': (15, 15, 15),
                'spacing': '20-30cm',
                'companion_plants': ['beans', 'squash'],
                'pest_resistance': 'high',
                'yield_per_hectare': '8-12 tons'
            },
            'lettuce': {
                'optimal_temp': (15, 20),
                'optimal_ph': (6.0, 7.0),
                'optimal_humidity': (60, 70),
                'optimal_moisture': (70, 85),
                'season': ['spring', 'fall', 'winter'],
                'days_to_harvest': 45,
                'water_requirement': 'medium',
                'fertilizer_npk': (5, 5, 5),
                'spacing': '20-30cm',
                'companion_plants': ['radish', 'carrots'],
                'pest_resistance': 'low',
                'yield_per_hectare': '20-30 tons'
            },
            'potatoes': {
                'optimal_temp': (15, 20),
                'optimal_ph': (5.5, 6.5),
                'optimal_humidity': (60, 75),
                'optimal_moisture': (60, 80),
                'season': ['spring', 'summer'],
                'days_to_harvest': 90,
                'water_requirement': 'medium',
                'fertilizer_npk': (10, 10, 20),
                'spacing': '30cm',
                'companion_plants': ['beans', 'marigold'],
                'pest_resistance': 'medium',
                'yield_per_hectare': '25-40 tons'
            },
            'carrots': {
                'optimal_temp': (16, 22),
                'optimal_ph': (6.0, 7.0),
                'optimal_humidity': (60, 70),
                'optimal_moisture': (70, 80),
                'season': ['spring', 'fall'],
                'days_to_harvest': 75,
                'water_requirement': 'medium',
                'fertilizer_npk': (5, 10, 5),
                'spacing': '5-8cm',
                'companion_plants': ['onions', 'lettuce'],
                'pest_resistance': 'medium',
                'yield_per_hectare': '30-50 tons'
            },
            'cabbage': {
                'optimal_temp': (15, 20),
                'optimal_ph': (6.0, 7.5),
                'optimal_humidity': (60, 70),
                'optimal_moisture': (70, 85),
                'season': ['spring', 'fall'],
                'days_to_harvest': 80,
                'water_requirement': 'high',
                'fertilizer_npk': (10, 10, 10),
                'spacing': '45-60cm',
                'companion_plants': ['dill', 'onions'],
                'pest_resistance': 'high',
                'yield_per_hectare': '40-60 tons'
            }
        }
    
    def analyze_farm_conditions(self, sensor_data: Dict, location_data: Dict = None) -> Dict:
        """Analyze current farm conditions"""
        analysis = {
            'status': 'healthy',
            'alerts': [],
            'recommendations': [],
            'overall_score': 0
        }
        
        # Temperature analysis
        temp = sensor_data.get('temperature', 25)
        if temp < 15 or temp > 35:
            analysis['alerts'].append('Extreme temperature detected')
            analysis['status'] = 'warning'
        elif temp < 20 or temp > 30:
            analysis['alerts'].append('Temperature suboptimal')
        
        # Moisture analysis
        moisture = sensor_data.get('soil_moisture', 50)
        if moisture < 30:
            analysis['alerts'].append('Low soil moisture - irrigation needed')
            analysis['status'] = 'warning'
        elif moisture > 80:
            analysis['alerts'].append('High soil moisture - risk of root rot')
            analysis['status'] = 'warning'
        
        # pH analysis
        ph = sensor_data.get('ph_level', 7.0)
        if ph < 5.5 or ph > 8.0:
            analysis['alerts'].append('Soil pH outside optimal range')
            analysis['status'] = 'warning'
        
        # Calculate overall health score
        scores = {
            'temperature': 100 if 20 <= temp <= 30 else 80 if 18 <= temp <= 32 else 60,
            'moisture': 100 if 50 <= moisture <= 70 else 80 if 40 <= moisture <= 80 else 60,
            'ph': 100 if 6.0 <= ph <= 7.0 else 80 if 5.5 <= ph <= 7.5 else 60
        }
        analysis['overall_score'] = sum(scores.values()) / len(scores)
        
        return analysis
    
    def recommend_crops(self, sensor_data: Dict, location: str = None, preferences: Dict = None) -> List[Dict]:
        """Generate personalized crop recommendations"""
        recommendations = []
        
        # Analyze current conditions
        farm_analysis = self.analyze_farm_conditions(sensor_data, location)
        
        for crop, data in self.crop_database.items():
            score = 0
            
            # Temperature compatibility
            temp = sensor_data.get('temperature', 25)
            temp_min, temp_max = data['optimal_temp']
            if temp_min <= temp <= temp_max:
                score += 30
            else:
                temp_diff = min(abs(temp - temp_min), abs(temp - temp_max))
                score += max(0, 30 - temp_diff * 2)
            
            # pH compatibility
            ph = sensor_data.get('ph_level', 7.0)
            ph_min, ph_max = data['optimal_ph']
            if ph_min <= ph <= ph_max:
                score += 25
            else:
                ph_diff = min(abs(ph - ph_min), abs(ph - ph_max))
                score += max(0, 25 - ph_diff * 10)
            
            # Humidity compatibility
            humidity = sensor_data.get('humidity', 60)
            hum_min, hum_max = data['optimal_humidity']
            if hum_min <= humidity <= hum_max:
                score += 20
            else:
                score += 10
            
            # Season consideration (simplified)
            current_month = datetime.now().month
            if crop in ['tomatoes', 'corn'] and current_month in [3, 4, 5, 6, 7, 8]:
                score += 15
            elif crop in ['lettuce', 'cabbage'] and current_month in [3, 4, 5, 9, 10, 11]:
                score += 15
            elif crop in ['potatoes', 'carrots'] and current_month in [3, 4, 5, 8, 9, 10]:
                score += 15
            
            # Add detailed information for scoring
            crop_info = {
                'crop': crop,
                'score': score,
                'suitability': 'excellent' if score >= 80 else 'good' if score >= 60 else 'moderate',
                'data': data,
                'planting_advice': self._get_planting_advice(crop, sensor_data),
                'expected_yield': data['yield_per_hectare'],
                'companion_plants': data['companion_plants']
            }
            
            recommendations.append(crop_info)
        
        # Sort by score
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        return recommendations[:5]  # Return top 5 recommendations
    
    def _get_planting_advice(self, crop: str, sensor_data: Dict) -> Dict:
        """Get specific planting advice for crop"""
        temp = sensor_data.get('temperature', 25)
        ph = sensor_data.get('ph_level', 7.0)
        
        advice = {
            'planting_time': 'Now' if 15 <= temp <= 30 else 'Wait for better conditions',
            'soil_preparation': [],
            'fertilizer_recommendations': [],
            'water_schedule': [],
            'pest_warnings': []
        }
        
        # Soil preparation based on pH
        if ph < 6.0:
            advice['soil_preparation'].append('Add lime to raise pH')
        elif ph > 7.5:
            advice['soil_preparation'].append('Add sulfur to lower pH')
        
        # Fertilizer based on crop
        if crop in self.crop_database:
            npk = self.crop_database[crop]['fertilizer_npk']
            advice['fertilizer_recommendations'].append(
                f"Use {npk[0]}-{npk[1]}-{npk[2]} NPK fertilizer"
            )
        
        # Water schedule
        moisture = sensor_data.get('soil_moisture', 50)
        if moisture < 40:
            advice['water_schedule'].append('Increase irrigation frequency')
        elif moisture > 80:
            advice['water_schedule'].append('Reduce watering to prevent root rot')
        
        return advice

crop_engine = CropRecommendationEngine()

# ========================================
# SMART IRRIGATION SYSTEM
# ========================================

class SmartIrrigationSystem:
    """Intelligent irrigation management system"""
    
    def __init__(self):
        self.crop_water_needs = {
            'tomatoes': {'daily_mm': 25, 'critical_threshold': 30},
            'corn': {'daily_mm': 35, 'critical_threshold': 25},
            'lettuce': {'daily_mm': 20, 'critical_threshold': 35},
            'potatoes': {'daily_mm': 25, 'critical_threshold': 30},
            'carrots': {'daily_mm': 20, 'critical_threshold': 35},
            'cabbage': {'daily_mm': 30, 'critical_threshold': 25}
        }
    
    def calculate_irrigation_schedule(self, sensor_data: Dict, crops: List[str], area_m2: float = 100) -> Dict:
        """Calculate optimal irrigation schedule"""
        if not crops:
            return {'error': 'No crops specified'}
        
        moisture = sensor_data.get('soil_moisture', 50)
        temp = sensor_data.get('temperature', 25)
        humidity = sensor_data.get('humidity', 60)
        
        total_water_need = 0
        crop_details = []
        
        for crop in crops:
            if crop in self.crop_water_needs:
                crop_data = self.crop_water_needs[crop]
                daily_need = crop_data['daily_mm']
                
                # Adjust for weather conditions
                if temp > 30:
                    daily_need *= 1.3  # 30% more water in hot weather
                elif temp < 15:
                    daily_need *= 0.8  # Less water in cool weather
                
                if humidity < 40:
                    daily_need *= 1.2  # More water in dry conditions
                
                # Calculate irrigation based on current moisture
                if moisture < crop_data['critical_threshold']:
                    urgency = 'high'
                    amount = (70 - moisture) * area_m2 * 0.01  # Convert to liters
                elif moisture < 50:
                    urgency = 'medium'
                    amount = (60 - moisture) * area_m2 * 0.008
                else:
                    urgency = 'low'
                    amount = (60 - moisture) * area_m2 * 0.005
                
                total_water_need += amount
                crop_details.append({
                    'crop': crop,
                    'daily_need_mm': round(daily_need, 1),
                    'urgency': urgency,
                    'water_amount_liters': round(amount, 1),
                    'recommended_time': self._get_optimal_time(temp, humidity)
                })
        
        return {
            'total_water_needed_liters': round(total_water_need, 1),
            'irrigation_areas': crop_details,
            'schedule': self._generate_schedule(crop_details),
            'next_check': (datetime.now() + timedelta(hours=6)).isoformat()
        }
    
    def _get_optimal_time(self, temp: float, humidity: float) -> str:
        """Determine optimal irrigation time"""
        if temp > 25:
            return 'Early morning (5-7 AM)'  # Avoid heat stress
        elif temp < 15:
            return 'Mid-morning (9-11 AM)'   # Avoid cold shock
        else:
            return 'Early morning (6-8 AM)'  # Standard time
    
    def _generate_schedule(self, crop_details: List[Dict]) -> Dict:
        """Generate detailed irrigation schedule"""
        high_priority = [c for c in crop_details if c['urgency'] == 'high']
        medium_priority = [c for c in crop_details if c['urgency'] == 'medium']
        low_priority = [c for c in crop_details if c['urgency'] == 'low']
        
        schedule = {
            'immediate': high_priority,
            'today': medium_priority,
            'monitor': low_priority,
            'status': 'irrigate_soon' if high_priority else 'schedule_normal'
        }
        
        return schedule

irrigation_system = SmartIrrigationSystem()

# ========================================
# WEATHER INTEGRATION API
# ========================================

class WeatherIntegration:
    """Weather data integration and analysis"""
    
    def __init__(self):
        self.weather_cache = {}
        self.cache_duration = timedelta(hours=1)
    
    def get_weather_data(self, location: str) -> Dict:
        """Get current weather data (mock implementation)"""
        cache_key = f"{location}_{datetime.now().strftime('%Y%m%d_%H')}"
        
        if cache_key in self.weather_cache:
            cached_data, timestamp = self.weather_cache[cache_key]
            if datetime.now() - timestamp < self.cache_duration:
                return cached_data
        
        # Mock weather data (in production, use real API like OpenWeatherMap)
        weather_data = {
            'location': location,
            'current': {
                'temperature': 25,
                'humidity': 65,
                'wind_speed': 10,
                'wind_direction': 'NE',
                'pressure': 1013,
                'visibility': 10,
                'uv_index': 6,
                'condition': 'partly_cloudy'
            },
            'forecast': [
                {'date': (datetime.now() + timedelta(days=i)).strftime('%Y-%m-%d'),
                 'high': 28 - i, 'low': 18 - i, 'humidity': 60 + i*2,
                 'rain_chance': max(0, 30 - i*5), 'condition': 'sunny'}
                for i in range(7)
            ],
            'alerts': [],
            'timestamp': datetime.now().isoformat()
        }
        
        self.weather_cache[cache_key] = (weather_data, datetime.now())
        return weather_data
    
    def analyze_weather_impact(self, weather_data: Dict, crops: List[str]) -> Dict:
        """Analyze weather impact on crops"""
        impact_analysis = {
            'overall_impact': 'favorable',
            'crop_impacts': [],
            'recommendations': [],
            'weather_alerts': []
        }
        
        current = weather_data['current']
        forecast = weather_data['forecast']
        
        # Temperature impact
        temp = current['temperature']
        if temp > 35:
            impact_analysis['overall_impact'] = 'stress'
            impact_analysis['weather_alerts'].append('Extreme heat - provide shade and extra watering')
        elif temp < 5:
            impact_analysis['overall_impact'] = 'risk'
            impact_analysis['weather_alerts'].append('Frost risk - protect sensitive crops')
        
        # Rain forecast impact
        rain_days = [day for day in forecast[:3] if day['rain_chance'] > 50]
        if rain_days:
            impact_analysis['recommendations'].append('Heavy rain expected - postpone irrigation')
        
        # Wind impact
        wind_speed = current['wind_speed']
        if wind_speed > 30:
            impact_analysis['weather_alerts'].append('High winds - secure tall plants and greenhouse covers')
        
        # UV impact
        uv_index = current['uv_index']
        if uv_index > 8:
            impact_analysis['recommendations'].append('High UV levels - consider UV protection for sensitive crops')
        
        return impact_analysis

weather_service = WeatherIntegration()

# ========================================
# FARM MANAGEMENT DASHBOARD
# ========================================

class FarmManagementSystem:
    """Comprehensive farm management system"""
    
    def __init__(self):
        self.task_database = [
            {'task': 'Soil Testing', 'frequency': 'monthly', 'category': 'soil'},
            {'task': 'Pest Inspection', 'frequency': 'weekly', 'category': 'pest'},
            {'task': 'Fertilizer Application', 'frequency': 'bi-weekly', 'category': 'fertilizer'},
            {'task': 'Irrigation Check', 'frequency': 'daily', 'category': 'irrigation'},
            {'task': 'Weed Control', 'frequency': 'weekly', 'category': 'maintenance'},
            {'task': 'Harvest Assessment', 'frequency': 'weekly', 'category': 'harvest'}
        ]
    
    def generate_task_schedule(self, crops: List[str], farm_size: float, location: str) -> Dict:
        """Generate personalized task schedule"""
        schedule = {
            'daily_tasks': [],
            'weekly_tasks': [],
            'monthly_tasks': [],
            'seasonal_tasks': [],
            'priority_alerts': []
        }
        
        # Daily tasks
        schedule['daily_tasks'] = [
            {'task': 'Irrigation Check', 'time': '6:00 AM', 'priority': 'high'},
            {'task': 'Pest Monitoring', 'time': '8:00 AM', 'priority': 'medium'},
            {'task': 'Weather Update', 'time': '7:00 AM', 'priority': 'low'}
        ]
        
        # Weekly tasks
        schedule['weekly_tasks'] = [
            {'task': 'Soil Moisture Testing', 'day': 'Monday', 'time': '9:00 AM'},
            {'task': 'Fertilizer Application', 'day': 'Wednesday', 'time': '7:00 AM'},
            {'task': 'Pest Inspection', 'day': 'Friday', 'time': '8:00 AM'},
            {'task': 'Weed Control', 'day': 'Saturday', 'time': '7:00 AM'}
        ]
        
        # Monthly tasks
        schedule['monthly_tasks'] = [
            {'task': 'Comprehensive Soil Testing', 'week': 1, 'priority': 'high'},
            {'task': 'Equipment Maintenance', 'week': 2, 'priority': 'medium'},
            {'task': 'Crop Rotation Planning', 'week': 3, 'priority': 'medium'},
            {'task': 'Financial Review', 'week': 4, 'priority': 'low'}
        ]
        
        # Crop-specific tasks
        crop_tasks = {
            'tomatoes': ['Pruning', 'Stake Adjustment', 'Flower Pollination Check'],
            'corn': ['Tasseling Monitoring', 'Ear Development Check'],
            'lettuce': ['Leaf Quality Assessment', 'Bolting Prevention']
        }
        
        for crop in crops:
            if crop in crop_tasks:
                schedule['weekly_tasks'].extend([
                    {'task': task, 'crop': crop, 'day': 'Thursday', 'time': '4:00 PM'}
                    for task in crop_tasks[crop]
                ])
        
        return schedule
    
    def calculate_profitability(self, crops: List[str], area_hectares: float, costs: Dict) -> Dict:
        """Calculate crop profitability analysis"""
        profitability = {
            'total_costs': 0,
            'estimated_revenue': 0,
            'profit_margin': 0,
            'crop_breakdown': []
        }
        
        crop_prices = {
            'tomatoes': 2.50,  # per kg
            'corn': 0.80,      # per kg
            'lettuce': 1.20,   # per kg
            'potatoes': 0.60,  # per kg
            'carrots': 0.90,   # per kg
            'cabbage': 0.70    # per kg
        }
        
        for crop in crops:
            if crop in self.crop_database and crop in crop_prices:
                crop_data = self.crop_database[crop]
                # Parse yield
                yield_range = crop_data['yield_per_hectare'].split('-' )
                min_yield = float(yield_range[0])
                max_yield = float(yield_range[1].split()[0])
                avg_yield = (min_yield + max_yield) / 2
                
                # Calculate revenue
                total_yield = avg_yield * area_hectares
                revenue = total_yield * crop_prices[crop]
                
                # Estimate costs
                costs_per_hectare = costs.get(crop, 1500)  # Default $1500/hectare
                total_costs = costs_per_hectare * area_hectares
                
                profit = revenue - total_costs
                profit_margin = (profit / revenue * 100) if revenue > 0 else 0
                
                profitability['crop_breakdown'].append({
                    'crop': crop,
                    'yield_tons': round(total_yield, 1),
                    'revenue': round(revenue, 2),
                    'costs': round(total_costs, 2),
                    'profit': round(profit, 2),
                    'profit_margin': round(profit_margin, 1)
                })
        
        # Calculate totals
        profitability['total_costs'] = sum(c['costs'] for c in profitability['crop_breakdown'])
        profitability['estimated_revenue'] = sum(c['revenue'] for c in profitability['crop_breakdown'])
        
        if profitability['estimated_revenue'] > 0:
            total_profit = profitability['estimated_revenue'] - profitability['total_costs']
            profitability['profit_margin'] = round((total_profit / profitability['estimated_revenue']) * 100, 1)
        
        return profitability

farm_management = FarmManagementSystem()

# ========================================
# API ROUTES
# ========================================

@smart_ag_bp.route('/crop-recommendations', methods=['POST'])
def get_crop_recommendations():
    """Get AI-powered crop recommendations based on farm conditions"""
    try:
        data = request.get_json() or {}
        
        # Extract sensor data
        sensor_data = data.get('sensor_data', {})
        location = data.get('location', 'Unknown')
        preferences = data.get('preferences', {})
        farm_area = data.get('farm_area', 1.0)
        
        # Validate required sensor data
        required_fields = ['temperature', 'soil_moisture', 'ph_level']
        missing_fields = [field for field in required_fields if field not in sensor_data]
        if missing_fields:
            return jsonify({
                'success': False,
                'error': f'Missing sensor data: {missing_fields}'
            }), 400
        
        # Get recommendations
        recommendations = crop_engine.recommend_crops(
            sensor_data=sensor_data,
            location=location,
            preferences=preferences
        )
        
        # Get weather data for additional context
        weather_data = weather_service.get_weather_data(location)
        weather_impact = weather_service.analyze_weather_impact(weather_data, [])
        
        return jsonify({
            'success': True,
            'recommendations': recommendations,
            'farm_analysis': crop_engine.analyze_farm_conditions(sensor_data),
            'weather_impact': weather_impact,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@smart_ag_bp.route('/irrigation-schedule', methods=['POST'])
def get_irrigation_schedule():
    """Get smart irrigation schedule"""
    try:
        data = request.get_json() or {}
        
        sensor_data = data.get('sensor_data', {})
        crops = data.get('crops', [])
        farm_area = data.get('farm_area', 100)  # square meters
        
        if not crops:
            return jsonify({
                'success': False,
                'error': 'Crops list is required'
            }), 400
        
        schedule = irrigation_system.calculate_irrigation_schedule(
            sensor_data=sensor_data,
            crops=crops,
            area_m2=farm_area
        )
        
        return jsonify({
            'success': True,
            'schedule': schedule,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@smart_ag_bp.route('/weather-analysis', methods=['POST'])
def get_weather_analysis():
    """Get weather impact analysis"""
    try:
        data = request.get_json() or {}
        
        location = data.get('location', 'Unknown')
        crops = data.get('crops', [])
        
        weather_data = weather_service.get_weather_data(location)
        impact_analysis = weather_service.analyze_weather_impact(weather_data, crops)
        
        return jsonify({
            'success': True,
            'weather_data': weather_data,
            'impact_analysis': impact_analysis,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@smart_ag_bp.route('/farm-management', methods=['POST'])
def get_farm_management():
    """Get farm management recommendations"""
    try:
        data = request.get_json() or {}
        
        crops = data.get('crops', [])
        farm_size = data.get('farm_size', 1.0)  # hectares
        location = data.get('location', 'Unknown')
        costs = data.get('costs', {})
        
        # Generate task schedule
        task_schedule = farm_management.generate_task_schedule(
            crops=crops,
            farm_size=farm_size,
            location=location
        )
        
        # Calculate profitability
        profitability = farm_management.calculate_profitability(
            crops=crops,
            area_hectares=farm_size,
            costs=costs
        )
        
        # Get current recommendations
        sensor_data = data.get('sensor_data', {})
        farm_analysis = crop_engine.analyze_farm_conditions(sensor_data)
        
        return jsonify({
            'success': True,
            'task_schedule': task_schedule,
            'profitability': profitability,
            'farm_analysis': farm_analysis,
            'recommendations': generate_action_recommendations(sensor_data, crops, farm_analysis),
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@smart_ag_bp.route('/smart-chat', methods=['POST'])
def smart_agriculture_chat():
    """Enhanced AI chat with smart agriculture focus"""
    try:
        data = request.get_json() or {}
        
        user_query = data.get('query', '').strip()
        sensor_data = data.get('sensor_data', {})
        user_context = data.get('user_context', {})
        
        if not user_query:
            return jsonify({
                'success': False,
                'error': 'Query is required'
            }), 400
        
        # Enhance query with agricultural context
        enhanced_query = f"""
        As an agricultural expert, please answer this question about farming: {user_query}
        
        Current farm conditions:
        - Temperature: {sensor_data.get('temperature', 'N/A')}°C
        - Soil Moisture: {sensor_data.get('soil_moisture', 'N/A')}%
        - pH Level: {sensor_data.get('ph_level', 'N/A')}
        - Humidity: {sensor_data.get('humidity', 'N/A')}%
        
        User context: {user_context}
        
        Provide practical, actionable advice for modern smart farming.
        """
        
        # Generate response using existing RAG system
        answer, contexts = generate_answer(enhanced_query, top_k=3)
        
        # Add smart agriculture specific context
        smart_context = add_smart_agriculture_context(sensor_data, user_context)
        
        return jsonify({
            'success': True,
            'response': answer,
            'contexts': contexts + smart_context,
            'smart_recommendations': get_smart_recommendations(sensor_data, user_query),
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========================================
# HELPER FUNCTIONS
# ========================================

def add_smart_agriculture_context(sensor_data: Dict, user_context: Dict) -> List[str]:
    """Add smart agriculture specific context"""
    contexts = []
    
    # Current conditions context
    temp = sensor_data.get('temperature', 25)
    moisture = sensor_data.get('soil_moisture', 50)
    ph = sensor_data.get('ph_level', 7.0)
    
    if temp > 30:
        contexts.append("High temperature conditions detected - crops may need additional cooling or shade.")
    elif temp < 15:
        contexts.append("Cool temperature conditions - consider cold-hardy varieties or protective measures.")
    
    if moisture < 40:
        contexts.append("Low soil moisture - irrigation system should be activated or increased.")
    elif moisture > 80:
        contexts.append("High soil moisture - risk of root diseases, reduce watering frequency.")
    
    if ph < 6.0:
        contexts.append("Acidic soil conditions - consider lime application to raise pH.")
    elif ph > 7.5:
        contexts.append("Alkaline soil conditions - consider sulfur application to lower pH.")
    
    return contexts

def get_smart_recommendations(sensor_data: Dict, query: str) -> List[str]:
    """Generate smart recommendations based on conditions and query"""
    recommendations = []
    
    temp = sensor_data.get('temperature', 25)
    moisture = sensor_data.get('soil_moisture', 50)
    ph = sensor_data.get('ph_level', 7.0)
    humidity = sensor_data.get('humidity', 60)
    
    # Query-specific recommendations
    query_lower = query.lower()
    
    if 'water' in query_lower or 'irrigation' in query_lower:
        if moisture < 40:
            recommendations.append("💧 Immediate irrigation recommended - soil moisture below 40%")
        elif moisture > 80:
            recommendations.append("⏸️ Hold off watering - soil moisture above 80%, risk of root rot")
        else:
            recommendations.append("✅ Soil moisture optimal - maintain current watering schedule")
    
    if 'temperature' in query_lower or 'heat' in query_lower or 'cold' in query_lower:
        if temp > 30:
            recommendations.append("🌡️ High temperature alert - provide shade and increase ventilation")
        elif temp < 15:
            recommendations.append("❄️ Cool conditions - protect sensitive crops with row covers")
    
    if 'ph' in query_lower or 'acidic' in query_lower or 'alkaline' in query_lower:
        if ph < 6.0:
            recommendations.append("⚗️ Soil too acidic - apply lime to raise pH to 6.5-7.0")
        elif ph > 7.5:
            recommendations.append("⚗️ Soil too alkaline - apply sulfur to lower pH to 6.5-7.0")
    
    if 'disease' in query_lower or 'pest' in query_lower:
        if humidity > 80:
            recommendations.append("🦠 High humidity - increased disease risk, improve air circulation")
        recommendations.append("🔍 Regular monitoring recommended - inspect crops daily for early detection")
    
    return recommendations

def generate_action_recommendations(sensor_data: Dict, crops: List[str], farm_analysis: Dict) -> Dict:
    """Generate actionable recommendations"""
    recommendations = {
        'immediate': [],
        'today': [],
        'this_week': [],
        'this_month': []
    }
    
    # Immediate actions based on alerts
    for alert in farm_analysis.get('alerts', []):
        if 'irrigation' in alert.lower():
            recommendations['immediate'].append('Check irrigation system and activate if needed')
        elif 'temperature' in alert.lower():
            recommendations['immediate'].append('Implement temperature control measures')
        elif 'ph' in alert.lower():
            recommendations['immediate'].append('Schedule soil pH testing and correction')
    
    # Daily recommendations
    recommendations['today'].extend([
        'Monitor soil moisture levels',
        'Check weather forecast',
        'Inspect crops for pests and diseases'
    ])
    
    # Weekly recommendations
    recommendations['this_week'].extend([
        'Test soil nutrient levels',
        'Calibrate sensor equipment',
        'Review and adjust irrigation schedules'
    ])
    
    # Monthly recommendations
    recommendations['this_month'].extend([
        'Comprehensive soil analysis',
        'Review crop performance',
        'Plan next season plantings'
    ])
    
    return recommendations