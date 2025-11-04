/**
 * AgriGenius Weather & Pest Alert Notification System
 * SMS and push notification system for agricultural alerts
 */

class AlertNotificationSystem {
    constructor() {
        this.subscribers = new Map();
        this.alertHistory = [];
        this.isPushEnabled = false;
        this.smsEnabled = false;
        this.currentLocation = null;
        this.alertThresholds = {
            temperature: { min: 0, max: 45 },
            humidity: { min: 20, max: 90 },
            rainfall: { min: 0, max: 100 },
            windSpeed: { min: 0, max: 80 }
        };
        this.pestAlerts = [
            { name: 'Aphids', season: 'Spring-Summer', conditions: ['warm', 'dry'] },
            { name: 'Whiteflies', season: 'Summer-Fall', conditions: ['hot', 'dry'] },
            { name: 'Spider Mites', season: 'Hot weather', conditions: ['hot', 'dry'] },
            { name: 'Late Blight', season: 'Cool-Wet', conditions: ['cool', 'humid', 'rainy'] },
            { name: 'Powdery Mildew', season: 'Humid conditions', conditions: ['humid'] },
            { name: 'Root Rot', season: 'Overwatering', conditions: ['overwatered', 'poor drainage'] }
        ];
        this.init();
    }

    async init() {
        await this.setupPermissions();
        this.setupUI();
        this.setupEventListeners();
        this.loadAlertHistory();
        this.startLocationTracking();
        console.log('🔔 Alert Notification System Initialized');
    }

    async setupPermissions() {
        // Request notification permissions
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            this.isPushEnabled = permission === 'granted';
        }

        // Check for service worker support
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.ready;
                this.pushSubscription = await registration.pushManager.getSubscription();
            } catch (error) {
                console.error('Service Worker setup failed:', error);
            }
        }

        // Setup SMS permissions (would require backend integration)
        this.smsEnabled = await this.checkSMSSupport();
    }

    async checkSMSSupport() {
        // In a real implementation, this would check with backend
        // For demo, return true if user has phone number
        const phoneNumber = localStorage.getItem('agrigenius-phone');
        return !!phoneNumber;
    }

    setupUI() {
        this.createAlertDashboard();
        this.createSubscriptionPanel();
        this.createAlertHistoryPanel();
        this.createLocationSetupPanel();
    }

    createAlertDashboard() {
        const dashboardHTML = `
            <div id="alert-dashboard" class="alert-dashboard">
                <div class="dashboard-header">
                    <h3>
                        <i class="fas fa-bell me-2"></i>
                        Weather & Pest Alert Center
                    </h3>
                    <p class="text-muted">Stay informed about weather conditions and pest threats</p>
                </div>
                
                <div class="alert-stats row g-3 mb-4">
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="activeAlertsCount">0</div>
                            <div class="stat-label">Active Alerts</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="weatherAlertsCount">0</div>
                            <div class="stat-label">Weather Alerts</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="pestAlertsCount">0</div>
                            <div class="stat-label">Pest Alerts</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="subscribersCount">1</div>
                            <div class="stat-label">Subscriptions</div>
                        </div>
                    </div>
                </div>
                
                <div class="current-conditions mb-4">
                    <h5>
                        <i class="fas fa-map-marker-alt me-2"></i>
                        Current Conditions
                    </h5>
                    <div id="currentWeather" class="weather-display">
                        <div class="loading-spinner">Loading weather data...</div>
                    </div>
                </div>
                
                <div class="active-alerts">
                    <h5>
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        Active Alerts
                    </h5>
                    <div id="alertsList" class="alerts-list">
                        <p class="text-muted">No active alerts</p>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('main-content') || document.body;
        const dashboardDiv = document.createElement('div');
        dashboardDiv.innerHTML = dashboardHTML;
        container.appendChild(dashboardDiv);
    }

    createSubscriptionPanel() {
        const subscriptionHTML = `
            <div id="subscription-panel" class="subscription-panel mt-5">
                <div class="panel-header">
                    <h4>
                        <i class="fas fa-cog me-2"></i>
                        Alert Settings
                    </h4>
                </div>
                
                <div class="panel-content">
                    <div class="row g-4">
                        <div class="col-md-6">
                            <div class="notification-methods">
                                <h6>Notification Methods</h6>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="pushNotifications" checked>
                                    <label class="form-check-label" for="pushNotifications">
                                        <i class="fas fa-bell me-2"></i>
                                        Push Notifications
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="smsNotifications">
                                    <label class="form-check-label" for="smsNotifications">
                                        <i class="fas fa-sms me-2"></i>
                                        SMS Notifications
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="emailNotifications">
                                    <label class="form-check-label" for="emailNotifications">
                                        <i class="fas fa-envelope me-2"></i>
                                        Email Notifications
                                    </label>
                                </div>
                            </div>
                            
                            <div class="phone-setup mt-3" id="phoneSetup" style="display: none;">
                                <label for="phoneNumber" class="form-label">Phone Number</label>
                                <div class="input-group">
                                    <span class="input-group-text">+88</span>
                                    <input type="tel" class="form-control" id="phoneNumber" 
                                           placeholder="01XXXXXXXXX" maxlength="11">
                                </div>
                                <button class="btn btn-sm btn-primary mt-2" onclick="window.alertSystem.savePhoneNumber()">
                                    Save Phone Number
                                </button>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="alert-categories">
                                <h6>Alert Categories</h6>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="weatherAlerts" checked>
                                    <label class="form-check-label" for="weatherAlerts">
                                        Weather Conditions
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="pestAlerts" checked>
                                    <label class="form-check-label" for="pestAlerts">
                                        Pest & Disease Alerts
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="frostAlerts" checked>
                                    <label class="form-check-label" for="frostAlerts">
                                        Frost Warnings
                                    </label>
                                </div>
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" id="irrigationAlerts">
                                    <label class="form-check-label" for="irrigationAlerts">
                                        Irrigation Reminders
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="alert-thresholds mt-4">
                        <h6>Alert Thresholds</h6>
                        <div class="row g-3">
                            <div class="col-md-6">
                                <label for="tempThreshold" class="form-label">Temperature Range (°C)</label>
                                <div class="d-flex gap-2">
                                    <input type="number" class="form-control" id="tempMin" placeholder="Min" value="0">
                                    <span class="align-self-center">to</span>
                                    <input type="number" class="form-control" id="tempMax" placeholder="Max" value="45">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <label for="humidityThreshold" class="form-label">Humidity Range (%)</label>
                                <div class="d-flex gap-2">
                                    <input type="number" class="form-control" id="humidityMin" placeholder="Min" value="20">
                                    <span class="align-self-center">to</span>
                                    <input type="number" class="form-control" id="humidityMax" placeholder="Max" value="90">
                                </div>
                            </div>
                        </div>
                        
                        <div class="threshold-controls mt-3">
                            <button class="btn btn-primary" onclick="window.alertSystem.saveThresholds()">
                                <i class="fas fa-save me-2"></i>
                                Save Thresholds
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const dashboard = document.getElementById('alert-dashboard');
        dashboard.insertAdjacentHTML('afterend', subscriptionHTML);
    }

    createAlertHistoryPanel() {
        const historyHTML = `
            <div id="alert-history" class="alert-history mt-5">
                <div class="history-header">
                    <h4>
                        <i class="fas fa-history me-2"></i>
                        Alert History
                    </h4>
                    <button class="btn btn-sm btn-outline-danger" onclick="window.alertSystem.clearHistory()">
                        <i class="fas fa-trash me-1"></i>
                        Clear History
                    </button>
                </div>
                <div id="historyList" class="history-list">
                    <p class="text-muted">No alert history available</p>
                </div>
            </div>
        `;
        
        const subscriptionPanel = document.getElementById('subscription-panel');
        subscriptionPanel.insertAdjacentHTML('afterend', historyHTML);
    }

    createLocationSetupPanel() {
        const locationHTML = `
            <div id="location-setup" class="location-setup mt-4">
                <h6>Location Settings</h6>
                <div class="location-controls">
                    <button class="btn btn-sm btn-outline-primary" onclick="window.alertSystem.getCurrentLocation()">
                        <i class="fas fa-crosshairs me-2"></i>
                        Use Current Location
                    </button>
                    <button class="btn btn-sm btn-outline-secondary ms-2" onclick="window.alertSystem.showManualLocation()">
                        <i class="fas fa-map me-2"></i>
                        Set Manually
                    </button>
                </div>
                <div id="locationDisplay" class="mt-2">
                    <small class="text-muted">Location not set</small>
                </div>
            </div>
        `;
        
        const locationDiv = document.createElement('div');
        locationDiv.innerHTML = locationHTML;
        document.getElementById('subscription-panel').appendChild(locationDiv);
    }

    setupEventListeners() {
        // Notification method toggles
        document.getElementById('smsNotifications').addEventListener('change', (e) => {
            document.getElementById('phoneSetup').style.display = e.target.checked ? 'block' : 'none';
        });

        // Alert category changes
        ['weatherAlerts', 'pestAlerts', 'frostAlerts', 'irrigationAlerts'].forEach(id => {
            document.getElementById(id).addEventListener('change', this.savePreferences.bind(this));
        });

        // Threshold changes
        ['tempMin', 'tempMax', 'humidityMin', 'humidityMax'].forEach(id => {
            document.getElementById(id).addEventListener('change', this.saveThresholds.bind(this));
        });

        // Load saved preferences
        this.loadPreferences();
    }

    startLocationTracking() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    this.updateLocationDisplay();
                    this.startWeatherMonitoring();
                },
                (error) => {
                    console.warn('Geolocation error:', error);
                    this.showError('Could not get location. Please set location manually.');
                }
            );
        }
    }

    startWeatherMonitoring() {
        // Simulate weather monitoring (in real app, this would be real-time)
        setInterval(() => {
            this.checkWeatherConditions();
            this.checkPestConditions();
        }, 60000); // Check every minute
        
        // Initial check
        this.checkWeatherConditions();
        this.checkPestConditions();
    }

    async checkWeatherConditions() {
        if (!this.currentLocation) return;

        try {
            // Simulate weather API call
            const weatherData = await this.getMockWeatherData();
            
            // Check against thresholds
            const alerts = [];
            
            if (weatherData.temperature < this.alertThresholds.temperature.min) {
                alerts.push({
                    type: 'frost',
                    severity: 'warning',
                    title: 'Frost Warning',
                    message: `Temperature dropped to ${weatherData.temperature}°C. Protect sensitive crops.`,
                    data: weatherData
                });
            }
            
            if (weatherData.temperature > this.alertThresholds.temperature.max) {
                alerts.push({
                    type: 'heat',
                    severity: 'danger',
                    title: 'Heat Warning',
                    message: `High temperature of ${weatherData.temperature}°C detected. Ensure adequate irrigation.`,
                    data: weatherData
                });
            }
            
            if (weatherData.humidity > this.alertThresholds.humidity.max) {
                alerts.push({
                    type: 'humidity',
                    severity: 'warning',
                    title: 'High Humidity Alert',
                    message: `Humidity at ${weatherData.humidity}%. Monitor for fungal diseases.`,
                    data: weatherData
                });
            }
            
            if (weatherData.rainfall > 50) {
                alerts.push({
                    type: 'rainfall',
                    severity: 'info',
                    title: 'Heavy Rainfall',
                    message: `Heavy rainfall of ${weatherData.rainfall}mm. Avoid field work and ensure drainage.`,
                    data: weatherData
                });
            }
            
            alerts.forEach(alert => {
                if (this.shouldSendAlert(alert.type)) {
                    this.sendAlert(alert);
                }
            });
            
            this.updateCurrentWeatherDisplay(weatherData);
            
        } catch (error) {
            console.error('Weather check failed:', error);
        }
    }

    async getMockWeatherData() {
        // Mock weather data for demonstration
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    temperature: Math.round((Math.random() * 40) + 5), // 5-45°C
                    humidity: Math.round(Math.random() * 80 + 10), // 10-90%
                    rainfall: Math.round(Math.random() * 100), // 0-100mm
                    windSpeed: Math.round(Math.random() * 50), // 0-50 km/h
                    condition: ['sunny', 'cloudy', 'rainy', 'stormy'][Math.floor(Math.random() * 4)],
                    timestamp: new Date().toISOString()
                });
            }, 1000);
        });
    }

    checkPestConditions() {
        if (!this.currentLocation) return;

        // Simulate pest risk assessment
        const currentMonth = new Date().getMonth() + 1;
        const currentWeather = { temperature: 25, humidity: 60 }; // Mock current weather
        
        this.pestAlerts.forEach(pest => {
            if (this.assessPestRisk(pest, currentWeather, currentMonth)) {
                const alert = {
                    type: 'pest',
                    severity: 'warning',
                    title: `Pest Alert: ${pest.name}`,
                    message: `High risk of ${pest.name} infestation. Monitor crops closely and consider preventive measures.`,
                    data: { pest, weather: currentWeather }
                };
                
                if (this.shouldSendAlert('pestAlerts')) {
                    this.sendAlert(alert);
                }
            }
        });
    }

    assessPestRisk(pest, weather, month) {
        // Simple risk assessment logic
        let risk = 0;
        
        // Season-based risk
        if (pest.season.toLowerCase().includes('spring') && month >= 3 && month <= 5) risk += 30;
        if (pest.season.toLowerCase().includes('summer') && month >= 6 && month <= 8) risk += 30;
        if (pest.season.toLowerCase().includes('fall') && month >= 9 && month <= 11) risk += 30;
        if (pest.season.toLowerCase().includes('winter') && (month === 12 || month <= 2)) risk += 30;
        
        // Weather-based risk
        pest.conditions.forEach(condition => {
            switch (condition) {
                case 'hot':
                    if (weather.temperature > 30) risk += 25;
                    break;
                case 'warm':
                    if (weather.temperature > 20) risk += 20;
                    break;
                case 'cool':
                    if (weather.temperature < 20) risk += 20;
                    break;
                case 'dry':
                    if (weather.humidity < 50) risk += 25;
                    break;
                case 'humid':
                    if (weather.humidity > 70) risk += 25;
                    break;
                case 'rainy':
                    risk += 20;
                    break;
            }
        });
        
        return risk > 50; // Send alert if risk > 50%
    }

    async sendAlert(alert) {
        // Add to alert history
        this.addToHistory(alert);
        
        // Send notifications based on user preferences
        const preferences = this.getPreferences();
        
        if (preferences.pushNotifications && this.isPushEnabled) {
            await this.sendPushNotification(alert);
        }
        
        if (preferences.smsNotifications && this.smsEnabled) {
            await this.sendSMSNotification(alert);
        }
        
        if (preferences.emailNotifications) {
            await this.sendEmailNotification(alert);
        }
        
        // Display in UI
        this.displayAlert(alert);
        
        // Update stats
        this.updateAlertStats();
    }

    async sendPushNotification(alert) {
        if ('serviceWorker' in navigator && Notification.permission === 'granted') {
            const registration = await navigator.serviceWorker.ready;
            
            await registration.showNotification(alert.title, {
                body: alert.message,
                icon: '/static/images/sprout.png',
                badge: '/static/images/sprout.png',
                tag: `alert-${alert.type}`,
                data: alert,
                actions: [
                    {
                        action: 'view',
                        title: 'View Details'
                    },
                    {
                        action: 'dismiss',
                        title: 'Dismiss'
                    }
                ]
            });
        }
    }

    async sendSMSNotification(alert) {
        // In a real implementation, this would send SMS via backend
        const phoneNumber = localStorage.getItem('agrigenius-phone');
        if (phoneNumber) {
            console.log(`Sending SMS to ${phoneNumber}: ${alert.title} - ${alert.message}`);
            this.showNotification(`SMS sent for alert: ${alert.title}`, 'success');
        }
    }

    async sendEmailNotification(alert) {
        // In a real implementation, this would send email via backend
        console.log(`Sending email for alert: ${alert.title} - ${alert.message}`);
        this.showNotification(`Email sent for alert: ${alert.title}`, 'success');
    }

    displayAlert(alert) {
        const alertsList = document.getElementById('alertsList');
        const alertElement = document.createElement('div');
        alertElement.className = `alert-item alert alert-${this.getAlertClass(alert.severity)}`;
        alertElement.innerHTML = `
            <div class="alert-content">
                <div class="alert-header d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="alert-title mb-1">${alert.title}</h6>
                        <small class="text-muted">${new Date().toLocaleString()}</small>
                    </div>
                    <button class="btn-close" onclick="this.parentElement.parentElement.parentElement.remove()"></button>
                </div>
                <p class="alert-message mb-0 mt-2">${alert.message}</p>
            </div>
        `;
        
        alertsList.insertAdjacentHTML('afterbegin', alertElement.innerHTML);
    }

    getAlertClass(severity) {
        const classes = {
            'danger': 'danger',
            'warning': 'warning',
            'info': 'info',
            'success': 'success'
        };
        return classes[severity] || 'info';
    }

    shouldSendAlert(type) {
        const preferences = this.getPreferences();
        
        switch (type) {
            case 'weather':
            case 'frost':
            case 'heat':
            case 'humidity':
            case 'rainfall':
                return preferences.weatherAlerts !== false;
            case 'pest':
                return preferences.pestAlerts !== false;
            case 'irrigation':
                return preferences.irrigationAlerts === true;
            default:
                return true;
        }
    }

    updateCurrentWeatherDisplay(weatherData) {
        const container = document.getElementById('currentWeather');
        container.innerHTML = `
            <div class="row g-3">
                <div class="col-md-3">
                    <div class="weather-item text-center">
                        <i class="fas fa-thermometer-half weather-icon"></i>
                        <div class="weather-value">${weatherData.temperature}°C</div>
                        <small class="text-muted">Temperature</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="weather-item text-center">
                        <i class="fas fa-tint weather-icon"></i>
                        <div class="weather-value">${weatherData.humidity}%</div>
                        <small class="text-muted">Humidity</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="weather-item text-center">
                        <i class="fas fa-cloud-rain weather-icon"></i>
                        <div class="weather-value">${weatherData.rainfall}mm</div>
                        <small class="text-muted">Rainfall</small>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="weather-item text-center">
                        <i class="fas fa-wind weather-icon"></i>
                        <div class="weather-value">${weatherData.windSpeed}km/h</div>
                        <small class="text-muted">Wind Speed</small>
                    </div>
                </div>
            </div>
            <div class="weather-condition mt-3 text-center">
                <span class="badge bg-primary">${weatherData.condition}</span>
                <small class="text-muted d-block mt-1">Last updated: ${new Date(weatherData.timestamp).toLocaleTimeString()}</small>
            </div>
        `;
    }

    updateAlertStats() {
        const activeAlerts = document.querySelectorAll('.alert-item').length;
        const weatherAlerts = document.querySelectorAll('.alert-item[data-type="weather"], .alert-item[data-type="frost"], .alert-item[data-type="heat"]').length;
        const pestAlerts = document.querySelectorAll('.alert-item[data-type="pest"]').length;
        
        document.getElementById('activeAlertsCount').textContent = activeAlerts;
        document.getElementById('weatherAlertsCount').textContent = weatherAlerts;
        document.getElementById('pestAlertsCount').textContent = pestAlerts;
    }

    addToHistory(alert) {
        const history = JSON.parse(localStorage.getItem('agrigenius-alert-history') || '[]');
        history.unshift({
            ...alert,
            timestamp: new Date().toISOString(),
            id: Date.now()
        });
        
        // Keep only last 100 alerts
        if (history.length > 100) {
            history.splice(100);
        }
        
        localStorage.setItem('agrigenius-alert-history', JSON.stringify(history));
        this.displayAlertHistory();
    }

    displayAlertHistory() {
        const history = JSON.parse(localStorage.getItem('agrigenius-alert-history') || '[]');
        const container = document.getElementById('historyList');
        
        if (history.length === 0) {
            container.innerHTML = '<p class="text-muted">No alert history available</p>';
            return;
        }
        
        container.innerHTML = '';
        
        history.slice(0, 20).forEach(alert => {
            const historyItem = document.createElement('div');
            historyItem.className = `history-item border-start border-4 border-${this.getAlertClass(alert.severity)} ps-3 mb-3`;
            historyItem.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${alert.title}</h6>
                        <p class="text-muted mb-1">${alert.message}</p>
                        <small class="text-muted">${new Date(alert.timestamp).toLocaleString()}</small>
                    </div>
                    <span class="badge bg-${this.getAlertClass(alert.severity)}">${alert.severity}</span>
                </div>
            `;
            container.appendChild(historyItem);
        });
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all alert history?')) {
            localStorage.removeItem('agrigenius-alert-history');
            this.displayAlertHistory();
            this.showNotification('Alert history cleared', 'info');
        }
    }

    getCurrentLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    this.updateLocationDisplay();
                    this.showNotification('Location updated successfully', 'success');
                },
                (error) => {
                    this.showError('Could not get current location');
                }
            );
        }
    }

    showManualLocation() {
        const lat = prompt('Enter latitude:');
        const lng = prompt('Enter longitude:');
        
        if (lat && lng) {
            this.currentLocation = {
                latitude: parseFloat(lat),
                longitude: parseFloat(lng),
                accuracy: 'manual'
            };
            this.updateLocationDisplay();
            this.showNotification('Manual location set successfully', 'success');
        }
    }

    updateLocationDisplay() {
        const display = document.getElementById('locationDisplay');
        if (this.currentLocation) {
            display.innerHTML = `
                <small class="text-success">
                    <i class="fas fa-map-marker-alt me-1"></i>
                    Location: ${this.currentLocation.latitude.toFixed(4)}, ${this.currentLocation.longitude.toFixed(4)}
                    ${this.currentLocation.accuracy !== 'manual' ? 
                      `<br><small>Accuracy: ${Math.round(this.currentLocation.accuracy)}m</small>` : 
                      '<br><small>Manually set location</small>'}
                </small>
            `;
        } else {
            display.innerHTML = '<small class="text-muted">Location not set</small>';
        }
    }

    savePhoneNumber() {
        const phoneInput = document.getElementById('phoneNumber');
        const phone = phoneInput.value.trim();
        
        if (this.validatePhoneNumber(phone)) {
            localStorage.setItem('agrigenius-phone', phone);
            this.smsEnabled = true;
            this.showNotification('Phone number saved successfully', 'success');
        } else {
            this.showError('Please enter a valid Bangladesh phone number');
        }
    }

    validatePhoneNumber(phone) {
        // Bangladesh phone number validation
        const pattern = /^01[3-9]\d{8}$/;
        return pattern.test(phone);
    }

    saveThresholds() {
        const thresholds = {
            temperature: {
                min: parseInt(document.getElementById('tempMin').value) || 0,
                max: parseInt(document.getElementById('tempMax').value) || 45
            },
            humidity: {
                min: parseInt(document.getElementById('humidityMin').value) || 20,
                max: parseInt(document.getElementById('humidityMax').value) || 90
            }
        };
        
        localStorage.setItem('agrigenius-alert-thresholds', JSON.stringify(thresholds));
        this.alertThresholds = thresholds;
        this.showNotification('Alert thresholds saved successfully', 'success');
    }

    loadThresholds() {
        const saved = localStorage.getItem('agrigenius-alert-thresholds');
        if (saved) {
            this.alertThresholds = JSON.parse(saved);
            
            document.getElementById('tempMin').value = this.alertThresholds.temperature.min;
            document.getElementById('tempMax').value = this.alertThresholds.temperature.max;
            document.getElementById('humidityMin').value = this.alertThresholds.humidity.min;
            document.getElementById('humidityMax').value = this.alertThresholds.humidity.max;
        }
    }

    savePreferences() {
        const preferences = {
            pushNotifications: document.getElementById('pushNotifications').checked,
            smsNotifications: document.getElementById('smsNotifications').checked,
            emailNotifications: document.getElementById('emailNotifications').checked,
            weatherAlerts: document.getElementById('weatherAlerts').checked,
            pestAlerts: document.getElementById('pestAlerts').checked,
            frostAlerts: document.getElementById('frostAlerts').checked,
            irrigationAlerts: document.getElementById('irrigationAlerts').checked
        };
        
        localStorage.setItem('agrigenius-alert-preferences', JSON.stringify(preferences));
    }

    getPreferences() {
        const saved = localStorage.getItem('agrigenius-alert-preferences');
        return saved ? JSON.parse(saved) : {};
    }

    loadPreferences() {
        const preferences = this.getPreferences();
        
        Object.keys(preferences).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.checked = preferences[key];
            }
        });
        
        // Show/hide phone setup based on SMS preference
        document.getElementById('phoneSetup').style.display = 
            preferences.smsNotifications ? 'block' : 'none';
            
        // Load saved phone number
        const phoneNumber = localStorage.getItem('agrigenius-phone');
        if (phoneNumber) {
            document.getElementById('phoneNumber').value = phoneNumber;
        }
        
        this.loadThresholds();
    }

    loadAlertHistory() {
        this.displayAlertHistory();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${this.getAlertClass(type)} alert-dismissible fade show position-fixed`;
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '9999';
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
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
        this.showNotification(message, 'error');
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.alertSystem = new AlertNotificationSystem();
});

// Add CSS styles
const alertStyles = `
    .alert-dashboard {
        background: white;
        border-radius: 12px;
        padding: 2rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        margin-bottom: 2rem;
    }
    
    .stat-card {
        background: linear-gradient(135deg, var(--primary-green) 0%, var(--secondary-green) 100%);
        color: white;
        padding: 1.5rem;
        border-radius: 12px;
        transition: transform 0.2s ease;
    }
    
    .stat-card:hover {
        transform: translateY(-2px);
    }
    
    .stat-value {
        font-size: 2rem;
        font-weight: bold;
        margin-bottom: 0.5rem;
    }
    
    .stat-label {
        font-size: 0.9rem;
        opacity: 0.9;
    }
    
    .weather-display {
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        text-align: center;
    }
    
    .weather-item {
        padding: 1rem;
    }
    
    .weather-icon {
        font-size: 2rem;
        color: var(--primary-green);
        margin-bottom: 0.5rem;
    }
    
    .weather-value {
        font-size: 1.2rem;
        font-weight: bold;
        color: var(--primary-green);
    }
    
    .alerts-list {
        max-height: 300px;
        overflow-y: auto;
    }
    
    .alert-item {
        margin-bottom: 1rem;
        border-radius: 8px;
    }
    
    .subscription-panel,
    .alert-history {
        background: white;
        border-radius: 12px;
        padding: 2rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        margin-bottom: 2rem;
    }
    
    .history-item {
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .loading-spinner {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100px;
        color: #6c757d;
    }
    
    .loading-spinner::after {
        content: '';
        width: 20px;
        height: 20px;
        border: 2px solid #dee2e6;
        border-top-color: var(--primary-green);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-left: 10px;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = alertStyles;
document.head.appendChild(styleSheet);