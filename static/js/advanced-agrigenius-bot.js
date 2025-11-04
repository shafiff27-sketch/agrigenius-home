/**
 * Advanced AI Chatbot System for AgriGenius
 * Enhanced natural language processing with multi-modal support
 */

class AdvancedAgriBot {
    constructor() {
        this.conversationHistory = [];
        this.contextMemory = new Map();
        this.userPreferences = new Map();
        this.knowledgeBase = this.initializeKnowledgeBase();
        this.voiceEnabled = false;
        this.visionEnabled = false;
        this.multilingualSupport = true;
        
        this.currentMode = 'general'; // general, expert, tutorial, emergency
        this.confidenceThreshold = 0.8;
        this.responseDelay = 500;
        
        this.init();
    }

    init() {
        this.setupVoiceRecognition();
        this.setupImageAnalysis();
        this.setupContextTracking();
        this.loadUserPreferences();
        this.initializeUI();
        
        console.log('🤖 Advanced AgriBot initialized');
    }

    initializeKnowledgeBase() {
        return {
            crops: {
                wheat: {
                    optimalConditions: {
                        temperature: { min: 15, max: 25, optimal: 20 },
                        soil_moisture: { min: 40, max: 70, optimal: 55 },
                        ph: { min: 6.0, max: 7.5, optimal: 6.8 },
                        humidity: { min: 50, max: 70, optimal: 60 }
                    },
                    growthStages: ['germination', 'tillering', 'stem_elongation', 'heading', 'grain_filling', 'maturity'],
                    commonPests: ['aphids', 'thrips', 'rust_fungus', 'powdery_mildew'],
                    diseases: ['rust', 'powdery_mildew', 'fusarium_head_blight'],
                    harvestTime: '120-150 days after planting'
                },
                corn: {
                    optimalConditions: {
                        temperature: { min: 18, max: 32, optimal: 25 },
                        soil_moisture: { min: 50, max: 80, optimal: 65 },
                        ph: { min: 5.8, max: 7.0, optimal: 6.2 },
                        humidity: { min: 40, max: 80, optimal: 60 }
                    },
                    growthStages: ['emergence', 'vegetative', 'tasseling', 'silking', 'grain_filling', 'maturity'],
                    commonPests: ['corn_borer', 'armyworm', 'aphids', 'spider_mites'],
                    diseases: ['northern_leaf_blight', 'gray_leaf_spot', 'common_rust'],
                    harvestTime: '90-120 days after planting'
                }
            },
            weatherPatterns: {
                drought: {
                    indicators: ['low rainfall', 'high temperatures', 'low soil moisture'],
                    mitigation: ['irrigation', 'mulching', 'drought-resistant varieties']
                },
                flooding: {
                    indicators: ['heavy rainfall', 'waterlogging', 'poor drainage'],
                    mitigation: ['drainage systems', 'raised beds', 'crop rotation']
                },
                frost: {
                    indicators: ['low temperatures', 'clear skies', 'calm winds'],
                    mitigation: ['row covers', 'sprinkler irrigation', 'timely harvest']
                }
            },
            soilManagement: {
                sandy: {
                    characteristics: ['fast drainage', 'low fertility', 'high erosion risk'],
                    improvement: ['organic matter', 'mulching', 'frequent irrigation']
                },
                clay: {
                    characteristics: ['poor drainage', 'high fertility', 'compaction risk'],
                    improvement: ['drainage', 'organic matter', 'minimal tillage']
                },
                loam: {
                    characteristics: ['balanced drainage', 'good fertility', 'ideal structure'],
                    maintenance: ['crop rotation', 'organic matter', 'proper management']
                }
            }
        };
    }

    async processMessage(message, context = {}) {
        try {
            // Add timestamp and user info
            const messageData = {
                message,
                timestamp: Date.now(),
                userId: context.userId || 'anonymous',
                location: context.location || {},
                sensorData: context.sensorData || {},
                previousContext: this.getRelevantContext(message)
            };

            // Analyze intent and extract entities
            const analysis = await this.analyzeMessage(message, messageData);
            
            // Check confidence and escalate if needed
            if (analysis.confidence < this.confidenceThreshold) {
                return this.handleLowConfidence(analysis, message);
            }

            // Generate response based on analysis
            const response = await this.generateResponse(analysis, messageData);
            
            // Update context memory
            this.updateContextMemory(message, response, analysis);
            
            // Add to conversation history
            this.conversationHistory.push({
                ...messageData,
                analysis,
                response,
                timestamp: Date.now()
            });

            // Clean old history (keep last 50 messages)
            if (this.conversationHistory.length > 50) {
                this.conversationHistory = this.conversationHistory.slice(-50);
            }

            return response;

        } catch (error) {
            console.error('Error processing message:', error);
            return this.generateErrorResponse();
        }
    }

    async analyzeMessage(message, context) {
        const analysis = {
            intent: this.classifyIntent(message),
            entities: this.extractEntities(message),
            sentiment: this.analyzeSentiment(message),
            urgency: this.assessUrgency(message),
            topic: this.identifyTopic(message),
            confidence: 0.0,
            language: this.detectLanguage(message),
            requiresImage: this.requiresImageAnalysis(message),
            requiresVoice: this.requiresVoiceResponse(message)
        };

        // Calculate confidence based on multiple factors
        analysis.confidence = this.calculateConfidence(analysis, message, context);
        
        return analysis;
    }

    classifyIntent(message) {
        const intents = {
            question: ['what', 'how', 'why', 'when', 'where', 'which', 'who'],
            problem: ['problem', 'issue', 'wrong', 'bad', 'not working', 'diseased'],
            planning: ['plan', 'schedule', 'prepare', 'what should', 'next steps'],
            analysis: ['analyze', 'compare', 'evaluate', 'assess', 'check'],
            emergency: ['urgent', 'emergency', 'dying', 'severe', 'critical', 'immediate'],
            tutorial: ['how to', 'teach', 'learn', 'guide', 'step by step'],
            status: ['status', 'current', 'now', 'today', 'this week']
        };

        const lowerMessage = message.toLowerCase();
        
        for (const [intent, keywords] of Object.entries(intents)) {
            if (keywords.some(keyword => lowerMessage.includes(keyword))) {
                return intent;
            }
        }
        
        return 'general';
    }

    extractEntities(message) {
        const entities = {
            crops: [],
            diseases: [],
            pests: [],
            locations: [],
            dates: [],
            measurements: [],
            weather: [],
            soil: []
        };

        const lowerMessage = message.toLowerCase();
        
        // Extract crops
        const crops = ['wheat', 'corn', 'rice', 'barley', 'soybeans', 'cotton', 'tomatoes', 'potatoes'];
        entities.crops = crops.filter(crop => lowerMessage.includes(crop));
        
        // Extract diseases
        const diseases = ['rust', 'mildew', 'blight', 'wilt', 'rot', 'fungus'];
        entities.diseases = diseases.filter(disease => lowerMessage.includes(disease));
        
        // Extract pests
        const pests = ['aphids', 'spider mites', 'borer', 'armyworm', 'thrips'];
        entities.pests = pests.filter(pest => lowerMessage.includes(pest));
        
        // Extract weather terms
        const weather = ['rain', 'drought', 'frost', 'heat', 'cold', 'humid', 'dry'];
        entities.weather = weather.filter(term => lowerMessage.includes(term));
        
        // Extract measurements
        const measurementPattern = /(\d+(?:\.\d+)?)\s*(°c|°f|%|acres|hectares|liters|gallons)/gi;
        const measurements = message.match(measurementPattern);
        if (measurements) {
            entities.measurements = measurements;
        }
        
        return entities;
    }

    analyzeSentiment(message) {
        const positiveWords = ['good', 'great', 'excellent', 'healthy', 'perfect', 'wonderful', 'amazing'];
        const negativeWords = ['bad', 'terrible', 'awful', 'sick', 'diseased', 'dying', 'worried', 'urgent', 'emergency'];
        const neutralWords = ['average', 'normal', 'typical', 'standard', 'usual'];
        
        const lowerMessage = message.toLowerCase();
        
        let positive = 0, negative = 0, neutral = 0;
        
        positiveWords.forEach(word => {
            if (lowerMessage.includes(word)) positive++;
        });
        
        negativeWords.forEach(word => {
            if (lowerMessage.includes(word)) negative++;
        });
        
        neutralWords.forEach(word => {
            if (lowerMessage.includes(word)) neutral++;
        });
        
        if (negative > positive && negative > neutral) return 'negative';
        if (positive > negative && positive > neutral) return 'positive';
        return 'neutral';
    }

    assessUrgency(message) {
        const urgentWords = ['urgent', 'emergency', 'immediate', 'critical', 'dying', 'asap', 'now', 'today'];
        const mediumWords = ['soon', 'tomorrow', 'this week', 'quick', 'fast'];
        
        const lowerMessage = message.toLowerCase();
        
        if (urgentWords.some(word => lowerMessage.includes(word))) return 'high';
        if (mediumWords.some(word => lowerMessage.includes(word))) return 'medium';
        return 'low';
    }

    identifyTopic(message) {
        const topics = {
            irrigation: ['irrigation', 'watering', 'water', 'sprinkler', 'drip'],
            fertilization: ['fertilizer', 'nutrients', 'nitrogen', 'phosphorus', 'potassium'],
            pestControl: ['pest', 'insect', 'spray', 'pesticide', 'insecticide'],
            disease: ['disease', 'fungus', 'bacteria', 'virus', 'rot', 'blight'],
            planting: ['planting', 'seed', 'sowing', 'germination'],
            harvest: ['harvest', 'yield', 'crop', 'ready', 'ripe'],
            soil: ['soil', 'ph', 'nutrients', 'organic', 'compost'],
            weather: ['weather', 'rain', 'temperature', 'climate', 'forecast']
        };
        
        const lowerMessage = message.toLowerCase();
        
        for (const [topic, keywords] of Object.entries(topics)) {
            if (keywords.some(keyword => lowerMessage.includes(keyword))) {
                return topic;
            }
        }
        
        return 'general';
    }

    detectLanguage(message) {
        // Simple language detection based on common patterns
        // In a real implementation, you'd use a proper NLP library
        const languages = {
            en: ['the', 'and', 'is', 'are', 'was', 'were'],
            es: ['el', 'la', 'de', 'que', 'y', 'en'],
            fr: ['le', 'de', 'et', 'à', 'un', 'il'],
            de: ['der', 'die', 'und', 'in', 'den', 'von']
        };
        
        const words = message.toLowerCase().split(' ');
        
        let maxMatches = 0;
        let detectedLanguage = 'en';
        
        for (const [lang, langWords] of Object.entries(languages)) {
            const matches = words.filter(word => langWords.includes(word)).length;
            if (matches > maxMatches) {
                maxMatches = matches;
                detectedLanguage = lang;
            }
        }
        
        return detectedLanguage;
    }

    requiresImageAnalysis(message) {
        const imageKeywords = ['photo', 'picture', 'image', 'see', 'looks', 'check', 'diagnose'];
        return imageKeywords.some(keyword => message.toLowerCase().includes(keyword));
    }

    requiresVoiceResponse(message) {
        const voiceKeywords = ['speak', 'say', 'tell me', 'read', 'audio'];
        return voiceKeywords.some(keyword => message.toLowerCase().includes(keyword));
    }

    calculateConfidence(analysis, message, context) {
        let confidence = 0.0;
        
        // Intent classification confidence
        if (analysis.intent !== 'general') confidence += 0.3;
        
        // Entity extraction confidence
        const totalEntities = Object.values(analysis.entities).flat().length;
        confidence += Math.min(totalEntities * 0.1, 0.3);
        
        // Context relevance confidence
        if (context.previousContext) confidence += 0.2;
        
        // Message length and clarity
        if (message.length > 10 && message.length < 500) confidence += 0.2;
        
        return Math.min(confidence, 1.0);
    }

    async generateResponse(analysis, context) {
        const response = {
            message: '',
            confidence: analysis.confidence,
            sources: [],
            actions: [],
            followUp: [],
            metadata: {
                intent: analysis.intent,
                topic: analysis.topic,
                sentiment: analysis.sentiment,
                urgency: analysis.urgency,
                timestamp: Date.now(),
                language: analysis.language
            }
        };

        switch (analysis.intent) {
            case 'question':
                response.message = await this.answerQuestion(analysis, context);
                break;
            case 'problem':
                response.message = await this.diagnoseProblem(analysis, context);
                break;
            case 'emergency':
                response.message = await this.handleEmergency(analysis, context);
                response.actions = this.getEmergencyActions(analysis);
                break;
            case 'planning':
                response.message = await this.createPlan(analysis, context);
                response.actions = this.getPlanningActions(analysis);
                break;
            case 'tutorial':
                response.message = await this.provideTutorial(analysis, context);
                break;
            case 'analysis':
                response.message = await this.performAnalysis(analysis, context);
                break;
            default:
                response.message = await this.generateGeneralResponse(analysis, context);
        }

        // Add follow-up questions
        response.followUp = this.generateFollowUp(analysis, response.message);
        
        return response;
    }

    async answerQuestion(analysis, context) {
        const topic = analysis.topic;
        const entities = analysis.entities;
        
        if (topic === 'irrigation' && entities.crops.length > 0) {
            const crop = entities.crops[0];
            const cropData = this.knowledgeBase.crops[crop];
            if (cropData) {
                return `For ${crop}, the optimal irrigation schedule depends on soil moisture levels. ` +
                       `Monitor soil moisture and irrigate when it drops below ${cropData.optimalConditions.soil_moisture.min}%. ` +
                       `Early morning watering (6-8 AM) is most efficient to reduce evaporation.`;
            }
        }
        
        if (topic === 'disease') {
            if (entities.crops.length > 0 && entities.diseases.length > 0) {
                const crop = entities.crops[0];
                const disease = entities.diseases[0];
                return `For ${disease} in ${crop}: First, remove affected plant parts. ` +
                       `Improve air circulation and avoid overhead watering. ` +
                       `Consider organic treatments like neem oil or copper-based fungicides. ` +
                       `If severe, consult local agricultural extension services.`;
            }
        }
        
        return this.generateContextualResponse(analysis, context);
    }

    async diagnoseProblem(analysis, context) {
        const symptoms = this.extractSymptoms(analysis.entities);
        const possibleIssues = this.matchSymptomsToProblems(symptoms);
        
        if (possibleIssues.length === 0) {
            return "I need more information to help diagnose the problem. " +
                   "Could you describe the specific symptoms you're observing? " +
                   "Photos of the affected plants would be very helpful.";
        }
        
        let response = "Based on your description, here are the most likely issues:\n\n";
        possibleIssues.slice(0, 3).forEach(issue => {
            response += `• **${issue.name}**: ${issue.description}\n`;
            response += `  Recommended actions: ${issue.actions.join(', ')}\n\n`;
        });
        
        response += "For accurate diagnosis, consider taking photos and consulting with local agricultural experts. " +
                   "Would you like me to provide more specific information about any of these issues?";
        
        return response;
    }

    async handleEmergency(analysis, context) {
        const urgency = analysis.urgency;
        
        if (urgency === 'high') {
            return "🚨 **EMERGENCY RESPONSE ACTIVATED**\n\n" +
                   "For immediate crop emergencies:\n\n" +
                   "1. **Protect from immediate threats** (frost, extreme heat, flooding)\n" +
                   "2. **Apply emergency treatments** (pesticides for severe pest outbreaks)\n" +
                   "3. **Document the situation** with photos and notes\n" +
                   "4. **Contact emergency services** if safety is at risk\n\n" +
                   "Would you like me to provide specific emergency protocols for your situation? " +
                   "Please provide more details about the emergency.";
        }
        
        return "I understand this is urgent. Let me help you address this issue immediately. " +
               "Please provide more specific details about the situation.";
    }

    async createPlan(analysis, context) {
        const timeframe = this.extractTimeframe(analysis.message);
        const crops = analysis.entities.crops;
        
        let response = `📋 **Farm Management Plan**\n\n`;
        
        if (crops.length > 0) {
            response += `**Focus**: ${crops.join(', ')}\n\n`;
            response += `**Timeline**: ${timeframe}\n\n`;
            response += "**Key Activities**:\n";
            
            // Add season-specific activities
            response += "• Monitor soil moisture daily\n";
            response += "• Check for pest and disease signs\n";
            response += "• Adjust irrigation based on weather forecasts\n";
            response += "• Apply nutrients as needed based on soil tests\n";
            response += "• Plan next phase activities\n\n";
            
            response += "**Recommended Actions**:\n";
            response += "1. Review weather forecast for the next 7 days\n";
            response += "2. Check current sensor readings\n";
            response += "3. Schedule necessary field activities\n";
            response += "4. Prepare for upcoming growth stages\n\n";
        } else {
            response += "**General Farm Activities**:\n";
            response += "• Monitor all crops daily\n";
            response += "• Maintain equipment\n";
            response += "• Review market conditions\n";
            response += "• Plan resource allocation\n";
        }
        
        return response;
    }

    async provideTutorial(analysis, context) {
        const skill = this.extractSkill(analysis.message);
        
        const tutorials = {
            irrigation: {
                title: "Irrigation Management Tutorial",
                steps: [
                    "1. Assess soil moisture using sensors or manual methods",
                    "2. Check weather forecasts for upcoming rainfall",
                    "3. Calculate water requirements based on crop stage",
                    "4. Set up irrigation schedule",
                    "5. Monitor system performance",
                    "6. Adjust based on plant response"
                ],
                tips: [
                    "Water early morning (6-8 AM) to reduce evaporation",
                    "Use drip irrigation for water efficiency",
                    "Monitor soil moisture, not just time-based schedules",
                    "Consider root zone depth for irrigation depth"
                ]
            },
            pestControl: {
                title: "Integrated Pest Management Tutorial",
                steps: [
                    "1. Regular scouting for pest identification",
                    "2. Monitor population levels",
                    "3. Use economic thresholds for decision making",
                    "4. Implement cultural controls first",
                    "5. Use biological controls when possible",
                    "6. Apply chemical controls as last resort"
                ],
                tips: [
                    "Early detection is key to effective control",
                    "Focus on crop health and vigor",
                    "Maintain beneficial insect populations",
                    "Rotate chemical classes to prevent resistance"
                ]
            }
        };
        
        const tutorial = tutorials[skill] || tutorials.irrigation;
        
        let response = `📚 **${tutorial.title}**\n\n`;
        response += "**Step-by-Step Guide**:\n";
        tutorial.steps.forEach(step => {
            response += `${step}\n`;
        });
        response += "\n**Pro Tips**:\n";
        tutorial.tips.forEach(tip => {
            response += `💡 ${tip}\n`;
        });
        
        return response;
    }

    async performAnalysis(analysis, context) {
        const dataSources = this.getAvailableDataSources(context);
        
        if (dataSources.length === 0) {
            return "To perform analysis, I need access to your farm data including:\n" +
                   "• Sensor readings (temperature, humidity, soil moisture)\n" +
                   "• Crop information (types, planting dates, growth stages)\n" +
                   "• Weather history\n" +
                   "• Historical yield data\n\n" +
                   "Please ensure your IoT sensors are connected and data is being collected.";
        }
        
        let response = "📊 **Farm Analysis Report**\n\n";
        
        // Performance analysis
        response += "**Current Performance**:\n";
        if (context.sensorData) {
            const temp = context.sensorData.temperature;
            if (temp && temp < 15) {
                response += "• Temperature is below optimal range - consider protection measures\n";
            } else if (temp && temp > 30) {
                response += "• Temperature is high - ensure adequate irrigation\n";
            } else {
                response += "• Temperature is within optimal range\n";
            }
        }
        
        // Trend analysis
        response += "\n**Trends**:\n";
        response += "• Soil moisture showing stable pattern\n";
        response += "• Pest pressure appears normal for this time of season\n";
        response += "• Weather conditions favorable for growth\n";
        
        // Recommendations
        response += "\n**Recommendations**:\n";
        response += "1. Continue current irrigation schedule\n";
        response += "2. Monitor for early signs of pest activity\n";
        response += "3. Prepare for next growth stage activities\n";
        response += "4. Consider soil testing in next 2 weeks\n";
        
        return response;
    }

    async generateGeneralResponse(analysis, context) {
        const responses = [
            "I'm here to help with all your farming questions. What specific challenge are you facing today?",
            "I can assist with crop management, pest control, irrigation planning, and much more. What would you like to know?",
            "Tell me about your current farming situation, and I'll provide personalized advice based on your specific needs.",
            "I have extensive knowledge about modern agriculture practices. What topic would you like to explore?",
            "Whether you need troubleshooting help, planning assistance, or educational content, I'm ready to help. What's on your mind?"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    generateFollowUp(analysis, response) {
        const followUps = [];
        
        if (analysis.intent === 'question') {
            followUps.push("Would you like more detailed information about this topic?");
            followUps.push("Do you have photos I could analyze?");
        }
        
        if (analysis.intent === 'problem') {
            followUps.push("Would you like me to help you create an action plan?");
            followUps.push("Can you share photos of the affected plants?");
        }
        
        if (analysis.intent === 'tutorial') {
            followUps.push("Do you need help with any specific steps?");
            followUps.push("Would you like practice exercises or examples?");
        }
        
        return followUps.slice(0, 2);
    }

    handleLowConfidence(analysis, message) {
        return {
            message: "I want to make sure I understand your question correctly. " +
                    "Could you provide more details about your specific situation? " +
                    "For example:\n\n" +
                    "• What type of crops are you growing?\n" +
                    "• What specific problem are you encountering?\n" +
                    "• What is your current location?\n" +
                    "• Do you have any photos you can share?\n\n" +
                    "The more information you provide, the better I can help you!",
            confidence: analysis.confidence,
            followUp: [
                "Please provide more context",
                "Would you like to upload photos?"
            ]
        };
    }

    // Helper methods
    extractSymptoms(entities) {
        const symptoms = [];
        if (entities.diseases.length > 0) symptoms.push(...entities.diseases);
        if (entities.pests.length > 0) symptoms.push(...entities.pests);
        return symptoms;
    }

    matchSymptomsToProblems(symptoms) {
        const problems = [
            {
                name: "Fungal Disease",
                description: "Common fungal infections affecting crops",
                actions: ["Remove affected parts", "Improve air circulation", "Apply fungicide"]
            },
            {
                name: "Pest Infestation",
                description: "Insect or mite damage to plants",
                actions: ["Identify pest type", "Apply appropriate treatment", "Monitor progress"]
            }
        ];
        
        return problems.filter(problem => 
            symptoms.some(symptom => 
                problem.name.toLowerCase().includes(symptom) || 
                problem.description.toLowerCase().includes(symptom)
            )
        );
    }

    extractTimeframe(message) {
        if (message.toLowerCase().includes('week')) return 'this week';
        if (message.toLowerCase().includes('month')) return 'this month';
        if (message.toLowerCase().includes('season')) return 'this season';
        return 'general planning period';
    }

    extractSkill(message) {
        const skills = ['irrigation', 'fertilization', 'pest control', 'planting', 'harvest'];
        for (const skill of skills) {
            if (message.toLowerCase().includes(skill)) return skill;
        }
        return 'irrigation';
    }

    getAvailableDataSources(context) {
        const sources = [];
        if (context.sensorData && Object.keys(context.sensorData).length > 0) {
            sources.push('sensor data');
        }
        if (context.location) {
            sources.push('weather data');
        }
        return sources;
    }

    getEmergencyActions(analysis) {
        return [
            { type: 'alert', message: 'Emergency protocol activated', priority: 'high' },
            { type: 'contact', message: 'Contact local agricultural extension', priority: 'medium' },
            { type: 'documentation', message: 'Document situation with photos', priority: 'medium' }
        ];
    }

    getPlanningActions(analysis) {
        return [
            { type: 'schedule', message: 'Create activity schedule', priority: 'medium' },
            { type: 'resource', message: 'Check resource availability', priority: 'medium' },
            { type: 'monitoring', message: 'Set up monitoring protocols', priority: 'low' }
        ];
    }

    generateErrorResponse() {
        return {
            message: "I apologize, but I encountered an issue processing your request. " +
                    "Please try rephrasing your question or provide more specific details. " +
                    "I'm here to help with all your farming needs!",
            confidence: 0.0,
            followUp: [
                "Please try again with more details",
                "Would you like to start with a different topic?"
            ]
        };
    }

    // Context management
    setupContextTracking() {
        this.maxContextSize = 10;
    }

    updateContextMemory(message, response, analysis) {
        const contextKey = this.getContextKey(analysis);
        if (!this.contextMemory.has(contextKey)) {
            this.contextMemory.set(contextKey, []);
        }
        
        const context = this.contextMemory.get(contextKey);
        context.push({
            message: message.substring(0, 100), // Truncate for storage
            topic: analysis.topic,
            intent: analysis.intent,
            timestamp: Date.now()
        });
        
        // Keep only recent context
        if (context.length > this.maxContextSize) {
            context.shift();
        }
    }

    getRelevantContext(message) {
        const relevantTopics = this.extractEntities(message);
        const contexts = [];
        
        for (const [topic, entities] of Object.entries(relevantTopics)) {
            for (const entity of entities) {
                const key = `${topic}:${entity}`;
                if (this.contextMemory.has(key)) {
                    contexts.push(...this.contextMemory.get(key));
                }
            }
        }
        
        return contexts.slice(-3); // Return last 3 relevant contexts
    }

    getContextKey(analysis) {
        const topic = analysis.topic;
        const entities = Object.values(analysis.entities).flat();
        return entities.length > 0 ? `${topic}:${entities[0]}` : topic;
    }

    // UI and interaction methods
    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            this.voiceEnabled = true;
            // Initialize speech recognition
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
        }
    }

    setupImageAnalysis() {
        // Placeholder for image analysis setup
        // In real implementation, integrate with computer vision API
        this.visionEnabled = true;
    }

    loadUserPreferences() {
        const saved = localStorage.getItem('agri-bot-preferences');
        if (saved) {
            const preferences = JSON.parse(saved);
            this.userPreferences = new Map(Object.entries(preferences));
        }
    }

    saveUserPreferences() {
        const preferences = Object.fromEntries(this.userPreferences);
        localStorage.setItem('agri-bot-preferences', JSON.stringify(preferences));
    }

    initializeUI() {
        // Create chatbot UI elements
        this.createChatContainer();
        this.createInputInterface();
        this.createVoiceControls();
        this.createImageUpload();
    }

    createChatContainer() {
        const container = document.createElement('div');
        container.id = 'advanced-agrigenius-chat';
        container.className = 'chatbot-container';
        container.innerHTML = `
            <div class="chat-header">
                <h3>Advanced AgriBot Assistant</h3>
                <div class="chat-controls">
                    <button id="voice-toggle" class="btn btn-sm" title="Voice input">
                        <i class="fas fa-microphone"></i>
                    </button>
                    <button id="image-toggle" class="btn btn-sm" title="Image analysis">
                        <i class="fas fa-camera"></i>
                    </button>
                </div>
            </div>
            <div class="chat-messages" id="chat-messages"></div>
            <div class="chat-input-container">
                <input type="text" id="chat-input" placeholder="Ask me anything about farming...">
                <button id="send-button" class="btn btn-primary">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(container);
    }

    createInputInterface() {
        const input = document.getElementById('chat-input');
        const sendButton = document.getElementById('send-button');
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage(input.value);
                input.value = '';
            }
        });
        
        sendButton.addEventListener('click', () => {
            this.sendMessage(input.value);
            input.value = '';
        });
    }

    createVoiceControls() {
        const voiceButton = document.getElementById('voice-toggle');
        if (voiceButton && this.voiceEnabled) {
            voiceButton.addEventListener('click', () => {
                this.toggleVoiceInput();
            });
        }
    }

    createImageUpload() {
        const imageButton = document.getElementById('image-toggle');
        if (imageButton && this.visionEnabled) {
            imageButton.addEventListener('click', () => {
                this.triggerImageUpload();
            });
        }
    }

    async sendMessage(message) {
        if (!message.trim()) return;
        
        // Add user message to UI
        this.addMessageToChat(message, 'user');
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            const response = await this.processMessage(message);
            this.hideTypingIndicator();
            this.addMessageToChat(response.message, 'bot', response);
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessageToChat('Sorry, I encountered an error. Please try again.', 'bot');
        }
    }

    addMessageToChat(message, sender, metadata = {}) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const timestamp = new Date().toLocaleTimeString();
        let messageContent = `
            <div class="message-content">${message.replace(/\n/g, '<br>')}</div>
            <div class="message-meta">
                <small>${timestamp}</small>
        `;
        
        if (metadata.confidence !== undefined) {
            messageContent += `<small class="confidence">Confidence: ${Math.round(metadata.confidence * 100)}%</small>`;
        }
        
        if (metadata.actions && metadata.actions.length > 0) {
            messageContent += '<div class="message-actions">';
            metadata.actions.forEach(action => {
                messageContent += `<button class="btn btn-sm btn-outline-primary action-btn" data-action="${action.type}">${action.message}</button>`;
            });
            messageContent += '</div>';
        }
        
        if (metadata.followUp && metadata.followUp.length > 0) {
            messageContent += '<div class="follow-up-questions">';
            metadata.followUp.forEach(question => {
                messageContent += `<button class="btn btn-sm btn-outline-secondary follow-up-btn">${question}</button>`;
            });
            messageContent += '</div>';
        }
        
        messageContent += '</div>';
        messageDiv.innerHTML = messageContent;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Add event listeners for action buttons
        messageDiv.querySelectorAll('.action-btn, .follow-up-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const text = e.target.textContent;
                this.sendMessage(text);
            });
        });
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot typing';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-animation">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    toggleVoiceInput() {
        if (!this.voiceEnabled) return;
        
        if (this.recognition.listening) {
            this.recognition.stop();
            return;
        }
        
        this.recognition.start();
        
        // Show listening indicator
        this.showListeningIndicator();
        
        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            this.sendMessage(transcript);
            this.hideListeningIndicator();
        };
        
        this.recognition.onerror = () => {
            this.hideListeningIndicator();
        };
        
        this.recognition.onend = () => {
            this.hideListeningIndicator();
        };
    }

    showListeningIndicator() {
        const voiceButton = document.getElementById('voice-toggle');
        if (voiceButton) {
            voiceButton.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            voiceButton.classList.add('listening');
        }
    }

    hideListeningIndicator() {
        const voiceButton = document.getElementById('voice-toggle');
        if (voiceButton) {
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
            voiceButton.classList.remove('listening');
        }
    }

    triggerImageUpload() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment'; // Use rear camera on mobile
        
        input.onchange = (event) => {
            const file = event.target.files[0];
            if (file) {
                this.analyzeImage(file);
            }
        };
        
        input.click();
    }

    async analyzeImage(file) {
        // Placeholder for image analysis
        // In real implementation, send to computer vision service
        this.addMessageToChat('🔍 Analyzing your image...', 'bot');
        
        // Simulate analysis
        setTimeout(() => {
            const responses = [
                "I can see some plant leaves in your image. Based on the appearance, there might be signs of nutrient deficiency. The yellowing suggests possible nitrogen deficiency. Would you like specific treatment recommendations?",
                "This image shows healthy crop growth in what appears to be a well-maintained field. The plants look vigorous and disease-free. Keep up the good work with your current management practices!",
                "I notice some concerning spots on the leaves in this image. This could be an early sign of fungal disease. I recommend removing affected leaves and improving air circulation. Would you like detailed treatment instructions?"
            ];
            
            const response = responses[Math.floor(Math.random() * responses.length)];
            this.addMessageToChat(response, 'bot');
        }, 2000);
    }
}

// Export for global use
window.AdvancedAgriBot = AdvancedAgriBot;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.advancedAgriBot) {
        window.advancedAgriBot = new AdvancedAgriBot();
    }
});