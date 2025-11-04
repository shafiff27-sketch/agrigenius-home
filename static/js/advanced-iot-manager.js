/**
 * Advanced IoT Integration & Control System for AgriGenius
 * Comprehensive IoT device management, sensor network control, and smart automation
 */

class AdvancedIoTManager {
    constructor() {
        this.devices = new Map();
        this.sensorNetwork = new SensorNetworkManager();
        this.deviceControllers = new Map();
        this.dataStreams = new Map();
        this.alerts = new AlertSystem();
        this.dashboard = new IoTDashboard();
        
        this.config = {
            networkProtocol: 'mqtt', // mqtt, coap, http
            dataSyncInterval: 30000, // 30 seconds
            deviceTimeout: 300000, // 5 minutes
            retryAttempts: 3,
            batchDataProcessing: true,
            edgeComputing: true,
            offlineMode: true
        };
        
        this.deviceTypes = {
            soil_sensors: ['moisture', 'temperature', 'ph', 'nutrients', 'conductivity'],
            weather_stations: ['temperature', 'humidity', 'wind', 'precipitation', 'pressure', 'uv'],
            cameras: ['rgb', 'thermal', 'multispectral', 'hyperspectral'],
            irrigation_controllers: ['solenoid_valves', 'flow_meters', 'pressure_sensors'],
            climate_control: ['heaters', 'coolers', 'ventilation', 'humidifiers'],
            pest_traps: ['camera_traps', 'pheromone_traps', 'light_traps'],
            energy_monitoring: ['solar_panels', 'batteries', 'consumption_meters'],
            security_systems: ['motion_detectors', 'cameras', 'access_control']
        };
        
        this.activeConnections = new Map();
        this.dataProcessingQueue = [];
        this.deviceHealth = new Map();
        this.firmwareManager = new FirmwareManager();
        
        this.init();
    }

    init() {
        this.initializeNetwork();
        this.discoverDevices();
        this.setupDataStreams();
        this.startDeviceMonitoring();
        this.initializeDashboard();
        this.loadDeviceConfigurations();
        
        console.log('📡 Advanced IoT Manager initialized');
    }

    async discoverDevices() {
        try {
            const discovery = {
                methods: ['network_scan', 'protocol_discovery', 'manual_registration'],
                timeouts: [5000, 10000, 15000],
                protocols: ['mqtt', 'coap', 'tcp', 'udp']
            };

            // Network scan for devices
            const discoveredDevices = await this.performNetworkScan();
            
            // Protocol-specific discovery
            for (const protocol of discovery.protocols) {
                const protocolDevices = await this.discoverByProtocol(protocol);
                discoveredDevices.push(...protocolDevices);
            }

            // Register discovered devices
            for (const device of discoveredDevices) {
                await this.registerDevice(device);
            }

            console.log(`Discovered ${discoveredDevices.length} IoT devices`);
            return discoveredDevices;

        } catch (error) {
            console.error('Error discovering devices:', error);
            return [];
        }
    }

    async registerDevice(deviceInfo) {
        try {
            const device = {
                id: this.generateDeviceId(),
                name: deviceInfo.name || `Device_${Date.now()}`,
                type: deviceInfo.type,
                category: this.getDeviceCategory(deviceInfo.type),
                protocols: deviceInfo.protocols || ['mqtt'],
                connection: {
                    ip: deviceInfo.ip,
                    port: deviceInfo.port,
                    mac: deviceInfo.mac,
                    protocol: deviceInfo.protocol || 'mqtt'
                },
                sensors: this.getSensorsForDeviceType(deviceInfo.type),
                controls: this.getControlsForDeviceType(deviceInfo.type),
                status: 'discovered',
                lastSeen: Date.now(),
                configuration: this.getDefaultConfiguration(deviceInfo.type),
                firmware: {
                    version: deviceInfo.firmware || '1.0.0',
                    updateAvailable: false,
                    lastUpdate: Date.now()
                },
                location: deviceInfo.location || { x: 0, y: 0, z: 0 },
                metadata: deviceInfo.metadata || {}
            };

            // Add to device registry
            this.devices.set(device.id, device);
            
            // Initialize device controller
            const controller = await this.createDeviceController(device);
            this.deviceControllers.set(device.id, controller);
            
            // Setup connection
            await this.connectDevice(device);
            
            // Configure device
            await this.configureDevice(device);
            
            // Start monitoring
            this.startDeviceMonitoring(device.id);
            
            // Add to dashboard
            this.dashboard.addDevice(device);
            
            console.log(`Device registered: ${device.name} (${device.id})`);
            return device.id;

        } catch (error) {
            console.error('Error registering device:', error);
            throw error;
        }
    }

    async createDeviceController(device) {
        const controller = new DeviceController(device);
        await controller.initialize();
        
        return controller;
    }

    async connectDevice(device) {
        const controller = this.deviceControllers.get(device.id);
        if (!controller) {
            throw new Error(`No controller found for device ${device.id}`);
        }

        try {
            const connection = await controller.connect();
            device.status = 'connected';
            device.lastSeen = Date.now();
            device.connection.connectionId = connection.id;
            
            this.activeConnections.set(device.id, connection);
            
            return connection;

        } catch (error) {
            device.status = 'connection_failed';
            throw error;
        }
    }

    async disconnectDevice(deviceId) {
        const controller = this.deviceControllers.get(deviceId);
        if (controller) {
            await controller.disconnect();
        }
        
        this.activeConnections.delete(deviceId);
        
        const device = this.devices.get(deviceId);
        if (device) {
            device.status = 'disconnected';
        }
    }

    async sendCommand(deviceId, command, parameters = {}) {
        const controller = this.deviceControllers.get(deviceId);
        if (!controller) {
            throw new Error(`No controller found for device ${deviceId}`);
        }

        const commandData = {
            command: command,
            parameters: parameters,
            timestamp: Date.now(),
            id: this.generateCommandId()
        };

        try {
            const result = await controller.sendCommand(commandData);
            
            // Log command execution
            this.logCommandExecution(commandData, result);
            
            return result;

        } catch (error) {
            console.error(`Error sending command to device ${deviceId}:`, error);
            throw error;
        }
    }

    async readSensor(deviceId, sensorType) {
        const controller = this.deviceControllers.get(deviceId);
        if (!controller) {
            throw new Error(`No controller found for device ${deviceId}`);
        }

        try {
            const reading = await controller.readSensor(sensorType);
            
            // Store reading in data streams
            this.storeSensorReading(deviceId, sensorType, reading);
            
            // Process reading for alerts
            this.processSensorReading(deviceId, sensorType, reading);
            
            return reading;

        } catch (error) {
            console.error(`Error reading sensor ${sensorType} from device ${deviceId}:`, error);
            throw error;
        }
    }

    async updateDeviceFirmware(deviceId, firmwareData) {
        const controller = this.deviceControllers.get(deviceId);
        const device = this.devices.get(deviceId);
        
        if (!controller || !device) {
            throw new Error(`Device or controller not found: ${deviceId}`);
        }

        try {
            // Download firmware
            const firmware = await this.firmwareManager.downloadFirmware(firmwareData);
            
            // Verify firmware integrity
            const isValid = await this.firmwareManager.verifyFirmware(firmware);
            if (!isValid) {
                throw new Error('Firmware verification failed');
            }
            
            // Backup current firmware
            await this.firmwareManager.backupCurrentFirmware(deviceId);
            
            // Update firmware
            const updateResult = await controller.updateFirmware(firmware);
            
            // Verify update success
            const updateSuccess = await this.verifyFirmwareUpdate(deviceId);
            
            if (updateSuccess) {
                device.firmware.version = firmwareData.version;
                device.firmware.lastUpdate = Date.now();
                device.firmware.updateAvailable = false;
            } else {
                // Rollback firmware
                await this.firmwareManager.rollbackFirmware(deviceId);
                throw new Error('Firmware update failed');
            }
            
            return updateResult;

        } catch (error) {
            console.error(`Error updating firmware for device ${deviceId}:`, error);
            throw error;
        }
    }

    async configureDevice(device, config = {}) {
        const controller = this.deviceControllers.get(device.id);
        if (!controller) {
            throw new Error(`No controller found for device ${device.id}`);
        }

        const configuration = { ...device.configuration, ...config };
        
        try {
            await controller.configure(configuration);
            
            // Update device configuration
            device.configuration = configuration;
            
            // Save configuration to persistent storage
            await this.saveDeviceConfiguration(device.id, configuration);
            
            console.log(`Device configured: ${device.name}`);
            
        } catch (error) {
            console.error(`Error configuring device ${device.id}:`, error);
            throw error;
        }
    }

    async monitorDeviceHealth(deviceId) {
        const device = this.devices.get(deviceId);
        if (!device) {
            return null;
        }

        const health = {
            deviceId: deviceId,
            timestamp: Date.now(),
            connection: {
                status: device.status,
                signalStrength: await this.getSignalStrength(deviceId),
                latency: await this.getConnectionLatency(deviceId),
                uptime: await this.getConnectionUptime(deviceId)
            },
            performance: {
                cpuUsage: await this.getCPUUsage(deviceId),
                memoryUsage: await this.getMemoryUsage(deviceId),
                batteryLevel: await this.getBatteryLevel(deviceId),
                temperature: await this.getDeviceTemperature(deviceId)
            },
            sensors: await this.getSensorHealth(deviceId),
            issues: await this.detectDeviceIssues(deviceId),
            recommendations: []
        };

        // Check for issues
        const issues = health.issues;
        if (issues.length > 0) {
            await this.handleDeviceIssues(deviceId, issues);
        }

        // Generate recommendations
        health.recommendations = this.generateHealthRecommendations(health);

        // Update device health status
        this.deviceHealth.set(deviceId, health);
        
        // Add to dashboard
        this.dashboard.updateDeviceHealth(deviceId, health);

        return health;
    }

    async aggregateSensorData(criteria = {}) {
        const data = {
            timestamp: Date.now(),
            criteria: criteria,
            sensors: [],
            summary: {
                totalReadings: 0,
                averageValues: {},
                trends: {},
                anomalies: [],
                quality: 'good'
            },
            location: {
                bounds: criteria.bounds || null,
                center: criteria.center || null
            }
        };

        // Collect sensor data based on criteria
        for (const [deviceId, device] of this.devices.entries()) {
            if (device.status !== 'connected') continue;

            for (const sensor of device.sensors) {
                if (this.matchesCriteria(sensor, criteria)) {
                    const reading = await this.getLatestSensorReading(deviceId, sensor.type);
                    if (reading) {
                        data.sensors.push({
                            deviceId: deviceId,
                            deviceName: device.name,
                            sensorType: sensor.type,
                            location: device.location,
                            value: reading.value,
                            unit: reading.unit,
                            timestamp: reading.timestamp,
                            quality: reading.quality || 'good'
                        });
                    }
                }
            }
        }

        // Calculate summary statistics
        this.calculateSummaryStatistics(data);
        
        // Detect anomalies
        data.summary.anomalies = this.detectAnomalies(data.sensors);
        
        // Assess data quality
        data.summary.quality = this.assessDataQuality(data.sensors);

        return data;
    }

    async createSensorNetwork(topology = 'mesh') {
        const network = {
            id: this.generateNetworkId(),
            topology: topology,
            devices: [],
            connections: [],
            coordinator: null,
            gateway: null,
            status: 'initializing',
            createdAt: Date.now()
        };

        try {
            // Select devices for network
            const eligibleDevices = Array.from(this.devices.values())
                .filter(device => this.isNetworkCapable(device));

            // Assign network roles
            const coordinator = this.selectCoordinator(eligibleDevices);
            const gateway = this.selectGateway(eligibleDevices);
            
            network.coordinator = coordinator ? coordinator.id : null;
            network.gateway = gateway ? gateway.id : null;
            
            // Create network topology
            const topologyResult = await this.createNetworkTopology(eligibleDevices, topology);
            network.devices = topologyResult.devices;
            network.connections = topologyResult.connections;
            
            // Initialize network
            await this.initializeNetworkProtocols(network);
            
            // Start data aggregation
            await this.startDataAggregation(network.id);
            
            console.log(`Sensor network created: ${network.id} with ${network.devices.length} devices`);
            
            return network;

        } catch (error) {
            console.error('Error creating sensor network:', error);
            throw error;
        }
    }

    async startEdgeComputing() {
        const edgeNodes = Array.from(this.devices.values())
            .filter(device => device.capabilities?.includes('edge_computing'));

        console.log(`Starting edge computing on ${edgeNodes.length} nodes`);
        
        for (const node of edgeNodes) {
            await this.deployEdgeAlgorithms(node.id);
        }

        // Setup edge data processing
        this.setupEdgeDataProcessing();
    }

    async handleOfflineMode() {
        const offlineDevices = Array.from(this.devices.values())
            .filter(device => device.status === 'disconnected');

        console.log(`Handling offline mode for ${offlineDevices.length} devices`);
        
        for (const device of offlineDevices) {
            // Store device state
            await this.storeDeviceState(device.id);
            
            // Queue commands for when device reconnects
            await this.queueCommands(device.id);
        }
    }

    // Data Processing and Analytics
    storeSensorReading(deviceId, sensorType, reading) {
        const streamId = `${deviceId}_${sensorType}`;
        
        if (!this.dataStreams.has(streamId)) {
            this.dataStreams.set(streamId, {
                deviceId: deviceId,
                sensorType: sensorType,
                readings: [],
                lastProcessed: 0,
                bufferSize: 1000
            });
        }

        const stream = this.dataStreams.get(streamId);
        stream.readings.push({
            ...reading,
            timestamp: Date.now()
        });

        // Maintain buffer size
        if (stream.readings.length > stream.bufferSize) {
            stream.readings = stream.readings.slice(-stream.bufferSize);
        }

        // Process batch data
        if (this.config.batchDataProcessing && stream.readings.length >= 10) {
            this.processBatchSensorData(stream);
        }
    }

    processSensorReading(deviceId, sensorType, reading) {
        // Real-time alert processing
        const device = this.devices.get(deviceId);
        if (!device) return;

        // Check for immediate alerts
        const alerts = this.checkSensorAlerts(deviceId, sensorType, reading);
        alerts.forEach(alert => {
            this.alerts.addAlert(alert);
        });

        // Trigger automation rules
        this.triggerAutomationRules(deviceId, sensorType, reading);
        
        // Update real-time dashboard
        this.dashboard.updateSensorReading(deviceId, sensorType, reading);
    }

    checkSensorAlerts(deviceId, sensorType, reading) {
        const alerts = [];
        const device = this.devices.get(deviceId);
        
        if (!device) return alerts;

        // Define thresholds for different sensor types
        const thresholds = this.getSensorThresholds(sensorType, device.type);
        
        if (thresholds) {
            if (thresholds.min && reading.value < thresholds.min) {
                alerts.push({
                    type: 'sensor_low',
                    severity: 'medium',
                    deviceId: deviceId,
                    sensorType: sensorType,
                    message: `${sensorType} below minimum threshold`,
                    value: reading.value,
                    threshold: thresholds.min,
                    timestamp: Date.now()
                });
            }

            if (thresholds.max && reading.value > thresholds.max) {
                alerts.push({
                    type: 'sensor_high',
                    severity: 'high',
                    deviceId: deviceId,
                    sensorType: sensorType,
                    message: `${sensorType} above maximum threshold`,
                    value: reading.value,
                    threshold: thresholds.max,
                    timestamp: Date.now()
                });
            }
        }

        // Check for sudden changes
        const previousReading = this.getPreviousReading(deviceId, sensorType);
        if (previousReading) {
            const change = Math.abs(reading.value - previousReading.value);
            const threshold = Math.abs(previousReading.value * 0.2); // 20% change
            
            if (change > threshold) {
                alerts.push({
                    type: 'sensor_rapid_change',
                    severity: 'medium',
                    deviceId: deviceId,
                    sensorType: sensorType,
                    message: `Rapid ${sensorType} change detected`,
                    current: reading.value,
                    previous: previousReading.value,
                    change: change,
                    timestamp: Date.now()
                });
            }
        }

        return alerts;
    }

    triggerAutomationRules(deviceId, sensorType, reading) {
        // Trigger automation rules based on sensor readings
        const device = this.devices.get(deviceId);
        if (!device) return;

        // Example: Trigger irrigation based on soil moisture
        if (sensorType === 'soil_moisture' && device.type === 'soil_sensor') {
            if (reading.value < 30) {
                // Trigger automatic irrigation
                this.sendCommand(device.location?.irrigationDevice, 'start_irrigation', {
                    duration: 15,
                    zone: device.location?.zone
                });
            }
        }

        // Example: Trigger climate control based on temperature
        if (sensorType === 'temperature' && device.type === 'weather_station') {
            if (reading.value > 35) {
                // Trigger cooling systems
                this.sendCommand('climate_control', 'activate_cooling', {
                    targetTemp: 25,
                    duration: 30
                });
            }
        }
    }

    // Supporting Methods
    async performNetworkScan() {
        // Simulate network scan
        return [
            {
                name: 'Soil Sensor 01',
                type: 'soil_sensor',
                ip: '192.168.1.101',
                mac: '00:1A:2B:3C:4D:5E',
                protocols: ['mqtt'],
                location: { x: 10, y: 20, zone: 'field_a' }
            },
            {
                name: 'Weather Station 01',
                type: 'weather_station',
                ip: '192.168.1.102',
                mac: '00:1A:2B:3C:4D:5F',
                protocols: ['mqtt', 'http'],
                location: { x: 0, y: 0, zone: 'central' }
            }
        ];
    }

    async discoverByProtocol(protocol) {
        // Simulate protocol-specific discovery
        return [];
    }

    getDeviceCategory(deviceType) {
        const categories = {
            soil_sensor: 'environmental',
            weather_station: 'environmental',
            camera: 'monitoring',
            irrigation_controller: 'control',
            climate_control: 'control',
            pest_trap: 'monitoring',
            energy_monitoring: 'monitoring',
            security_system: 'security'
        };
        
        return categories[deviceType] || 'unknown';
    }

    getSensorsForDeviceType(deviceType) {
        return (this.deviceTypes[deviceType] || []).map(sensorType => ({
            type: sensorType,
            enabled: true,
            samplingRate: this.getDefaultSamplingRate(sensorType),
            calibration: null,
            lastCalibration: Date.now(),
            accuracy: this.getSensorAccuracy(sensorType)
        }));
    }

    getControlsForDeviceType(deviceType) {
        const controls = {
            irrigation_controller: ['start_irrigation', 'stop_irrigation', 'set_duration', 'set_pressure'],
            climate_control: ['set_temperature', 'set_humidity', 'activate_cooling', 'activate_heating'],
            pest_trap: ['activate_trap', 'capture_image', 'reset_count'],
            security_system: ['arm_system', 'disarm_system', 'capture_video', 'sound_alarm']
        };
        
        return controls[deviceType] || [];
    }

    getDefaultConfiguration(deviceType) {
        const configs = {
            soil_sensor: {
                samplingInterval: 300000, // 5 minutes
                alertThresholds: {
                    moisture: { min: 20, max: 80 },
                    temperature: { min: 5, max: 45 }
                },
                calibrationInterval: 86400000 // 24 hours
            },
            weather_station: {
                samplingInterval: 60000, // 1 minute
                alertThresholds: {
                    temperature: { min: -10, max: 50 },
                    humidity: { min: 10, max: 100 },
                    windSpeed: { min: 0, max: 100 }
                }
            }
        };
        
        return configs[deviceType] || {};
    }

    initializeNetwork() {
        // Initialize network protocols
        this.networkManager = new NetworkManager();
    }

    setupDataStreams() {
        // Setup data stream processing
        setInterval(() => {
            this.processDataStreams();
        }, this.config.dataSyncInterval);
    }

    startDeviceMonitoring() {
        // Start device health monitoring
        setInterval(() => {
            this.checkAllDeviceHealth();
        }, 60000); // Every minute
    }

    initializeDashboard() {
        // Initialize IoT dashboard
        this.dashboard = new IoTDashboard();
    }

    loadDeviceConfigurations() {
        // Load saved device configurations
        console.log('Loading device configurations...');
    }

    // Utility Methods
    generateDeviceId() {
        return 'DEV_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    generateCommandId() {
        return 'CMD_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    generateNetworkId() {
        return 'NET_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    matchesCriteria(sensor, criteria) {
        if (criteria.sensorTypes && !criteria.sensorTypes.includes(sensor.type)) {
            return false;
        }
        
        if (criteria.deviceTypes && !criteria.deviceTypes.includes(sensor.deviceType)) {
            return false;
        }
        
        if (criteria.location && sensor.location) {
            const distance = this.calculateDistance(criteria.location, sensor.location);
            if (distance > (criteria.radius || 1000)) {
                return false;
            }
        }
        
        return true;
    }

    calculateDistance(point1, point2) {
        if (!point1 || !point2) return 0;
        
        const lat1 = point1.x || point1.lat || 0;
        const lon1 = point1.y || point1.lng || 0;
        const lat2 = point2.x || point2.lat || 0;
        const lon2 = point2.y || point2.lng || 0;
        
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    getSensorThresholds(sensorType, deviceType) {
        // Return threshold values for sensor types
        const thresholds = {
            soil_moisture: { min: 30, max: 80 },
            temperature: { min: 5, max: 40 },
            humidity: { min: 40, max: 90 },
            ph: { min: 6.0, max: 8.0 }
        };
        
        return thresholds[sensorType];
    }

    getDefaultSamplingRate(sensorType) {
        const rates = {
            soil_moisture: 300000, // 5 minutes
            temperature: 60000, // 1 minute
            humidity: 60000, // 1 minute
            ph: 1800000, // 30 minutes
            camera: 3600000 // 1 hour
        };
        
        return rates[sensorType] || 300000;
    }

    getSensorAccuracy(sensorType) {
        const accuracies = {
            soil_moisture: '±2%',
            temperature: '±0.1°C',
            humidity: '±2%',
            ph: '±0.1',
            camera: 'high'
        };
        
        return accuracies[sensorType] || 'medium';
    }

    getPreviousReading(deviceId, sensorType) {
        const streamId = `${deviceId}_${sensorType}`;
        const stream = this.dataStreams.get(streamId);
        
        if (stream && stream.readings.length > 1) {
            return stream.readings[stream.readings.length - 2];
        }
        
        return null;
    }

    calculateSummaryStatistics(data) {
        const sensorGroups = {};
        
        data.sensors.forEach(sensor => {
            const key = sensor.sensorType;
            if (!sensorGroups[key]) {
                sensorGroups[key] = [];
            }
            sensorGroups[key].push(sensor.value);
        });

        Object.entries(sensorGroups).forEach(([sensorType, values]) => {
            data.summary.averageValues[sensorType] = values.reduce((sum, val) => sum + val, 0) / values.length;
            data.summary.totalReadings += values.length;
        });
    }

    detectAnomalies(sensors) {
        const anomalies = [];
        
        // Simple anomaly detection based on statistical outliers
        const groups = {};
        sensors.forEach(sensor => {
            if (!groups[sensor.sensorType]) {
                groups[sensor.sensorType] = [];
            }
            groups[sensor.sensorType].push(sensor);
        });

        Object.entries(groups).forEach(([sensorType, sensors]) => {
            if (sensors.length < 3) return;
            
            const values = sensors.map(s => s.value);
            const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
            const stdDev = Math.sqrt(values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length);
            
            sensors.forEach(sensor => {
                if (Math.abs(sensor.value - mean) > 2 * stdDev) {
                    anomalies.push({
                        type: 'statistical_outlier',
                        sensorType: sensorType,
                        deviceId: sensor.deviceId,
                        value: sensor.value,
                        expected: mean,
                        deviation: sensor.value - mean,
                        timestamp: sensor.timestamp
                    });
                }
            });
        });

        return anomalies;
    }

    assessDataQuality(sensors) {
        let qualityScore = 0;
        let totalSensors = sensors.length;
        
        if (totalSensors === 0) return 'poor';
        
        // Check for missing readings
        const recentReadings = sensors.filter(s => 
            Date.now() - s.timestamp < 600000 // 10 minutes
        );
        qualityScore += (recentReadings.length / totalSensors) * 0.4;
        
        // Check for sensor consistency
        const sensorGroups = {};
        sensors.forEach(sensor => {
            if (!sensorGroups[sensor.sensorType]) {
                sensorGroups[sensor.sensorType] = [];
            }
            sensorGroups[sensor.sensorType].push(sensor);
        });
        
        let consistentSensors = 0;
        Object.values(sensorGroups).forEach(group => {
            if (group.length > 1) {
                const values = group.map(s => s.value);
                const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
                const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
                if (variance < mean * 0.1) { // Less than 10% variance
                    consistentSensors++;
                }
            }
        });
        
        qualityScore += (consistentSensors / Object.keys(sensorGroups).length) * 0.6;
        
        if (qualityScore >= 0.8) return 'excellent';
        if (qualityScore >= 0.6) return 'good';
        if (qualityScore >= 0.4) return 'fair';
        return 'poor';
    }

    // Public API methods
    getDevices() {
        return Array.from(this.devices.values());
    }

    getDevice(deviceId) {
        return this.devices.get(deviceId);
    }

    getDeviceHealth(deviceId) {
        return this.deviceHealth.get(deviceId);
    }

    getActiveConnections() {
        return Array.from(this.activeConnections.values());
    }

    getDataStreams() {
        return Array.from(this.dataStreams.values());
    }

    getAlerts() {
        return this.alerts.getActiveAlerts();
    }

    async exportDeviceData(deviceId, format = 'json') {
        const device = this.devices.get(deviceId);
        if (!device) {
            throw new Error('Device not found');
        }

        const data = {
            device: device,
            health: this.deviceHealth.get(deviceId),
            readings: this.getDeviceReadings(deviceId),
            commands: this.getDeviceCommandHistory(deviceId),
            configuration: device.configuration
        };

        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(data);
        }

        return data;
    }

    getDeviceReadings(deviceId) {
        const deviceStreams = Array.from(this.dataStreams.values())
            .filter(stream => stream.deviceId === deviceId);
        
        return deviceStreams.flatMap(stream => stream.readings);
    }

    getDeviceCommandHistory(deviceId) {
        // Return command history for device
        return [];
    }

    convertToCSV(data) {
        // Convert data to CSV format
        return 'device_id,name,type,status\n' + 
               `${data.device.id},${data.device.name},${data.device.type},${data.device.status}`;
    }
}

// Supporting Classes
class DeviceController {
    constructor(device) {
        this.device = device;
        this.connection = null;
        this.status = 'disconnected';
    }

    async initialize() {
        // Initialize device controller
        console.log(`Initializing controller for device: ${this.device.name}`);
    }

    async connect() {
        // Connect to device
        this.connection = {
            id: 'conn_' + Date.now(),
            protocol: this.device.connection.protocol,
            status: 'connected'
        };
        this.status = 'connected';
        return this.connection;
    }

    async disconnect() {
        // Disconnect from device
        this.connection = null;
        this.status = 'disconnected';
    }

    async sendCommand(commandData) {
        // Send command to device
        console.log(`Sending command to ${this.device.name}:`, commandData.command);
        return { success: true, result: 'Command executed' };
    }

    async readSensor(sensorType) {
        // Read sensor value
        return {
            value: Math.random() * 100,
            unit: this.getSensorUnit(sensorType),
            timestamp: Date.now(),
            quality: 'good'
        };
    }

    async updateFirmware(firmware) {
        // Update device firmware
        console.log(`Updating firmware for ${this.device.name}`);
        return { success: true, progress: 100 };
    }

    async configure(config) {
        // Configure device
        console.log(`Configuring ${this.device.name}:`, config);
        return { success: true };
    }

    getSensorUnit(sensorType) {
        const units = {
            soil_moisture: '%',
            temperature: '°C',
            humidity: '%',
            ph: 'pH',
            wind_speed: 'km/h',
            precipitation: 'mm'
        };
        return units[sensorType] || 'units';
    }
}

class FirmwareManager {
    async downloadFirmware(firmwareData) {
        // Download firmware from remote source
        return { data: 'firmware_binary_data', version: firmwareData.version };
    }

    async verifyFirmware(firmware) {
        // Verify firmware integrity
        return true;
    }

    async backupCurrentFirmware(deviceId) {
        // Backup current firmware
        console.log(`Backing up firmware for device ${deviceId}`);
    }

    async rollbackFirmware(deviceId) {
        // Rollback to previous firmware
        console.log(`Rolling back firmware for device ${deviceId}`);
    }
}

class NetworkManager {
    // Manages network protocols and connectivity
}

class IoTDashboard {
    addDevice(device) {
        console.log('Device added to dashboard:', device.name);
    }

    updateDeviceHealth(deviceId, health) {
        console.log(`Updated health for device ${deviceId}`);
    }

    updateSensorReading(deviceId, sensorType, reading) {
        console.log(`Updated sensor reading: ${deviceId}:${sensorType}`);
    }
}

class AlertSystem {
    addAlert(alert) {
        console.log('IoT Alert:', alert.type, alert.message);
    }

    getActiveAlerts() {
        return [];
    }
}

class SensorNetworkManager {
    // Manages sensor network topology and data aggregation
}

class DataStreamProcessor {
    // Processes and analyzes sensor data streams
}

// Export for global use
window.AdvancedIoTManager = AdvancedIoTManager;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.iotManager) {
        window.iotManager = new AdvancedIoTManager();
    }
});