/**
 * AgriGenius AI Plant Disease Detection Module
 * Advanced image-based disease identification system
 */

class PlantDiseaseDetector {
    constructor() {
        this.model = null;
        this.isModelLoaded = false;
        this.supportedFormats = ['jpg', 'jpeg', 'png', 'webp'];
        this.maxFileSize = 10 * 1024 * 1024; // 10MB
        this.confidenceThreshold = 0.7;
        this.init();
    }

    async init() {
        await this.loadModel();
        this.setupUI();
        this.setupEventListeners();
        console.log('🌱 Plant Disease Detection System Initialized');
    }

    async loadModel() {
        try {
            // In a real implementation, this would load a TensorFlow.js model
            // For demonstration, we'll simulate model loading
            console.log('Loading AI model for plant disease detection...');
            
            // Simulate model loading delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Mock model object
            this.model = {
                predict: this.mockPredict.bind(this),
                classes: [
                    'Healthy',
                    'Late Blight',
                    'Early Blight', 
                    'Leaf Spot',
                    'Powdery Mildew',
                    'Rust',
                    'Bacterial Spot',
                    'Mosaic Virus',
                    'Yellow Leaf Curl',
                    'Septoria Leaf Spot'
                ]
            };
            
            this.isModelLoaded = true;
            console.log('✅ AI model loaded successfully');
            
        } catch (error) {
            console.error('Failed to load AI model:', error);
            this.showError('Failed to load disease detection model');
        }
    }

    setupUI() {
        // Create detection interface
        this.createDetectionInterface();
        
        // Create results display
        this.createResultsInterface();
        
        // Create history interface
        this.createHistoryInterface();
    }

    createDetectionInterface() {
        const detectorHTML = `
            <div id="plant-disease-detector" class="detector-container">
                <div class="detector-header">
                    <h3>
                        <i class="fas fa-microscope me-2"></i>
                        AI Plant Disease Detection
                    </h3>
                    <p class="text-muted">
                        Upload a photo of your plant for instant disease diagnosis
                    </p>
                </div>
                
                <div class="upload-area" id="uploadArea">
                    <div class="upload-content">
                        <i class="fas fa-camera upload-icon"></i>
                        <h4>Upload Plant Image</h4>
                        <p>Drag & drop or click to select an image</p>
                        <small class="text-muted">
                            Supported: JPG, PNG, WEBP (Max 10MB)
                        </small>
                    </div>
                    <input type="file" 
                           id="imageInput" 
                           accept="image/*" 
                           style="display: none;">
                </div>
                
                <div class="detection-options mt-4">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label for="plantType" class="form-label">Plant Type</label>
                            <select class="form-select" id="plantType">
                                <option value="">Select plant type</option>
                                <option value="tomato">Tomato</option>
                                <option value="potato">Potato</option>
                                <option value="pepper">Bell Pepper</option>
                                <option value="cucumber">Cucumber</option>
                                <option value="lettuce">Lettuce</option>
                                <option value="corn">Corn</option>
                                <option value="wheat">Wheat</option>
                                <option value="rice">Rice</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label for="affectedPart" class="form-label">Affected Plant Part</label>
                            <select class="form-select" id="affectedPart">
                                <option value="">Select affected part</option>
                                <option value="leaves">Leaves</option>
                                <option value="stems">Stems</option>
                                <option value="fruits">Fruits</option>
                                <option value="roots">Roots</option>
                                <option value="flowers">Flowers</option>
                                <option value="whole-plant">Whole Plant</option>
                            </select>
                        </div>
                    </div>
                </div>
                
                <div class="analysis-controls mt-4">
                    <button class="btn btn-primary" id="analyzeButton" disabled>
                        <i class="fas fa-search me-2"></i>
                        Analyze Image
                    </button>
                    <button class="btn btn-outline-secondary ms-2" id="clearButton">
                        <i class="fas fa-times me-2"></i>
                        Clear
                    </button>
                </div>
                
                <div class="upload-progress mt-3" id="uploadProgress" style="display: none;">
                    <div class="progress">
                        <div class="progress-bar" role="progressbar"></div>
                    </div>
                    <small class="text-muted mt-1">Analyzing image...</small>
                </div>
            </div>
        `;
        
        // Add to page
        const container = document.getElementById('main-content') || document.body;
        const detectorDiv = document.createElement('div');
        detectorDiv.innerHTML = detectorHTML;
        container.appendChild(detectorDiv);
    }

    createResultsInterface() {
        const resultsHTML = `
            <div id="detection-results" class="results-container mt-4" style="display: none;">
                <div class="results-header">
                    <h4>
                        <i class="fas fa-chart-pie me-2"></i>
                        Detection Results
                    </h4>
                </div>
                
                <div class="results-content">
                    <div class="row g-4">
                        <div class="col-md-6">
                            <div class="image-preview">
                                <img id="previewImage" class="img-fluid rounded" alt="Uploaded plant image">
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="diagnosis-results">
                                <div class="primary-diagnosis">
                                    <h5 id="primaryDiagnosis">Primary Diagnosis</h5>
                                    <div class="confidence-score">
                                        <div class="score-display">
                                            <span id="confidenceValue">0%</span>
                                            <small class="text-muted">Confidence</small>
                                        </div>
                                        <div class="progress confidence-bar">
                                            <div class="progress-bar" id="confidenceBar"></div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="all-possibilities mt-4">
                                    <h6>Other Possibilities</h6>
                                    <div id="alternativeResults" class="alternative-list">
                                        <!-- Alternative results will be populated here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="treatment-recommendations mt-4">
                        <h5>
                            <i class="fas fa-medkit me-2"></i>
                            Treatment Recommendations
                        </h5>
                        <div id="treatmentContent">
                            <!-- Treatment recommendations will be populated here -->
                        </div>
                    </div>
                    
                    <div class="prevention-tips mt-4">
                        <h5>
                            <i class="fas fa-shield-alt me-2"></i>
                            Prevention Tips
                        </h5>
                        <div id="preventionContent">
                            <!-- Prevention tips will be populated here -->
                        </div>
                    </div>
                    
                    <div class="action-buttons mt-4">
                        <button class="btn btn-success" id="saveResults">
                            <i class="fas fa-save me-2"></i>
                            Save Results
                        </button>
                        <button class="btn btn-info ms-2" id="shareResults">
                            <i class="fas fa-share me-2"></i>
                            Share
                        </button>
                        <button class="btn btn-outline-primary ms-2" id="getExpertAdvice">
                            <i class="fas fa-user-md me-2"></i>
                            Get Expert Advice
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Add to page
        const detectorDiv = document.getElementById('plant-disease-detector');
        detectorDiv.insertAdjacentHTML('afterend', resultsHTML);
    }

    createHistoryInterface() {
        const historyHTML = `
            <div id="detection-history" class="history-container mt-5">
                <div class="history-header">
                    <h4>
                        <i class="fas fa-history me-2"></i>
                        Detection History
                    </h4>
                    <button class="btn btn-sm btn-outline-danger" id="clearHistory">
                        <i class="fas fa-trash me-1"></i>
                        Clear History
                    </button>
                </div>
                <div id="historyList" class="history-list">
                    <!-- History items will be populated here -->
                </div>
            </div>
        `;
        
        // Add to page
        const resultsDiv = document.getElementById('detection-results');
        resultsDiv.insertAdjacentHTML('afterend', historyHTML);
    }

    setupEventListeners() {
        // File upload
        const uploadArea = document.getElementById('uploadArea');
        const imageInput = document.getElementById('imageInput');
        
        uploadArea.addEventListener('click', () => imageInput.click());
        uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        imageInput.addEventListener('change', this.handleFileSelect.bind(this));
        
        // Analysis controls
        document.getElementById('analyzeButton').addEventListener('click', this.analyzeImage.bind(this));
        document.getElementById('clearButton').addEventListener('click', this.clearAnalysis.bind(this));
        
        // Results actions
        document.getElementById('saveResults').addEventListener('click', this.saveResults.bind(this));
        document.getElementById('shareResults').addEventListener('click', this.shareResults.bind(this));
        document.getElementById('getExpertAdvice').addEventListener('click', this.getExpertAdvice.bind(this));
        
        // History controls
        document.getElementById('clearHistory').addEventListener('click', this.clearHistory.bind(this));
        
        // Plant type and affected part change listeners
        document.getElementById('plantType').addEventListener('change', this.updateAnalysisOptions.bind(this));
        document.getElementById('affectedPart').addEventListener('change', this.updateAnalysisOptions.bind(this));
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.add('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('uploadArea').classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    processFile(file) {
        // Validate file
        if (!this.validateFile(file)) {
            return;
        }
        
        this.selectedFile = file;
        this.displayImagePreview(file);
        document.getElementById('analyzeButton').disabled = false;
        
        this.showNotification('Image ready for analysis', 'success');
    }

    validateFile(file) {
        // Check file size
        if (file.size > this.maxFileSize) {
            this.showError(`File too large. Maximum size is ${this.maxFileSize / (1024 * 1024)}MB`);
            return false;
        }
        
        // Check file type
        const extension = file.name.split('.').pop().toLowerCase();
        if (!this.supportedFormats.includes(extension)) {
            this.showError(`Unsupported file format. Supported formats: ${this.supportedFormats.join(', ')}`);
            return false;
        }
        
        return true;
    }

    displayImagePreview(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('previewImage').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    async analyzeImage() {
        if (!this.selectedFile) {
            this.showError('Please select an image first');
            return;
        }
        
        if (!this.isModelLoaded) {
            this.showError('AI model not loaded. Please wait and try again.');
            return;
        }
        
        try {
            // Show progress
            this.showProgress();
            
            // Disable analyze button
            document.getElementById('analyzeButton').disabled = true;
            
            // Get user inputs
            const plantType = document.getElementById('plantType').value;
            const affectedPart = document.getElementById('affectedPart').value;
            
            // Simulate analysis time
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Run AI prediction
            const results = await this.runPrediction(plantType, affectedPart);
            
            // Display results
            this.displayResults(results);
            
            // Hide progress
            this.hideProgress();
            
            // Save to history
            this.saveToHistory(results);
            
        } catch (error) {
            console.error('Analysis failed:', error);
            this.showError('Analysis failed. Please try again.');
            this.hideProgress();
        }
    }

    async runPrediction(plantType, affectedPart) {
        // Convert image to tensor (simplified)
        const imageTensor = await this.preprocessImage(this.selectedFile);
        
        // Run prediction
        const predictions = await this.model.predict(imageTensor);
        
        // Process and format results
        return this.processPredictions(predictions, plantType, affectedPart);
    }

    async preprocessImage(file) {
        // In a real implementation, this would:
        // 1. Load the image
        // 2. Resize to model input size (e.g., 224x224)
        // 3. Normalize pixel values
        // 4. Convert to tensor
        // For demo, return a mock tensor
        return new Promise(resolve => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => {
                canvas.width = 224;
                canvas.height = 224;
                ctx.drawImage(img, 0, 0, 224, 224);
                resolve(canvas);
            };
            img.src = URL.createObjectURL(file);
        });
    }

    mockPredict(imageTensor) {
        // Mock prediction with realistic probabilities
        const diseases = [
            { name: 'Late Blight', probability: 0.85 },
            { name: 'Early Blight', probability: 0.12 },
            { name: 'Leaf Spot', probability: 0.02 },
            { name: 'Healthy', probability: 0.01 }
        ];
        
        // Add some randomness
        return diseases.map(d => ({
            ...d,
            probability: Math.max(0.01, Math.min(0.99, d.probability + (Math.random() - 0.5) * 0.1))
        }));
    }

    processPredictions(predictions, plantType, affectedPart) {
        // Sort by probability
        predictions.sort((a, b) => b.probability - a.probability);
        
        // Get top prediction
        const topPrediction = predictions[0];
        
        // Generate treatment recommendations
        const treatment = this.generateTreatment(topPrediction.name, plantType);
        const prevention = this.generatePrevention(topPrediction.name, plantType);
        
        return {
            primaryDiagnosis: topPrediction.name,
            confidence: topPrediction.probability,
            allPredictions: predictions,
            treatment: treatment,
            prevention: prevention,
            plantType: plantType,
            affectedPart: affectedPart,
            timestamp: new Date().toISOString(),
            imagePreview: document.getElementById('previewImage').src
        };
    }

    displayResults(results) {
        // Show results container
        document.getElementById('detection-results').style.display = 'block';
        
        // Update primary diagnosis
        document.getElementById('primaryDiagnosis').textContent = results.primaryDiagnosis;
        
        // Update confidence score
        const confidencePercent = Math.round(results.confidence * 100);
        document.getElementById('confidenceValue').textContent = `${confidencePercent}%`;
        document.getElementById('confidenceBar').style.width = `${confidencePercent}%`;
        
        // Update confidence bar color based on confidence level
        const confidenceBar = document.getElementById('confidenceBar');
        if (confidencePercent >= 80) {
            confidenceBar.className = 'progress-bar bg-success';
        } else if (confidencePercent >= 60) {
            confidenceBar.className = 'progress-bar bg-warning';
        } else {
            confidenceBar.className = 'progress-bar bg-danger';
        }
        
        // Display alternative results
        this.displayAlternativeResults(results.allPredictions.slice(1));
        
        // Display treatment recommendations
        this.displayTreatment(results.treatment);
        
        // Display prevention tips
        this.displayPrevention(results.prevention);
        
        // Scroll to results
        document.getElementById('detection-results').scrollIntoView({ 
            behavior: 'smooth' 
        });
        
        this.showNotification('Analysis completed successfully', 'success');
    }

    displayAlternativeResults(predictions) {
        const container = document.getElementById('alternativeResults');
        container.innerHTML = '';
        
        predictions.forEach(prediction => {
            const probabilityPercent = Math.round(prediction.probability * 100);
            const item = document.createElement('div');
            item.className = 'alternative-item d-flex justify-content-between align-items-center mb-2 p-2 border rounded';
            item.innerHTML = `
                <span>${prediction.name}</span>
                <span class="badge bg-secondary">${probabilityPercent}%</span>
            `;
            container.appendChild(item);
        });
    }

    displayTreatment(treatment) {
        const container = document.getElementById('treatmentContent');
        container.innerHTML = '';
        
        treatment.steps.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = 'treatment-step mb-3';
            stepElement.innerHTML = `
                <div class="d-flex">
                    <span class="step-number badge bg-primary rounded-circle me-3">${index + 1}</span>
                    <div class="step-content">
                        <h6>${step.title}</h6>
                        <p class="mb-2">${step.description}</p>
                        ${step.products ? `
                            <div class="products-recommended">
                                <small class="text-muted">Recommended products:</small>
                                <ul class="list-unstyled">
                                    ${step.products.map(product => `<li><i class="fas fa-check text-success me-1"></i>${product}</li>`).join('')}
                                </ul>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;
            container.appendChild(stepElement);
        });
    }

    displayPrevention(prevention) {
        const container = document.getElementById('preventionContent');
        container.innerHTML = '';
        
        prevention.tips.forEach(tip => {
            const tipElement = document.createElement('div');
            tipElement.className = 'prevention-tip mb-2';
            tipElement.innerHTML = `
                <i class="fas fa-lightbulb text-warning me-2"></i>
                ${tip}
            `;
            container.appendChild(tipElement);
        });
    }

    generateTreatment(disease, plantType) {
        // Mock treatment recommendations based on disease
        const treatments = {
            'Late Blight': {
                steps: [
                    {
                        title: 'Immediate Action',
                        description: 'Remove all infected plant parts and dispose of them away from the garden.',
                        products: ['Copper fungicide', 'Neem oil spray']
                    },
                    {
                        title: 'Treatment Application',
                        description: 'Apply copper-based fungicide every 7-10 days until symptoms disappear.',
                        products: ['Copper hydroxide', 'Mancozeb fungicide']
                    },
                    {
                        title: 'Prevention',
                        description: 'Improve air circulation and avoid overhead watering.',
                        products: ['Organic mulch', 'Drip irrigation system']
                    }
                ]
            },
            'Early Blight': {
                steps: [
                    {
                        title: 'Sanitation',
                        description: 'Remove lower leaves and debris from around plants.',
                        products: ['Garden rake', 'Disposal bags']
                    },
                    {
                        title: 'Fungicide Treatment',
                        description: 'Apply fungicide at first sign of infection and continue weekly.',
                        products: ['Chlorothalonil', 'Myclobutanil']
                    }
                ]
            },
            'Healthy': {
                steps: [
                    {
                        title: 'Maintain Health',
                        description: 'Continue current care practices to maintain plant health.',
                        products: ['Balanced fertilizer', 'Mulch']
                    }
                ]
            }
        };
        
        return treatments[disease] || treatments['Healthy'];
    }

    generatePrevention(disease, plantType) {
        // Mock prevention tips
        const prevention = {
            'Late Blight': [
                'Plant resistant varieties when available',
                'Avoid overhead irrigation, especially in evening',
                'Ensure proper spacing between plants for air circulation',
                'Remove plant debris at the end of growing season',
                'Rotate crops every 2-3 years',
                'Avoid working in plants when foliage is wet'
            ],
            'Early Blight': [
                'Remove lower leaves regularly',
                'Mulch around plants to prevent soil splash',
                'Water at soil level, not on foliage',
                'Remove infected leaves promptly',
                'Rotate crops annually',
                'Apply preventive fungicides if disease pressure is high'
            ],
            'Healthy': [
                'Maintain proper watering schedule',
                'Ensure adequate sunlight (6-8 hours daily)',
                'Use balanced fertilizer according to plant needs',
                'Monitor for early signs of pests or diseases',
                'Keep garden clean and free of debris'
            ]
        };
        
        return {
            tips: prevention[disease] || prevention['Healthy']
        };
    }

    showProgress() {
        const progressDiv = document.getElementById('uploadProgress');
        const progressBar = progressDiv.querySelector('.progress-bar');
        
        progressDiv.style.display = 'block';
        
        // Animate progress bar
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress > 100) progress = 100;
            
            progressBar.style.width = `${progress}%`;
            progressBar.setAttribute('aria-valuenow', progress);
            
            if (progress >= 100) {
                clearInterval(interval);
            }
        }, 200);
    }

    hideProgress() {
        document.getElementById('uploadProgress').style.display = 'none';
        document.getElementById('analyzeButton').disabled = false;
    }

    clearAnalysis() {
        document.getElementById('imageInput').value = '';
        document.getElementById('previewImage').src = '';
        document.getElementById('analyzeButton').disabled = true;
        document.getElementById('detection-results').style.display = 'none';
        document.getElementById('plantType').value = '';
        document.getElementById('affectedPart').value = '';
        this.selectedFile = null;
        this.showNotification('Analysis cleared', 'info');
    }

    saveToHistory(results) {
        const history = JSON.parse(localStorage.getItem('agrigenius-disease-history') || '[]');
        history.unshift(results);
        
        // Keep only last 50 entries
        if (history.length > 50) {
            history.splice(50);
        }
        
        localStorage.setItem('agrigenius-disease-history', JSON.stringify(history));
        this.displayHistory();
    }

    displayHistory() {
        const history = JSON.parse(localStorage.getItem('agrigenius-disease-history') || '[]');
        const container = document.getElementById('historyList');
        
        if (history.length === 0) {
            container.innerHTML = '<p class="text-muted">No detection history available.</p>';
            return;
        }
        
        container.innerHTML = '';
        
        history.slice(0, 10).forEach((item, index) => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item border rounded p-3 mb-3';
            historyItem.innerHTML = `
                <div class="row align-items-center">
                    <div class="col-md-3">
                        <img src="${item.imagePreview}" alt="Historical image" class="img-fluid rounded" style="max-height: 80px;">
                    </div>
                    <div class="col-md-6">
                        <h6>${item.primaryDiagnosis}</h6>
                        <p class="text-muted mb-1">
                            Confidence: ${Math.round(item.confidence * 100)}% | 
                            ${item.plantType} | 
                            ${new Date(item.timestamp).toLocaleDateString()}
                        </p>
                        <small class="text-muted">${item.affectedPart}</small>
                    </div>
                    <div class="col-md-3 text-end">
                        <button class="btn btn-sm btn-outline-primary" onclick="window.diseaseDetector.loadHistoryItem(${index})">
                            <i class="fas fa-eye me-1"></i>View
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(historyItem);
        });
    }

    loadHistoryItem(index) {
        const history = JSON.parse(localStorage.getItem('agrigenius-disease-history') || '[]');
        const item = history[index];
        
        if (item) {
            this.displayResults(item);
        }
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all detection history?')) {
            localStorage.removeItem('agrigenius-disease-history');
            this.displayHistory();
            this.showNotification('History cleared', 'info');
        }
    }

    saveResults() {
        const results = this.getCurrentResults();
        if (results) {
            // In a real implementation, this would save to backend
            this.showNotification('Results saved successfully', 'success');
        }
    }

    shareResults() {
        const results = this.getCurrentResults();
        if (results) {
            if (navigator.share) {
                navigator.share({
                    title: `Plant Disease Detection - ${results.primaryDiagnosis}`,
                    text: `Detected ${results.primaryDiagnosis} with ${Math.round(results.confidence * 100)}% confidence`,
                    url: window.location.href
                });
            } else {
                // Fallback: copy to clipboard
                const shareText = `Plant Disease Detection Results:\nDiagnosis: ${results.primaryDiagnosis}\nConfidence: ${Math.round(results.confidence * 100)}%\nTreatment: ${results.treatment.steps[0].description}`;
                navigator.clipboard.writeText(shareText).then(() => {
                    this.showNotification('Results copied to clipboard', 'success');
                });
            }
        }
    }

    getExpertAdvice() {
        this.showNotification('Connecting to agricultural expert...', 'info');
        // In a real implementation, this would open chat with experts
        setTimeout(() => {
            this.showNotification('Expert consultation feature coming soon!', 'warning');
        }, 2000);
    }

    getCurrentResults() {
        // This would retrieve current results from the UI
        // For demo, return mock data
        return {
            primaryDiagnosis: document.getElementById('primaryDiagnosis').textContent,
            confidence: parseFloat(document.getElementById('confidenceValue').textContent) / 100
        };
    }

    updateAnalysisOptions() {
        const plantType = document.getElementById('plantType').value;
        const affectedPart = document.getElementById('affectedPart').value;
        
        // Update analysis based on selections
        if (this.selectedFile && plantType && affectedPart) {
            document.getElementById('analyzeButton').disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${this.getAlertClass(type)} alert-dismissible fade show position-fixed`;
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.zIndex = '9999';
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    getAlertClass(type) {
        const classes = {
            'success': 'success',
            'error': 'danger',
            'warning': 'warning',
            'info': 'info'
        };
        return classes[type] || 'info';
    }

    showError(message) {
        this.showNotification(message, 'error');
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.diseaseDetector = new PlantDiseaseDetector();
});

// Add CSS styles for the detector
const detectorStyles = `
    .detector-container {
        background: white;
        border-radius: 12px;
        padding: 2rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        margin-bottom: 2rem;
    }
    
    .upload-area {
        border: 2px dashed #dee2e6;
        border-radius: 12px;
        padding: 3rem;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .upload-area:hover,
    .upload-area.drag-over {
        border-color: var(--primary-green);
        background-color: rgba(45, 106, 79, 0.05);
    }
    
    .upload-icon {
        font-size: 3rem;
        color: #6c757d;
        margin-bottom: 1rem;
    }
    
    .confidence-bar {
        height: 10px;
        margin-top: 0.5rem;
    }
    
    .treatment-step {
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .step-number {
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
    }
    
    .history-item {
        transition: transform 0.2s ease;
    }
    
    .history-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = detectorStyles;
document.head.appendChild(styleSheet);