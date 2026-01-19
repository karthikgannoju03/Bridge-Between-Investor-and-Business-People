/**
 * Authentication Service for Bridge Application
 * Handles all authentication-related operations with Firebase Auth
 */

const AuthService = {
    /**
     * Register a new user
     * @param {Object} userData - User registration data
     * @returns {Promise<Object>} User data
     */
    register: async function(userData) {
        try {
            Logger.log('Starting user registration', 'info', { email: userData.email });
            
            // Create Firebase Auth user
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(
                userData.email,
                userData.password
            );
            
            const user = userCredential.user;
            
            // Update Firebase Auth profile
            await user.updateProfile({
                displayName: userData.name
            });
            
            // Create user document in Firestore
            const userDoc = {
                uid: user.uid,
                name: userData.name,
                email: userData.email,
                role: userData.role,
                company: userData.company || '',
                createdAt: firebase.firestore.Timestamp.now(),
                updatedAt: firebase.firestore.Timestamp.now(),
                isActive: true,
                profile: {
                    bio: '',
                    location: '',
                    phone: '',
                    website: '',
                    social: {
                        linkedin: '',
                        twitter: ''
                    }
                },
                preferences: {
                    emailNotifications: true,
                    pushNotifications: true,
                    newsletter: true
                },
                stats: {
                    totalPosts: 0,
                    totalViews: 0,
                    totalConnections: 0
                }
            };
            
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .set(userDoc);
            
            // Log user action
            Logger.logUserAction('user_registered', {
                userId: user.uid,
                email: userData.email,
                role: userData.role
            });
            
            Logger.log('User registration completed successfully', 'success', { uid: user.uid });
            
            return {
                user,
                userData: userDoc
            };
            
        } catch (error) {
            Logger.log('User registration failed', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Sign in user
     * @param {string} email - User email
     * @param {string} password - User password
     * @returns {Promise<Object>} User data
     */
    login: async function(email, password) {
        try {
            Logger.log('Starting user login', 'info', { email });
            
            const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            // Get user data from Firestore
            const userDoc = await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .get();
            
            if (!userDoc.exists) {
                throw new Error('User profile not found');
            }
            
            const userData = userDoc.data();
            
            // Update last login
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .update({
                    lastLoginAt: firebase.firestore.Timestamp.now(),
                    updatedAt: firebase.firestore.Timestamp.now()
                });
            
            // Log user action
            Logger.logUserAction('user_logged_in', {
                userId: user.uid,
                email: user.email,
                role: userData.role
            });
            
            Logger.log('User login completed successfully', 'success', { uid: user.uid });
            
            return {
                user,
                userData
            };
            
        } catch (error) {
            Logger.log('User login failed', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Sign out user
     * @returns {Promise<void>}
     */
    logout: async function() {
        try {
            const user = firebase.auth().currentUser;
            
            if (user) {
                Logger.logUserAction('user_logged_out', {
                    userId: user.uid,
                    email: user.email
                });
            }
            
            await firebase.auth().signOut();
            
            Logger.log('User logout completed successfully', 'success');
            
        } catch (error) {
            Logger.log('User logout failed', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Send password reset email
     * @param {string} email - User email
     * @returns {Promise<void>}
     */
    sendPasswordResetEmail: async function(email) {
        try {
            Logger.log('Sending password reset email', 'info', { email });
            
            await firebase.auth().sendPasswordResetEmail(email);
            
            Logger.logUserAction('password_reset_requested', { email });
            Logger.log('Password reset email sent successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to send password reset email', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Update user password
     * @param {string} newPassword - New password
     * @returns {Promise<void>}
     */
    updatePassword: async function(newPassword) {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            await user.updatePassword(newPassword);
            
            // Update timestamp in Firestore
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .update({
                    updatedAt: firebase.firestore.Timestamp.now()
                });
            
            Logger.logUserAction('password_updated', { userId: user.uid });
            Logger.log('Password updated successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to update password', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Update user email
     * @param {string} newEmail - New email address
     * @returns {Promise<void>}
     */
    updateEmail: async function(newEmail) {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            await user.updateEmail(newEmail);
            
            // Update email in Firestore
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .update({
                    email: newEmail,
                    updatedAt: firebase.firestore.Timestamp.now()
                });
            
            Logger.logUserAction('email_updated', { 
                userId: user.uid, 
                newEmail,
                oldEmail: user.email 
            });
            Logger.log('Email updated successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to update email', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Update user profile
     * @param {Object} profileData - Profile data to update
     * @returns {Promise<void>}
     */
    updateProfile: async function(profileData) {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            // Update Firebase Auth profile if displayName is provided
            if (profileData.displayName) {
                await user.updateProfile({
                    displayName: profileData.displayName
                });
            }
            
            // Update Firestore document
            const updateData = {
                ...profileData,
                updatedAt: firebase.firestore.Timestamp.now()
            };
            
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .update(updateData);
            
            Logger.logUserAction('profile_updated', { 
                userId: user.uid,
                updatedFields: Object.keys(profileData)
            });
            Logger.log('Profile updated successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to update profile', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Delete user account
     * @returns {Promise<void>}
     */
    deleteAccount: async function() {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            const userId = user.uid;
            
            // Delete user document from Firestore
            await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(userId)
                .delete();
            
            // Log before deleting the account
            Logger.logUserAction('account_deleted', { userId });
            
            // Delete Firebase Auth account
            await user.delete();
            
            Logger.log('Account deleted successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to delete account', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Send email verification
     * @returns {Promise<void>}
     */
    sendEmailVerification: async function() {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            await user.sendEmailVerification();
            
            Logger.logUserAction('email_verification_sent', { userId: user.uid });
            Logger.log('Email verification sent successfully', 'success');
            
        } catch (error) {
            Logger.log('Failed to send email verification', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Re-authenticate user (required for sensitive operations)
     * @param {string} password - Current password
     * @returns {Promise<void>}
     */
    reauthenticate: async function(password) {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                throw new Error('No authenticated user');
            }
            
            const credential = firebase.auth.EmailAuthProvider.credential(
                user.email,
                password
            );
            
            await user.reauthenticateWithCredential(credential);
            
            Logger.log('User re-authenticated successfully', 'success');
            
        } catch (error) {
            Logger.log('Re-authentication failed', 'error', error);
            throw this.handleAuthError(error);
        }
    },
    
    /**
     * Get current user data
     * @returns {Promise<Object|null>} User data or null
     */
    getCurrentUserData: async function() {
        try {
            const user = firebase.auth().currentUser;
            
            if (!user) {
                return null;
            }
            
            const userDoc = await firebase.firestore()
                .collection(COLLECTIONS.USERS)
                .doc(user.uid)
                .get();
            
            if (!userDoc.exists) {
                return null;
            }
            
            return {
                ...userDoc.data(),
                uid: user.uid,
                email: user.email,
                emailVerified: user.emailVerified
            };
            
        } catch (error) {
            Logger.log('Failed to get current user data', 'error', error);
            return null;
        }
    },
    
    /**
     * Handle authentication errors
     * @param {Error} error - Firebase auth error
     * @returns {Error} Formatted error
     */
    handleAuthError: function(error) {
        const errorMessages = {
            'auth/user-not-found': 'No account found with this email address.',
            'auth/wrong-password': 'Incorrect password. Please try again.',
            'auth/email-already-in-use': 'An account with this email already exists.',
            'auth/weak-password': 'Password should be at least 6 characters long.',
            'auth/invalid-email': 'Please enter a valid email address.',
            'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
            'auth/network-request-failed': 'Network error. Please check your connection.',
            'auth/requires-recent-login': 'Please sign in again to perform this action.',
            'auth/user-disabled': 'This account has been disabled.',
            'auth/operation-not-allowed': 'This operation is not allowed.',
            'auth/invalid-credential': 'Invalid credentials provided.'
        };
        
        const message = errorMessages[error.code] || error.message || 'An unexpected error occurred.';
        
        const formattedError = new Error(message);
        formattedError.code = error.code;
        formattedError.originalError = error;
        
        return formattedError;
    }
};

// Make AuthService available globally
if (typeof window !== 'undefined') {
    window.AuthService = AuthService;
}