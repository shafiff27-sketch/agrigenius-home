/**
 * Automated Farm Management System for AgriGenius
 * Intelligent automation for irrigation, fertilization, and crop monitoring
 */

class AutomatedFarmManager {
    constructor() {
        this.systems = new Map();
        this.automationRules = new Map();
        this.schedules = new Map();
        this.monitoring = new Map();
        this.alertSystem = new AlertSystem();
        this.decisionEngine = new DecisionEngine();
        this.scheduler = new TaskScheduler();
        
        this.config = {
            autoIrrigation: true,
            autoFertilization: false,
            autoPestControl: true,
            autoHarvest: false,
            monitoringInterval: 300000, // 5 minutes
            actionDelay: 60000, // 1 minute delay for safety
            overrideTimeout: 1800000, // 30 minutes
            safetyChecks: true
        };
        
        this.activeAlerts = [];
        this.actionHistory = [];
        this.performanceMetrics = {
            waterSavings: 0,
            fertilizerOptimization: 0,
            pestPrevention: 0,
            yieldImprovement: 0
        };
        
        this.init();
    }

    init() {
        this.initializeSystems();
        this.loadAutomationRules();
        this.setupMonitoring();
        this.startAutomationLoops();
        this.initializeSchedules();
        
        console.log('🤖 Automated Farm Management System initialized');
    }

    initializeSystems() {
        // Initialize automation systems
        this.systems.set('irrigation', new IrrigationController());
        this.systems.set('fertilization', new FertilizationSystem());
        this.systems.set('pestControl', new PestControlSystem());
        this.systems.set('climate', new ClimateControlSystem());
        this.systems.set('harvest', new HarvestAutomationSystem());
    }

    loadAutomationRules() {
        // Load default automation rules
        const defaultRules = [
            {
                id: 'irrigation_base',
                system: 'irrigation',
                name: 'Basic Irrigation Control',
                conditions: [
                    { type: 'soil_moisture', operator: '<', value: 40 },
                    { type: 'time', operator: 'between', value: ['06:00', '08:00'] }
                ],
                actions: [
                    { type: 'start_irrigation', duration: 30 },
                    { type: 'notify', message: 'Automatic irrigation started' }
                ],
                priority: 'high',
                enabled: true
            },
            {
                id: 'frost_protection',
                system: 'climate',
                name: 'Frost Protection',
                conditions: [
                    { type: 'temperature', operator: '<', value: 2 },
                    { type: 'time', operator: 'between', value: ['22:00', '06:00'] }
                ],
                actions: [
                    { type: 'activate_heaters', duration: 300 },
                    { type: 'alert', message: 'Frost protection activated' }
                ],
                priority: 'critical',
                enabled: true
            },
            {
                id: 'pest_monitoring',
                system: 'pestControl',
                name: 'Pest Monitoring & Response',
                conditions: [
                    { type: 'pest_pressure', operator: '>', value: 70 },
                    { type: 'plant_health', operator: '<', value: 60 }
                ],
                actions: [
                    { type: 'apply_organic_treatment', duration: 0 },
                    { type: 'notify', message: 'Automated pest treatment applied' }
                ],
                priority: 'high',
                enabled: true
            },
            {
                id: 'nutrient_optimization',
                system: 'fertilization',
                name: 'Nutrient Optimization',
                conditions: [
                    { type: 'days_since_planting', operator: '>', value: 30 },
                    { type: 'growth_stage', operator: '=', value: 'vegetative' }
                ],
                actions: [
                    { type: 'apply_nitrogen', amount: 50 },
                    { type: 'monitor_response', duration: 1440 }
                ],
                priority: 'medium',
                enabled: false
            }
        ];

        defaultRules.forEach(rule => {
            this.automationRules.set(rule.id, rule);
        });
    }

    setupMonitoring() {
        // Setup continuous monitoring systems
        const monitoringSystems = {
            'soil_sensors': {
                sensors: ['moisture', 'temperature', 'ph', 'nutrients'],
                frequency: 300000, // 5 minutes
                callback: (data) => this.processSoilData(data)
            },
            'weather_station': {
                sensors: ['temperature', 'humidity', 'wind', 'precipitation', 'pressure'],
                frequency: 60000, // 1 minute
                callback: (data) => this.processWeatherData(data)
            },
            'crop_cameras': {
                sensors: ['visual', 'thermal', 'multispectral'],
                frequency: 1800000, // 30 minutes
                callback: (data) => this.processCameraData(data)
            },
            'pest_traps': {
                sensors: ['count', 'types', 'activity_level'],
                frequency: 3600000, // 1 hour
                callback: (data) => this.processPestData(data)
            }
        };

        Object.entries(monitoringSystems).forEach(([id, config]) => {
            this.monitoring.set(id, {
                ...config,
                lastUpdate: 0,
                isActive: true
            });
        });
    }

    startAutomationLoops() {
        // Start main automation loop
        setInterval(() => {
            this.runAutomationCycle();
        }, 60000); // Check every minute

        // Start monitoring loops
        this.monitoring.forEach((monitor, id) => {
            setInterval(() => {
                this.runMonitoring(id);
            }, monitor.frequency);
        });

        // Start safety monitoring
        setInterval(() => {
            this.runSafetyChecks();
        }, 300000); // Every 5 minutes
    }

    async runAutomationCycle() {
        try {
            // Get current conditions
            const conditions = await this.gatherCurrentConditions();
            
            // Evaluate all automation rules
            const activeRules = [];
            for (const [id, rule] of this.automationRules.entries()) {
                if (rule.enabled && this.evaluateConditions(rule.conditions, conditions)) {
                    activeRules.push(rule);
                }
            }

            // Sort by priority
            activeRules.sort((a, b) => {
                const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            });

            // Execute rules
            for (const rule of activeRules) {
                await this.executeAutomationRule(rule, conditions);
            }

            // Update performance metrics
            this.updatePerformanceMetrics();

        } catch (error) {
            console.error('Error in automation cycle:', error);
            this.alertSystem.addAlert({
                type: 'system_error',
                severity: 'high',
                message: 'Automation cycle error: ' + error.message,
                timestamp: Date.now()
            });
        }
    }

    async gatherCurrentConditions() {
        const conditions = {
            soil: await this.getSoilConditions(),
            weather: await this.getWeatherConditions(),
            crops: await this.getCropConditions(),
            equipment: await this.getEquipmentStatus(),
            alerts: this.alertSystem.getActiveAlerts()
        };

        return conditions;
    }

    async getSoilConditions() {
        // Simulate soil sensor data
        return {
            moisture: 45 + Math.random() * 30, // 45-75%
            temperature: 18 + Math.random() * 10, // 18-28°C
            ph: 6.2 + Math.random() * 0.8, // 6.2-7.0
            nitrogen: 25 + Math.random() * 20, // ppm
            phosphorus: 15 + Math.random() * 10, // ppm
            potassium: 30 + Math.random() * 20 // ppm
        };
    }

    async getWeatherConditions() {
        // Simulate weather data
        return {
            temperature: 20 + Math.random() * 15, // 20-35°C
            humidity: 50 + Math.random() * 40, // 50-90%
            windSpeed: Math.random() * 20, // 0-20 km/h
            windDirection: Math.floor(Math.random() * 360), // 0-359°
            precipitation: Math.random() * 10, // 0-10mm
            pressure: 1010 + Math.random() * 20, // 1010-1030 hPa
            cloudCover: Math.random() * 100, // 0-100%
            uvIndex: Math.random() * 11 // 0-11
        };
    }

    async getCropConditions() {
        // Simulate crop monitoring data
        return {
            health: 70 + Math.random() * 30, // 70-100%
            growthStage: ['germination', 'vegetative', 'flowering', 'fruiting', 'maturity'][Math.floor(Math.random() * 5)],
            pestPressure: Math.random() * 100, // 0-100%
            diseaseRisk: Math.random() * 100, // 0-100%
            stress: Math.random() * 50, // 0-50%
            leafWetness: Math.random() * 12 // 0-12 hours
        };
    }

    async getEquipmentStatus() {
        // Simulate equipment status
        return {
            irrigationSystem: {
                status: 'operational',
                pressure: 2.5 + Math.random() * 1, // 2.5-3.5 bar
                flowRate: 100 + Math.random() * 50, // 100-150 L/min
                zones: ['zone1', 'zone2', 'zone3'].map(zone => ({
                    id: zone,
                    status: Math.random() > 0.1 ? 'operational' : 'maintenance',
                    lastUsed: Date.now() - Math.random() * 86400000 // within last day
                }))
            },
            fertigationSystem: {
                status: 'operational',
                solution: 'balanced',
                concentration: 1.0 + Math.random() * 0.5, // 1.0-1.5%
                tankLevel: 60 + Math.random() * 40 // 60-100%
            },
            sensors: ['soil_1', 'soil_2', 'weather_1'].map(id => ({
                id: id,
                status: Math.random() > 0.05 ? 'operational' : 'offline',
                lastReading: Date.now() - Math.random() * 600000 // within 10 minutes
            }))
        };
    }

    evaluateConditions(conditions, currentConditions) {
        return conditions.every(condition => {
            const currentValue = this.getConditionValue(condition.type, currentConditions);
            return this.compareValues(currentValue, condition.operator, condition.value);
        });
    }

    getConditionValue(type, conditions) {
        switch (type) {
            case 'soil_moisture':
                return conditions.soil.moisture;
            case 'temperature':
                return conditions.weather.temperature;
            case 'humidity':
                return conditions.weather.humidity;
            case 'pest_pressure':
                return conditions.crops.pestPressure;
            case 'plant_health':
                return conditions.crops.health;
            case 'days_since_planting':
                return Math.floor((Date.now() - this.plantingDate) / (1000 * 60 * 60 * 24));
            case 'growth_stage':
                return conditions.crops.growthStage;
            case 'time':
                return new Date().toTimeString().slice(0, 5); // HH:MM format
            default:
                return 0;
        }
    }

    compareValues(current, operator, expected) {
        switch (operator) {
            case '>':
                return current > expected;
            case '<':
                return current < expected;
            case '>=':
                return current >= expected;
            case '<=':
                return current <= expected;
            case '=':
                return current === expected;
            case 'between':
                const time = current;
                const [start, end] = expected;
                return time >= start && time <= end;
            default:
                return false;
        }
    }

    async executeAutomationRule(rule, conditions) {
        try {
            const actionId = `action_${rule.id}_${Date.now()}`;
            
            // Create action record
            const action = {
                id: actionId,
                ruleId: rule.id,
                system: rule.system,
                actions: rule.actions,
                timestamp: Date.now(),
                status: 'pending',
                conditions: conditions
            };

            this.actionHistory.push(action);

            // Execute each action in the rule
            for (const actionSpec of rule.actions) {
                await this.executeAction(actionSpec, conditions);
            }

            // Update action status
            action.status = 'completed';
            
            // Log successful automation
            console.log(`Automation executed: ${rule.name} (${rule.id})`);

        } catch (error) {
            console.error(`Error executing automation rule ${rule.id}:`, error);
            this.alertSystem.addAlert({
                type: 'automation_error',
                severity: 'medium',
                message: `Failed to execute automation rule: ${rule.name}`,
                timestamp: Date.now(),
                details: error.message
            });
        }
    }

    async executeAction(actionSpec, conditions) {
        const { type, ...params } = actionSpec;

        switch (type) {
            case 'start_irrigation':
                await this.startIrrigation(params);
                break;
            case 'stop_irrigation':
                await this.stopIrrigation(params);
                break;
            case 'apply_nutrient':
                await this.applyNutrient(params);
                break;
            case 'apply_organic_treatment':
                await this.applyOrganicTreatment(params);
                break;
            case 'activate_heaters':
                await this.activateHeaters(params);
                break;
            case 'notify':
                await this.sendNotification(params.message);
                break;
            case 'alert':
                await this.createAlert(params.message);
                break;
            case 'apply_nitrogen':
                await this.applyNutrient({ nutrient: 'nitrogen', amount: params.amount });
                break;
            case 'monitor_response':
                await this.startResponseMonitoring(params.duration);
                break;
            default:
                console.warn(`Unknown action type: ${type}`);
        }
    }

    async startIrrigation(params = {}) {
        const system = this.systems.get('irrigation');
        if (system && system.startIrrigation) {
            const duration = params.duration || 30; // minutes
            const zones = params.zones || ['all'];
            
            await system.startIrrigation({
                duration: duration,
                zones: zones,
                waterFlow: params.flowRate || 120, // L/min
                pressure: params.pressure || 2.5 // bar
            });

            // Schedule automatic stop
            setTimeout(() => {
                this.stopIrrigation({ zones: zones });
            }, duration * 60 * 1000);
        }
    }

    async stopIrrigation(params = {}) {
        const system = this.systems.get('irrigation');
        if (system && system.stopIrrigation) {
            await system.stopIrrigation(params);
        }
    }

    async applyNutrient(params) {
        const system = this.systems.get('fertilization');
        if (system && system.applyNutrient) {
            await system.applyNutrient(params);
        }
    }

    async applyOrganicTreatment(params) {
        const system = this.systems.get('pestControl');
        if (system && system.applyOrganicTreatment) {
            await system.applyOrganicTreatment(params);
        }
    }

    async activateHeaters(params) {
        const system = this.systems.get('climate');
        if (system && system.activateHeaters) {
            await system.activateHeaters(params);
        }
    }

    async sendNotification(message) {
        // Send notification via various channels
        console.log(`NOTIFICATION: ${message}`);
        
        // In real implementation, send via SMS, email, push notifications, etc.
    }

    async createAlert(message) {
        this.alertSystem.addAlert({
            type: 'automation_action',
            severity: 'info',
            message: message,
            timestamp: Date.now()
        });
    }

    async startResponseMonitoring(duration) {
        // Monitor response to actions for specified duration
        setTimeout(() => {
            this.evaluateActionResponse();
        }, duration * 1000);
    }

    async evaluateActionResponse() {
        // Evaluate if automated actions had desired effect
        // This would check sensor data and crop conditions
        
        const currentConditions = await this.gatherCurrentConditions();
        const recentActions = this.actionHistory.filter(action => 
            action.status === 'completed' && 
            Date.now() - action.timestamp < 3600000 // last hour
        );

        // Analyze effectiveness
        recentActions.forEach(action => {
            const effectiveness = this.calculateActionEffectiveness(action, currentConditions);
            if (effectiveness < 0.5) {
                this.alertSystem.addAlert({
                    type: 'action_feedback',
                    severity: 'medium',
                    message: `Automated action may need adjustment: ${action.ruleId}`,
                    timestamp: Date.now()
                });
            }
        });
    }

    calculateActionEffectiveness(action, currentConditions) {
        // Simplified effectiveness calculation
        // In real implementation, this would be more sophisticated
        return 0.7; // Placeholder
    }

    async processSoilData(data) {
        // Process soil sensor data
        this.decisionEngine.analyzeSoilData(data);
        
        // Trigger automation rules that depend on soil data
        this.evaluateSoilBasedRules(data);
    }

    async processWeatherData(data) {
        // Process weather data
        this.decisionEngine.analyzeWeatherData(data);
        
        // Trigger weather-based automation
        this.evaluateWeatherBasedRules(data);
    }

    async processCameraData(data) {
        // Process crop monitoring camera data
        this.decisionEngine.analyzeCropHealth(data);
        
        // Trigger health-based automation
        this.evaluateHealthBasedRules(data);
    }

    async processPestData(data) {
        // Process pest trap data
        this.decisionEngine.analyzePestActivity(data);
        
        // Trigger pest control automation
        this.evaluatePestBasedRules(data);
    }

    evaluateSoilBasedRules(data) {
        // Evaluate automation rules that depend on soil conditions
        this.automationRules.forEach(rule => {
            if (rule.system === 'irrigation' || rule.system === 'fertilization') {
                // Check if conditions match
                const conditions = [{ type: 'soil_moisture', value: data.moisture }];
                // Evaluate and potentially trigger
            }
        });
    }

    evaluateWeatherBasedRules(data) {
        // Evaluate weather-based automation rules
        const tempRules = Array.from(this.automationRules.values()).filter(rule => 
            rule.conditions.some(cond => cond.type === 'temperature')
        );

        tempRules.forEach(rule => {
            const tempCondition = rule.conditions.find(cond => cond.type === 'temperature');
            if (this.compareValues(data.temperature, tempCondition.operator, tempCondition.value)) {
                this.executeAutomationRule(rule, { weather: data });
            }
        });
    }

    evaluateHealthBasedRules(data) {
        // Evaluate crop health-based automation
        const healthRules = Array.from(this.automationRules.values()).filter(rule =>
            rule.conditions.some(cond => cond.type === 'plant_health' || cond.type === 'disease_risk')
        );

        healthRules.forEach(rule => {
            // Check conditions and execute if needed
        });
    }

    evaluatePestBasedRules(data) {
        // Evaluate pest-based automation
        const pestRules = Array.from(this.automationRules.values()).filter(rule =>
            rule.system === 'pestControl'
        );

        pestRules.forEach(rule => {
            const pestCondition = rule.conditions.find(cond => cond.type === 'pest_pressure');
            if (pestCondition && this.compareValues(data.activityLevel, pestCondition.operator, pestCondition.value)) {
                this.executeAutomationRule(rule, { pestData: data });
            }
        });
    }

    runMonitoring(systemId) {
        const monitor = this.monitoring.get(systemId);
        if (!monitor || !monitor.isActive) return;

        // Simulate sensor reading
        const sensorData = this.generateSensorData(systemId);
        
        // Process the data
        if (monitor.callback) {
            monitor.callback(sensorData);
        }

        // Update last update time
        monitor.lastUpdate = Date.now();
    }

    generateSensorData(systemId) {
        switch (systemId) {
            case 'soil_sensors':
                return this.getSoilConditions();
            case 'weather_station':
                return this.getWeatherConditions();
            case 'crop_cameras':
                return {
                    health: 70 + Math.random() * 30,
                    growth: Math.random() * 100,
                    anomalies: Math.random() > 0.9 ? ['stress', 'disease', 'pest_damage'] : []
                };
            case 'pest_traps':
                return {
                    count: Math.floor(Math.random() * 50),
                    types: ['aphids', 'thrips', 'mites'],
                    activityLevel: Math.random() * 100
                };
            default:
                return {};
        }
    }

    runSafetyChecks() {
        // Run safety checks to prevent issues
        const checks = [
            this.checkEquipmentStatus(),
            this.checkResourceLevels(),
            this.checkOverrideTimeouts(),
            this.checkAlertEscalation()
        ];

        checks.forEach(check => {
            if (!check.passed) {
                this.handleSafetyCheckFailure(check);
            }
        });
    }

    async checkEquipmentStatus() {
        const equipment = await this.getEquipmentStatus();
        const issues = [];

        // Check irrigation system
        if (equipment.irrigationSystem.pressure < 2.0) {
            issues.push('Low irrigation pressure');
        }

        // Check sensors
        const offlineSensors = equipment.sensors.filter(s => s.status === 'offline');
        if (offlineSensors.length > 1) {
            issues.push('Multiple sensors offline');
        }

        return {
            passed: issues.length === 0,
            issues: issues,
            equipment: equipment
        };
    }

    async checkResourceLevels() {
        const issues = [];

        // Check fertilizer levels
        const fertigation = await this.getEquipmentStatus();
        if (fertigation.fertigationSystem.tankLevel < 20) {
            issues.push('Low fertilizer solution level');
        }

        // Check water pressure
        if (fertigation.irrigationSystem.pressure < 2.0) {
            issues.push('Low water pressure');
        }

        return {
            passed: issues.length === 0,
            issues: issues
        };
    }

    checkOverrideTimeouts() {
        // Check if manual overrides have timed out
        const activeOverrides = this.actionHistory.filter(action => 
            action.status === 'overridden' && 
            Date.now() - action.timestamp > this.config.overrideTimeout
        );

        return {
            passed: activeOverrides.length === 0,
            overrides: activeOverrides
        };
    }

    checkAlertEscalation() {
        // Check if alerts need escalation
        const criticalAlerts = this.alertSystem.getActiveAlerts().filter(alert => 
            alert.severity === 'critical' && 
            Date.now() - alert.timestamp > 3600000 // 1 hour
        );

        return {
            passed: criticalAlerts.length === 0,
            alerts: criticalAlerts
        };
    }

    handleSafetyCheckFailure(check) {
        if (check.issues) {
            check.issues.forEach(issue => {
                this.alertSystem.addAlert({
                    type: 'safety_check',
                    severity: 'high',
                    message: `Safety check failed: ${issue}`,
                    timestamp: Date.now(),
                    requiresAction: true
                });
            });
        }

        // Implement automated responses to safety issues
        this.handleSafetyResponse(check);
    }

    async handleSafetyResponse(check) {
        // Automated responses to safety issues
        if (check.equipment?.irrigationSystem.pressure < 2.0) {
            // Reduce water demand, notify maintenance
            await this.stopIrrigation();
            await this.sendNotification('Irrigation stopped due to low pressure');
        }

        if (check.alerts?.length > 0) {
            // Escalate critical alerts
            await this.escalateAlerts(check.alerts);
        }
    }

    async escalateAlerts(alerts) {
        // Escalate critical alerts to external systems
        console.log('ESCALATING ALERTS:', alerts);
        // In real implementation, send to emergency contacts, maintenance systems, etc.
    }

    updatePerformanceMetrics() {
        // Update performance metrics based on automation effectiveness
        this.performanceMetrics.waterSavings += 0.01; // Simulate water savings
        this.performanceMetrics.fertilizerOptimization += 0.005; // Simulate fertilizer optimization
        this.performanceMetrics.pestPrevention += 0.02; // Simulate pest prevention
    }

    initializeSchedules() {
        // Initialize task scheduler
        const schedules = [
            {
                id: 'daily_maintenance',
                schedule: '0 2 * * *', // 2 AM daily
                task: this.performDailyMaintenance.bind(this)
            },
            {
                id: 'weekly_report',
                schedule: '0 8 * * 1', // 8 AM every Monday
                task: this.generateWeeklyReport.bind(this)
            },
            {
                id: 'monthly_calibration',
                schedule: '0 6 1 * *', // 6 AM on 1st of month
                task: this.performCalibration.bind(this)
            }
        ];

        schedules.forEach(schedule => {
            this.scheduler.schedule(schedule.id, schedule.schedule, schedule.task);
        });
    }

    async performDailyMaintenance() {
        console.log('Performing daily maintenance...');
        // Run daily maintenance tasks
        await this.calibrateSensors();
        await this.checkSystemHealth();
        await this.updateFirmware();
    }

    async generateWeeklyReport() {
        console.log('Generating weekly report...');
        // Generate weekly automation report
        const report = {
            period: 'weekly',
            generatedAt: Date.now(),
            actionsExecuted: this.actionHistory.filter(action => 
                Date.now() - action.timestamp < 7 * 24 * 60 * 60 * 1000
            ).length,
            alertsGenerated: this.alertSystem.getAlerts(7).length,
            performanceMetrics: this.performanceMetrics,
            recommendations: this.generateAutomationRecommendations()
        };

        await this.sendReport(report);
    }

    async performCalibration() {
        console.log('Performing system calibration...');
        // Run calibration procedures
        await this.calibrateIrrigationSystem();
        await this.calibrateSensorNetwork();
        await this.updateAutomationParameters();
    }

    async calibrateSensors() {
        console.log('Calibrating sensors...');
        // Perform sensor calibration
    }

    async checkSystemHealth() {
        console.log('Checking system health...');
        // Perform health checks
    }

    async updateFirmware() {
        console.log('Updating system firmware...');
        // Update firmware if available
    }

    async calibrateIrrigationSystem() {
        console.log('Calibrating irrigation system...');
        // Calibrate irrigation system
    }

    async calibrateSensorNetwork() {
        console.log('Calibrating sensor network...');
        // Calibrate sensor network
    }

    async updateAutomationParameters() {
        console.log('Updating automation parameters...');
        // Update automation parameters based on performance
    }

    generateAutomationRecommendations() {
        // Generate recommendations based on automation performance
        return [
            'Consider adjusting irrigation schedule based on recent weather patterns',
            'Pest control automation is performing well - consider expanding coverage',
            'Review fertilization schedule to optimize nutrient delivery'
        ];
    }

    async sendReport(report) {
        // Send report via email, SMS, or other channels
        console.log('Sending automation report:', report);
    }

    // Public API methods
    addAutomationRule(rule) {
        this.automationRules.set(rule.id, rule);
    }

    removeAutomationRule(ruleId) {
        this.automationRules.delete(ruleId);
    }

    enableAutomationRule(ruleId, enabled = true) {
        const rule = this.automationRules.get(ruleId);
        if (rule) {
            rule.enabled = enabled;
        }
    }

    manualOverride(action, parameters = {}) {
        const overrideId = `override_${Date.now()}`;
        const override = {
            id: overrideId,
            action: action,
            parameters: parameters,
            timestamp: Date.now(),
            status: 'active',
            timeout: this.config.overrideTimeout
        };

        this.actionHistory.push(override);

        // Set timeout to auto-remove override
        setTimeout(() => {
            this.clearManualOverride(overrideId);
        }, this.config.overrideTimeout);

        return overrideId;
    }

    clearManualOverride(overrideId) {
        const override = this.actionHistory.find(action => action.id === overrideId);
        if (override) {
            override.status = 'completed';
        }
    }

    getSystemStatus() {
        return {
            systems: Object.fromEntries(this.systems),
            activeRules: Array.from(this.automationRules.values()).filter(rule => rule.enabled),
            activeAlerts: this.alertSystem.getActiveAlerts(),
            recentActions: this.actionHistory.slice(-10),
            performanceMetrics: this.performanceMetrics,
            uptime: Date.now() - this.startTime
        };
    }

    getActiveAlerts() {
        return this.alertSystem.getActiveAlerts();
    }

    clearAlert(alertId) {
        this.alertSystem.clearAlert(alertId);
    }
}

// Supporting Classes
class AlertSystem {
    constructor() {
        this.alerts = new Map();
        this.escalationRules = new Map();
    }

    addAlert(alert) {
        const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const fullAlert = {
            id: alertId,
            ...alert,
            status: 'active',
            createdAt: Date.now(),
            escalated: false
        };

        this.alerts.set(alertId, fullAlert);
        
        // Auto-escalate critical alerts
        if (alert.severity === 'critical') {
            this.scheduleEscalation(alertId);
        }

        return alertId;
    }

    getActiveAlerts() {
        return Array.from(this.alerts.values()).filter(alert => alert.status === 'active');
    }

    getAlerts(days = 1) {
        const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
        return Array.from(this.alerts.values()).filter(alert => alert.createdAt > cutoff);
    }

    clearAlert(alertId) {
        const alert = this.alerts.get(alertId);
        if (alert) {
            alert.status = 'resolved';
            alert.resolvedAt = Date.now();
        }
    }

    scheduleEscalation(alertId) {
        setTimeout(() => {
            this.escalateAlert(alertId);
        }, 300000); // Escalate after 5 minutes
    }

    escalateAlert(alertId) {
        const alert = this.alerts.get(alertId);
        if (alert && alert.status === 'active') {
            alert.escalated = true;
            // In real implementation, send to emergency contacts, SMS, etc.
            console.log('ALERT ESCALATED:', alert);
        }
    }
}

class DecisionEngine {
    constructor() {
        this.models = new Map();
        this.rules = new Map();
    }

    analyzeSoilData(data) {
        // Analyze soil data for patterns and insights
        return this.generateInsights('soil', data);
    }

    analyzeWeatherData(data) {
        // Analyze weather data for agricultural insights
        return this.generateInsights('weather', data);
    }

    analyzeCropHealth(data) {
        // Analyze crop health from camera data
        return this.generateInsights('health', data);
    }

    analyzePestActivity(data) {
        // Analyze pest activity data
        return this.generateInsights('pests', data);
    }

    generateInsights(type, data) {
        // Generate insights based on data type
        const insights = [];
        
        switch (type) {
            case 'soil':
                if (data.moisture < 40) {
                    insights.push({ type: 'irrigation_needed', confidence: 0.85 });
                }
                if (data.ph < 6.0) {
                    insights.push({ type: 'ph_adjustment_needed', confidence: 0.75 });
                }
                break;
            case 'weather':
                if (data.temperature < 2) {
                    insights.push({ type: 'frost_risk', confidence: 0.9 });
                }
                if (data.precipitation > 10) {
                    insights.push({ type: 'flood_risk', confidence: 0.8 });
                }
                break;
            case 'health':
                if (data.health < 60) {
                    insights.push({ type: 'plant_stress', confidence: 0.8 });
                }
                break;
            case 'pests':
                if (data.activityLevel > 80) {
                    insights.push({ type: 'high_pest_pressure', confidence: 0.85 });
                }
                break;
        }

        return insights;
    }
}

class TaskScheduler {
    constructor() {
        this.tasks = new Map();
    }

    schedule(taskId, cronPattern, taskFunction) {
        this.tasks.set(taskId, {
            pattern: cronPattern,
            function: taskFunction,
            lastRun: 0
        });
    }

    run(taskId) {
        const task = this.tasks.get(taskId);
        if (task && task.function) {
            try {
                task.function();
                task.lastRun = Date.now();
            } catch (error) {
                console.error(`Error running task ${taskId}:`, error);
            }
        }
    }
}

class IrrigationController {
    async startIrrigation(params) {
        console.log('Starting irrigation:', params);
        // Implement irrigation control logic
    }

    async stopIrrigation(params) {
        console.log('Stopping irrigation:', params);
        // Implement irrigation stop logic
    }
}

class FertilizationSystem {
    async applyNutrient(params) {
        console.log('Applying nutrient:', params);
        // Implement fertilization logic
    }
}

class PestControlSystem {
    async applyOrganicTreatment(params) {
        console.log('Applying organic treatment:', params);
        // Implement pest control logic
    }
}

class ClimateControlSystem {
    async activateHeaters(params) {
        console.log('Activating heaters:', params);
        // Implement climate control logic
    }
}

class HarvestAutomationSystem {
    async initiateHarvest(params) {
        console.log('Initiating harvest:', params);
        // Implement harvest automation logic
    }
}

// Export for global use
window.AutomatedFarmManager = AutomatedFarmManager;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.farmManager) {
        window.farmManager = new AutomatedFarmManager();
    }
});