/**
 * Helper utilities for Bridge Application
 * Contains common utility functions used throughout the application
 */

const Helpers = {
    /**
     * Capitalize first letter of a string
     * @param {string} str - String to capitalize
     * @returns {string}
     */
    capitalizeFirst: function(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    /**
     * Format currency amount
     * @param {number} amount - Amount to format
     * @param {string} currency - Currency code (default: USD)
     * @returns {string}
     */
    formatCurrency: function(amount, currency = 'USD') {
        try {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            }).format(amount);
        } catch (error) {
            return `$${amount.toLocaleString()}`;
        }
    },

    /**
     * Format date to readable string
     * @param {Date|string|number} date - Date to format
     * @param {Object} options - Formatting options
     * @returns {string}
     */
    formatDate: function(date, options = {}) {
        try {
            const dateObj = date instanceof Date ? date : new Date(date);
            
            const defaultOptions = {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            };

            const formatOptions = { ...defaultOptions, ...options };
            
            return dateObj.toLocaleDateString('en-US', formatOptions);
        } catch (error) {
            return 'Invalid Date';
        }
    },

    /**
     * Format date to relative time (e.g., "2 hours ago")
     * @param {Date|string|number} date - Date to format
     * @returns {string}
     */
    formatRelativeTime: function(date) {
        try {
            const dateObj = date instanceof Date ? date : new Date(date);
            const now = new Date();
            const diffInSeconds = Math.floor((now - dateObj) / 1000);

            const intervals = {
                year: 31536000,
                month: 2592000,
                week: 604800,
                day: 86400,
                hour: 3600,
                minute: 60
            };

            for (const [unit, seconds] of Object.entries(intervals)) {
                const interval = Math.floor(diffInSeconds / seconds);
                if (interval >= 1) {
                    return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
                }
            }

            return 'Just now';
        } catch (error) {
            return 'Unknown time';
        }
    },

    /**
     * Truncate text to specified length
     * @param {string} text - Text to truncate
     * @param {number} maxLength - Maximum length
     * @param {string} suffix - Suffix to add (default: '...')
     * @returns {string}
     */
    truncateText: function(text, maxLength, suffix = '...') {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength - suffix.length) + suffix;
    },

    /**
     * Generate random ID
     * @param {number} length - Length of ID (default: 8)
     * @returns {string}
     */
    generateId: function(length = 8) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    /**
     * Debounce function execution
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function}
     */
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function execution
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in milliseconds
     * @returns {Function}
     */
    throttle: function(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Deep clone an object
     * @param {Object} obj - Object to clone
     * @returns {Object}
     */
    deepClone: function(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const cloned = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    cloned[key] = this.deepClone(obj[key]);
                }
            }
            return cloned;
        }
    },

    /**
     * Check if email is valid
     * @param {string} email - Email to validate
     * @returns {boolean}
     */
    isValidEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Check if password meets requirements
     * @param {string} password - Password to validate
     * @returns {Object}
     */
    validatePassword: function(password) {
        const result = {
            isValid: false,
            score: 0,
            feedback: []
        };

        if (!password) {
            result.feedback.push('Password is required');
            return result;
        }

        if (password.length < 6) {
            result.feedback.push('Password must be at least 6 characters');
        } else {
            result.score += 1;
        }

        if (password.length >= 8) {
            result.score += 1;
        }

        if (/[A-Z]/.test(password)) {
            result.score += 1;
        } else {
            result.feedback.push('Include at least one uppercase letter');
        }

        if (/[a-z]/.test(password)) {
            result.score += 1;
        }

        if (/[0-9]/.test(password)) {
            result.score += 1;
        } else {
            result.feedback.push('Include at least one number');
        }

        if (/[^A-Za-z0-9]/.test(password)) {
            result.score += 1;
        } else {
            result.feedback.push('Include at least one special character');
        }

        result.isValid = result.score >= 3 && password.length >= 6;

        return result;
    },

    /**
     * Format file size
     * @param {number} bytes - File size in bytes
     * @returns {string}
     */
    formatFileSize: function(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * Sanitize HTML to prevent XSS
     * @param {string} html - HTML string to sanitize
     * @returns {string}
     */
    sanitizeHtml: function(html) {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    },

    /**
     * Convert object to URL parameters
     * @param {Object} obj - Object to convert
     * @returns {string}
     */
    objectToUrlParams: function(obj) {
        return Object.keys(obj)
            .filter(key => obj[key] !== null && obj[key] !== undefined)
            .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(obj[key]))
            .join('&');
    },

    /**
     * Convert URL parameters to object
     * @param {string} urlParams - URL parameters string
     * @returns {Object}
     */
    urlParamsToObject: function(urlParams) {
        const params = new URLSearchParams(urlParams);
        const obj = {};
        for (const [key, value] of params) {
            obj[key] = value;
        }
        return obj;
    },

    /**
     * Get browser information
     * @returns {Object}
     */
    getBrowserInfo: function() {
        const ua = navigator.userAgent;
        let browser = 'Unknown';
        let version = 'Unknown';

        if (ua.includes('Chrome')) {
            browser = 'Chrome';
            version = ua.match(/Chrome\/(\d+)/)?.[1] || 'Unknown';
        } else if (ua.includes('Firefox')) {
            browser = 'Firefox';
            version = ua.match(/Firefox\/(\d+)/)?.[1] || 'Unknown';
        } else if (ua.includes('Safari')) {
            browser = 'Safari';
            version = ua.match(/Version\/(\d+)/)?.[1] || 'Unknown';
        } else if (ua.includes('Edge')) {
            browser = 'Edge';
            version = ua.match(/Edge\/(\d+)/)?.[1] || 'Unknown';
        }

        return {
            browser,
            version,
            userAgent: ua,
            isMobile: /Mobile|Android|iPhone|iPad/.test(ua),
            isTablet: /iPad|Android/.test(ua) && !/Mobile/.test(ua),
            isDesktop: !/Mobile|Android|iPhone|iPad/.test(ua)
        };
    },

    /**
     * Get device information
     * @returns {Object}
     */
    getDeviceInfo: function() {
        return {
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            pixelRatio: window.devicePixelRatio || 1,
            language: navigator.language,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            online: navigator.onLine
        };
    },

    /**
     * Create download link for data
     * @param {string} data - Data to download
     * @param {string} filename - File name
     * @param {string} mimeType - MIME type
     */
    downloadData: function(data, filename, mimeType = 'text/plain') {
        const blob = new Blob([data], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    },

    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     * @returns {Promise}
     */
    copyToClipboard: async function(text) {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                // Fallback for older browsers
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                return true;
            }
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            return false;
        }
    },

    /**
     * Format phone number
     * @param {string} phone - Phone number to format
     * @returns {string}
     */
    formatPhone: function(phone) {
        const cleaned = phone.replace(/\D/g, '');
        
        if (cleaned.length === 10) {
            return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
        } else if (cleaned.length === 11 && cleaned[0] === '1') {
            return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
        }
        
        return phone;
    },

    /**
     * Get color for status
     * @param {string} status - Status value
     * @returns {string}
     */
    getStatusColor: function(status) {
        const colors = {
            active: '#28a745',
            inactive: '#dc3545',
            pending: '#ffc107',
            approved: '#28a745',
            rejected: '#dc3545',
            draft: '#6c757d',
            published: '#007bff'
        };
        
        return colors[status?.toLowerCase()] || '#6c757d';
    },

    /**
     * Generate avatar URL from name
     * @param {string} name - User name
     * @returns {string}
     */
    generateAvatarUrl: function(name) {
        const initials = name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
        
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=fff&size=200&bold=true`;
    }
};

// Make helpers available globally
if (typeof window !== 'undefined') {
    window.Helpers = Helpers;
}