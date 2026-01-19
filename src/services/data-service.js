/**
 * Data Service for Bridge Application
 * Handles all Firestore database operations
 */

const DataService = {
    /**
     * Get user data by ID
     * @param {string} userId - User ID
     * @returns {Promise<Object|null>} User data
     */
    getUserData: async function(userId) {
        try {
            const doc = await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .get();

            return doc.exists ? doc.data() : null;
        } catch (error) {
            Logger.log('Failed to get user data', 'error', error);
            throw error;
        }
    },

    /**
     * Update user data
     * @param {string} userId - User ID
     * @param {Object} data - Data to update
     * @returns {Promise<void>}
     */
    updateUserData: async function(userId, data) {
        try {
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .update({
                    ...data,
                    updatedAt: firebase.firestore.Timestamp.now()
                });

            Logger.logUserAction('user_data_updated', { userId, updatedFields: Object.keys(data) });
        } catch (error) {
            Logger.log('Failed to update user data', 'error', error);
            throw error;
        }
    },

    /**
     * Create investor proposal
     * @param {Object} proposalData - Proposal data
     * @returns {Promise<string>} Document ID
     */
    createInvestorProposal: async function(proposalData) {
        try {
            const user = firebase.auth().currentUser;
            if (!user) throw new Error('User not authenticated');

            const docData = {
                ...proposalData,
                userId: user.uid,
                userEmail: user.email,
                status: STATUSES.PUBLISHED,
                createdAt: firebase.firestore.Timestamp.now(),
                updatedAt: firebase.firestore.Timestamp.now(),
                views: 0,
                inquiries: 0
            };

            const docRef = await firebase.firestore()
                .collection(COLLECTIONS.INVESTOR_PROPOSALS)
                .add(docData);

            // Update user stats
            await this.incrementUserStat(user.uid, 'totalPosts');

            Logger.logUserAction('investor_proposal_created', { 
                proposalId: docRef.id,
                userId: user.uid 
            });

            return docRef.id;
        } catch (error) {
            Logger.log('Failed to create investor proposal', 'error', error);
            throw error;
        }
    },

    /**
     * Get investor proposals
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} Proposals array
     */
    getInvestorProposals: async function(filters = {}) {
        try {
            let query = firebase.firestore()
                .collection(COLLECTIONS.INVESTOR_PROPOSALS)
                .where('status', '==', STATUSES.PUBLISHED);

            // Apply filters
            if (filters.category) {
                query = query.where('category', '==', filters.category);
            }

            if (filters.minAmount) {
                query = query.where('minInvestment', '>=', filters.minAmount);
            }

            if (filters.maxAmount) {
                query = query.where('minInvestment', '<=', filters.maxAmount);
            }

            // Order and limit
            query = query.orderBy('createdAt', 'desc');
            if (filters.limit) {
                query = query.limit(filters.limit);
            }

            const snapshot = await query.get();
            const proposals = [];

            snapshot.forEach(doc => {
                proposals.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return proposals;
        } catch (error) {
            Logger.log('Failed to get investor proposals', 'error', error);
            throw error;
        }
    },

    /**
     * Create business idea
     * @param {Object} ideaData - Business idea data
     * @returns {Promise<string>} Document ID
     */
    createBusinessIdea: async function(ideaData) {
        try {
            const user = firebase.auth().currentUser;
            if (!user) throw new Error('User not authenticated');

            const docData = {
                ...ideaData,
                userId: user.uid,
                userEmail: user.email,
                status: STATUSES.PUBLISHED,
                createdAt: firebase.firestore.Timestamp.now(),
                updatedAt: firebase.firestore.Timestamp.now(),
                views: 0,
                inquiries: 0
            };

            const docRef = await firebase.firestore()
                .collection(COLLECTIONS.BUSINESS_IDEAS)
                .add(docData);

            // Update user stats
            await this.incrementUserStat(user.uid, 'totalPosts');

            Logger.logUserAction('business_idea_created', { 
                ideaId: docRef.id,
                userId: user.uid 
            });

            return docRef.id;
        } catch (error) {
            Logger.log('Failed to create business idea', 'error', error);
            throw error;
        }
    },

    /**
     * Get business ideas
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} Ideas array
     */
    getBusinessIdeas: async function(filters = {}) {
        try {
            let query = firebase.firestore()
                .collection(COLLECTIONS.BUSINESS_IDEAS)
                .where('status', '==', STATUSES.PUBLISHED);

            // Apply filters
            if (filters.category) {
                query = query.where('category', '==', filters.category);
            }

            if (filters.stage) {
                query = query.where('stage', '==', filters.stage);
            }

            if (filters.fundingNeeded) {
                query = query.where('fundingNeeded', '>=', filters.fundingNeeded);
            }

            // Order and limit
            query = query.orderBy('createdAt', 'desc');
            if (filters.limit) {
                query = query.limit(filters.limit);
            }

            const snapshot = await query.get();
            const ideas = [];

            snapshot.forEach(doc => {
                ideas.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return ideas;
        } catch (error) {
            Logger.log('Failed to get business ideas', 'error', error);
            throw error;
        }
    },

    /**
     * Create loan details
     * @param {Object} loanData - Loan data
     * @returns {Promise<string>} Document ID
     */
    createLoanDetails: async function(loanData) {
        try {
            const user = firebase.auth().currentUser;
            if (!user) throw new Error('User not authenticated');

            const docData = {
                ...loanData,
                userId: user.uid,
                userEmail: user.email,
                status: STATUSES.PUBLISHED,
                createdAt: firebase.firestore.Timestamp.now(),
                updatedAt: firebase.firestore.Timestamp.now(),
                views: 0,
                applications: 0
            };

            const docRef = await firebase.firestore()
                .collection(COLLECTIONS.LOAN_DETAILS)
                .add(docData);

            // Update user stats
            await this.incrementUserStat(user.uid, 'totalPosts');

            Logger.logUserAction('loan_details_created', { 
                loanId: docRef.id,
                userId: user.uid 
            });

            return docRef.id;
        } catch (error) {
            Logger.log('Failed to create loan details', 'error', error);
            throw error;
        }
    },

    /**
     * Get loan details
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} Loans array
     */
    getLoanDetails: async function(filters = {}) {
        try {
            let query = firebase.firestore()
                .collection(COLLECTIONS.LOAN_DETAILS)
                .where('status', '==', STATUSES.PUBLISHED);

            // Apply filters
            if (filters.loanType) {
                query = query.where('loanType', '==', filters.loanType);
            }

            if (filters.minAmount) {
                query = query.where('minAmount', '>=', filters.minAmount);
            }

            if (filters.maxAmount) {
                query = query.where('maxAmount', '<=', filters.maxAmount);
            }

            // Order and limit
            query = query.orderBy('createdAt', 'desc');
            if (filters.limit) {
                query = query.limit(filters.limit);
            }

            const snapshot = await query.get();
            const loans = [];

            snapshot.forEach(doc => {
                loans.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return loans;
        } catch (error) {
            Logger.log('Failed to get loan details', 'error', error);
            throw error;
        }
    },

    /**
     * Create advisor solution
     * @param {Object} solutionData - Solution data
     * @returns {Promise<string>} Document ID
     */
    createAdvisorSolution: async function(solutionData) {
        try {
            const user = firebase.auth().currentUser;
            if (!user) throw new Error('User not authenticated');

            const docData = {
                ...solutionData,
                userId: user.uid,
                userEmail: user.email,
                status: STATUSES.PUBLISHED,
                createdAt: firebase.firestore.Timestamp.now(),
                updatedAt: firebase.firestore.Timestamp.now(),
                views: 0,
                likes: 0,
                replies: []
            };

            const docRef = await firebase.firestore()
                .collection(COLLECTIONS.ADVISOR_SOLUTIONS)
                .add(docData);

            // Update user stats
            await this.incrementUserStat(user.uid, 'totalPosts');

            Logger.logUserAction('advisor_solution_created', { 
                solutionId: docRef.id,
                userId: user.uid 
            });

            return docRef.id;
        } catch (error) {
            Logger.log('Failed to create advisor solution', 'error', error);
            throw error;
        }
    },

    /**
     * Get advisor solutions
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} Solutions array
     */
    getAdvisorSolutions: async function(filters = {}) {
        try {
            let query = firebase.firestore()
                .collection(COLLECTIONS.ADVISOR_SOLUTIONS)
                .where('status', '==', STATUSES.PUBLISHED);

            // Apply filters
            if (filters.category) {
                query = query.where('category', '==', filters.category);
            }

            if (filters.tags && filters.tags.length > 0) {
                query = query.where('tags', 'array-contains-any', filters.tags);
            }

            // Order and limit
            query = query.orderBy('createdAt', 'desc');
            if (filters.limit) {
                query = query.limit(filters.limit);
            }

            const snapshot = await query.get();
            const solutions = [];

            snapshot.forEach(doc => {
                solutions.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return solutions;
        } catch (error) {
            Logger.log('Failed to get advisor solutions', 'error', error);
            throw error;
        }
    },

    /**
     * Get user's own content
     * @param {string} userId - User ID
     * @param {string} contentType - Type of content
     * @returns {Promise<Array>} Content array
     */
    getUserContent: async function(userId, contentType) {
        try {
            let collection;
            switch (contentType) {
                case 'investor_proposals':
                    collection = COLLECTIONS.INVESTOR_PROPOSALS;
                    break;
                case 'business_ideas':
                    collection = COLLECTIONS.BUSINESS_IDEAS;
                    break;
                case 'loan_details':
                    collection = COLLECTIONS.LOAN_DETAILS;
                    break;
                case 'advisor_solutions':
                    collection = COLLECTIONS.ADVISOR_SOLUTIONS;
                    break;
                default:
                    throw new Error('Invalid content type');
            }

            const snapshot = await firebase.firestore()
                .collection(collection)
                .where('userId', '==', userId)
                .orderBy('createdAt', 'desc')
                .get();

            const content = [];
            snapshot.forEach(doc => {
                content.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return content;
        } catch (error) {
            Logger.log('Failed to get user content', 'error', error);
            throw error;
        }
    },

    /**
     * Update content item
     * @param {string} collection - Collection name
     * @param {string} docId - Document ID
     * @param {Object} data - Data to update
     * @returns {Promise<void>}
     */
    updateContent: async function(collection, docId, data) {
        try {
            await firebase.firestore()
                .collection(collection)
                .doc(docId)
                .update({
                    ...data,
                    updatedAt: firebase.firestore.Timestamp.now()
                });

            Logger.logUserAction('content_updated', { 
                collection, 
                docId,
                updatedFields: Object.keys(data)
            });
        } catch (error) {
            Logger.log('Failed to update content', 'error', error);
            throw error;
        }
    },

    /**
     * Delete content item
     * @param {string} collection - Collection name
     * @param {string} docId - Document ID
     * @returns {Promise<void>}
     */
    deleteContent: async function(collection, docId) {
        try {
            await firebase.firestore()
                .collection(collection)
                .doc(docId)
                .delete();

            // Decrement user stats
            const user = firebase.auth().currentUser;
            if (user) {
                await this.decrementUserStat(user.uid, 'totalPosts');
            }

            Logger.logUserAction('content_deleted', { collection, docId });
        } catch (error) {
            Logger.log('Failed to delete content', 'error', error);
            throw error;
        }
    },

    /**
     * Increment view count for content
     * @param {string} collection - Collection name
     * @param {string} docId - Document ID
     * @returns {Promise<void>}
     */
    incrementViewCount: async function(collection, docId) {
        try {
            await firebase.firestore()
                .collection(collection)
                .doc(docId)
                .update({
                    views: firebase.firestore.FieldValue.increment(1)
                });
        } catch (error) {
            Logger.log('Failed to increment view count', 'error', error);
        }
    },

    /**
     * Increment user stat
     * @param {string} userId - User ID
     * @param {string} statName - Stat name
     * @param {number} amount - Amount to increment (default: 1)
     * @returns {Promise<void>}
     */
    incrementUserStat: async function(userId, statName, amount = 1) {
        try {
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .update({
                    [`stats.${statName}`]: firebase.firestore.FieldValue.increment(amount),
                    updatedAt: firebase.firestore.Timestamp.now()
                });
        } catch (error) {
            Logger.log('Failed to increment user stat', 'error', error);
        }
    },

    /**
     * Decrement user stat
     * @param {string} userId - User ID
     * @param {string} statName - Stat name
     * @param {number} amount - Amount to decrement (default: 1)
     * @returns {Promise<void>}
     */
    decrementUserStat: async function(userId, statName, amount = 1) {
        try {
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .update({
                    [`stats.${statName}`]: firebase.firestore.FieldValue.increment(-amount),
                    updatedAt: firebase.firestore.Timestamp.now()
                });
        } catch (error) {
            Logger.log('Failed to decrement user stat', 'error', error);
        }
    },

    /**
     * Send message between users
     * @param {Object} messageData - Message data
     * @returns {Promise<string>} Message ID
     */
    sendMessage: async function(messageData) {
        try {
            const user = firebase.auth().currentUser;
            if (!user) throw new Error('User not authenticated');

            const docData = {
                ...messageData,
                senderId: user.uid,
                senderEmail: user.email,
                createdAt: firebase.firestore.Timestamp.now(),
                read: false
            };

            const docRef = await firebase.firestore()
                .collection(COLLECTIONS.MESSAGES)
                .add(docData);

            Logger.logUserAction('message_sent', { 
                messageId: docRef.id,
                receiverId: messageData.receiverId
            });

            return docRef.id;
        } catch (error) {
            Logger.log('Failed to send message', 'error', error);
            throw error;
        }
    },

    /**
     * Get messages for user
     * @param {string} userId - User ID
     * @returns {Promise<Array>} Messages array
     */
    getMessages: async function(userId) {
        try {
            const snapshot = await firebase.firestore()
                .collection(COLLECTIONS.MESSAGES)
                .where('receiverId', '==', userId)
                .orderBy('createdAt', 'desc')
                .get();

            const messages = [];
            snapshot.forEach(doc => {
                messages.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            return messages;
        } catch (error) {
            Logger.log('Failed to get messages', 'error', error);
            throw error;
        }
    },

    /**
     * Get dashboard statistics for user role
     * @param {string} role - User role
     * @param {string} userId - User ID
     * @returns {Promise<Object>} Statistics object
     */
    getDashboardStats: async function(role, userId) {
        try {
            const stats = {
                totalPosts: 0,
                totalViews: 0,
                totalInquiries: 0,
                recentActivity: []
            };

            // Get user stats
            const userDoc = await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .get();

            if (userDoc.exists) {
                const userData = userDoc.data();
                stats.totalPosts = userData.stats?.totalPosts || 0;
                stats.totalViews = userData.stats?.totalViews || 0;
                stats.totalConnections = userData.stats?.totalConnections || 0;
            }

            return stats;
        } catch (error) {
            Logger.log('Failed to get dashboard stats', 'error', error);
            throw error;
        }
    }
};

// Make DataService available globally
if (typeof window !== 'undefined') {
    window.DataService = DataService;
}