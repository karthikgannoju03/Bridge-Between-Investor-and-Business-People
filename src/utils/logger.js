/**
 * Logger utility for Bridge Application
 * Provides comprehensive logging functionality with different levels
 */

const Logger = {
    // Log levels
    LEVELS: {
        ERROR: 'error',
        WARN: 'warning',
        INFO: 'info',
        SUCCESS: 'success',
        DEBUG: 'debug'
    },

    // Configuration
    config: {
        enableConsoleLogging: true,
        enableFirestoreLogging: true,
        enableLocalStorage: true,
        maxLocalStorageLogs: 1000,
        logPrefix: '[Bridge]'
    },

    /**
     * Main logging function
     * @param {string} message - Log message
     * @param {string} level - Log level (error, warning, info, success, debug)
     * @param {Object} data - Additional data to log
     */
    log: function(message, level = 'info', data = null) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            data,
            url: window.location.href,
            userAgent: navigator.userAgent,
            userId: this.getCurrentUserId()
        };

        // Console logging
        if (this.config.enableConsoleLogging) {
            this.logToConsole(logEntry);
        }

        // Local storage logging
        if (this.config.enableLocalStorage) {
            this.logToLocalStorage(logEntry);
        }

        // Firestore logging (for important logs)
        if (this.config.enableFirestoreLogging && this.shouldLogToFirestore(level)) {
            this.logToFirestore(logEntry);
        }

        // Trigger custom event for other parts of the app
        this.triggerLogEvent(logEntry);
    },

    /**
     * Convenience methods for different log levels
     */
    error: function(message, data = null) {
        this.log(message, this.LEVELS.ERROR, data);
    },

    warn: function(message, data = null) {
        this.log(message, this.LEVELS.WARN, data);
    },

    info: function(message, data = null) {
        this.log(message, this.LEVELS.INFO, data);
    },

    success: function(message, data = null) {
        this.log(message, this.LEVELS.SUCCESS, data);
    },

    debug: function(message, data = null) {
        this.log(message, this.LEVELS.DEBUG, data);
    },

    /**
     * Log user actions for analytics
     * @param {string} action - Action performed
     * @param {Object} context - Context data
     */
    logUserAction: function(action, context = {}) {
        const actionLog = {
            action,
            context,
            timestamp: new Date().toISOString(),
            userId: this.getCurrentUserId(),
            sessionId: this.getSessionId(),
            page: window.location.pathname,
            userRole: this.getCurrentUserRole()
        };

        this.log(`User Action: ${action}`, this.LEVELS.INFO, actionLog);

        // Store user actions separately
        this.storeUserAction(actionLog);
    },

    /**
     * Log to browser console with appropriate styling
     * @param {Object} logEntry - Log entry object
     */
    logToConsole: function(logEntry) {
        const { level, message, timestamp, data } = logEntry;
        const prefix = `${this.config.logPrefix} [${level.toUpperCase()}] ${timestamp}:`;

        const styles = {
            error: 'color: #ff4444; font-weight: bold;',
            warning: 'color: #ffaa00; font-weight: bold;',
            info: 'color: #4444ff;',
            success: 'color: #00aa00; font-weight: bold;',
            debug: 'color: #888888;'
        };

        if (data) {
            console.group(`%c${prefix} ${message}`, styles[level] || '');
            console.log('Data:', data);
            console.groupEnd();
        } else {
            console.log(`%c${prefix} ${message}`, styles[level] || '');
        }
    },

    /**
     * Log to local storage for offline analysis
     * @param {Object} logEntry - Log entry object
     */
    logToLocalStorage: function(logEntry) {
        try {
            const storageKey = 'bridge_app_logs';
            let logs = JSON.parse(localStorage.getItem(storageKey) || '[]');

            logs.push(logEntry);

            // Maintain maximum log entries
            if (logs.length > this.config.maxLocalStorageLogs) {
                logs = logs.slice(-this.config.maxLocalStorageLogs);
            }

            localStorage.setItem(storageKey, JSON.stringify(logs));
        } catch (error) {
            console.warn('Failed to log to localStorage:', error);
        }
    },

    /**
     * Log to Firestore for server-side analysis
     * @param {Object} logEntry - Log entry object
     */
    logToFirestore: async function(logEntry) {
        try {
            if (typeof firebase === 'undefined' || !firebase.firestore) {
                return;
            }

            const db = firebase.firestore();
            await db.collection(COLLECTIONS.ACTIVITY_LOGS).add({
                ...logEntry,
                createdAt: firebase.firestore.Timestamp.now()
            });
        } catch (error) {
            console.warn('Failed to log to Firestore:', error);
        }
    },

    /**
     * Store user actions for analytics
     * @param {Object} actionLog - Action log object
     */
    storeUserAction: function(actionLog) {
        try {
            const storageKey = 'bridge_user_actions';
            let actions = JSON.parse(localStorage.getItem(storageKey) || '[]');

            actions.push(actionLog);

            // Keep only last 500 actions
            if (actions.length > 500) {
                actions = actions.slice(-500);
            }

            localStorage.setItem(storageKey, JSON.stringify(actions));
        } catch (error) {
            console.warn('Failed to store user action:', error);
        }
    },

    /**
     * Determine if log should be sent to Firestore
     * @param {string} level - Log level
     * @returns {boolean}
     */
    shouldLogToFirestore: function(level) {
        const firestoreLevels = [this.LEVELS.ERROR, this.LEVELS.WARN];
        return firestoreLevels.includes(level);
    },

    /**
     * Get current user ID
     * @returns {string|null}
     */
    getCurrentUserId: function() {
        try {
            if (typeof firebase !== 'undefined' && firebase.auth) {
                const user = firebase.auth().currentUser;
                return user ? user.uid : null;
            }
            return null;
        } catch (error) {
            return null;
        }
    },

    /**
     * Get current user role
     * @returns {string|null}
     */
    getCurrentUserRole: function() {
        try {
            if (typeof App !== 'undefined' && App.currentUser) {
                return App.currentUser.role || null;
            }
            return null;
        } catch (error) {
            return null;
        }
    },

    /**
     * Get or create session ID
     * @returns {string}
     */
    getSessionId: function() {
        let sessionId = sessionStorage.getItem('bridge_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('bridge_session_id', sessionId);
        }
        return sessionId;
    },

    /**
     * Trigger custom log event
     * @param {Object} logEntry - Log entry object
     */
    triggerLogEvent: function(logEntry) {
        const event = new CustomEvent('bridge-log', { detail: logEntry });
        document.dispatchEvent(event);
    },

    /**
     * Get logs from local storage
     * @param {string} level - Filter by log level (optional)
     * @param {number} limit - Limit number of logs (optional)
     * @returns {Array}
     */
    getLogs: function(level = null, limit = null) {
        try {
            const storageKey = 'bridge_app_logs';
            let logs = JSON.parse(localStorage.getItem(storageKey) || '[]');

            if (level) {
                logs = logs.filter(log => log.level === level);
            }

            if (limit) {
                logs = logs.slice(-limit);
            }

            return logs;
        } catch (error) {
            console.error('Failed to get logs:', error);
            return [];
        }
    },

    /**
     * Get user actions from local storage
     * @param {number} limit - Limit number of actions (optional)
     * @returns {Array}
     */
    getUserActions: function(limit = null) {
        try {
            const storageKey = 'bridge_user_actions';
            let actions = JSON.parse(localStorage.getItem(storageKey) || '[]');

            if (limit) {
                actions = actions.slice(-limit);
            }

            return actions;
        } catch (error) {
            console.error('Failed to get user actions:', error);
            return [];
        }
    },

    /**
     * Clear logs from local storage
     */
    clearLogs: function() {
        try {
            localStorage.removeItem('bridge_app_logs');
            localStorage.removeItem('bridge_user_actions');
            this.log('Logs cleared successfully', this.LEVELS.INFO);
        } catch (error) {
            console.error('Failed to clear logs:', error);
        }
    },

    /**
     * Export logs as JSON
     * @returns {string}
     */
    exportLogs: function() {
        const logs = this.getLogs();
        const actions = this.getUserActions();
        
        const exportData = {
            logs,
            actions,
            exportedAt: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        return JSON.stringify(exportData, null, 2);
    },

    /**
     * Performance monitoring
     * @param {string} name - Performance mark name
     * @param {Function} fn - Function to measure
     */
    measurePerformance: async function(name, fn) {
        const startTime = performance.now();
        
        try {
            const result = await fn();
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            this.log(`Performance: ${name}`, this.LEVELS.DEBUG, {
                duration: `${duration.toFixed(2)}ms`,
                startTime,
                endTime
            });
            
            return result;
        } catch (error) {
            const endTime = performance.now();
            const duration = endTime - startTime;
            
            this.log(`Performance Error: ${name}`, this.LEVELS.ERROR, {
                duration: `${duration.toFixed(2)}ms`,
                error: error.message
            });
            
            throw error;
        }
    }
};

// Initialize logger
Logger.log('Logger initialized', Logger.LEVELS.INFO);

// Make logger available globally
if (typeof window !== 'undefined') {
    window.Logger = Logger;
}