/**
 * AgriGenius Smart Agriculture Mapping System
 * Interactive soil and farm boundary mapping with real-time data overlay
 */

class SmartAgricultureMap {
    constructor(containerId, options = {}) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        
        // Default configuration
        this.config = {
            center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC area
            zoom: 13,
            mapType: 'satellite',
            showSoilData: true,
            showWeatherOverlay: true,
            showFarmBoundaries: true,
            showSensors: true,
            ...options
        };
        
        // Map layers
        this.layers = {
            soil: null,
            weather: null,
            farm: null,
            sensors: null,
            boundaries: null,
            crops: null
        };
        
        // Farm data
        this.farmData = {
            boundaries: [],
            soilZones: [],
            sensors: [],
            crops: [],
            irrigation: []
        };
        
        // Initialize map
        this.init();
    }
    
    async init() {
        try {
            // Load map library (Leaflet for open source mapping)
            await this.loadMapLibrary();
            
            // Initialize the map
            this.initMap();
            
            // Load farm data
            await this.loadFarmData();
            
            // Setup layers
            this.setupLayers();
            
            // Setup controls
            this.setupControls();
            
            console.log('Smart Agriculture Map initialized successfully');
        } catch (error) {
            console.error('Error initializing Smart Agriculture Map:', error);
            this.showError('Failed to initialize mapping system');
        }
    }
    
    async loadMapLibrary() {
        // Load Leaflet if not already loaded
        if (typeof L === 'undefined') {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
            
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            return new Promise((resolve, reject) => {
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        }
    }
    
    initMap() {
        // Create the map
        this.map = L.map(this.containerId, {
            center: [this.config.center.lat, this.config.center.lng],
            zoom: this.config.zoom,
            zoomControl: true,
            attributionControl: true
        });
        
        // Add base tile layer
        this.addBaseLayer();
        
        // Add scale control
        L.control.scale().addTo(this.map);
    }
    
    addBaseLayer() {
        // Use multiple tile layers for different views
        this.baseLayers = {
            'Satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            }),
            'Street Map': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }),
            'Terrain': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
                attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
            })
        };
        
        // Add default layer
        this.baseLayers[this.config.mapType].addTo(this.map);
    }
    
    async loadFarmData() {
        try {
            // Simulate loading farm boundary data
            this.farmData.boundaries = await this.fetchFarmBoundaries();
            
            // Load soil zone data
            this.farmData.soilZones = await this.fetchSoilData();
            
            // Load sensor locations
            this.farmData.sensors = await this.fetchSensorLocations();
            
            // Load crop areas
            this.farmData.crops = await this.fetchCropData();
            
            // Load irrigation system data
            this.farmData.irrigation = await this.fetchIrrigationData();
            
        } catch (error) {
            console.error('Error loading farm data:', error);
            // Load mock data for demo
            this.loadMockFarmData();
        }
    }
    
    // Mock data for demonstration
    loadMockFarmData() {
        // Farm boundaries (rectangular plot)
        this.farmData.boundaries = [
            {
                id: 'main-farm',
                name: 'Main Farm',
                coordinates: [
                    [40.7128, -74.0060],
                    [40.7138, -74.0060],
                    [40.7138, -74.0045],
                    [40.7128, -74.0045]
                ],
                area_hectares: 2.5,
                crop_type: 'mixed'
            }
        ];
        
        // Soil zones
        this.farmData.soilZones = [
            {
                id: 'zone-a',
                name: 'Zone A - North Field',
                boundary: [
                    [40.7128, -74.0060],
                    [40.7133, -74.0060],
                    [40.7133, -74.0050],
                    [40.7128, -74.0050]
                ],
                soil_type: 'clay_loam',
                ph: 6.8,
                organic_matter: 3.2,
                nitrogen: 25,
                phosphorus: 12,
                potassium: 30,
                drainage: 'good',
                fertility: 'high'
            },
            {
                id: 'zone-b',
                name: 'Zone B - South Field',
                boundary: [
                    [40.7133, -74.0060],
                    [40.7138, -74.0060],
                    [40.7138, -74.0045],
                    [40.7133, -74.0045]
                ],
                soil_type: 'sandy_loam',
                ph: 7.2,
                organic_matter: 2.8,
                nitrogen: 22,
                phosphorus: 15,
                potassium: 28,
                drainage: 'excellent',
                fertility: 'medium'
            }
        ];
        
        // Sensor locations
        this.farmData.sensors = [
            {
                id: 'sensor-1',
                name: 'Temperature/Humidity Sensor',
                location: [40.7130, -74.0057],
                type: 'weather',
                status: 'active',
                last_reading: {
                    temperature: 25.5,
                    humidity: 68.2,
                    timestamp: new Date().toISOString()
                }
            },
            {
                id: 'sensor-2',
                name: 'Soil Moisture Sensor',
                location: [40.7135, -74.0053],
                type: 'soil',
                status: 'active',
                last_reading: {
                    moisture: 65.8,
                    temperature: 23.2,
                    timestamp: new Date().toISOString()
                }
            },
            {
                id: 'sensor-3',
                name: 'pH/Nutrient Sensor',
                location: [40.7129, -74.0058],
                type: 'nutrients',
                status: 'active',
                last_reading: {
                    ph: 6.9,
                    nitrogen: 28,
                    phosphorus: 14,
                    potassium: 32,
                    timestamp: new Date().toISOString()
                }
            }
        ];
        
        // Crop areas
        this.farmData.crops = [
            {
                id: 'crop-1',
                name: 'Tomatoes - Zone A',
                area: 1.2,
                planting_date: '2025-03-15',
                expected_harvest: '2025-05-25',
                variety: 'Beefsteak',
                growth_stage: 'flowering',
                health_status: 'good',
                boundary: this.farmData.soilZones[0].boundary
            },
            {
                id: 'crop-2',
                name: 'Lettuce - Zone B',
                area: 0.8,
                planting_date: '2025-04-01',
                expected_harvest: '2025-05-15',
                variety: 'Romaine',
                growth_stage: 'vegetative',
                health_status: 'excellent',
                boundary: this.farmData.soilZones[1].boundary
            }
        ];
        
        // Irrigation system
        this.farmData.irrigation = [
            {
                id: 'irrigation-1',
                type: 'drip',
                zone: 'Zone A',
                status: 'active',
                flow_rate: 2.5,
                pressure: 1.5,
                coverage_area: [40.7128, -74.0060],
                last_watering: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
            },
            {
                id: 'irrigation-2',
                type: 'sprinkler',
                zone: 'Zone B',
                status: 'scheduled',
                flow_rate: 4.0,
                pressure: 2.0,
                coverage_area: [40.7133, -74.0055],
                next_watering: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString() // 6 hours from now
            }
        ];
    }
    
    setupLayers() {
        // Soil zones layer
        this.layers.soil = L.layerGroup().addTo(this.map);
        this.renderSoilZones();
        
        // Farm boundaries layer
        this.layers.boundaries = L.layerGroup().addTo(this.map);
        this.renderFarmBoundaries();
        
        // Sensors layer
        this.layers.sensors = L.layerGroup().addTo(this.map);
        this.renderSensors();
        
        // Crops layer
        this.layers.crops = L.layerGroup().addTo(this.map);
        this.renderCrops();
        
        // Irrigation layer
        this.layers.irrigation = L.layerGroup().addTo(this.map);
        this.renderIrrigation();
    }
    
    renderSoilZones() {
        this.farmData.soilZones.forEach(zone => {
            // Create polygon for soil zone
            const polygon = L.polygon(zone.boundary, {
                color: this.getSoilColor(zone.fertility),
                fillColor: this.getSoilColor(zone.fertility),
                fillOpacity: 0.3,
                weight: 2
            });
            
            // Add popup with soil data
            const popupContent = `
                <div class="soil-popup">
                    <h5>${zone.name}</h5>
                    <div class="soil-details">
                        <p><strong>Soil Type:</strong> ${zone.soil_type.replace('_', ' ')}</p>
                        <p><strong>pH:</strong> ${zone.ph}</p>
                        <p><strong>Organic Matter:</strong> ${zone.organic_matter}%</p>
                        <p><strong>Nitrogen:</strong> ${zone.nitrogen} ppm</p>
                        <p><strong>Phosphorus:</strong> ${zone.phosphorus} ppm</p>
                        <p><strong>Potassium:</strong> ${zone.potassium} ppm</p>
                        <p><strong>Drainage:</strong> ${zone.drainage}</p>
                        <p><strong>Fertility:</strong> <span class="badge bg-${this.getFertilityBadgeColor(zone.fertility)}">${zone.fertility}</span></p>
                    </div>
                </div>
            `;
            
            polygon.bindPopup(popupContent);
            polygon.addTo(this.layers.soil);
        });
    }
    
    renderFarmBoundaries() {
        this.farmData.boundaries.forEach(boundary => {
            const polygon = L.polygon(boundary.coordinates, {
                color: '#4CAF50',
                fillColor: '#4CAF50',
                fillOpacity: 0.1,
                weight: 3,
                dashArray: '5, 10'
            });
            
            const popupContent = `
                <div class="boundary-popup">
                    <h5>${boundary.name}</h5>
                    <p><strong>Area:</strong> ${boundary.area_hectares} hectares</p>
                    <p><strong>Primary Crop:</strong> ${boundary.crop_type}</p>
                </div>
            `;
            
            polygon.bindPopup(popupContent);
            polygon.addTo(this.layers.boundaries);
        });
    }
    
    renderSensors() {
        this.farmData.sensors.forEach(sensor => {
            const icon = this.getSensorIcon(sensor.type);
            const marker = L.marker(sensor.location, { icon: icon });
            
            const popupContent = `
                <div class="sensor-popup">
                    <h5>${sensor.name}</h5>
                    <p><strong>Type:</strong> ${sensor.type}</p>
                    <p><strong>Status:</strong> <span class="badge bg-${sensor.status === 'active' ? 'success' : 'danger'}">${sensor.status}</span></p>
                    <div class="sensor-readings">
                        <h6>Latest Readings:</h6>
                        ${Object.entries(sensor.last_reading).map(([key, value]) => {
                            if (key === 'timestamp') return '';
                            const formattedKey = key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                            const unit = this.getReadingUnit(key);
                            return `<p><strong>${formattedKey}:</strong> ${value}${unit}</p>`;
                        }).join('')}
                        <p><small>Last updated: ${new Date(sensor.last_reading.timestamp).toLocaleString()}</small></p>
                    </div>
                </div>
            `;
            
            marker.bindPopup(popupContent);
            marker.addTo(this.layers.sensors);
        });
    }
    
    renderCrops() {
        this.farmData.crops.forEach(crop => {
            const polygon = L.polygon(crop.boundary, {
                color: this.getCropColor(crop.health_status),
                fillColor: this.getCropColor(crop.health_status),
                fillOpacity: 0.4,
                weight: 2
            });
            
            const popupContent = `
                <div class="crop-popup">
                    <h5>${crop.name}</h5>
                    <p><strong>Area:</strong> ${crop.area} hectares</p>
                    <p><strong>Variety:</strong> ${crop.variety}</p>
                    <p><strong>Growth Stage:</strong> <span class="badge bg-info">${crop.growth_stage}</span></p>
                    <p><strong>Health Status:</strong> <span class="badge bg-${this.getHealthBadgeColor(crop.health_status)}">${crop.health_status}</span></p>
                    <p><strong>Planted:</strong> ${new Date(crop.planting_date).toLocaleDateString()}</p>
                    <p><strong>Expected Harvest:</strong> ${new Date(crop.expected_harvest).toLocaleDateString()}</p>
                </div>
            `;
            
            polygon.bindPopup(popupContent);
            polygon.addTo(this.layers.crops);
        });
    }
    
    renderIrrigation() {
        this.farmData.irrigation.forEach(system => {
            const icon = this.getIrrigationIcon(system.type);
            const marker = L.marker(system.coverage_area, { icon: icon });
            
            const popupContent = `
                <div class="irrigation-popup">
                    <h5>${system.type.charAt(0).toUpperCase() + system.type.slice(1)} System</h5>
                    <p><strong>Zone:</strong> ${system.zone}</p>
                    <p><strong>Status:</strong> <span class="badge bg-${this.getIrrigationStatusColor(system.status)}">${system.status}</span></p>
                    <p><strong>Flow Rate:</strong> ${system.flow_rate} L/min</p>
                    <p><strong>Pressure:</strong> ${system.pressure} bar</p>
                    ${system.last_watering ? `<p><strong>Last Watering:</strong> ${new Date(system.last_watering).toLocaleString()}</p>` : ''}
                    ${system.next_watering ? `<p><strong>Next Watering:</strong> ${new Date(system.next_watering).toLocaleString()}</p>` : ''}
                </div>
            `;
            
            marker.bindPopup(popupContent);
            marker.addTo(this.layers.irrigation);
        });
    }
    
    setupControls() {
        // Layer control
        const layerControl = L.control.layers(this.baseLayers, {
            'Soil Zones': this.layers.soil,
            'Farm Boundaries': this.layers.boundaries,
            'Sensors': this.layers.sensors,
            'Crops': this.layers.crops,
            'Irrigation': this.layers.irrigation
        }, {
            collapsed: false
        });
        
        layerControl.addTo(this.map);
        
        // Custom controls
        this.addCustomControls();
    }
    
    addCustomControls() {
        // Sensor data control
        const sensorControl = L.control({ position: 'topright' });
        
        sensorControl.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'sensor-control');
            div.innerHTML = `
                <div class="control-panel">
                    <h6>Real-time Data</h6>
                    <div id="sensor-summary">
                        <div class="sensor-item">
                            <span class="sensor-label">Temperature:</span>
                            <span class="sensor-value" id="temp-value">--°C</span>
                        </div>
                        <div class="sensor-item">
                            <span class="sensor-label">Moisture:</span>
                            <span class="sensor-value" id="moisture-value">--%</span>
                        </div>
                        <div class="sensor-item">
                            <span class="sensor-label">pH:</span>
                            <span class="sensor-value" id="ph-value">--</span>
                        </div>
                        <button class="btn btn-sm btn-success mt-2" onclick="window.smartMap.refreshSensorData()">
                            <i class="fas fa-sync-alt"></i> Refresh
                        </button>
                    </div>
                </div>
            `;
            return div;
        };
        
        sensorControl.addTo(this.map);
        
        // Farm management control
        const farmControl = L.control({ position: 'bottomright' });
        
        farmControl.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'farm-control');
            div.innerHTML = `
                <div class="control-panel">
                    <h6>Farm Management</h6>
                    <div class="d-grid gap-1">
                        <button class="btn btn-sm btn-primary" onclick="window.smartMap.triggerIrrigation()">
                            <i class="fas fa-tint"></i> Irrigate
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="window.smartMap.scheduleFertilization()">
                            <i class="fas fa-leaf"></i> Fertilize
                        </button>
                        <button class="btn btn-sm btn-info" onclick="window.smartMap.analyzeSoil()">
                            <i class="fas fa-flask"></i> Analyze Soil
                        </button>
                    </div>
                </div>
            `;
            return div;
        };
        
        farmControl.addTo(this.map);
    }
    
    // Utility methods
    getSoilColor(fertility) {
        const colors = {
            'high': '#4CAF50',
            'medium': '#FF9800',
            'low': '#F44336'
        };
        return colors[fertility] || '#9E9E9E';
    }
    
    getFertilityBadgeColor(fertility) {
        return fertility === 'high' ? 'success' : fertility === 'medium' ? 'warning' : 'danger';
    }
    
    getCropColor(healthStatus) {
        const colors = {
            'excellent': '#4CAF50',
            'good': '#8BC34A',
            'fair': '#FF9800',
            'poor': '#F44336'
        };
        return colors[healthStatus] || '#9E9E9E';
    }
    
    getHealthBadgeColor(status) {
        return status === 'excellent' ? 'success' : status === 'good' ? 'info' : status === 'fair' ? 'warning' : 'danger';
    }
    
    getSensorIcon(type) {
        const iconUrl = {
            'weather': 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
            'soil': 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-brown.png',
            'nutrients': 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png'
        };
        
        return L.icon({
            iconUrl: iconUrl[type] || iconUrl.soil,
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });
    }
    
    getIrrigationIcon(type) {
        const color = type === 'drip' ? 'blue' : 'red';
        return L.icon({
            iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        });
    }
    
    getIrrigationStatusColor(status) {
        return status === 'active' ? 'success' : status === 'scheduled' ? 'info' : 'warning';
    }
    
    getReadingUnit(key) {
        const units = {
            'temperature': '°C',
            'humidity': '%',
            'moisture': '%',
            'ph': '',
            'nitrogen': ' ppm',
            'phosphorus': ' ppm',
            'potassium': ' ppm'
        };
        return units[key] || '';
    }
    
    // API methods
    async fetchFarmBoundaries() {
        // In production, this would fetch from your API
        const response = await fetch('/api/farm-boundaries');
        return response.ok ? await response.json() : [];
    }
    
    async fetchSoilData() {
        const response = await fetch('/api/soil-analysis');
        return response.ok ? await response.json() : [];
    }
    
    async fetchSensorLocations() {
        const response = await fetch('/api/sensor-locations');
        return response.ok ? await response.json() : [];
    }
    
    async fetchCropData() {
        const response = await fetch('/api/crop-areas');
        return response.ok ? await response.json() : [];
    }
    
    async fetchIrrigationData() {
        const response = await fetch('/api/irrigation-systems');
        return response.ok ? await response.json() : [];
    }
    
    // Action methods
    async refreshSensorData() {
        try {
            const response = await fetch('/api/sensor-data');
            const data = await response.json();
            
            // Update the control panel display
            document.getElementById('temp-value').textContent = `${data.temperature}°C`;
            document.getElementById('moisture-value').textContent = `${data.soil_moisture}%`;
            document.getElementById('ph-value').textContent = data.ph_level;
            
            // Update sensor markers with latest data
            this.updateSensorMarkers(data);
            
        } catch (error) {
            console.error('Error refreshing sensor data:', error);
        }
    }
    
    updateSensorMarkers(sensorData) {
        this.farmData.sensors.forEach(sensor => {
            // Update sensor readings based on type
            if (sensor.type === 'weather') {
                sensor.last_reading.temperature = sensorData.temperature;
                sensor.last_reading.humidity = sensorData.humidity;
            } else if (sensor.type === 'soil') {
                sensor.last_reading.moisture = sensorData.soil_moisture;
            } else if (sensor.type === 'nutrients') {
                sensor.last_reading.ph = sensorData.ph_level;
            }
            
            sensor.last_reading.timestamp = sensorData.timestamp;
        });
    }
    
    async triggerIrrigation() {
        try {
            const response = await fetch('/api/irrigation/activate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ duration: 30 }) // 30 minutes
            });
            
            if (response.ok) {
                this.showNotification('Irrigation system activated for 30 minutes', 'success');
            } else {
                throw new Error('Failed to activate irrigation');
            }
        } catch (error) {
            console.error('Error triggering irrigation:', error);
            this.showNotification('Failed to activate irrigation system', 'error');
        }
    }
    
    async scheduleFertilization() {
        try {
            const response = await fetch('/api/fertilization/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    crop_type: 'all',
                    fertilizer_type: 'balanced',
                    application_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
                })
            });
            
            if (response.ok) {
                this.showNotification('Fertilization scheduled for tomorrow', 'success');
            } else {
                throw new Error('Failed to schedule fertilization');
            }
        } catch (error) {
            console.error('Error scheduling fertilization:', error);
            this.showNotification('Failed to schedule fertilization', 'error');
        }
    }
    
    async analyzeSoil() {
        try {
            this.showNotification('Initiating soil analysis...', 'info');
            
            const response = await fetch('/smart-ag/soil-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    location: this.map.getCenter(),
                    analysis_type: 'comprehensive'
                })
            });
            
            if (response.ok) {
                const result = await response.json();
                this.showSoilAnalysisResults(result);
            } else {
                throw new Error('Soil analysis failed');
            }
        } catch (error) {
            console.error('Error analyzing soil:', error);
            this.showNotification('Failed to analyze soil', 'error');
        }
    }
    
    showSoilAnalysisResults(results) {
        // Create a modal or popup to show detailed results
        const modal = document.createElement('div');
        modal.className = 'soil-analysis-modal';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Soil Analysis Results</h5>
                        <button type="button" class="btn-close" onclick="this.closest('.soil-analysis-modal').remove()"></button>
                    </div>
                    <div class="modal-body">
                        ${results.analysis ? `
                            <h6>Nutrient Levels</h6>
                            <p>Nitrogen: ${results.analysis.nitrogen} ppm</p>
                            <p>Phosphorus: ${results.analysis.phosphorus} ppm</p>
                            <p>Potassium: ${results.analysis.potassium} ppm</p>
                            <p>pH: ${results.analysis.ph}</p>
                            <p>Organic Matter: ${results.analysis.organic_matter}%</p>
                            
                            <h6>Recommendations</h6>
                            ${results.recommendations.map(rec => `<p>• ${rec}</p>`).join('')}
                        ` : '<p>Analysis in progress. Results will be available shortly.</p>'}
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
        
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
    
    showError(message) {
        this.showNotification(message, 'danger');
    }
    
    // Export/Import functionality
    async exportFarmData() {
        const farmData = {
            boundaries: this.farmData.boundaries,
            soilZones: this.farmData.soilZones,
            sensors: this.farmData.sensors,
            crops: this.farmData.crops,
            irrigation: this.farmData.irrigation,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(farmData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `farm-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }
    
    async importFarmData(file) {
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            // Validate data structure
            if (!data.boundaries || !data.soilZones) {
                throw new Error('Invalid farm data format');
            }
            
            // Clear existing layers
            Object.values(this.layers).forEach(layer => {
                if (layer) {
                    this.map.removeLayer(layer);
                }
            });
            
            // Load new data
            this.farmData = data;
            
            // Re-render layers
            this.setupLayers();
            
            this.showNotification('Farm data imported successfully', 'success');
            
        } catch (error) {
            console.error('Error importing farm data:', error);
            this.showNotification('Failed to import farm data', 'error');
        }
    }
    
    // Map utility methods
    fitToFarm() {
        if (this.farmData.boundaries.length > 0) {
            const bounds = L.latLngBounds();
            this.farmData.boundaries.forEach(boundary => {
                boundary.coordinates.forEach(coord => {
                    bounds.extend(coord);
                });
            });
            this.map.fitBounds(bounds);
        }
    }
    
    toggleLayer(layerName) {
        if (this.layers[layerName]) {
            if (this.map.hasLayer(this.layers[layerName])) {
                this.map.removeLayer(this.layers[layerName]);
            } else {
                this.map.addLayer(this.layers[layerName]);
            }
        }
    }
    
    getCurrentBounds() {
        return this.map.getBounds();
    }
    
    addCustomMarker(lat, lng, popup) {
        const marker = L.marker([lat, lng]).addTo(this.map);
        if (popup) {
            marker.bindPopup(popup);
        }
        return marker;
    }
    
    addCustomPolygon(coords, options = {}) {
        const polygon = L.polygon(coords, options).addTo(this.map);
        return polygon;
    }
}

// Global instance
window.smartMap = null;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Only initialize if map container exists
    const mapContainer = document.getElementById('smart-ag-map');
    if (mapContainer) {
        window.smartMap = new SmartAgricultureMap('smart-ag-map', {
            center: { lat: 40.7128, lng: -74.0060 },
            zoom: 13
        });
    }
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartAgricultureMap;
}