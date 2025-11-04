/**
 * AgriGenius Agricultural Subsidy & Program Integration Module
 * Government scheme discovery, application tracking, and eligibility checking
 */

class SubsidyProgramManager {
    constructor() {
        this.programs = this.loadAvailablePrograms();
        this.applications = JSON.parse(localStorage.getItem('agrigenius-subsidy-applications') || '[]');
        this.userProfile = this.loadUserProfile();
        this.init();
    }

    init() {
        this.setupUI();
        this.setupEventListeners();
        this.checkEligibility();
        console.log('🌾 Subsidy Program Manager Initialized');
    }

    loadAvailablePrograms() {
        // Bangladesh Government Agricultural Programs
        return [
            {
                id: 'aam-btr',
                name: 'Agricultural Mechanization Program (AMP)',
                description: 'Subsidy for purchasing agricultural machinery and equipment',
                category: 'mechanization',
                eligibility: {
                    farmerType: ['individual', 'cooperative'],
                    landSize: { min: 0.5 }, // acres
                    income: { max: 500000 }, // BDT annually
                    location: ['all']
                },
                benefits: {
                    subsidyPercentage: 50,
                    maxAmount: 500000, // BDT
                    equipmentTypes: ['tractor', 'power_tiller', 'pump', 'generator', 'thresher']
                },
                documents: [
                    'land_ownership_certificate',
                    'national_id',
                    'bank_account_details',
                    'income_certificate',
                    'bankruptcy_certificate'
                ],
                applicationProcess: [
                    'Submit application form',
                    'Provide required documents',
                    'Field verification',
                    'Approval and equipment purchase',
                    'Subsidy disbursement'
                ],
                deadline: '2024-12-31',
                contact: {
                    office: 'Department of Agricultural Extension (DAE)',
                    phone: '02-9123456',
                    email: 'info@dae.gov.bd'
                }
            },
            {
                id: 'aam-fertilizer',
                name: 'Fertilizer Subsidy Program',
                description: 'Government subsidy on chemical fertilizers for crop production',
                category: 'input_support',
                eligibility: {
                    farmerType: ['individual'],
                    landSize: { min: 0.25 },
                    cropTypes: ['rice', 'wheat', 'maize', 'potato', 'vegetables']
                },
                benefits: {
                    subsidyPercentage: 30,
                    maxAmount: 50000,
                    fertilizerTypes: ['urea', 'tsp', 'mp', 'zinc_sulphate']
                },
                documents: [
                    'national_id',
                    'land_ownership_certificate',
                    'crop_certificate'
                ],
                applicationProcess: [
                    'Register with local agriculture office',
                    'Provide crop planning information',
                    'Receive fertilizer allocation',
                    'Purchase subsidized fertilizer'
                ],
                deadline: 'ongoing',
                contact: {
                    office: 'Bangladesh Agriculture Development Corporation (BADC)',
                    phone: '02-9112345',
                    email: 'info@badc.gov.bd'
                }
            },
            {
                id: 'aam-seed',
                name: 'Improved Seed Subsidy Program',
                description: 'Subsidy for certified seeds of high-yielding varieties',
                category: 'input_support',
                eligibility: {
                    farmerType: ['individual', 'cooperative'],
                    landSize: { min: 0.25 },
                    cropTypes: ['rice', 'wheat', 'maize', 'potato', 'vegetables']
                },
                benefits: {
                    subsidyPercentage: 40,
                    maxAmount: 30000,
                    seedTypes: ['hybrid', 'high_yielding', 'resistant']
                },
                documents: [
                    'national_id',
                    'land_ownership_certificate'
                ],
                applicationProcess: [
                    'Register for seed program',
                    'Select preferred crop varieties',
                    'Receive seed allocation',
                    'Use certified seeds'
                ],
                deadline: 'seasonal',
                contact: {
                    office: 'Bangladesh Agriculture Development Corporation (BADC)',
                    phone: '02-9123456',
                    email: 'seeds@badc.gov.bd'
                }
            },
            {
                id: 'aam-irrigation',
                name: 'Irrigation Development Program',
                description: 'Support for irrigation infrastructure development',
                category: 'infrastructure',
                eligibility: {
                    farmerType: ['individual', 'cooperative'],
                    landSize: { min: 1.0 },
                    location: ['rural_areas']
                },
                benefits: {
                    subsidyPercentage: 60,
                    maxAmount: 750000,
                    infrastructureTypes: ['deep_tube_well', 'shallow_tube_well', 'canal', 'pump']
                },
                documents: [
                    'land_ownership_certificate',
                    'national_id',
                    'soil_test_report',
                    'water_source_certificate'
                ],
                applicationProcess: [
                    'Submit detailed project proposal',
                    'Site assessment and verification',
                    'Technical evaluation',
                    'Approval and infrastructure development',
                    'Inspection and subsidy disbursement'
                ],
                deadline: '2024-06-30',
                contact: {
                    office: 'Bangladesh Water Development Board (BWDB)',
                    phone: '02-9123456',
                    email: 'irrigation@bwdb.gov.bd'
                }
            },
            {
                id: 'aam-farmer-card',
                name: 'Farmers Identity Card Program',
                description: 'Official identification card for farmers with benefits',
                category: 'identification',
                eligibility: {
                    farmerType: ['individual'],
                    landSize: { min: 0.25 },
                    location: ['all']
                },
                benefits: {
                    subsidyPercentage: 0,
                    maxAmount: 0,
                    benefits: ['priority_access', 'credit_facility', 'insurance', 'subsidy_priority']
                },
                documents: [
                    'national_id',
                    'land_ownership_certificate',
                    'photo',
                    'village_certificate'
                ],
                applicationProcess: [
                    'Collect application form',
                    'Submit documents to union office',
                    'Verification by local officials',
                    'Card issuance'
                ],
                deadline: 'ongoing',
                contact: {
                    office: 'Department of Agricultural Extension (DAE)',
                    phone: '02-9123456',
                    email: 'farmer-card@dae.gov.bd'
                }
            },
            {
                id: 'aam-crop-insurance',
                name: 'Crop Insurance Program',
                description: 'Government-backed crop insurance against natural disasters',
                category: 'insurance',
                eligibility: {
                    farmerType: ['individual'],
                    landSize: { min: 0.5 },
                    cropTypes: ['rice', 'wheat', 'maize', 'potato']
                },
                benefits: {
                    subsidyPercentage: 70,
                    maxAmount: 200000,
                    coverageTypes: ['drought', 'flood', 'pest_disease', 'storm']
                },
                documents: [
                    'farmer_card',
                    'land_ownership_certificate',
                    'crop_certificate',
                    'bank_account_details'
                ],
                applicationProcess: [
                    'Register for crop insurance',
                    'Pay premium (30% subsidized)',
                    'Receive insurance certificate',
                    'Claim in case of loss'
                ],
                deadline: 'planting_season',
                contact: {
                    office: 'Sadhan (Insurance Corporation)',
                    phone: '02-9551451',
                    email: 'info@sadhan.gov.bd'
                }
            },
            {
                id: 'aam-women',
                name: 'Women Farmers Support Program',
                description: 'Special subsidies and support for women farmers',
                category: 'special_support',
                eligibility: {
                    farmerType: ['individual'],
                    gender: ['female'],
                    landSize: { min: 0.25 },
                    location: ['all']
                },
                benefits: {
                    subsidyPercentage: 60,
                    maxAmount: 400000,
                    supportTypes: ['training', 'equipment', 'marketing', 'credit']
                },
                documents: [
                    'national_id',
                    'land_ownership_certificate',
                    'gender_certificate',
                    'training_certificate'
                ],
                applicationProcess: [
                    'Register as woman farmer',
                    'Attend orientation training',
                    'Submit project proposal',
                    'Receive support package'
                ],
                deadline: '2024-11-30',
                contact: {
                    office: 'Ministry of Agriculture',
                    phone: '02-9123456',
                    email: 'women-farmer@moa.gov.bd'
                }
            },
            {
                id: 'aam-youth',
                name: 'Youth Agriculture Enterprise Program',
                description: 'Support for young farmers to start agriculture ventures',
                category: 'youth_support',
                eligibility: {
                    farmerType: ['individual'],
                    age: { min: 18, max: 35 },
                    education: ['secondary'],
                    experience: ['novice', 'beginner']
                },
                benefits: {
                    subsidyPercentage: 80,
                    maxAmount: 600000,
                    supportTypes: ['startup_capital', 'training', 'mentoring', 'market_access']
                },
                documents: [
                    'national_id',
                    'education_certificate',
                    'business_plan',
                    'age_certificate'
                ],
                applicationProcess: [
                    'Submit business plan',
                    'Attend entrepreneurship training',
                    'Present proposal to committee',
                    'Receive startup support'
                ],
                deadline: '2024-09-30',
                contact: {
                    office: 'Ministry of Youth and Sports',
                    phone: '02-9123456',
                    email: 'youth-agri@youth.gov.bd'
                }
            }
        ];
    }

    loadUserProfile() {
        const saved = localStorage.getItem('agrigenius-farmer-profile');
        return saved ? JSON.parse(saved) : {
            name: '',
            nationalId: '',
            gender: '',
            age: '',
            farmerType: 'individual',
            landSize: 0,
            landUnit: 'acre',
            location: {
                division: '',
                district: '',
                upazila: '',
                union: ''
            },
            crops: [],
            income: '',
            bankAccount: '',
            cooperativeMember: false,
            experience: '',
            education: ''
        };
    }

    setupUI() {
        this.createSubsidyDashboard();
        this.createProgramBrowser();
        this.createApplicationTracker();
        this.createEligibilityChecker();
        this.createDocumentHelper();
    }

    createSubsidyDashboard() {
        const dashboardHTML = `
            <div id="subsidy-dashboard" class="subsidy-dashboard">
                <div class="dashboard-header">
                    <h3>
                        <i class="fas fa-hand-holding-usd me-2"></i>
                        Agricultural Subsidy & Programs Center
                    </h3>
                    <p class="text-muted">Discover and apply for government agricultural subsidies and programs</p>
                </div>
                
                <div class="program-stats row g-3 mb-4">
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="totalProgramsCount">${this.programs.length}</div>
                            <div class="stat-label">Available Programs</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="eligibleProgramsCount">0</div>
                            <div class="stat-label">Eligible Programs</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="activeApplicationsCount">${this.applications.length}</div>
                            <div class="stat-label">Your Applications</div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="stat-card text-center">
                            <div class="stat-value" id="totalPotentialSubsidy">0</div>
                            <div class="stat-label">Potential Subsidy (BDT)</div>
                        </div>
                    </div>
                </div>
                
                <div class="quick-actions mb-4">
                    <div class="d-flex gap-2 flex-wrap">
                        <button class="btn btn-primary" onclick="window.subsidyManager.checkEligibility()">
                            <i class="fas fa-check-circle me-2"></i>
                            Check Eligibility
                        </button>
                        <button class="btn btn-success" onclick="window.subsidyManager.showProgramBrowser()">
                            <i class="fas fa-search me-2"></i>
                            Browse Programs
                        </button>
                        <button class="btn btn-info" onclick="window.subsidyManager.showApplicationTracker()">
                            <i class="fas fa-tasks me-2"></i>
                            Track Applications
                        </button>
                        <button class="btn btn-outline-primary" onclick="window.subsidyManager.showDocumentHelper()">
                            <i class="fas fa-file-alt me-2"></i>
                            Document Helper
                        </button>
                        <button class="btn btn-warning" onclick="window.subsidyManager.showProfileSetup()">
                            <i class="fas fa-user-cog me-2"></i>
                            Setup Profile
                        </button>
                    </div>
                </div>
                
                <div class="recommended-programs">
                    <h5>
                        <i class="fas fa-star me-2"></i>
                        Recommended for You
                    </h5>
                    <div id="recommendedPrograms" class="programs-list">
                        <div class="loading-spinner">Analyzing your profile for recommendations...</div>
                    </div>
                </div>
            </div>
        `;
        
        const container = document.getElementById('main-content') || document.body;
        const dashboardDiv = document.createElement('div');
        dashboardDiv.innerHTML = dashboardHTML;
        container.appendChild(dashboardDiv);
    }

    createProgramBrowser() {
        const browserHTML = `
            <div id="program-browser" class="program-browser mt-5" style="display: none;">
                <div class="browser-header">
                    <h4>
                        <i class="fas fa-browse me-2"></i>
                        Browse All Programs
                    </h4>
                    <div class="search-filters mb-3">
                        <div class="row g-3">
                            <div class="col-md-3">
                                <input type="text" class="form-control" id="programSearch" placeholder="Search programs...">
                            </div>
                            <div class="col-md-3">
                                <select class="form-select" id="categoryFilter">
                                    <option value="">All Categories</option>
                                    <option value="mechanization">Mechanization</option>
                                    <option value="input_support">Input Support</option>
                                    <option value="infrastructure">Infrastructure</option>
                                    <option value="insurance">Insurance</option>
                                    <option value="special_support">Special Support</option>
                                    <option value="youth_support">Youth Support</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <select class="form-select" id="deadlineFilter">
                                    <option value="">All Deadlines</option>
                                    <option value="ongoing">Ongoing</option>
                                    <option value="seasonal">Seasonal</option>
                                    <option value="active">Active</option>
                                </select>
                            </div>
                            <div class="col-md-2">
                                <button class="btn btn-outline-secondary w-100" onclick="window.subsidyManager.clearFilters()">
                                    <i class="fas fa-times me-1"></i>
                                    Clear
                                </button>
                            </div>
                            <div class="col-md-2">
                                <button class="btn btn-primary w-100" onclick="window.subsidyManager.applyFilters()">
                                    <i class="fas fa-filter me-1"></i>
                                    Apply
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div id="programsContainer" class="programs-container">
                    <!-- Programs will be populated here -->
                </div>
            </div>
        `;
        
        const dashboard = document.getElementById('subsidy-dashboard');
        dashboard.insertAdjacentHTML('afterend', browserHTML);
    }

    createApplicationTracker() {
        const trackerHTML = `
            <div id="application-tracker" class="application-tracker mt-5" style="display: none;">
                <div class="tracker-header">
                    <h4>
                        <i class="fas fa-tasks me-2"></i>
                        Application Tracker
                    </h4>
                </div>
                
                <div class="applications-list" id="applicationsList">
                    <!-- Applications will be populated here -->
                </div>
            </div>
        `;
        
        const browser = document.getElementById('program-browser');
        browser.insertAdjacentHTML('afterend', trackerHTML);
    }

    createEligibilityChecker() {
        const checkerHTML = `
            <div id="eligibility-checker" class="eligibility-checker mt-5" style="display: none;">
                <div class="checker-header">
                    <h4>
                        <i class="fas fa-user-check me-2"></i>
                        Eligibility Check Results
                    </h4>
                </div>
                
                <div class="eligibility-results">
                    <div id="eligibilitySummary" class="summary-card mb-4">
                        <!-- Summary will be populated here -->
                    </div>
                    
                    <div id="eligiblePrograms" class="eligible-programs">
                        <h5>You are eligible for these programs:</h5>
                        <div id="eligibleProgramsList">
                            <!-- Eligible programs will be populated here -->
                        </div>
                    </div>
                    
                    <div id="partiallyEligiblePrograms" class="partially-eligible-programs mt-4">
                        <h5>Programs you may qualify for (additional requirements):</h5>
                        <div id="partiallyEligibleProgramsList">
                            <!-- Partially eligible programs will be populated here -->
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const tracker = document.getElementById('application-tracker');
        tracker.insertAdjacentHTML('afterend', checkerHTML);
    }

    createDocumentHelper() {
        const helperHTML = `
            <div id="document-helper" class="document-helper mt-5" style="display: none;">
                <div class="helper-header">
                    <h4>
                        <i class="fas fa-file-alt me-2"></i>
                        Document Preparation Helper
                    </h4>
                    <p class="text-muted">Get guidance on required documents and how to obtain them</p>
                </div>
                
                <div class="document-categories">
                    <div class="row g-4">
                        <div class="col-md-6">
                            <div class="doc-category">
                                <h6>
                                    <i class="fas fa-id-card me-2"></i>
                                    Identity Documents
                                </h6>
                                <ul class="doc-list">
                                    <li>
                                        <i class="fas fa-check text-success me-2"></i>
                                        National ID Card
                                        <small class="text-muted d-block">Available at local election office</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-check text-success me-2"></i>
                                        Birth Certificate
                                        <small class="text-muted d-block">Available at union parishad office</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Farmer Identity Card
                                        <small class="text-muted d-block">Apply at DAE office</small>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="doc-category">
                                <h6>
                                    <i class="fas fa-map me-2"></i>
                                    Land Documents
                                </h6>
                                <ul class="doc-list">
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Land Ownership Certificate
                                        <small class="text-muted d-block">Available at land registry office</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Land Tax Receipt
                                        <small class="text-muted d-block">Available at upazila land office</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Soil Test Report
                                        <small class="text-muted d-block">Available at BARI soil lab</small>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="doc-category">
                                <h6>
                                    <i class="fas fa-money-bill me-2"></i>
                                    Financial Documents
                                </h6>
                                <ul class="doc-list">
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Bank Account Details
                                        <small class="text-muted d-block">Active bank account required</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Income Certificate
                                        <small class="text-muted d-block">Available from local government</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        TIN Certificate
                                        <small class="text-muted d-block">Available from NBR office</small>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        
                        <div class="col-md-6">
                            <div class="doc-category">
                                <h6>
                                    <i class="fas fa-certificate me-2"></i>
                                    Agricultural Documents
                                </h6>
                                <ul class="doc-list">
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Crop Certificate
                                        <small class="text-muted d-block">Available from agriculture office</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Training Certificate
                                        <small class="text-muted d-block">Complete training program</small>
                                    </li>
                                    <li>
                                        <i class="fas fa-question text-warning me-2"></i>
                                        Business Plan
                                        <small class="text-muted d-block">Prepare with agriculture officer</small>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="doc-tips mt-4">
                    <h6>
                        <i class="fas fa-lightbulb me-2"></i>
                        Important Tips
                    </h6>
                    <div class="tips-list">
                        <div class="tip-item">
                            <i class="fas fa-info-circle text-info me-2"></i>
                            Keep photocopies of all original documents
                        </div>
                        <div class="tip-item">
                            <i class="fas fa-info-circle text-info me-2"></i>
                            Documents should be attested by local government
                        </div>
                        <div class="tip-item">
                            <i class="fas fa-info-circle text-info me-2"></i>
                            Some documents may require recent photographs
                        </div>
                        <div class="tip-item">
                            <i class="fas fa-info-circle text-info me-2"></i>
                            Processing time varies from 15-45 days
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const checker = document.getElementById('eligibility-checker');
        checker.insertAdjacentHTML('afterend', helperHTML);
    }

    setupEventListeners() {
        // Search and filter events
        document.getElementById('programSearch').addEventListener('input', this.filterPrograms.bind(this));
        document.getElementById('categoryFilter').addEventListener('change', this.filterPrograms.bind(this));
        document.getElementById('deadlineFilter').addEventListener('change', this.filterPrograms.bind(this));
    }

    checkEligibility() {
        const profile = this.userProfile;
        const eligibilityResults = {
            fullyEligible: [],
            partiallyEligible: [],
            notEligible: []
        };
        
        let totalPotentialSubsidy = 0;
        
        this.programs.forEach(program => {
            const eligibility = this.assessProgramEligibility(program, profile);
            
            if (eligibility.isEligible) {
                eligibilityResults.fullyEligible.push({ ...program, score: eligibility.score });
                totalPotentialSubsidy += program.benefits.maxAmount;
            } else if (eligibility.score > 0.5) {
                eligibilityResults.partiallyEligible.push({ ...program, missingRequirements: eligibility.missing });
            } else {
                eligibilityResults.notEligible.push(program);
            }
        });
        
        // Update dashboard stats
        document.getElementById('eligibleProgramsCount').textContent = eligibilityResults.fullyEligible.length;
        document.getElementById('totalPotentialSubsidy').textContent = totalPotentialSubsidy.toLocaleString();
        
        // Display results
        this.displayEligibilityResults(eligibilityResults);
        this.displayRecommendations(eligibilityResults.fullyEligible);
        
        // Show eligibility checker
        this.showEligibilityChecker();
        
        return eligibilityResults;
    }

    assessProgramEligibility(program, profile) {
        let score = 1;
        const missing = [];
        
        // Check farmer type
        if (program.eligibility.farmerType && 
            !program.eligibility.farmerType.includes(profile.farmerType)) {
            score -= 0.3;
            missing.push('Farmer type requirement');
        }
        
        // Check land size
        if (program.eligibility.landSize) {
            const userLandSize = profile.landSize;
            if (userLandSize < (program.eligibility.landSize.min || 0)) {
                score -= 0.4;
                missing.push(`Minimum land size: ${program.eligibility.landSize.min} ${profile.landUnit}`);
            }
        }
        
        // Check income
        if (program.eligibility.income && profile.income) {
            if (profile.income > program.eligibility.income.max) {
                score -= 0.3;
                missing.push('Income exceeds maximum limit');
            }
        }
        
        // Check age
        if (program.eligibility.age && profile.age) {
            if (profile.age < program.eligibility.age.min || 
                profile.age > program.eligibility.age.max) {
                score -= 0.3;
                missing.push(`Age range: ${program.eligibility.age.min}-${program.eligibility.age.max} years`);
            }
        }
        
        // Check crop types
        if (program.eligibility.cropTypes && profile.crops.length > 0) {
            const hasMatchingCrop = profile.crops.some(crop => 
                program.eligibility.cropTypes.includes(crop)
            );
            if (!hasMatchingCrop) {
                score -= 0.2;
                missing.push('No matching crop types');
            }
        }
        
        return {
            isEligible: score >= 0.8,
            score: Math.max(0, score),
            missing: missing
        };
    }

    displayEligibilityResults(results) {
        const summary = document.getElementById('eligibilitySummary');
        summary.innerHTML = `
            <div class="alert alert-success">
                <h6><i class="fas fa-check-circle me-2"></i>Eligibility Summary</h6>
                <p class="mb-2">
                    <strong>${results.fullyEligible.length}</strong> programs you fully qualify for<br>
                    <strong>${results.partiallyEligible.length}</strong> programs with additional requirements<br>
                    <strong>${results.notEligible.length}</strong> programs you don't qualify for
                </p>
                <p class="mb-0"><small>Update your profile for more accurate results</small></p>
            </div>
        `;
        
        // Display fully eligible programs
        const fullyEligibleList = document.getElementById('eligibleProgramsList');
        fullyEligibleList.innerHTML = '';
        
        results.fullyEligible.forEach(program => {
            const programCard = this.createProgramCard(program, true);
            fullyEligibleList.appendChild(programCard);
        });
        
        // Display partially eligible programs
        const partiallyEligibleList = document.getElementById('partiallyEligibleProgramsList');
        partiallyEligibleList.innerHTML = '';
        
        results.partiallyEligible.forEach(program => {
            const programCard = this.createProgramCard(program, false, program.missingRequirements);
            partiallyEligibleList.appendChild(programCard);
        });
    }

    createProgramCard(program, isEligible, missingRequirements = []) {
        const card = document.createElement('div');
        card.className = `program-card border rounded p-4 mb-3 ${isEligible ? 'border-success' : 'border-warning'}`;
        
        const deadlineBadge = program.deadline === 'ongoing' ? 
            '<span class="badge bg-success">Ongoing</span>' :
            program.deadline === 'seasonal' ?
            '<span class="badge bg-info">Seasonal</span>' :
            '<span class="badge bg-warning">Deadline Soon</span>';
            
        const subsidyText = program.benefits.maxAmount > 0 ? 
            `Up to ৳${program.benefits.maxAmount.toLocaleString()} (${program.benefits.subsidyPercentage}% subsidy)` :
            'No monetary benefit';
            
        card.innerHTML = `
            <div class="program-header d-flex justify-content-between align-items-start mb-3">
                <div>
                    <h5 class="program-title mb-1">${program.name}</h5>
                    <p class="text-muted mb-0">${program.description}</p>
                </div>
                <div class="text-end">
                    ${deadlineBadge}
                    ${isEligible ? 
                        '<span class="badge bg-success ms-2"><i class="fas fa-check me-1"></i>Eligible</span>' :
                        '<span class="badge bg-warning ms-2"><i class="fas fa-exclamation me-1"></i>Partial</span>'
                    }
                </div>
            </div>
            
            <div class="program-details mb-3">
                <div class="row g-3">
                    <div class="col-md-4">
                        <small class="text-muted">Category</small>
                        <div class="fw-bold">${this.formatCategory(program.category)}</div>
                    </div>
                    <div class="col-md-4">
                        <small class="text-muted">Benefit</small>
                        <div class="fw-bold">${subsidyText}</div>
                    </div>
                    <div class="col-md-4">
                        <small class="text-muted">Contact</small>
                        <div class="fw-bold">${program.contact.office}</div>
                    </div>
                </div>
            </div>
            
            ${!isEligible && missingRequirements.length > 0 ? `
                <div class="missing-requirements mb-3">
                    <small class="text-warning fw-bold">Additional requirements:</small>
                    <ul class="mb-0">
                        ${missingRequirements.map(req => `<li>${req}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            
            <div class="program-actions">
                <button class="btn btn-sm btn-primary me-2" onclick="window.subsidyManager.viewProgramDetails('${program.id}')">
                    <i class="fas fa-eye me-1"></i>
                    View Details
                </button>
                ${isEligible ? `
                    <button class="btn btn-sm btn-success me-2" onclick="window.subsidyManager.startApplication('${program.id}')">
                        <i class="fas fa-file-alt me-1"></i>
                        Apply Now
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-outline-secondary" onclick="window.subsidyManager.getHelp('${program.id}')">
                    <i class="fas fa-question-circle me-1"></i>
                    Get Help
                </button>
            </div>
        `;
        
        return card;
    }

    formatCategory(category) {
        const categoryMap = {
            'mechanization': 'Agricultural Mechanization',
            'input_support': 'Input Support',
            'infrastructure': 'Infrastructure Development',
            'insurance': 'Crop Insurance',
            'special_support': 'Special Support',
            'youth_support': 'Youth Support',
            'identification': 'Identity Program'
        };
        return categoryMap[category] || category;
    }

    displayRecommendations(programs) {
        const container = document.getElementById('recommendedPrograms');
        if (programs.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    Complete your farmer profile to see personalized recommendations
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        programs.slice(0, 3).forEach(program => {
            const recommendation = document.createElement('div');
            recommendation.className = 'recommendation-item border rounded p-3 mb-3';
            recommendation.innerHTML = `
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${program.name}</h6>
                        <p class="text-muted mb-2">${program.description}</p>
                        <small class="text-success">
                            <i class="fas fa-check-circle me-1"></i>
                            You qualify for this program
                        </small>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold text-success">
                            ৳${program.benefits.maxAmount.toLocaleString()}
                        </div>
                        <button class="btn btn-sm btn-success mt-2" onclick="window.subsidyManager.startApplication('${program.id}')">
                            Apply Now
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(recommendation);
        });
    }

    showProgramBrowser() {
        document.getElementById('program-browser').style.display = 'block';
        document.getElementById('program-browser').scrollIntoView({ behavior: 'smooth' });
        this.displayAllPrograms();
    }

    displayAllPrograms() {
        const container = document.getElementById('programsContainer');
        container.innerHTML = '';
        
        this.programs.forEach(program => {
            const programCard = this.createProgramCard(program, true);
            container.appendChild(programCard);
        });
    }

    showApplicationTracker() {
        document.getElementById('application-tracker').style.display = 'block';
        document.getElementById('application-tracker').scrollIntoView({ behavior: 'smooth' });
        this.displayApplications();
    }

    displayApplications() {
        const container = document.getElementById('applicationsList');
        
        if (this.applications.length === 0) {
            container.innerHTML = `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    No applications yet. Browse programs to get started!
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        this.applications.forEach(app => {
            const applicationCard = document.createElement('div');
            applicationCard.className = 'application-card border rounded p-4 mb-3';
            
            const statusBadge = this.getStatusBadge(app.status);
            
            applicationCard.innerHTML = `
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h6 class="mb-1">${app.programName}</h6>
                        <small class="text-muted">Applied: ${new Date(app.appliedDate).toLocaleDateString()}</small>
                    </div>
                    <div>${statusBadge}</div>
                </div>
                
                <div class="application-progress mb-3">
                    <div class="progress">
                        <div class="progress-bar" style="width: ${this.getProgressPercentage(app.status)}%"></div>
                    </div>
                    <small class="text-muted mt-1">${this.getStatusDescription(app.status)}</small>
                </div>
                
                <div class="application-actions">
                    <button class="btn btn-sm btn-outline-primary me-2" onclick="window.subsidyManager.viewApplicationDetails('${app.id}')">
                        <i class="fas fa-eye me-1"></i>
                        View Details
                    </button>
                    <button class="btn btn-sm btn-outline-secondary" onclick="window.subsidyManager.trackStatus('${app.id}')">
                        <i class="fas fa-sync me-1"></i>
                        Check Status
                    </button>
                </div>
            `;
            container.appendChild(applicationCard);
        });
    }

    getStatusBadge(status) {
        const badges = {
            'submitted': '<span class="badge bg-info">Submitted</span>',
            'under_review': '<span class="badge bg-warning">Under Review</span>',
            'approved': '<span class="badge bg-success">Approved</span>',
            'rejected': '<span class="badge bg-danger">Rejected</span>',
            'completed': '<span class="badge bg-success">Completed</span>'
        };
        return badges[status] || '<span class="badge bg-secondary">Unknown</span>';
    }

    getProgressPercentage(status) {
        const progress = {
            'submitted': 25,
            'under_review': 50,
            'approved': 75,
            'rejected': 0,
            'completed': 100
        };
        return progress[status] || 0;
    }

    getStatusDescription(status) {
        const descriptions = {
            'submitted': 'Application submitted and awaiting initial review',
            'under_review': 'Your application is being reviewed by officials',
            'approved': 'Congratulations! Your application has been approved',
            'rejected': 'Application was not approved. Contact support for details.',
            'completed': 'Process completed successfully'
        };
        return descriptions[status] || 'Status unknown';
    }

    showEligibilityChecker() {
        document.getElementById('eligibility-checker').style.display = 'block';
        document.getElementById('eligibility-checker').scrollIntoView({ behavior: 'smooth' });
    }

    showDocumentHelper() {
        document.getElementById('document-helper').style.display = 'block';
        document.getElementById('document-helper').scrollIntoView({ behavior: 'smooth' });
    }

    showProfileSetup() {
        // Create profile setup modal
        const modalHTML = `
            <div class="modal fade" id="profileModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Farmer Profile Setup</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="profileForm">
                                <div class="row g-3">
                                    <div class="col-md-6">
                                        <label class="form-label">Full Name</label>
                                        <input type="text" class="form-control" name="name" value="${this.userProfile.name}">
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">National ID</label>
                                        <input type="text" class="form-control" name="nationalId" value="${this.userProfile.nationalId}">
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Gender</label>
                                        <select class="form-select" name="gender">
                                            <option value="">Select</option>
                                            <option value="male" ${this.userProfile.gender === 'male' ? 'selected' : ''}>Male</option>
                                            <option value="female" ${this.userProfile.gender === 'female' ? 'selected' : ''}>Female</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Age</label>
                                        <input type="number" class="form-control" name="age" value="${this.userProfile.age}">
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Land Size</label>
                                        <div class="input-group">
                                            <input type="number" step="0.1" class="form-control" name="landSize" value="${this.userProfile.landSize}">
                                            <select class="form-select" name="landUnit">
                                                <option value="acre" ${this.userProfile.landUnit === 'acre' ? 'selected' : ''}>Acre</option>
                                                <option value="hectare" ${this.userProfile.landUnit === 'hectare' ? 'selected' : ''}>Hectare</option>
                                                <option value="bigha" ${this.userProfile.landUnit === 'bigha' ? 'selected' : ''}>Bigha</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label">Annual Income (BDT)</label>
                                        <input type="number" class="form-control" name="income" value="${this.userProfile.income}">
                                    </div>
                                    <div class="col-md-12">
                                        <label class="form-label">Main Crops (comma separated)</label>
                                        <input type="text" class="form-control" name="crops" placeholder="rice, wheat, potato" value="${this.userProfile.crops.join(', ')}">
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="window.subsidyManager.saveProfile()">Save Profile</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if any
        const existingModal = document.getElementById('profileModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('profileModal'));
        modal.show();
    }

    saveProfile() {
        const form = document.getElementById('profileForm');
        const formData = new FormData(form);
        
        const profile = {
            name: formData.get('name'),
            nationalId: formData.get('nationalId'),
            gender: formData.get('gender'),
            age: parseInt(formData.get('age')) || 0,
            landSize: parseFloat(formData.get('landSize')) || 0,
            landUnit: formData.get('landUnit'),
            income: parseInt(formData.get('income')) || 0,
            crops: formData.get('crops').split(',').map(crop => crop.trim()).filter(crop => crop),
            farmerType: 'individual', // Default
            location: this.userProfile.location,
            cooperativeMember: false,
            experience: this.userProfile.experience,
            education: this.userProfile.education
        };
        
        localStorage.setItem('agrigenius-farmer-profile', JSON.stringify(profile));
        this.userProfile = profile;
        
        // Hide modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
        modal.hide();
        
        // Refresh eligibility check
        this.checkEligibility();
        
        this.showNotification('Profile updated successfully!', 'success');
    }

    startApplication(programId) {
        const program = this.programs.find(p => p.id === programId);
        if (!program) return;
        
        const application = {
            id: Date.now().toString(),
            programId: programId,
            programName: program.name,
            appliedDate: new Date().toISOString(),
            status: 'submitted',
            documents: [],
            notes: ''
        };
        
        this.applications.unshift(application);
        localStorage.setItem('agrigenius-subsidy-applications', JSON.stringify(this.applications));
        
        this.showApplicationForm(program, application);
    }

    showApplicationForm(program, application) {
        const modalHTML = `
            <div class="modal fade" id="applicationModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Apply for ${program.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="program-info mb-4">
                                <h6>Program Details</h6>
                                <p>${program.description}</p>
                                <div class="row g-2">
                                    <div class="col-md-6">
                                        <small class="text-muted">Benefit:</small>
                                        <div>Up to ৳${program.benefits.maxAmount.toLocaleString()} (${program.benefits.subsidyPercentage}% subsidy)</div>
                                    </div>
                                    <div class="col-md-6">
                                        <small class="text-muted">Contact:</small>
                                        <div>${program.contact.office}</div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="required-documents mb-4">
                                <h6>Required Documents</h6>
                                <ul class="doc-checklist">
                                    ${program.documents.map(doc => `
                                        <li>
                                            <input type="checkbox" class="form-check-input me-2" id="doc_${doc}">
                                            <label for="doc_${doc}">${this.formatDocumentName(doc)}</label>
                                        </li>
                                    `).join('')}
                                </ul>
                            </div>
                            
                            <div class="application-notes">
                                <label class="form-label">Additional Notes</label>
                                <textarea class="form-control" rows="3" placeholder="Any additional information..."></textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="window.subsidyManager.submitApplication()">Submit Application</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modal = new bootstrap.Modal(document.getElementById('applicationModal'));
        modal.show();
    }

    formatDocumentName(doc) {
        const docMap = {
            'land_ownership_certificate': 'Land Ownership Certificate',
            'national_id': 'National ID Card',
            'bank_account_details': 'Bank Account Details',
            'income_certificate': 'Income Certificate',
            'bankruptcy_certificate': 'Bankruptcy Certificate',
            'crop_certificate': 'Crop Certificate',
            'soil_test_report': 'Soil Test Report',
            'water_source_certificate': 'Water Source Certificate',
            'photo': 'Recent Photographs',
            'village_certificate': 'Village Certificate',
            'farmer_card': 'Farmer Identity Card',
            'education_certificate': 'Education Certificate',
            'business_plan': 'Business Plan',
            'age_certificate': 'Age Certificate',
            'training_certificate': 'Training Certificate',
            'gender_certificate': 'Gender Certificate'
        };
        return docMap[doc] || doc.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    submitApplication() {
        // This would typically send data to backend
        this.showNotification('Application submitted successfully! You will receive updates on your application status.', 'success');
        
        // Hide modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('applicationModal'));
        modal.hide();
        
        // Refresh application tracker
        this.displayApplications();
        this.showApplicationTracker();
        
        // Update stats
        document.getElementById('activeApplicationsCount').textContent = this.applications.length;
    }

    filterPrograms() {
        const search = document.getElementById('programSearch').value.toLowerCase();
        const category = document.getElementById('categoryFilter').value;
        const deadline = document.getElementById('deadlineFilter').value;
        
        let filteredPrograms = this.programs;
        
        if (search) {
            filteredPrograms = filteredPrograms.filter(program =>
                program.name.toLowerCase().includes(search) ||
                program.description.toLowerCase().includes(search)
            );
        }
        
        if (category) {
            filteredPrograms = filteredPrograms.filter(program =>
                program.category === category
            );
        }
        
        if (deadline) {
            filteredPrograms = filteredPrograms.filter(program =>
                program.deadline === deadline || 
                (deadline === 'active' && program.deadline !== 'ongoing' && !program.deadline.includes('2024'))
            );
        }
        
        this.displayFilteredPrograms(filteredPrograms);
    }

    displayFilteredPrograms(programs) {
        const container = document.getElementById('programsContainer');
        container.innerHTML = '';
        
        programs.forEach(program => {
            const programCard = this.createProgramCard(program, true);
            container.appendChild(programCard);
        });
    }

    clearFilters() {
        document.getElementById('programSearch').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('deadlineFilter').value = '';
        this.displayAllPrograms();
    }

    applyFilters() {
        this.filterPrograms();
    }

    viewProgramDetails(programId) {
        const program = this.programs.find(p => p.id === programId);
        if (!program) return;
        
        const detailsHTML = `
            <div class="modal fade" id="detailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${program.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="program-full-details">
                                <div class="row g-4">
                                    <div class="col-md-8">
                                        <h6>Description</h6>
                                        <p>${program.description}</p>
                                        
                                        <h6>Benefits</h6>
                                        <ul>
                                            <li>Subsidy: ${program.benefits.subsidyPercentage}%</li>
                                            <li>Maximum Amount: ৳${program.benefits.maxAmount.toLocaleString()}</li>
                                            ${program.benefits.equipmentTypes ? 
                                                `<li>Equipment Types: ${program.benefits.equipmentTypes.join(', ')}</li>` : ''
                                            }
                                        </ul>
                                        
                                        <h6>Application Process</h6>
                                        <ol>
                                            ${program.applicationProcess.map(step => `<li>${step}</li>`).join('')}
                                        </ol>
                                    </div>
                                    
                                    <div class="col-md-4">
                                        <h6>Contact Information</h6>
                                        <p>
                                            <strong>${program.contact.office}</strong><br>
                                            Phone: ${program.contact.phone}<br>
                                            Email: ${program.contact.email}
                                        </p>
                                        
                                        <h6>Deadline</h6>
                                        <p>${program.deadline === 'ongoing' ? 'Ongoing Program' : 
                                            program.deadline === 'seasonal' ? 'Seasonal Application' : 
                                            new Date(program.deadline).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-primary" onclick="window.subsidyManager.startApplication('${program.id}')">Apply Now</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', detailsHTML);
        const modal = new bootstrap.Modal(document.getElementById('detailsModal'));
        modal.show();
    }

    getHelp(programId) {
        const program = this.programs.find(p => p.id === programId);
        if (!program) return;
        
        this.showNotification(`For help with ${program.name}, contact: ${program.contact.phone}`, 'info');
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

    getAlertClass(type) {
        const classes = {
            'success': 'success',
            'error': 'danger',
            'warning': 'warning',
            'info': 'info'
        };
        return classes[type] || 'info';
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.subsidyManager = new SubsidyProgramManager();
});

// Add CSS styles
const subsidyStyles = `
    .subsidy-dashboard,
    .program-browser,
    .application-tracker,
    .eligibility-checker,
    .document-helper {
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
    
    .program-card {
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    
    .program-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0,0,0,0.1);
    }
    
    .doc-category {
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        height: 100%;
    }
    
    .doc-list {
        list-style: none;
        padding: 0;
    }
    
    .doc-list li {
        padding: 0.5rem 0;
        border-bottom: 1px solid #dee2e6;
    }
    
    .doc-list li:last-child {
        border-bottom: none;
    }
    
    .tips-list .tip-item {
        padding: 0.5rem 0;
        border-left: 3px solid var(--primary-green);
        padding-left: 1rem;
        margin-bottom: 0.5rem;
        background: #f8f9fa;
    }
    
    .application-card {
        transition: transform 0.2s ease;
    }
    
    .application-card:hover {
        transform: translateY(-2px);
    }
    
    .recommendation-item {
        background: linear-gradient(135deg, #e8f5e8 0%, #f0f9f0 100%);
        border-color: var(--primary-green);
    }
    
    .doc-checklist {
        list-style: none;
        padding: 0;
    }
    
    .doc-checklist li {
        padding: 0.5rem 0;
        display: flex;
        align-items: center;
    }
    
    .summary-card {
        background: linear-gradient(135deg, #e3f2fd 0%, #f0f9ff 100%);
        border-left: 4px solid var(--primary-green);
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = subsidyStyles;
document.head.appendChild(styleSheet);