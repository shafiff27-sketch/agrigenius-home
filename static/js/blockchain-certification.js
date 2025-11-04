/**
 * Blockchain-based Crop Certification System for AgriGenius
 * Secure, transparent certification and traceability for agricultural products
 */

class BlockchainCropCertification {
    constructor() {
        this.blockchain = new BlockchainNetwork();
        this.smartContracts = new SmartContractManager();
        this.certificates = new CertificateManager();
        this.traceability = new TraceabilitySystem();
        this.verification = new VerificationEngine();
        
        this.config = {
            network: 'ethereum', // ethereum, polygon, avalanche
            gasOptimization: true,
            batchProcessing: true,
            certificateValidityDays: 365,
            complianceStandards: ['organic', 'gmp', 'haccp', 'globalgap'],
            geoFencing: true
        };
        
        this.activeCertificates = new Map();
        this.transactionHistory = [];
        this.verificationQueue = [];
        this.complianceReports = [];
        
        this.init();
    }

    init() {
        this.initializeBlockchain();
        this.loadSmartContracts();
        this.setupCertificateTemplates();
        this.startVerificationService();
        this.loadExistingCertificates();
        
        console.log('🔗 Blockchain Crop Certification System initialized');
    }

    async createCropCertificate(cropData) {
        try {
            const certificate = await this.generateCertificate(cropData);
            const blockchainRecord = await this.recordOnBlockchain(certificate);
            const smartContract = await this.deploySmartContract(certificate);
            
            const certifiedCrop = {
                certificateId: certificate.id,
                cropId: cropData.id,
                farmerId: cropData.farmerId,
                blockchainHash: blockchainRecord.hash,
                smartContractAddress: smartContract.address,
                certificationType: cropData.certificationType,
                complianceStandards: cropData.complianceStandards,
                createdAt: Date.now(),
                status: 'active',
                metadata: {
                    location: cropData.location,
                    plantingDate: cropData.plantingDate,
                    harvestDate: cropData.harvestDate,
                    organicInputs: cropData.organicInputs,
                    inspectionResults: cropData.inspectionResults,
                    soilTestResults: cropData.soilTestResults,
                    waterQuality: cropData.waterQuality
                }
            };

            // Store certificate locally
            this.activeCertificates.set(certificate.id, certifiedCrop);
            
            // Add to blockchain for transparency
            await this.blockchain.addTransaction({
                type: 'certificate_creation',
                data: certifiedCrop,
                timestamp: Date.now()
            });

            // Generate QR code for easy verification
            certifiedCrop.qrCode = await this.generateQRCode(certificate.id);
            
            // Send notification to stakeholders
            await this.notifyStakeholders('certificate_created', certifiedCrop);

            return certifiedCrop;

        } catch (error) {
            console.error('Error creating crop certificate:', error);
            throw new Error(`Certificate creation failed: ${error.message}`);
        }
    }

    async generateCertificate(cropData) {
        const certificate = {
            id: this.generateCertificateId(),
            version: '2.0',
            issuer: 'AgriGenius Certification Authority',
            holder: {
                farmerId: cropData.farmerId,
                farmName: cropData.farmName,
                location: cropData.location,
                contactInfo: cropData.contactInfo
            },
            crop: {
                id: cropData.id,
                type: cropData.type,
                variety: cropData.variety,
                plantingDate: cropData.plantingDate,
                harvestDate: cropData.harvestDate,
                quantity: cropData.quantity,
                unit: cropData.unit
            },
            certification: {
                type: cropData.certificationType,
                standards: cropData.complianceStandards,
                validFrom: Date.now(),
                validUntil: Date.now() + (this.config.certificateValidityDays * 24 * 60 * 60 * 1000),
                issuingAuthority: 'AgriGenius CA',
                issuingOfficer: cropData.issuingOfficer,
                inspectionDate: cropData.inspectionDate,
                certificateNumber: this.generateCertificateNumber()
            },
            compliance: {
                organicStandards: cropData.organicCompliance,
                pesticideResidues: cropData.pesticideTestResults,
                heavyMetals: cropData.heavyMetalTestResults,
                microbialSafety: cropData.microbialTestResults,
                nutritionAnalysis: cropData.nutritionData,
                allergens: cropData.allergenInformation
            },
            audit: {
                auditDate: cropData.auditDate,
                auditorId: cropData.auditorId,
                auditFindings: cropData.auditFindings,
                correctiveActions: cropData.correctiveActions,
                nextAuditDate: cropData.nextAuditDate
            },
            digitalSignature: null, // Will be added after blockchain recording
            blockchainHash: null // Will be added after blockchain recording
        };

        // Add digital signature
        certificate.digitalSignature = await this.signCertificate(certificate);
        
        return certificate;
    }

    async recordOnBlockchain(certificate) {
        const record = {
            hash: await this.calculateHash(certificate),
            timestamp: Date.now(),
            certificateId: certificate.id,
            type: 'certificate',
            data: {
                farmerId: certificate.holder.farmerId,
                cropType: certificate.crop.type,
                certificationType: certificate.certification.type,
                complianceStandards: certificate.certification.standards,
                validityPeriod: certificate.certification.validUntil - certificate.certification.validFrom,
                geoLocation: certificate.holder.location
            }
        };

        // In real implementation, this would interact with actual blockchain
        record.blockchainTransaction = await this.blockchain.addTransaction(record);
        
        // Update certificate with blockchain hash
        certificate.blockchainHash = record.hash;
        
        return record;
    }

    async deploySmartContract(certificate) {
        const smartContractCode = `
            pragma solidity ^0.8.0;
            
            contract CropCertificate {
                struct Certificate {
                    string certificateId;
                    string farmerId;
                    string cropType;
                    string certificationType;
                    uint256 issueDate;
                    uint256 expiryDate;
                    bool isValid;
                    string[] complianceStandards;
                    string auditHash;
                }
                
                mapping(string => Certificate) public certificates;
                string public certificateAuthority;
                
                event CertificateCreated(string indexed certificateId, string indexed farmerId);
                event CertificateRevoked(string indexed certificateId);
                event CertificateVerified(string indexed certificateId);
                
                constructor(string memory _authority) public {
                    certificateAuthority = _authority;
                }
                
                function createCertificate(
                    string memory _certificateId,
                    string memory _farmerId,
                    string memory _cropType,
                    string memory _certificationType,
                    uint256 _expiryDate,
                    string[] memory _standards,
                    string memory _auditHash
                ) public {
                    require(certificates[_certificateId].issueDate == 0, "Certificate already exists");
                    
                    certificates[_certificateId] = Certificate({
                        certificateId: _certificateId,
                        farmerId: _farmerId,
                        cropType: _cropType,
                        certificationType: _certificationType,
                        issueDate: block.timestamp,
                        expiryDate: _expiryDate,
                        isValid: true,
                        complianceStandards: _standards,
                        auditHash: _auditHash
                    });
                    
                    emit CertificateCreated(_certificateId, _farmerId);
                }
                
                function verifyCertificate(string memory _certificateId) public view returns (bool) {
                    Certificate memory cert = certificates[_certificateId];
                    return cert.isValid && cert.expiryDate > block.timestamp;
                }
                
                function getCertificate(string memory _certificateId) public view returns (
                    string memory, string memory, string memory, uint256, uint256, bool
                ) {
                    Certificate memory cert = certificates[_certificateId];
                    return (
                        cert.farmerId,
                        cert.cropType,
                        cert.certificationType,
                        cert.issueDate,
                        cert.expiryDate,
                        cert.isValid
                    );
                }
                
                function revokeCertificate(string memory _certificateId) public {
                    require(certificates[_certificateId].issueDate > 0, "Certificate does not exist");
                    certificates[_certificateId].isValid = false;
                    emit CertificateRevoked(_certificateId);
                }
            }
        `;

        const contract = await this.smartContracts.deploy(certificate, smartContractCode);
        
        // Initialize contract with certificate data
        await this.initializeContract(contract, certificate);
        
        return {
            address: contract.address,
            abi: contract.abi,
            transactionHash: contract.transactionHash
        };
    }

    async initializeContract(contract, certificate) {
        const initData = contract.methods.createCertificate(
            certificate.id,
            certificate.holder.farmerId,
            certificate.crop.type,
            certificate.certification.type,
            certificate.certification.validUntil,
            certificate.certification.standards,
            certificate.blockchainHash
        );

        await this.smartContracts.executeTransaction(contract.address, initData);
    }

    async verifyCertificate(certificateId, verificationData = {}) {
        try {
            const certificate = this.activeCertificates.get(certificateId);
            
            if (!certificate) {
                return {
                    valid: false,
                    reason: 'Certificate not found',
                    timestamp: Date.now()
                };
            }

            // Check blockchain verification
            const blockchainVerification = await this.verifyBlockchainRecord(certificate);
            
            // Check smart contract verification
            const contractVerification = await this.verifySmartContract(certificate);
            
            // Check digital signature
            const signatureVerification = await this.verifyDigitalSignature(certificate);
            
            // Check compliance data
            const complianceVerification = await this.verifyComplianceData(certificate);
            
            // Check expiry
            const expiryVerification = await this.checkExpiry(certificate);
            
            // Check geo-location (if geo-fencing is enabled)
            const geoVerification = verificationData.location ? 
                await this.verifyGeoLocation(certificate, verificationData.location) : 
                { valid: true };

            const verificationResult = {
                certificateId: certificateId,
                valid: blockchainVerification.valid && 
                      contractVerification.valid && 
                      signatureVerification.valid && 
                      complianceVerification.valid && 
                      expiryVerification.valid && 
                      geoVerification.valid,
                timestamp: Date.now(),
                verificationMethods: {
                    blockchain: blockchainVerification,
                    smartContract: contractVerification,
                    digitalSignature: signatureVerification,
                    compliance: complianceVerification,
                    expiry: expiryVerification,
                    geoLocation: geoVerification
                },
                confidence: this.calculateVerificationConfidence([
                    blockchainVerification, contractVerification, signatureVerification,
                    complianceVerification, expiryVerification, geoVerification
                ])
            };

            // Log verification attempt
            await this.logVerificationAttempt(verificationResult);

            return verificationResult;

        } catch (error) {
            console.error('Error verifying certificate:', error);
            return {
                certificateId: certificateId,
                valid: false,
                reason: 'Verification error: ' + error.message,
                timestamp: Date.now()
            };
        }
    }

    async trackCropJourney(cropId, trackingData) {
        try {
            const certificate = Array.from(this.activeCertificates.values())
                .find(cert => cert.cropId === cropId);

            if (!certificate) {
                throw new Error('Certificate not found for crop');
            }

            const journey = {
                cropId: cropId,
                certificateId: certificate.certificateId,
                stages: [],
                timeline: [],
                currentLocation: trackingData.location,
                currentStatus: trackingData.status,
                updates: []
            };

            // Add initial tracking entry
            const trackingEntry = {
                stage: trackingData.stage,
                location: trackingData.location,
                timestamp: Date.now(),
                actor: trackingData.actor,
                action: trackingData.action,
                data: trackingData.data,
                signature: await this.signTrackingEntry(trackingData)
            };

            journey.stages.push(trackingEntry);
            journey.timeline.push(trackingEntry.timestamp);

            // Record on blockchain
            await this.recordTrackingOnBlockchain(journey, trackingEntry);
            
            // Update smart contract
            await this.updateSmartContractJourney(certificate, trackingEntry);

            // Add to traceability system
            await this.traceability.addJourney(journey);

            return journey;

        } catch (error) {
            console.error('Error tracking crop journey:', error);
            throw error;
        }
    }

    async verifyProductAuthenticity(productData) {
        try {
            const { certificateId, batchNumber, productCode } = productData;
            
            // Find certificate
            const certificate = this.activeCertificates.get(certificateId);
            
            if (!certificate) {
                return {
                    authentic: false,
                    reason: 'Certificate not found',
                    verificationDetails: {
                        certificateFound: false,
                        blockchainVerified: false,
                        signatureValid: false
                    }
                };
            }

            // Verify against blockchain
            const blockchainRecord = await this.blockchain.findTransaction(certificate.certificateId);
            
            // Verify smart contract
            const contractData = await this.smartContracts.getCertificateData(certificate.smartContractAddress);
            
            // Check batch integrity
            const batchIntegrity = await this.verifyBatchIntegrity(certificate, batchNumber);
            
            // Verify product code
            const productCodeValid = await this.verifyProductCode(certificate, productCode);
            
            const authenticityResult = {
                authentic: certificate.status === 'active' && 
                          blockchainRecord && 
                          batchIntegrity.valid && 
                          productCodeValid.valid,
                certificateId: certificateId,
                batchNumber: batchNumber,
                productCode: productCode,
                verificationDetails: {
                    certificateStatus: certificate.status,
                    blockchainVerified: !!blockchainRecord,
                    contractVerified: !!contractData,
                    batchIntegrity: batchIntegrity,
                    productCodeValid: productCodeValid,
                    lastVerification: Date.now()
                },
                confidence: this.calculateAuthenticityConfidence(blockchainRecord, contractData, batchIntegrity, productCodeValid)
            };

            // Add anti-fraud measures
            authenticityResult.fraudIndicators = await this.checkFraudIndicators(certificate, productData);
            authenticityResult.riskScore = this.calculateRiskScore(authenticityResult);

            return authenticityResult;

        } catch (error) {
            console.error('Error verifying product authenticity:', error);
            return {
                authentic: false,
                reason: 'Verification error: ' + error.message,
                verificationDetails: {
                    error: error.message,
                    timestamp: Date.now()
                }
            };
        }
    }

    async generateComplianceReport(farmerId, period = 'annual') {
        try {
            const farmerCertificates = Array.from(this.activeCertificates.values())
                .filter(cert => cert.farmerId === farmerId && cert.status === 'active');

            const report = {
                reportId: this.generateReportId(),
                farmerId: farmerId,
                period: period,
                generatedAt: Date.now(),
                summary: {
                    totalCertificates: farmerCertificates.length,
                    activeCertifications: farmerCertificates.filter(cert => cert.status === 'active').length,
                    complianceScore: 0,
                    riskLevel: 'low'
                },
                certificates: [],
                complianceHistory: [],
                auditTrail: [],
                recommendations: []
            };

            // Analyze each certificate
            for (const certificate of farmerCertificates) {
                const certificateAnalysis = await this.analyzeCertificateCompliance(certificate);
                report.certificates.push(certificateAnalysis);
            }

            // Calculate overall compliance score
            report.summary.complianceScore = this.calculateOverallComplianceScore(report.certificates);
            
            // Determine risk level
            report.summary.riskLevel = this.determineRiskLevel(report.summary.complianceScore);

            // Add recommendations
            report.recommendations = this.generateComplianceRecommendations(report);

            // Record compliance report on blockchain
            await this.recordComplianceOnBlockchain(report);

            // Store report
            this.complianceReports.push(report);

            return report;

        } catch (error) {
            console.error('Error generating compliance report:', error);
            throw error;
        }
    }

    // Helper methods for blockchain interactions
    async verifyBlockchainRecord(certificate) {
        // Simulate blockchain verification
        const record = await this.blockchain.findTransaction(certificate.certificateId);
        
        return {
            valid: !!record,
            hash: certificate.blockchainHash,
            timestamp: record ? record.timestamp : null,
            confirmations: record ? record.confirmations : 0
        };
    }

    async verifySmartContract(certificate) {
        // Simulate smart contract verification
        try {
            const contractData = await this.smartContracts.getCertificateData(certificate.smartContractAddress);
            const isValid = contractData.isValid && contractData.expiryDate > Date.now();
            
            return {
                valid: isValid,
                contractAddress: certificate.smartContractAddress,
                data: contractData,
                lastUpdate: contractData.lastUpdate
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message
            };
        }
    }

    async verifyDigitalSignature(certificate) {
        // Simulate digital signature verification
        try {
            const isValid = await this.verifySignature(certificate, certificate.digitalSignature);
            
            return {
                valid: isValid,
                signature: certificate.digitalSignature,
                issuer: certificate.issuer
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message
            };
        }
    }

    async verifyComplianceData(certificate) {
        // Verify compliance data integrity
        const compliance = certificate.metadata;
        const isValid = this.validateComplianceData(compliance);
        
        return {
            valid: isValid,
            complianceData: compliance,
            lastUpdate: compliance.lastUpdate || Date.now()
        };
    }

    async checkExpiry(certificate) {
        const now = Date.now();
        const expiry = certificate.metadata ? 
            certificate.metadata.expiryDate : 
            Date.now() + (this.config.certificateValidityDays * 24 * 60 * 60 * 1000);
        
        const isValid = now < expiry;
        const daysUntilExpiry = Math.ceil((expiry - now) / (24 * 60 * 60 * 1000));
        
        return {
            valid: isValid,
            expiryDate: expiry,
            daysUntilExpiry: daysUntilExpiry,
            status: daysUntilExpiry < 30 ? 'expiring_soon' : 'valid'
        };
    }

    async verifyGeoLocation(certificate, currentLocation) {
        if (!this.config.geoFencing) {
            return { valid: true, reason: 'Geo-fencing disabled' };
        }

        const certificateLocation = certificate.metadata?.location;
        const distance = this.calculateDistance(currentLocation, certificateLocation);
        const isValid = distance <= 100; // 100km radius

        return {
            valid: isValid,
            distance: distance,
            allowedRadius: 100,
            currentLocation: currentLocation,
            certificateLocation: certificateLocation
        };
    }

    // Supporting utility methods
    generateCertificateId() {
        return 'CERT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    generateCertificateNumber() {
        return 'AG-' + Math.random().toString(36).substr(2, 12).toUpperCase();
    }

    generateReportId() {
        return 'RPT-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    async signCertificate(certificate) {
        // Simulate digital signature creation
        return 'signature_' + Math.random().toString(36).substr(2, 32);
    }

    async signTrackingEntry(trackingData) {
        // Simulate tracking entry signature
        return 'tracking_sig_' + Math.random().toString(36).substr(2, 32);
    }

    async calculateHash(data) {
        // Simulate hash calculation
        return 'hash_' + Math.random().toString(36).substr(2, 64);
    }

    async verifySignature(certificate, signature) {
        // Simulate signature verification
        return signature && signature.length > 10;
    }

    validateComplianceData(compliance) {
        // Validate compliance data structure
        return compliance && 
               compliance.organicInputs !== undefined && 
               compliance.inspectionResults !== undefined;
    }

    calculateDistance(point1, point2) {
        if (!point1 || !point2) return 0;
        // Simple distance calculation
        const lat1 = point1.latitude || point1.lat || 0;
        const lon1 = point1.longitude || point1.lng || 0;
        const lat2 = point2.latitude || point2.lat || 0;
        const lon2 = point2.longitude || point2.lng || 0;
        
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    calculateVerificationConfidence(verifications) {
        const validCount = verifications.filter(v => v.valid).length;
        return (validCount / verifications.length) * 100;
    }

    calculateAuthenticityConfidence(blockchainRecord, contractData, batchIntegrity, productCodeValid) {
        let confidence = 0;
        if (blockchainRecord) confidence += 25;
        if (contractData) confidence += 25;
        if (batchIntegrity.valid) confidence += 25;
        if (productCodeValid.valid) confidence += 25;
        return confidence;
    }

    calculateRiskScore(authenticityResult) {
        let risk = 0;
        if (!authenticityResult.verificationDetails.certificateStatus) risk += 30;
        if (!authenticityResult.verificationDetails.blockchainVerified) risk += 25;
        if (!authenticityResult.verificationDetails.batchIntegrity.valid) risk += 25;
        if (authenticityResult.fraudIndicators.length > 0) risk += 20;
        return Math.min(risk, 100);
    }

    async analyzeCertificateCompliance(certificate) {
        return {
            certificateId: certificate.certificateId,
            status: certificate.status,
            complianceStandards: certificate.metadata?.complianceStandards || [],
            lastInspection: certificate.metadata?.inspectionDate || null,
            violations: [], // Would be populated from actual data
            complianceScore: 85 + Math.random() * 10 // Simulated score
        };
    }

    calculateOverallComplianceScore(certificates) {
        if (certificates.length === 0) return 0;
        const totalScore = certificates.reduce((sum, cert) => sum + cert.complianceScore, 0);
        return Math.round(totalScore / certificates.length);
    }

    determineRiskLevel(complianceScore) {
        if (complianceScore >= 90) return 'low';
        if (complianceScore >= 75) return 'medium';
        if (complianceScore >= 60) return 'high';
        return 'critical';
    }

    generateComplianceRecommendations(report) {
        const recommendations = [];
        
        if (report.summary.complianceScore < 90) {
            recommendations.push('Improve documentation and record-keeping practices');
            recommendations.push('Schedule additional compliance training');
        }
        
        if (report.summary.riskLevel === 'high' || report.summary.riskLevel === 'critical') {
            recommendations.push('Conduct immediate compliance audit');
            recommendations.push('Implement corrective action plan');
        }
        
        return recommendations;
    }

    // Placeholder methods for blockchain interactions
    initializeBlockchain() {
        this.blockchain = {
            addTransaction: async (transaction) => ({
                hash: 'tx_' + Math.random().toString(36).substr(2, 32),
                timestamp: Date.now(),
                confirmations: 12
            }),
            findTransaction: async (hash) => ({
                hash: hash,
                timestamp: Date.now(),
                confirmations: 12
            })
        };
    }

    loadSmartContracts() {
        this.smartContracts = {
            deploy: async (certificate, code) => ({
                address: '0x' + Math.random().toString(36).substr(2, 40),
                abi: [],
                transactionHash: '0x' + Math.random().toString(36).substr(2, 64)
            }),
            executeTransaction: async (address, data) => {},
            getCertificateData: async (address) => ({
                isValid: true,
                expiryDate: Date.now() + 31536000000,
                lastUpdate: Date.now()
            })
        };
    }

    setupCertificateTemplates() {
        // Setup certificate templates for different certification types
        console.log('Certificate templates loaded');
    }

    startVerificationService() {
        // Start background verification service
        setInterval(() => {
            this.processVerificationQueue();
        }, 60000); // Every minute
    }

    loadExistingCertificates() {
        // Load any existing certificates from database
        console.log('Existing certificates loaded');
    }

    async notifyStakeholders(eventType, certificate) {
        // Notify relevant stakeholders
        console.log(`Notifying stakeholders: ${eventType}`, certificate.certificateId);
    }

    async generateQRCode(certificateId) {
        // Generate QR code for certificate verification
        return `QR_${certificateId}_${Date.now()}`;
    }

    async recordTrackingOnBlockchain(journey, entry) {
        // Record tracking data on blockchain
        console.log('Recording tracking data on blockchain');
    }

    async updateSmartContractJourney(certificate, entry) {
        // Update smart contract with journey data
        console.log('Updating smart contract journey');
    }

    async checkFraudIndicators(certificate, productData) {
        // Check for fraud indicators
        return []; // Placeholder
    }

    async verifyBatchIntegrity(certificate, batchNumber) {
        // Verify batch integrity
        return { valid: true, batchNumber: batchNumber };
    }

    async verifyProductCode(certificate, productCode) {
        // Verify product code authenticity
        return { valid: true, productCode: productCode };
    }

    async logVerificationAttempt(result) {
        // Log verification attempt for audit trail
        console.log('Verification attempt logged:', result.certificateId);
    }

    processVerificationQueue() {
        // Process pending verification requests
        while (this.verificationQueue.length > 0) {
            const verification = this.verificationQueue.shift();
            // Process verification
        }
    }

    async recordComplianceOnBlockchain(report) {
        // Record compliance report on blockchain
        console.log('Compliance report recorded on blockchain:', report.reportId);
    }

    // Public API methods
    getCertificateStatus(certificateId) {
        return this.activeCertificates.get(certificateId) || null;
    }

    getFarmerCertificates(farmerId) {
        return Array.from(this.activeCertificates.values())
            .filter(cert => cert.farmerId === farmerId);
    }

    getComplianceReport(reportId) {
        return this.complianceReports.find(report => report.reportId === reportId);
    }

    revokeCertificate(certificateId, reason) {
        const certificate = this.activeCertificates.get(certificateId);
        if (certificate) {
            certificate.status = 'revoked';
            certificate.revocationReason = reason;
            certificate.revocationDate = Date.now();
            
            // Update blockchain record
            this.blockchain.addTransaction({
                type: 'certificate_revocation',
                data: { certificateId, reason },
                timestamp: Date.now()
            });
            
            return true;
        }
        return false;
    }

    exportCertificateData(certificateId) {
        const certificate = this.activeCertificates.get(certificateId);
        if (certificate) {
            return JSON.stringify(certificate, null, 2);
        }
        return null;
    }
}

// Supporting Classes (Simplified for demonstration)
class BlockchainNetwork {
    async addTransaction(transaction) {
        // Simulate adding transaction to blockchain
        return {
            hash: 'tx_' + Math.random().toString(36).substr(2, 64),
            timestamp: Date.now(),
            confirmations: 0,
            transaction: transaction
        };
    }

    async findTransaction(hash) {
        // Simulate finding transaction on blockchain
        return {
            hash: hash,
            timestamp: Date.now(),
            confirmations: 12
        };
    }
}

class SmartContractManager {
    async deploy(certificate, contractCode) {
        // Simulate smart contract deployment
        return {
            address: '0x' + Math.random().toString(36).substr(2, 40),
            abi: [], // Contract ABI
            transactionHash: '0x' + Math.random().toString(36).substr(2, 64)
        };
    }

    async executeTransaction(contractAddress, transactionData) {
        // Simulate contract transaction execution
        return {
            transactionHash: '0x' + Math.random().toString(36).substr(2, 64),
            confirmations: 0
        };
    }

    async getCertificateData(contractAddress) {
        // Simulate getting certificate data from contract
        return {
            isValid: true,
            expiryDate: Date.now() + 31536000000, // 1 year
            lastUpdate: Date.now()
        };
    }
}

class CertificateManager {
    // Manages certificate lifecycle
}

class TraceabilitySystem {
    async addJourney(journey) {
        // Add crop journey to traceability system
        console.log('Crop journey added to traceability system:', journey.cropId);
    }
}

class VerificationEngine {
    // Handles verification logic
}

// Export for global use
window.BlockchainCropCertification = BlockchainCropCertification;

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (!window.blockchainCertification) {
        window.blockchainCertification = new BlockchainCropCertification();
    }
});