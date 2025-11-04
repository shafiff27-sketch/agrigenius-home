"""
AgriGenius Smart Agriculture Engine
Advanced crop and soil recommendation system with weather integration,
farm management capabilities, and agricultural intelligence.
"""

import json
import math
import random
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass
from enum import Enum
import requests
import numpy as np

class CropType(Enum):
    """Crop categories for recommendations"""
    GRAIN = "grain"
    VEGETABLE = "vegetable"
    FRUIT = "fruit"
    LEGUME = "legume"
    ROOT = "root"
    SPICE = "spice"
    FODDER = "fodder"

class SoilType(Enum):
    """Soil classifications"""
    SANDY = "sandy"
    LOAMY = "loamy"
    CLAY = "clay"
    SILTY = "silty"
    PEATY = "peaty"
    CHALKY = "chalky"

class ClimateZone(Enum):
    """Climate zone classifications"""
    TROPICAL = "tropical"
    SUBTROPICAL = "subtropical"
    TEMPERATE = "temperate"
    ARID = "arid"
    CONTINENTAL = "continental"
    MEDITERRANEAN = "mediterranean"

@dataclass
class CropRecommendation:
    """Individual crop recommendation"""
    crop_name: str
    crop_type: CropType
    suitability_score: float  # 0-100
    optimal_planting_time: str
    harvest_time: str
    expected_yield: str
    water_requirements: str
    fertilizer_needs: str
    common_diseases: List[str]
    market_demand: str
    profitability_rating: int  # 1-5 stars
    growing_days: int
    spacing_requirements: str

@dataclass
class SoilAnalysis:
    """Soil analysis results"""
    ph_level: float
    nitrogen_level: str
    phosphorus_level: str
    potassium_level: str
    organic_matter: str
    moisture_content: float
    soil_temperature: float
    recommendations: List[str]
    amendments_needed: List[str]
    suitability_for_crops: Dict[str, float]

@dataclass
class WeatherIntegration:
    """Weather data integration"""
    temperature: float
    humidity: float
    rainfall: float
    wind_speed: float
    uv_index: float
    forecast_7days: List[Dict]
    alerts: List[str]
    optimal_planting_window: str
    irrigation_recommendations: List[str]

class SmartAgricultureEngine:
    """Main smart agriculture recommendation engine"""
    
    def __init__(self):
        self.crop_database = self._initialize_crop_database()
        self.soil_requirements = self._initialize_soil_requirements()
        self.weather_api_key = None  # Set via environment
        self.planting_calendars = self._initialize_planting_calendars()
        
    def _initialize_crop_database(self) -> Dict[str, Dict]:
        """Initialize comprehensive crop database"""
        return {
            "tomato": {
                "type": CropType.VEGETABLE,
                "optimal_ph": (6.0, 7.0),
                "temperature_range": (18, 30),
                "water_requirements": "high",
                "growing_days": 75,
                "spacing": "45-60cm",
                "spacing_unit": "cm",
                "expected_yield": "2-5 kg per plant",
                "nutrient_needs": {"nitrogen": "high", "phosphorus": "high", "potassium": "high"},
                "common_diseases": ["blight", "wilt", "mosaic virus"],
                "market_demand": "high",
                "profitability": 4,
                "planting_seasons": ["spring", "summer"],
                "companion_plants": ["basil", "marigold", "carrot"],
                "avoid_plants": ["potato", "cabbage", "corn"]
            },
            "potato": {
                "type": CropType.ROOT,
                "optimal_ph": (5.5, 6.5),
                "temperature_range": (15, 25),
                "water_requirements": "medium",
                "growing_days": 90,
                "spacing": "30cm",
                "spacing_unit": "cm",
                "expected_yield": "1-2 kg per plant",
                "nutrient_needs": {"nitrogen": "medium", "phosphorus": "high", "potassium": "high"},
                "common_diseases": ["late blight", "scab", "wireworm"],
                "market_demand": "high",
                "profitability": 3,
                "planting_seasons": ["spring", "autumn"],
                "companion_plants": ["bean", "horseradish", "marigold"],
                "avoid_plants": ["tomato", "cucumber", "sunflower"]
            },
            "rice": {
                "type": CropType.GRAIN,
                "optimal_ph": (5.5, 6.5),
                "temperature_range": (20, 35),
                "water_requirements": "very_high",
                "growing_days": 120,
                "spacing": "20cm",
                "spacing_unit": "cm",
                "expected_yield": "4-6 tons per hectare",
                "nutrient_needs": {"nitrogen": "very_high", "phosphorus": "high", "potassium": "high"},
                "common_diseases": ["blast", "blight", " bacterial leaf blight"],
                "market_demand": "very_high",
                "profitability": 4,
                "planting_seasons": ["summer", "monsoon"],
                "companion_plants": ["azolla", "duckweed"],
                "avoid_plants": ["None specific"]
            },
            "wheat": {
                "type": CropType.GRAIN,
                "optimal_ph": (6.0, 7.5),
                "temperature_range": (10, 25),
                "water_requirements": "medium",
                "growing_days": 100,
                "spacing": "broadcast",
                "spacing_unit": "method",
                "expected_yield": "3-4 tons per hectare",
                "nutrient_needs": {"nitrogen": "high", "phosphorus": "high", "potassium": "medium"},
                "common_diseases": ["rust", "smut", "mildew"],
                "market_demand": "high",
                "profitability": 3,
                "planting_seasons": ["winter", "spring"],
                "companion_plants": ["clover", "vetch"],
                "avoid_plants": ["barley", "rye"]
            },
            "corn": {
                "type": CropType.GRAIN,
                "optimal_ph": (6.0, 7.0),
                "temperature_range": (16, 35),
                "water_requirements": "high",
                "growing_days": 90,
                "spacing": "25cm",
                "spacing_unit": "cm",
                "expected_yield": "8-12 tons per hectare",
                "nutrient_needs": {"nitrogen": "very_high", "phosphorus": "high", "potassium": "high"},
                "common_diseases": ["rust", "smut", "ear rot"],
                "market_demand": "high",
                "profitability": 4,
                "planting_seasons": ["summer"],
                "companion_plants": ["bean", "pumpkin", "sunflower"],
                "avoid_plants": ["tomato", "potato"]
            },
            "cabbage": {
                "type": CropType.VEGETABLE,
                "optimal_ph": (6.0, 7.0),
                "temperature_range": (15, 20),
                "water_requirements": "high",
                "growing_days": 70,
                "spacing": "45cm",
                "spacing_unit": "cm",
                "expected_yield": "2-3 kg per head",
                "nutrient_needs": {"nitrogen": "high", "phosphorus": "medium", "potassium": "high"},
                "common_diseases": ["clubroot", "black rot", "downy mildew"],
                "market_demand": "medium",
                "profitability": 3,
                "planting_seasons": ["winter", "spring"],
                "companion_plants": ["dill", "onion", "potato"],
                "avoid_plants": ["strawberry", "tomato"]
            },
            "pepper": {
                "type": CropType.VEGETABLE,
                "optimal_ph": (6.0, 7.0),
                "temperature_range": (18, 30),
                "water_requirements": "medium",
                "growing_days": 80,
                "spacing": "45cm",
                "spacing_unit": "cm",
                "expected_yield": "1-2 kg per plant",
                "nutrient_needs": {"nitrogen": "medium", "phosphorus": "high", "potassium": "high"},
                "common_diseases": ["bacterial spot", "anthracnose", "powdery mildew"],
                "market_demand": "high",
                "profitability": 4,
                "planting_seasons": ["spring", "summer"],
                "companion_plants": ["basil", "carrot", "onion"],
                "avoid_plants": ["fennel", "bean"]
            },
            "banana": {
                "type": CropType.FRUIT,
                "optimal_ph": (5.5, 7.0),
                "temperature_range": (24, 32),
                "water_requirements": "high",
                "growing_days": 270,
                "spacing": "3m",
                "spacing_unit": "m",
                "expected_yield": "30-40 kg per plant",
                "nutrient_needs": {"nitrogen": "high", "phosphorus": "medium", "potassium": "very_high"},
                "common_diseases": ["panama disease", "sigatoka", "bunchy top"],
                "market_demand": "very_high",
                "profitability": 5,
                "planting_seasons": ["monsoon", "spring"],
                "companion_plants": ["ginger", "turmeric"],
                "avoid_plants": ["None specific"]
            }
        }
    
    def _initialize_soil_requirements(self) -> Dict[SoilType, Dict]:
        """Initialize soil type requirements and characteristics"""
        return {
            SoilType.SANDY: {
                "characteristics": ["well-drained", "low water retention", "nutrient-poor"],
                "improvements": ["organic matter", "compost", "mulching"],
                "suitable_crops": ["carrot", "potato", "watermelon", "peanut"],
                "challenges": ["nutrient leaching", "drought stress"]
            },
            SoilType.LOAMY: {
                "characteristics": ["balanced drainage", "good water retention", "nutrient-rich"],
                "improvements": ["minimal", "organic matter maintenance"],
                "suitable_crops": ["most crops", "tomato", "corn", "wheat", "rice"],
                "challenges": ["none significant"],
                "ideal_for": "general cultivation"
            },
            SoilType.CLAY: {
                "characteristics": ["poor drainage", "high water retention", "nutrient-rich"],
                "improvements": ["drainage", "organic matter", "gypsum"],
                "suitable_crops": ["rice", "wheat", "cabbage", "broccoli"],
                "challenges": ["compaction", "poor aeration"]
            },
            SoilType.SILTY: {
                "characteristics": ["smooth texture", "good water retention", "erosion-prone"],
                "improvements": ["organic matter", "cover crops", "erosion control"],
                "suitable_crops": ["corn", "wheat", "cotton", "rice"],
                "challenges": ["erosion", "compaction"]
            },
            SoilType.PEATY: {
                "characteristics": ["high organic matter", "acidic", "waterlogged"],
                "improvements": ["drainage", "lime", "nutrient supplements"],
                "suitable_crops": ["cranberry", "blueberry", "rice", "potato"],
                "challenges": ["acidity", "drainage", "nutrient deficiency"]
            }
        }
    
    def _initialize_planting_calendars(self) -> Dict[str, Dict]:
        """Initialize planting calendars for different regions"""
        return {
            "bangladesh": {
                "regions": {
                    "dhaka": {
                        "climate_zone": ClimateZone.SUBTROPICAL,
                        "planting_schedule": {
                            "summer": {"months": [3, 4, 5], "crops": ["rice", "corn", "tomato", "pepper"]},
                            "monsoon": {"months": [6, 7, 8], "crops": ["rice", "banana", "jute"]},
                            "autumn": {"months": [9, 10, 11], "crops": ["wheat", "cabbage", "potato"]},
                            "winter": {"months": [12, 1, 2], "crops": ["wheat", "potato", "onion"]}
                        }
                    },
                    "chittagong": {
                        "climate_zone": ClimateZone.TROPICAL,
                        "planting_schedule": {
                            "summer": {"months": [3, 4, 5], "crops": ["rice", "corn", "pepper", "banana"]},
                            "monsoon": {"months": [6, 7, 8], "crops": ["rice", "banana", "coconut"]},
                            "autumn": {"months": [9, 10, 11], "crops": ["rice", "potato", "cabbage"]},
                            "winter": {"months": [12, 1, 2], "crops": ["potato", "onion", "wheat"]}
                        }
                    }
                }
            }
        }
    
    def get_weather_data(self, latitude: float, longitude: float) -> WeatherIntegration:
        """Get weather data for location (simulated for demo)"""
        # Simulate weather data - in real implementation, integrate with weather API
        current_temp = 25 + random.uniform(-5, 10)
        
        return WeatherIntegration(
            temperature=current_temp,
            humidity=random.uniform(60, 90),
            rainfall=random.uniform(0, 50),
            wind_speed=random.uniform(5, 25),
            uv_index=random.uniform(3, 11),
            forecast_7days=self._generate_forecast(),
            alerts=self._generate_weather_alerts(current_temp),
            optimal_planting_window=self._get_planting_window(current_temp),
            irrigation_recommendations=self._get_irrigation_recommendations()
        )
    
    def _generate_forecast(self) -> List[Dict]:
        """Generate 7-day weather forecast"""
        forecast = []
        base_temp = 25
        for i in range(7):
            forecast.append({
                "date": (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d"),
                "temperature": {
                    "min": base_temp + random.uniform(-3, 5),
                    "max": base_temp + random.uniform(5, 15)
                },
                "humidity": random.uniform(60, 90),
                "rainfall": random.uniform(0, 20),
                "condition": random.choice(["sunny", "partly cloudy", "cloudy", "light rain"])
            })
        return forecast
    
    def _generate_weather_alerts(self, temperature: float) -> List[str]:
        """Generate weather-based alerts"""
        alerts = []
        if temperature > 35:
            alerts.append("High temperature alert - provide shade and extra irrigation")
        elif temperature < 10:
            alerts.append("Low temperature alert - protect sensitive crops")
        
        alerts.append("Monitor soil moisture levels during dry periods")
        return alerts
    
    def _get_planting_window(self, temperature: float) -> str:
        """Get optimal planting window based on temperature"""
        if 20 <= temperature <= 30:
            return "Optimal planting conditions"
        elif 15 <= temperature < 20:
            return "Good for cool-season crops"
        elif 30 < temperature <= 35:
            return "Suitable for warm-season crops"
        else:
            return "Consider protected cultivation or wait for better conditions"
    
    def _get_irrigation_recommendations(self) -> List[str]:
        """Get irrigation recommendations based on conditions"""
        return [
            "Water early morning (6-8 AM) to reduce evaporation",
            "Monitor soil moisture at 5-10cm depth",
            "Use drip irrigation for water efficiency",
            "Adjust irrigation frequency based on rainfall"
        ]
    
    def analyze_soil(self, soil_data: Dict[str, Any]) -> SoilAnalysis:
        """Analyze soil conditions and provide recommendations"""
        ph_level = soil_data.get('ph', 6.5)
        moisture = soil_data.get('moisture', 50.0)
        temperature = soil_data.get('temperature', 22.0)
        
        # Determine soil type based on characteristics
        soil_type = self._determine_soil_type(soil_data)
        
        # Analyze nutrient levels
        nitrogen = self._assess_nutrient_level(soil_data.get('nitrogen', 0), 'nitrogen')
        phosphorus = self._assess_nutrient_level(soil_data.get('phosphorus', 0), 'phosphorus')
        potassium = self._assess_nutrient_level(soil_data.get('potassium', 0), 'potassium')
        organic_matter = self._assess_organic_matter(soil_data.get('organic_matter', 2.0))
        
        # Generate recommendations
        recommendations = self._generate_soil_recommendations(soil_type, ph_level, nitrogen, phosphorus, potassium)
        amendments = self._recommend_soil_amendments(soil_type, ph_level, nitrogen, phosphorus, potassium)
        suitability = self._calculate_crop_suitability(soil_type, ph_level, moisture, temperature)
        
        return SoilAnalysis(
            ph_level=ph_level,
            nitrogen_level=nitrogen,
            phosphorus_level=phosphorus,
            potassium_level=potassium,
            organic_matter=organic_matter,
            moisture_content=moisture,
            soil_temperature=temperature,
            recommendations=recommendations,
            amendments_needed=amendments,
            suitability_for_crops=suitability
        )
    
    def _determine_soil_type(self, soil_data: Dict) -> SoilType:
        """Determine soil type based on characteristics"""
        ph = soil_data.get('ph', 6.5)
        moisture = soil_data.get('moisture', 50)
        organic_matter = soil_data.get('organic_matter', 2.0)
        
        if organic_matter > 15:
            return SoilType.PEATY
        elif moisture > 70:
            return SoilType.CLAY
        elif organic_matter > 4 and moisture < 50:
            return SoilType.SILTY
        elif ph < 6.0:
            return SoilType.SANDY  # Typically acidic
        else:
            return SoilType.LOAMY
    
    def _assess_nutrient_level(self, level: float, nutrient: str) -> str:
        """Assess nutrient level and return rating"""
        thresholds = {
            'nitrogen': {'low': 20, 'medium': 40, 'high': 60},
            'phosphorus': {'low': 10, 'medium': 25, 'high': 40},
            'potassium': {'low': 80, 'medium': 150, 'high': 250}
        }
        
        nutrient_thresholds = thresholds.get(nutrient, {'low': 0, 'medium': 50, 'high': 100})
        
        if level < nutrient_thresholds['low']:
            return "low"
        elif level < nutrient_thresholds['medium']:
            return "medium"
        elif level < nutrient_thresholds['high']:
            return "high"
        else:
            return "very_high"
    
    def _assess_organic_matter(self, level: float) -> str:
        """Assess organic matter content"""
        if level < 2:
            return "poor"
        elif level < 4:
            return "fair"
        elif level < 6:
            return "good"
        else:
            return "excellent"
    
    def _generate_soil_recommendations(self, soil_type: SoilType, ph: float, n: str, p: str, k: str) -> List[str]:
        """Generate soil management recommendations"""
        recommendations = []
        
        # pH-based recommendations
        if ph < 6.0:
            recommendations.append("Consider applying lime to raise soil pH")
        elif ph > 7.5:
            recommendations.append("Consider applying sulfur to lower soil pH")
        else:
            recommendations.append("Soil pH is in optimal range for most crops")
        
        # Nutrient-based recommendations
        if n == "low":
            recommendations.append("Apply nitrogen-rich fertilizers or compost")
        if p == "low":
            recommendations.append("Add phosphorus fertilizers (bone meal, rock phosphate)")
        if k == "low":
            recommendations.append("Apply potassium fertilizers (wood ash, greensand)")
        
        # Soil type recommendations
        soil_recs = self.soil_requirements.get(soil_type, {}).get("improvements", [])
        recommendations.extend(soil_recs)
        
        return recommendations
    
    def _recommend_soil_amendments(self, soil_type: SoilType, ph: float, n: str, p: str, k: str) -> List[str]:
        """Recommend specific soil amendments"""
        amendments = []
        
        if ph < 6.0:
            amendments.append("Agricultural lime (2-4 tons/hectare)")
        elif ph > 7.5:
            amendments.append("Elemental sulfur (500 kg/hectare)")
        
        if n == "low":
            amendments.append("Nitrogen fertilizers (urea, ammonium sulfate)")
        if p == "low":
            amendments.append("Phosphorus fertilizers (DAP, superphosphate)")
        if k == "low":
            amendments.append("Potassium fertilizers (MOP, SOP)")
        
        # Organic amendments
        amendments.append("Compost or well-rotted manure (5-10 tons/hectare)")
        
        return amendments
    
    def _calculate_crop_suitability(self, soil_type: SoilType, ph: float, moisture: float, temp: float) -> Dict[str, float]:
        """Calculate suitability scores for different crops"""
        suitability = {}
        
        for crop_name, crop_data in self.crop_database.items():
            score = 100.0  # Start with perfect score
            
            # pH suitability
            optimal_ph_range = crop_data["optimal_ph"]
            if ph < optimal_ph_range[0]:
                score -= (optimal_ph_range[0] - ph) * 5
            elif ph > optimal_ph_range[1]:
                score -= (ph - optimal_ph_range[1]) * 5
            
            # Temperature suitability
            temp_range = crop_data["temperature_range"]
            if temp < temp_range[0]:
                score -= (temp_range[0] - temp) * 2
            elif temp > temp_range[1]:
                score -= (temp - temp_range[1]) * 2
            
            # Soil type suitability
            soil_requirements = self.soil_requirements.get(soil_type, {})
            suitable_crops = soil_requirements.get("suitable_crops", [])
            if crop_name not in suitable_crops and len(suitable_crops) > 0:
                score -= 20
            
            suitability[crop_name] = max(0, score)
        
        return suitability
    
    def get_crop_recommendations(self, location: Dict[str, Any], soil_data: Dict[str, Any], 
                               farm_size: float = 1.0, user_preferences: Dict[str, Any] = None) -> List[CropRecommendation]:
        """Get personalized crop recommendations based on location, soil, and preferences"""
        
        # Get weather data
        weather = self.get_weather_data(location.get('latitude', 23.8103), location.get('longitude', 90.4125))
        
        # Analyze soil
        soil_analysis = self.analyze_soil(soil_data)
        
        # Get suitability scores
        suitability_scores = self._calculate_crop_suitability(
            self._determine_soil_type(soil_data),
            soil_data.get('ph', 6.5),
            soil_data.get('moisture', 50),
            weather.temperature
        )
        
        # Generate recommendations
        recommendations = []
        for crop_name, score in suitability_scores.items():
            if score >= 60:  # Only recommend crops with decent suitability
                crop_data = self.crop_database[crop_name]
                
                # Calculate planting time based on current conditions
                planting_time = self._calculate_optimal_planting_time(crop_name, weather.temperature, location)
                harvest_time = self._calculate_harvest_time(planting_time, crop_data["growing_days"])
                
                # Calculate profitability adjusted for market conditions
                base_profitability = crop_data["profitability"]
                market_multiplier = self._get_market_multiplier(crop_name)
                adjusted_profitability = min(5, base_profitability + market_multiplier)
                
                recommendation = CropRecommendation(
                    crop_name=crop_name,
                    crop_type=crop_data["type"],
                    suitability_score=score,
                    optimal_planting_time=planting_time,
                    harvest_time=harvest_time,
                    expected_yield=self._calculate_expected_yield(crop_name, farm_size, score),
                    water_requirements=crop_data["water_requirements"],
                    fertilizer_needs=self._format_nutrient_needs(crop_data["nutrient_needs"]),
                    common_diseases=crop_data["common_diseases"],
                    market_demand=crop_data["market_demand"],
                    profitability_rating=adjusted_profitability,
                    growing_days=crop_data["growing_days"],
                    spacing_requirements=crop_data["spacing"]
                )
                recommendations.append(recommendation)
        
        # Sort by suitability score and profitability
        recommendations.sort(key=lambda x: (x.suitability_score, x.profitability_rating), reverse=True)
        
        # Filter by user preferences if provided
        if user_preferences:
            recommendations = self._filter_by_preferences(recommendations, user_preferences)
        
        return recommendations[:10]  # Return top 10 recommendations
    
    def _calculate_optimal_planting_time(self, crop_name: str, temperature: float, location: Dict) -> str:
        """Calculate optimal planting time for a crop"""
        region = location.get('region', 'dhaka').lower()
        month = datetime.now().month
        
        # Get crop planting seasons
        crop_data = self.crop_database.get(crop_name, {})
        seasons = crop_data.get('planting_seasons', ['spring'])
        
        # Map seasons to months for the region
        season_months = {
            'spring': [3, 4, 5],
            'summer': [6, 7, 8],
            'autumn': [9, 10, 11],
            'winter': [12, 1, 2],
            'monsoon': [6, 7, 8]
        }
        
        current_season = None
        for season in seasons:
            if month in season_months.get(season, []):
                current_season = season
                break
        
        if current_season:
            return f"Plant in {current_season} season ({season_months[current_season][0]}-{season_months[current_season][-1]})"
        else:
            return f"Plant in {seasons[0]} season for optimal results"
    
    def _calculate_harvest_time(self, planting_time: str, growing_days: int) -> str:
        """Calculate estimated harvest time"""
        current_month = datetime.now().month
        
        # Extract season from planting time
        if 'spring' in planting_time.lower():
            harvest_month = (current_month + 3) % 12 + 1
        elif 'summer' in planting_time.lower():
            harvest_month = (current_month + 3) % 12 + 1
        elif 'autumn' in planting_time.lower():
            harvest_month = (current_month + 3) % 12 + 1
        elif 'winter' in planting_time.lower():
            harvest_month = (current_month + 3) % 12 + 1
        else:
            harvest_month = (current_month + 3) % 12 + 1
        
        month_names = ['', 'January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December']
        
        return f"Harvest in approximately {growing_days} days (~{month_names[harvest_month]})"
    
    def _get_market_multiplier(self, crop_name: str) -> int:
        """Get market demand multiplier for profitability"""
        # Simulate market conditions - in real app, integrate with market APIs
        market_conditions = {
            "rice": 1, "wheat": 0, "corn": 1, "tomato": 2, "potato": 1,
            "pepper": 2, "cabbage": 1, "banana": 2
        }
        return market_conditions.get(crop_name, 0)
    
    def _calculate_expected_yield(self, crop_name: str, farm_size: float, suitability_score: float) -> str:
        """Calculate expected yield based on conditions"""
        crop_data = self.crop_database.get(crop_name, {})
        base_yield = crop_data.get("expected_yield", "1 kg per plant")
        
        # Adjust yield based on suitability
        suitability_factor = suitability_score / 100
        
        # Convert base yield to numeric for calculation
        if "tons per hectare" in base_yield:
            numeric_yield = float(base_yield.split()[0])
            adjusted_yield = numeric_yield * suitability_factor
            return f"{adjusted_yield:.1f} tons per hectare"
        else:
            # For per-plant yields, assume 1000 plants per hectare for vegetables
            numeric_yield = float(base_yield.split()[0])
            adjusted_yield = numeric_yield * suitability_factor
            plant_count = int(farm_size * 1000)
            total_yield = adjusted_yield * plant_count
            return f"{total_yield:.0f} kg ({adjusted_yield:.1f} kg per plant)"
    
    def _format_nutrient_needs(self, nutrient_needs: Dict[str, str]) -> str:
        """Format nutrient needs into readable string"""
        needs = []
        for nutrient, level in nutrient_needs.items():
            needs.append(f"{nutrient.title()}: {level}")
        return ", ".join(needs)
    
    def _filter_by_preferences(self, recommendations: List[CropRecommendation], 
                              preferences: Dict[str, Any]) -> List[CropRecommendation]:
        """Filter recommendations based on user preferences"""
        filtered = recommendations
        
        # Filter by crop type
        if 'crop_type' in preferences:
            filtered = [r for r in filtered if r.crop_type.value == preferences['crop_type']]
        
        # Filter by profitability
        if 'min_profitability' in preferences:
            min_profit = preferences['min_profitability']
            filtered = [r for r in filtered if r.profitability_rating >= min_profit]
        
        # Filter by water requirements
        if 'max_water_requirements' in preferences:
            water_level = preferences['max_water_requirements']
            water_levels = {'low': 1, 'medium': 2, 'high': 3, 'very_high': 4}
            max_level = water_levels.get(water_level, 3)
            filtered = [r for r in filtered if water_levels.get(r.water_requirements, 3) <= max_level]
        
        return filtered

# Global instance
smart_agriculture_engine = SmartAgricultureEngine()

def get_crop_recommendations(location: Dict, soil_data: Dict, farm_size: float = 1.0, 
                           preferences: Dict = None) -> List[Dict]:
    """Main function to get crop recommendations"""
    recommendations = smart_agriculture_engine.get_crop_recommendations(
        location, soil_data, farm_size, preferences
    )
    
    # Convert to dictionary format for JSON serialization
    return [
        {
            "crop_name": rec.crop_name,
            "crop_type": rec.crop_type.value,
            "suitability_score": round(rec.suitability_score, 1),
            "optimal_planting_time": rec.optimal_planting_time,
            "harvest_time": rec.harvest_time,
            "expected_yield": rec.expected_yield,
            "water_requirements": rec.water_requirements,
            "fertilizer_needs": rec.fertilizer_needs,
            "common_diseases": rec.common_diseases,
            "market_demand": rec.market_demand,
            "profitability_rating": rec.profitability_rating,
            "growing_days": rec.growing_days,
            "spacing_requirements": rec.spacing_requirements
        }
        for rec in recommendations
    ]

def analyze_soil_conditions(soil_data: Dict) -> Dict:
    """Main function to analyze soil conditions"""
    analysis = smart_agriculture_engine.analyze_soil(soil_data)
    
    return {
        "ph_level": analysis.ph_level,
        "nitrogen_level": analysis.nitrogen_level,
        "phosphorus_level": analysis.phosphorus_level,
        "potassium_level": analysis.potassium_level,
        "organic_matter": analysis.organic_matter,
        "moisture_content": analysis.moisture_content,
        "soil_temperature": analysis.soil_temperature,
        "recommendations": analysis.recommendations,
        "amendments_needed": analysis.amendments_needed,
        "suitability_for_crops": analysis.suitability_for_crops
    }

def get_weather_for_location(latitude: float, longitude: float) -> Dict:
    """Main function to get weather data"""
    weather = smart_agriculture_engine.get_weather_data(latitude, longitude)
    
    return {
        "temperature": weather.temperature,
        "humidity": weather.humidity,
        "rainfall": weather.rainfall,
        "wind_speed": weather.wind_speed,
        "uv_index": weather.uv_index,
        "forecast_7days": weather.forecast_7days,
        "alerts": weather.alerts,
        "optimal_planting_window": weather.optimal_planting_window,
        "irrigation_recommendations": weather.irrigation_recommendations
    }