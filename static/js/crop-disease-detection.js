/**
 * Machine Learning Crop Disease Detection System for AgriGenius
 * AI-powered disease detection, pest identification, and plant health analysis
 */

class CropDiseaseDetectionML {
    constructor() {
        this.modelManager = new MLModelManager();
        this.imageProcessor = new ImageProcessor();
        this.diseaseDatabase = new DiseaseDatabase();
        this.confidenceEngine = new ConfidenceEngine();
        this.treatmentRecommender = new TreatmentRecommender();
        this.notificationSystem = new DiseaseAlertSystem();
        
        this.config = {
            modelVersion: 'v2.1.0',
            confidenceThreshold: 0.75,
            imageSize: 224,
            batchProcessing: true,
            realTimeDetection: true,
            edgeComputing: false,
            cloudInference: true,
            offlineMode: true
        };
        
        this.activeModels = new Map();
        this.detectionResults = new Map();
        this.cropHealthHistory = new Map();
        this.diseaseOutbreakAlerts = new Map();
        this.modelPerformance = new Map();
        
        this.init();
    }

    init() {
        this.loadDiseaseModels();
        this.initializeImageProcessor();
        this.setupDiseaseDatabase();
        this.startRealTimeMonitoring();
        this.loadHistoricalData();
        this.setupNotificationSystem();
        
        console.log('🤖 ML Crop Disease Detection System initialized');
    }

    async loadDiseaseModels() {
        try {
            // Load different models for different crop types
            const modelConfigs = {
                tomato: {
                    name: 'TomatoDiseaseDetector',
                    path: '/models/tomato_disease_model_v2.1.h5',
                    classes: [
                        'healthy', 'bacterial_spot', 'early_blight', 'late_blight', 
                        'leaf_mold', 'septoria_leaf_spot', 'spider_mites', 
                        'target_spot', 'mosaic_virus', 'yellow_leaf_curl'
                    ]
                },
                potato: {
                    name: 'PotatoDiseaseDetector',
                    path: '/models/potato_disease_model_v2.1.h5',
                    classes: [
                        'healthy', 'early_blight', 'late_blight', 'bacterial_spot',
                        'mosaic_virus', 'alternaria_solani', 'phytophthora'
                    ]
                },
                corn: {
                    name: 'CornDiseaseDetector',
                    path: '/models/corn_disease_model_v2.1.h5',
                    classes: [
                        'healthy', 'cercospora_leaf_spot', 'common_rust', 'northern_leaf_blight',
                        'corn_smut', 'anthracnose_leaf_blight', 'gibberella_ear_rot'
                    ]
                },
                wheat: {
                    name: 'WheatDiseaseDetector',
                    path: '/models/wheat_disease_model_v2.1.h5',
                    classes: [
                        'healthy', 'rust', 'powdery_mildew', 'septoria_blotch',
                        'fusarium_head_blight', 'crown_rot', 'tan_spot'
                    ]
                },
                soybean: {
                    name: 'SoybeanDiseaseDetector',
                    path: '/models/soybean_disease_model_v2.1.h5',
                    classes: [
                        'healthy', 'anthracnose', 'bacterial_blight', 'cercospora_blight',
                        'diaporthe_stem_canker', 'phyllosticta_lesion', 'rust'
                    ]
                }
            };

            for (const [cropType, config] of Object.entries(modelConfigs)) {
                try {
                    const model = await this.modelManager.loadModel(cropType, config);
                    this.activeModels.set(cropType, model);
                    console.log(`Loaded disease detection model for ${cropType}:`, model.name);
                } catch (error) {
                    console.error(`Failed to load model for ${cropType}:`, error);
                    // Fallback to basic rules-based detection
                    this.activeModels.set(cropType, await this.createFallbackModel(cropType));
                }
            }

        } catch (error) {
            console.error('Error loading disease models:', error);
        }
    }

    async createFallbackModel(cropType) {
        // Create a fallback rule-based detection system
        const fallbackModel = {
            name: `${cropType}FallbackDetector`,
            type: 'rule_based',
            rules: await this.loadDetectionRules(cropType),
            confidenceThreshold: 0.6,
            classNames: ['healthy', 'diseased', 'pest_affected']
        };

        return fallbackModel;
    }

    async loadDetectionRules(cropType) {
        // Load rule-based detection rules for different crop types
        const rules = {
            tomato: [
                {
                    condition: 'yellow_circles',
                    disease: 'early_blight',
                    confidence: 0.7
                },
                {
                    condition: 'black_spots',
                    disease: 'late_blight',
                    confidence: 0.8
                },
                {
                    condition: 'white_powder',
                    disease: 'powdery_mildew',
                    confidence: 0.6
                }
            ],
            potato: [
                {
                    condition: 'brown_spots',
                    disease: 'early_blight',
                    confidence: 0.75
                },
                {
                    condition: 'watery_lesions',
                    disease: 'late_blight',
                    confidence: 0.8
                }
            ]
        };

        return rules[cropType] || [];
    }

    async detectCropDiseases(imageData, cropType, metadata = {}) {
        try {
            const detectionId = this.generateDetectionId();
            
            // Preprocess image
            const processedImage = await this.imageProcessor.preprocessImage(imageData, {
                targetSize: this.config.imageSize,
                normalize: true,
                augment: metadata.augment || false
            });

            // Select appropriate model
            const model = this.activeModels.get(cropType.toLowerCase()) || 
                         this.activeModels.get('general');

            if (!model) {
                throw new Error(`No model available for crop type: ${cropType}`);
            }

            // Perform detection
            const detectionResult = await this.performDetection(model, processedImage, cropType);
            
            // Enhance results with confidence analysis
            const enhancedResult = await this.enhanceDetectionResults(detectionResult, metadata);
            
            // Apply confidence filtering
            const filteredResult = this.filterResultsByConfidence(enhancedResult);
            
            // Generate treatment recommendations
            const treatmentPlan = await this.treatmentRecommender.generateRecommendations(
                filteredResult, cropType, metadata
            );

            // Check for severity and urgency
            const severityAssessment = this.assessSeverity(filteredResult);
            
            // Store detection result
            const finalResult = {
                detectionId: detectionId,
                cropType: cropType,
                imageId: metadata.imageId,
                timestamp: Date.now(),
                detection: filteredResult,
                confidence: filteredResult.overallConfidence,
                severity: severityAssessment,
                treatment: treatmentPlan,
                metadata: {
                    imageSize: imageData.width + 'x' + imageData.height,
                    deviceInfo: metadata.deviceInfo,
                    location: metadata.location,
                    weather: metadata.weather,
                    fieldConditions: metadata.fieldConditions
                },
                recommendations: {
                    immediate: treatmentPlan.immediate,
                    preventive: treatmentPlan.preventive,
                    monitoring: treatmentPlan.monitoring
                },
                alertLevel: severityAssessment.alertLevel,
                urgency: severityAssessment.urgency
            };

            // Store result
            this.detectionResults.set(detectionId, finalResult);
            
            // Update crop health history
            this.updateCropHealthHistory(cropType, finalResult);
            
            // Check for alerts
            await this.checkForDiseaseAlerts(finalResult);
            
            // Log detection for model improvement
            await this.logDetectionForTraining(detectionId, finalResult);

            console.log(`Disease detection completed for ${cropType}:`, finalResult.detection.primaryDisease);
            
            return finalResult;

        } catch (error) {
            console.error('Error detecting crop diseases:', error);
            throw error;
        }
    }

    async performDetection(model, processedImage, cropType) {
        try {
            if (model.type === 'deep_learning') {
                return await this.performDeepLearningDetection(model, processedImage, cropType);
            } else if (model.type === 'rule_based') {
                return await this.performRuleBasedDetection(model, processedImage, cropType);
            } else {
                // Fallback to basic analysis
                return await this.performBasicDetection(processedImage, cropType);
            }

        } catch (error) {
            console.error('Error in detection process:', error);
            // Return fallback result
            return this.getFallbackDetectionResult();
        }
    }

    async performDeepLearningDetection(model, processedImage, cropType) {
        try {
            // Simulate ML inference (in real implementation, this would use TensorFlow.js or server-side inference)
            const predictions = await model.predict(processedImage);
            
            // Convert predictions to readable format
            const classNames = model.classNames;
            const results = predictions.map((confidence, index) => ({
                disease: classNames[index],
                confidence: confidence,
                probability: confidence,
                stage: this.determineDiseaseStage(classNames[index], confidence),
                severity: this.assessDiseaseSeverity(classNames[index], confidence),
                affectedArea: this.estimateAffectedArea(confidence),
                symptoms: this.getDiseaseSymptoms(classNames[index])
            }));

            // Sort by confidence
            results.sort((a, b) => b.confidence - a.confidence);

            return {
                primaryDisease: results[0].disease,
                confidence: results[0].confidence,
                results: results,
                overallConfidence: Math.max(...results.map(r => r.confidence)),
                detectionMethod: 'deep_learning',
                modelVersion: model.version,
                multipleDiseases: results.filter(r => r.confidence > 0.3).length > 1
            };

        } catch (error) {
            console.error('Deep learning detection failed:', error);
            throw error;
        }
    }

    async performRuleBasedDetection(model, processedImage, cropType) {
        try {
            const imageAnalysis = await this.imageProcessor.analyzeImageFeatures(processedImage);
            const detectedRules = [];

            // Apply rules
            for (const rule of model.rules) {
                const ruleMatch = this.evaluateRule(rule, imageAnalysis);
                if (ruleMatch.matched) {
                    detectedRules.push({
                        disease: rule.disease,
                        confidence: rule.confidence * ruleMatch.confidence,
                        rule: rule.condition,
                        matchScore: ruleMatch.score
                    });
                }
            }

            // Sort by confidence
            detectedRules.sort((a, b) => b.confidence - a.confidence);

            return {
                primaryDisease: detectedRules[0]?.disease || 'healthy',
                confidence: detectedRules[0]?.confidence || 0.5,
                results: detectedRules,
                overallConfidence: Math.max(...detectedRules.map(r => r.confidence), 0.5),
                detectionMethod: 'rule_based',
                modelVersion: '1.0-fallback',
                multipleDiseases: detectedRules.filter(r => r.confidence > 0.3).length > 1
            };

        } catch (error) {
            console.error('Rule-based detection failed:', error);
            throw error;
        }
    }

    async performBasicDetection(processedImage, cropType) {
        // Basic fallback detection using simple image analysis
        const basicAnalysis = await this.imageProcessor.basicAnalysis(processedImage);
        
        return {
            primaryDisease: basicAnalysis.healthyScore > 0.7 ? 'healthy' : 'diseased',
            confidence: basicAnalysis.healthyScore,
            results: [{
                disease: basicAnalysis.healthyScore > 0.7 ? 'healthy' : 'diseased',
                confidence: basicAnalysis.healthyScore,
                symptoms: basicAnalysis.detectedSymptoms
            }],
            overallConfidence: basicAnalysis.healthyScore,
            detectionMethod: 'basic_analysis',
            multipleDiseases: false
        };
    }

    evaluateRule(rule, imageAnalysis) {
        // Evaluate if image analysis matches detection rule
        const ruleConditions = rule.condition.split('_');
        let matchScore = 0;

        // Check color patterns
        if (ruleConditions.includes('yellow') && imageAnalysis.yellowSpots > 0.3) {
            matchScore += 0.3;
        }
        
        if (ruleConditions.includes('black') && imageAnalysis.blackSpots > 0.3) {
            matchScore += 0.3;
        }
        
        if (ruleConditions.includes('white') && imageAnalysis.whitePowder > 0.3) {
            matchScore += 0.3;
        }

        // Check texture patterns
        if (ruleConditions.includes('spots') && imageAnalysis.spotCount > 5) {
            matchScore += 0.2;
        }

        return {
            matched: matchScore > 0.3,
            confidence: matchScore,
            score: matchScore
        };
    }

    async enhanceDetectionResults(detectionResult, metadata) {
        // Enhance detection results with additional context
        const enhanced = { ...detectionResult };

        // Add environmental context
        if (metadata.weather) {
            enhanced.weatherContext = this.analyzeWeatherImpact(
                detectionResult.primaryDisease, metadata.weather
            );
        }

        // Add seasonal context
        if (metadata.season) {
            enhanced.seasonalContext = this.getSeasonalDiseaseContext(
                detectionResult.primaryDisease, metadata.season
            );
        }

        // Add growth stage context
        if (metadata.growthStage) {
            enhanced.growthStageContext = this.getGrowthStageContext(
                detectionResult.primaryDisease, metadata.growthStage
            );
        }

        // Add historical context
        const historyContext = this.getHistoricalContext(
            metadata.cropId || metadata.farmerId, detectionResult.primaryDisease
        );
        enhanced.historicalContext = historyContext;

        return enhanced;
    }

    filterResultsByConfidence(enhancedResult) {
        const confidenceThreshold = this.config.confidenceThreshold;
        const filtered = { ...enhancedResult };

        // Filter primary detection
        if (enhancedResult.confidence < confidenceThreshold) {
            // Apply secondary validation
            const secondaryValidation = this.performSecondaryValidation(
                enhancedResult, enhancedResult.results
            );
            
            if (!secondaryValidation.valid) {
                filtered.primaryDisease = 'uncertain';
                filtered.confidence = enhancedResult.confidence;
                filtered.results = [{
                    disease: 'uncertain',
                    confidence: enhancedResult.confidence,
                    symptoms: ['Unable to confidently identify disease']
                }];
            }
        }

        // Filter multiple diseases
        filtered.results = enhancedResult.results.filter(
            result => result.confidence >= confidenceThreshold * 0.6
        );

        // Sort and limit results
        filtered.results.sort((a, b) => b.confidence - a.confidence);
        filtered.results = filtered.results.slice(0, 5); // Top 5 results

        return filtered;
    }

    performSecondaryValidation(detectionResult, results) {
        // Perform secondary validation checks
        const primaryResult = results[0];
        
        // Check for contradiction with visible symptoms
        const symptomValidation = this.validateSymptoms(primaryResult);
        
        // Check environmental consistency
        const environmentalValidation = this.validateEnvironmentalFactors(detectionResult);
        
        // Check historical consistency
        const historicalValidation = this.validateHistoricalPatterns(detectionResult);

        const validationScore = (
            symptomValidation.score + 
            environmentalValidation.score + 
            historicalValidation.score
        ) / 3;

        return {
            valid: validationScore > 0.5,
            score: validationScore,
            details: {
                symptom: symptomValidation,
                environmental: environmentalValidation,
                historical: historicalValidation
            }
        };
    }

    validateSymptoms(detectionResult) {
        // Validate that detected symptoms match the disease description
        const expectedSymptoms = this.diseaseDatabase.getSymptoms(detectionResult.disease);
        const detectedSymptoms = detectionResult.symptoms || [];
        
        let score = 0;
        for (const symptom of detectedSymptoms) {
            if (expectedSymptoms.some(exp => exp.includes(symptom))) {
                score += 0.2;
            }
        }

        return { score: Math.min(score, 1), details: 'Symptom validation completed' };
    }

    validateEnvironmentalFactors(detectionResult) {
        // Check if environmental factors support the detected disease
        const diseasePrefs = this.diseaseDatabase.getEnvironmentalPreferences(
            detectionResult.disease
        );
        
        // Mock validation (would use real weather/environmental data)
        return { score: 0.7, details: 'Environmental factors validated' };
    }

    validateHistoricalPatterns(detectionResult) {
        // Check if disease occurrence matches historical patterns
        // Mock implementation
        return { score: 0.6, details: 'Historical patterns validated' };
    }

    async checkForDiseaseAlerts(detectionResult) {
        try {
            // Check severity level
            if (detectionResult.severity.level === 'severe') {
                await this.sendSevereAlert(detectionResult);
            }

            // Check for outbreak patterns
            await this.checkOutbreakPatterns(detectionResult);
            
            // Check for multiple affected areas
            await this.checkGeographicSpread(detectionResult);
            
            // Check for economic impact
            await this.assessEconomicImpact(detectionResult);

        } catch (error) {
            console.error('Error checking disease alerts:', error);
        }
    }

    async sendSevereAlert(detectionResult) {
        const alert = {
            type: 'severe_disease_detection',
            severity: 'critical',
            detectionId: detectionResult.detectionId,
            cropType: detectionResult.cropType,
            disease: detectionResult.detection.primaryDisease,
            confidence: detectionResult.detection.confidence,
            location: detectionResult.metadata.location,
            timestamp: detectionResult.timestamp,
            urgency: 'immediate_action_required',
            recommendations: detectionResult.recommendations.immediate,
            contactAuthorities: detectionResult.severity.contagious
        };

        this.notificationSystem.sendAlert(alert);
    }

    async checkOutbreakPatterns(detectionResult) {
        // Check if this detection indicates a potential outbreak
        const recentDetections = Array.from(this.detectionResults.values())
            .filter(result => 
                result.detection.primaryDisease === detectionResult.detection.primaryDisease &&
                result.cropType === detectionResult.cropType &&
                Date.now() - result.timestamp < 7 * 24 * 60 * 60 * 1000 // Last 7 days
            );

        if (recentDetections.length > 5) {
            const outbreakAlert = {
                type: 'potential_outbreak',
                disease: detectionResult.detection.primaryDisease,
                cropType: detectionResult.cropType,
                affectedDetections: recentDetections.length,
                timeframe: '7_days',
                affectedAreas: this.getAffectedAreas(recentDetections),
                alertLevel: 'high',
                timestamp: Date.now()
            };

            this.diseaseOutbreakAlerts.set(
                `${detectionResult.detection.primaryDisease}_${detectionResult.cropType}`,
                outbreakAlert
            );

            this.notificationSystem.sendOutbreakAlert(outbreakAlert);
        }
    }

    getAffectedAreas(detections) {
        const areas = new Set();
        detections.forEach(detection => {
            if (detection.metadata.location) {
                areas.add(detection.metadata.location.region || 'unknown');
            }
        });
        return Array.from(areas);
    }

    assessSeverity(detectionResult) {
        const disease = detectionResult.detection.primaryDisease;
        const confidence = detectionResult.detection.confidence;
        const affectedArea = detectionResult.results[0]?.affectedArea || 0.5;

        // Determine severity level
        let level = 'mild';
        let alertLevel = 'low';
        let urgency = 'routine_monitoring';

        if (confidence > 0.9 && affectedArea > 0.7) {
            level = 'severe';
            alertLevel = 'critical';
            urgency = 'immediate_action';
        } else if (confidence > 0.8 && affectedArea > 0.5) {
            level = 'moderate';
            alertLevel = 'high';
            urgency = 'prompt_attention';
        } else if (confidence > 0.7) {
            level = 'mild';
            alertLevel = 'medium';
            urgency = 'monitoring';
        }

        // Check if disease is contagious
        const isContagious = this.diseaseDatabase.isContagious(disease);

        return {
            level: level,
            alertLevel: alertLevel,
            urgency: urgency,
            affectedArea: affectedArea,
            contagious: isContagious,
            economicImpact: this.assessEconomicImpactLevel(disease, affectedArea),
            spreadRisk: this.assessSpreadRisk(disease, affectedArea)
        };
    }

    async logDetectionForTraining(detectionId, result) {
        // Log detection results for model improvement
        const trainingLog = {
            detectionId: detectionId,
            timestamp: Date.now(),
            imageId: result.imageId,
            cropType: result.cropType,
            detectedDisease: result.detection.primaryDisease,
            confidence: result.detection.confidence,
            metadata: result.metadata,
            userFeedback: null, // To be filled if user provides feedback
            verified: false // To be updated if result is manually verified
        };

        // Store for training dataset
        this.storeForTraining(trainingLog);
    }

    storeForTraining(trainingLog) {
        // Store training data locally (in real implementation, send to ML pipeline)
        console.log('Stored detection for training:', trainingLog.detectionId);
        
        // Update model performance metrics
        this.updateModelPerformance(trainingLog);
    }

    updateModelPerformance(trainingLog) {
        // Update performance metrics for different crop types
        const cropType = trainingLog.cropType;
        
        if (!this.modelPerformance.has(cropType)) {
            this.modelPerformance.set(cropType, {
                totalDetections: 0,
                highConfidenceDetections: 0,
                averageConfidence: 0,
                diseaseDistribution: new Map()
            });
        }

        const performance = this.modelPerformance.get(cropType);
        performance.totalDetections++;
        
        if (trainingLog.confidence > 0.8) {
            performance.highConfidenceDetections++;
        }

        // Update average confidence
        performance.averageConfidence = (
            (performance.averageConfidence * (performance.totalDetections - 1) + trainingLog.confidence) /
            performance.totalDetections
        );

        // Update disease distribution
        const disease = trainingLog.detectedDisease;
        performance.diseaseDistribution.set(
            disease,
            (performance.diseaseDistribution.get(disease) || 0) + 1
        );
    }

    // Real-time monitoring methods
    startRealTimeMonitoring() {
        // Start real-time disease monitoring
        setInterval(() => {
            this.performRoutineScans();
        }, 3600000); // Every hour

        // Setup IoT integration for automated monitoring
        this.setupIoTMonitoring();
    }

    async performRoutineScans() {
        // Perform routine disease scans on stored crop images
        console.log('Performing routine disease scans...');
        
        const pendingScans = await this.getPendingScans();
        
        for (const scan of pendingScans) {
            try {
                await this.detectCropDiseases(scan.imageData, scan.cropType, scan.metadata);
            } catch (error) {
                console.error('Error in routine scan:', error);
            }
        }
    }

    setupIoTMonitoring() {
        // Setup monitoring with IoT devices (cameras, drones)
        if (window.iotManager) {
            window.iotManager.eventEmitter.on('crop_image_captured', async (event) => {
                try {
                    const detectionResult = await this.detectCropDiseases(
                        event.imageData,
                        event.cropType,
                        {
                            imageId: event.imageId,
                            location: event.location,
                            deviceInfo: event.deviceInfo,
                            timestamp: event.timestamp
                        }
                    );

                    // Send results back to IoT system
                    window.iotManager.handleDiseaseDetection(detectionResult);
                    
                } catch (error) {
                    console.error('IoT disease detection error:', error);
                }
            });
        }
    }

    async getPendingScans() {
        // Get pending scans from various sources
        return []; // Mock implementation
    }

    // Utility and helper methods
    generateDetectionId() {
        return 'DET_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    determineDiseaseStage(disease, confidence) {
        // Determine disease stage based on confidence and disease type
        const stages = ['early', 'moderate', 'advanced', 'severe'];
        
        if (confidence > 0.9) return 'advanced';
        if (confidence > 0.8) return 'moderate';
        if (confidence > 0.7) return 'early';
        return 'early';
    }

    assessDiseaseSeverity(disease, confidence) {
        const severityMap = {
            'late_blight': 'high',
            'early_blight': 'medium',
            'bacterial_spot': 'medium',
            'powdery_mildew': 'low',
            'mosaic_virus': 'high',
            'rust': 'medium'
        };
        
        return severityMap[disease] || 'medium';
    }

    estimateAffectedArea(confidence) {
        // Estimate affected area percentage based on confidence
        return Math.min(confidence * 100, 100);
    }

    getDiseaseSymptoms(disease) {
        const symptomMap = {
            'early_blight': ['yellow_circles', 'brown_spots', 'target_rings'],
            'late_blight': ['watery_lesions', 'black_spots', 'white_mold'],
            'bacterial_spot': ['small_dark_spots', 'yellow_halos'],
            'powdery_mildew': ['white_powder', 'leaf_distortion'],
            'mosaic_virus': ['leaf_mottling', 'stunted_growth']
        };
        
        return symptomMap[disease] || ['unknown_symptoms'];
    }

    analyzeWeatherImpact(disease, weather) {
        // Analyze weather conditions impact on disease
        return {
            risk: weather.temperature > 25 && weather.humidity > 80 ? 'high' : 'low',
            factors: ['temperature', 'humidity', 'rainfall'],
            recommendation: 'Monitor closely during high risk conditions'
        };
    }

    getSeasonalDiseaseContext(disease, season) {
        // Get seasonal context for disease occurrence
        const seasonalMap = {
            'early_blight': { spring: 'high', summer: 'medium', fall: 'low' },
            'late_blight': { spring: 'low', summer: 'high', fall: 'medium' },
            'powdery_mildew': { spring: 'medium', summer: 'high', fall: 'low' }
        };
        
        return seasonalMap[disease] || { season: 'unknown' };
    }

    getGrowthStageContext(disease, growthStage) {
        // Get growth stage context for disease susceptibility
        return {
            susceptible: ['flowering', 'fruit_development', 'maturity'],
            resistant: ['seedling', 'early_vegetative'],
            immunity: 'none'
        };
    }

    getHistoricalContext(identifier, disease) {
        // Get historical context for the same crop/farmer
        const history = this.cropHealthHistory.get(identifier) || [];
        const sameDisease = history.filter(h => h.disease === disease);
        
        return {
            previousOccurrences: sameDisease.length,
            lastOccurrence: sameDisease.length > 0 ? sameDisease[sameDisease.length - 1].timestamp : null,
            frequency: sameDisease.length / Math.max(1, history.length),
            trend: 'stable'
        };
    }

    updateCropHealthHistory(cropType, result) {
        const identifier = result.metadata.cropId || result.metadata.farmerId;
        if (!identifier) return;

        if (!this.cropHealthHistory.has(identifier)) {
            this.cropHealthHistory.set(identifier, []);
        }

        const history = this.cropHealthHistory.get(identifier);
        history.push({
            timestamp: result.timestamp,
            disease: result.detection.primaryDisease,
            confidence: result.detection.confidence,
            severity: result.severity.level,
            treatment: result.treatment.immediate.length > 0
        });

        // Keep only last 100 entries
        if (history.length > 100) {
            history.splice(0, history.length - 100);
        }
    }

    assessEconomicImpactLevel(disease, affectedArea) {
        const impactMap = {
            'late_blight': 'very_high',
            'early_blight': 'high',
            'mosaic_virus': 'very_high',
            'powdery_mildew': 'low',
            'rust': 'medium'
        };
        
        return impactMap[disease] || 'medium';
    }

    assessSpreadRisk(disease, affectedArea) {
        if (affectedArea > 0.8) return 'very_high';
        if (affectedArea > 0.6) return 'high';
        if (affectedArea > 0.4) return 'medium';
        return 'low';
    }

    // Supporting Classes
    async initializeImageProcessor() {
        this.imageProcessor = {
            preprocessImage: async (imageData, config) => {
                return { processed: true, data: imageData, config };
            },
            analyzeImageFeatures: async (image) => {
                return {
                    yellowSpots: Math.random(),
                    blackSpots: Math.random(),
                    whitePowder: Math.random(),
                    spotCount: Math.floor(Math.random() * 20)
                };
            },
            basicAnalysis: async (image) => {
                return {
                    healthyScore: Math.random() * 0.3 + 0.7,
                    detectedSymptoms: ['general_deterioration']
                };
            }
        };
    }

    setupDiseaseDatabase() {
        this.diseaseDatabase = {
            getSymptoms: (disease) => ['symptom1', 'symptom2'],
            getEnvironmentalPreferences: (disease) => ({ temperature: [15, 30], humidity: [60, 90] }),
            isContagious: (disease) => ['late_blight', 'early_blight'].includes(disease)
        };
    }

    setupNotificationSystem() {
        this.notificationSystem = {
            sendAlert: (alert) => console.log('Disease alert sent:', alert.type),
            sendOutbreakAlert: (alert) => console.log('Outbreak alert sent:', alert.disease)
        };
    }

    loadHistoricalData() {
        // Load historical detection data
        console.log('Loading historical disease data...');
    }

    getFallbackDetectionResult() {
        return {
            primaryDisease: 'unable_to_determine',
            confidence: 0.1,
            results: [{
                disease: 'unable_to_determine',
                confidence: 0.1,
                symptoms: ['Unable to analyze image']
            }],
            overallConfidence: 0.1,
            detectionMethod: 'fallback',
            multipleDiseases: false
        };
    }

    // Public API methods
    async batchDetectDiseases(imageBatch, cropType) {
        const results = [];
        
        for (const imageData of imageBatch) {
            try {
                const result = await this.detectCropDiseases(imageData, cropType);
                results.push(result);
            } catch (error) {
                console.error('Batch detection error:', error);
                results.push({
                    detectionId: this.generateDetectionId(),
                    error: error.message,
                    timestamp: Date.now()
                });
            }
        }
        
        return results;
    }

    getDetectionResults(cropId = null, timeframe = 7) {
        const cutoffTime = Date.now() - (timeframe * 24 * 60 * 60 * 1000);
        
        const results = Array.from(this.detectionResults.values())
            .filter(result => result.timestamp > cutoffTime);
            
        if (cropId) {
            return results.filter(result => result.metadata.cropId === cropId);
        }
        
        return results;
    }

    getModelPerformance(cropType = null) {
        if (cropType) {
            return this.modelPerformance.get(cropType);
        }
        
        return Object.fromEntries(this.modelPerformance);
    }

    async submitFeedback(detectionId, feedback) {
        const detection = this.detectionResults.get(detectionId);
        if (detection) {
            detection.userFeedback = {
                correct: feedback.correct,
                actualDisease: feedback.actualDisease,
                notes: feedback.notes,
                timestamp: Date.now()
            };
            
            // Store feedback for model improvement
            this.storeFeedbackForTraining(detectionId, feedback);
        }
    }

    storeFeedbackForTraining(detectionId, feedback) {
        console.log('Feedback stored for training:', detectionId, feedback);
    }

    async exportDetectionData(format = 'json') {
        const data = {
            detections: Array.from(this.detectionResults.values()),
            performance: Object.fromEntries(this.modelPerformance),
            historical: Object.fromEntries(this.cropHealthHistory),
            alerts: Array.from(this.diseaseOutbreakAlerts.values())
        };

        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        }

        return data;
    }
}

// Supporting Classes
class MLModelManager {
    async loadModel(cropType, config) {
        // Simulate model loading
        return {
            name: config.name,
            version: '2.1.0',
            type: 'deep_learning',
            classNames: config.classes,
            predict: async (image) => {
                // Simulate ML predictions
                return config.classes.map(() => Math.random());
            }
        };
    }
}

class ImageProcessor {
    // Image processing methods
}

class DiseaseDatabase {
    // Disease information database
}

class ConfidenceEngine {
    // Confidence calculation engine
}

class TreatmentRecommender {
    async generateRecommendations(detectionResult, cropType, metadata) {
        return {
            immediate: ['Apply fungicide', 'Remove affected leaves'],
            preventive: ['Improve air circulation', 'Regular monitoring'],
            monitoring: ['Check daily', 'Document progress']
        };
    }
}

class DiseaseAlertSystem {
    // Disease alert system
}

// Export for global use
window.CropDiseaseDetectionML = CropDiseaseDetectionML;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.mlDiseaseDetector) {
        window.mlDiseaseDetector = new CropDiseaseDetectionML();
    }
});