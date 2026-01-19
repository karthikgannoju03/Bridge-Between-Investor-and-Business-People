/**
 * Firebase Configuration
 * Contains Firebase project configuration and initialization
 */

// Firebase configuration object
// IMPORTANT: Replace these values with your actual Firebase project configuration
const FIREBASE_CONFIG = {
    apiKey: "your-api-key-here",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-messaging-sender-id",
    appId: "your-app-id"
};

/**
 * Firestore collections structure
 */
const COLLECTIONS = {
    USERS: 'users',
    INVESTOR_PROPOSALS: 'investor_proposals',
    BUSINESS_IDEAS: 'business_ideas',
    LOAN_DETAILS: 'loan_details',
    ADVISOR_SOLUTIONS: 'advisor_solutions',
    MESSAGES: 'messages',
    ACTIVITY_LOGS: 'activity_logs'
};

/**
 * User roles enumeration
 */
const USER_ROLES = {
    INVESTOR: 'investor',
    BUSINESS_PERSON: 'business_person',
    BANKER: 'banker',
    BUSINESS_ADVISOR: 'business_advisor'
};

/**
 * Status enumeration for various entities
 */
const STATUSES = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    DRAFT: 'draft',
    PUBLISHED: 'published'
};

/**
 * Priority levels
 */
const PRIORITIES = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent'
};

/**
 * Investment categories
 */
const INVESTMENT_CATEGORIES = {
    TECHNOLOGY: 'technology',
    HEALTHCARE: 'healthcare',
    FINANCE: 'finance',
    EDUCATION: 'education',
    REAL_ESTATE: 'real_estate',
    AGRICULTURE: 'agriculture',
    MANUFACTURING: 'manufacturing',
    RETAIL: 'retail',
    SERVICES: 'services',
    OTHER: 'other'
};

/**
 * Business stages
 */
const BUSINESS_STAGES = {
    IDEA: 'idea',
    STARTUP: 'startup',
    GROWTH: 'growth',
    EXPANSION: 'expansion',
    MATURE: 'mature'
};

/**
 * Loan types
 */
const LOAN_TYPES = {
    BUSINESS: 'business_loan',
    PERSONAL: 'personal_loan',
    MORTGAGE: 'mortgage',
    EQUIPMENT: 'equipment_financing',
    WORKING_CAPITAL: 'working_capital',
    SBA: 'sba_loan'
};

/**
 * Initialize Firebase services
 */
function initializeFirebaseServices() {
    try {
        // Initialize Firestore with settings
        const db = firebase.firestore();
        
        // Configure Firestore settings
        db.settings({
            cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED
        });
        
        // Enable offline persistence
        db.enablePersistence()
            .then(() => {
                console.log('Firestore offline persistence enabled');
            })
            .catch((err) => {
                if (err.code === 'failed-precondition') {
                    console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
                } else if (err.code === 'unimplemented') {
                    console.warn('The current browser does not support offline persistence');
                }
            });
        
        // Configure Auth settings
        firebase.auth().useDeviceLanguage();
        
        return {
            auth: firebase.auth(),
            firestore: db,
            timestamp: firebase.firestore.Timestamp,
            fieldValue: firebase.firestore.FieldValue
        };
        
    } catch (error) {
        console.error('Error initializing Firebase services:', error);
        throw error;
    }
}

/**
 * Get Firebase services
 */
function getFirebaseServices() {
    return {
        auth: firebase.auth(),
        firestore: firebase.firestore(),
        timestamp: firebase.firestore.Timestamp,
        fieldValue: firebase.firestore.FieldValue
    };
}

/**
 * Firestore security rules helper
 * Returns the security rules structure for reference
 */
function getSecurityRulesReference() {
    return `
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        // Users can only access their own profile
        match /users/{userId} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }
        
        // Investor proposals - investors can create/edit their own, others can read
        match /investor_proposals/{proposalId} {
          allow read: if request.auth != null;
          allow create, update, delete: if request.auth != null && 
            request.auth.uid == resource.data.userId;
        }
        
        // Business ideas - business people can create/edit their own, others can read
        match /business_ideas/{ideaId} {
          allow read: if request.auth != null;
          allow create, update, delete: if request.auth != null && 
            request.auth.uid == resource.data.userId;
        }
        
        // Loan details - bankers can create/edit their own, others can read
        match /loan_details/{loanId} {
          allow read: if request.auth != null;
          allow create, update, delete: if request.auth != null && 
            request.auth.uid == resource.data.userId;
        }
        
        // Advisor solutions - advisors can create/edit their own, others can read
        match /advisor_solutions/{solutionId} {
          allow read: if request.auth != null;
          allow create, update, delete: if request.auth != null && 
            request.auth.uid == resource.data.userId;
        }
        
        // Messages - users can read/write messages they're involved in
        match /messages/{messageId} {
          allow read, write: if request.auth != null && 
            (request.auth.uid == resource.data.senderId || 
             request.auth.uid == resource.data.receiverId);
        }
        
        // Activity logs - users can only read their own logs
        match /activity_logs/{logId} {
          allow read: if request.auth != null && request.auth.uid == resource.data.userId;
          allow create: if request.auth != null;
        }
      }
    }
    `;
}

// Export configuration and constants
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        FIREBASE_CONFIG,
        COLLECTIONS,
        USER_ROLES,
        STATUSES,
        PRIORITIES,
        INVESTMENT_CATEGORIES,
        BUSINESS_STAGES,
        LOAN_TYPES,
        initializeFirebaseServices,
        getFirebaseServices,
        getSecurityRulesReference
    };
}