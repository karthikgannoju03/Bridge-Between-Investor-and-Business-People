/**
 * Alert Component for Bridge Application
 * Handles displaying notifications and alerts to users
 */

const AlertComponent = {
    // Alert container element
    container: null,
    
    // Alert queue
    alertQueue: [],
    
    // Configuration
    config: {
        duration: 5000, // Default duration in milliseconds
        maxAlerts: 5,   // Maximum number of alerts shown at once
        position: 'top-right' // Position: top-right, top-left, bottom-right, bottom-left
    },

    /**
     * Initialize the alert system
     */
    init: function() {
        this.container = document.getElementById('alert-container');
        if (!this.container) {
            this.createContainer();
        }
        
        // Apply positioning
        this.applyPosition();
        
        Logger.log('Alert component initialized', 'info');
    },

    /**
     * Create alert container if it doesn't exist
     */
    createContainer: function() {
        this.container = document.createElement('div');
        this.container.id = 'alert-container';
        this.container.className = 'alert-container';
        document.body.appendChild(this.container);
    },

    /**
     * Apply positioning styles to container
     */
    applyPosition: function() {
        if (!this.container) return;

        // Remove existing position classes
        this.container.className = 'alert-container';
        
        // Add position class
        this.container.classList.add(`alert-${this.config.position}`);
    },

    /**
     * Show alert message
     * @param {string} message - Alert message
     * @param {string} type - Alert type (success, error, warning, info)
     * @param {number} duration - Duration in milliseconds (optional)
     * @param {Object} options - Additional options
     */
    show: function(message, type = 'info', duration = null, options = {}) {
        if (!this.container) {
            this.init();
        }

        const alertData = {
            id: this.generateAlertId(),
            message,
            type,
            duration: duration || this.config.duration,
            timestamp: Date.now(),
            ...options
        };

        // Add to queue
        this.alertQueue.push(alertData);

        // Manage queue size
        if (this.alertQueue.length > this.config.maxAlerts) {
            const oldestAlert = this.alertQueue.shift();
            this.removeAlert(oldestAlert.id);
        }

        // Create and show alert
        this.createAlert(alertData);

        // Log the alert
        Logger.log(`Alert shown: ${message}`, type === 'error' ? 'error' : 'info');

        return alertData.id;
    },

    /**
     * Show success alert
     * @param {string} message - Success message
     * @param {number} duration - Duration (optional)
     * @param {Object} options - Options (optional)
     */
    success: function(message, duration = null, options = {}) {
        return this.show(message, 'success', duration, options);
    },

    /**
     * Show error alert
     * @param {string} message - Error message
     * @param {number} duration - Duration (optional)
     * @param {Object} options - Options (optional)
     */
    error: function(message, duration = null, options = {}) {
        return this.show(message, 'error', duration || 8000, options);
    },

    /**
     * Show warning alert
     * @param {string} message - Warning message
     * @param {number} duration - Duration (optional)
     * @param {Object} options - Options (optional)
     */
    warning: function(message, duration = null, options = {}) {
        return this.show(message, 'warning', duration, options);
    },

    /**
     * Show info alert
     * @param {string} message - Info message
     * @param {number} duration - Duration (optional)
     * @param {Object} options - Options (optional)
     */
    info: function(message, duration = null, options = {}) {
        return this.show(message, 'info', duration, options);
    },

    /**
     * Create alert element
     * @param {Object} alertData - Alert data
     */
    createAlert: function(alertData) {
        const alertElement = document.createElement('div');
        alertElement.className = `alert alert-${alertData.type}`;
        alertElement.id = `alert-${alertData.id}`;
        alertElement.setAttribute('data-alert-id', alertData.id);

        // Alert icon
        const icon = this.getAlertIcon(alertData.type);
        
        // Alert content
        alertElement.innerHTML = `
            <div class="alert-content">
                <div class="alert-icon">
                    <i class="fas ${icon}"></i>
                </div>
                <div class="alert-message">${this.escapeHtml(alertData.message)}</div>
                <div class="alert-actions">
                    <button class="alert-close" onclick="AlertComponent.dismiss('${alertData.id}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="alert-progress">
                <div class="alert-progress-bar"></div>
            </div>
        `;

        // Add animation classes
        alertElement.classList.add('alert-enter');

        // Append to container
        this.container.appendChild(alertElement);

        // Trigger entrance animation
        setTimeout(() => {
            alertElement.classList.remove('alert-enter');
            alertElement.classList.add('alert-show');
        }, 10);

        // Start progress bar animation
        if (alertData.duration > 0) {
            this.startProgressBar(alertElement, alertData.duration);
            
            // Auto dismiss
            setTimeout(() => {
                this.dismiss(alertData.id);
            }, alertData.duration);
        }

        // Add click handlers
        this.addAlertInteractions(alertElement, alertData);
    },

    /**
     * Get icon for alert type
     * @param {string} type - Alert type
     * @returns {string} Icon class
     */
    getAlertIcon: function(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    },

    /**
     * Start progress bar animation
     * @param {HTMLElement} alertElement - Alert element
     * @param {number} duration - Duration in milliseconds
     */
    startProgressBar: function(alertElement, duration) {
        const progressBar = alertElement.querySelector('.alert-progress-bar');
        if (progressBar) {
            progressBar.style.transition = `width ${duration}ms linear`;
            progressBar.style.width = '0%';
        }
    },

    /**
     * Add interactions to alert
     * @param {HTMLElement} alertElement - Alert element
     * @param {Object} alertData - Alert data
     */
    addAlertInteractions: function(alertElement, alertData) {
        // Pause on hover
        alertElement.addEventListener('mouseenter', () => {
            const progressBar = alertElement.querySelector('.alert-progress-bar');
            if (progressBar) {
                progressBar.style.animationPlayState = 'paused';
            }
        });

        // Resume on leave
        alertElement.addEventListener('mouseleave', () => {
            const progressBar = alertElement.querySelector('.alert-progress-bar');
            if (progressBar) {
                progressBar.style.animationPlayState = 'running';
            }
        });

        // Click to dismiss (except for buttons)
        alertElement.addEventListener('click', (e) => {
            if (!e.target.closest('.alert-actions')) {
                this.dismiss(alertData.id);
            }
        });
    },

    /**
     * Dismiss alert
     * @param {string} alertId - Alert ID
     */
    dismiss: function(alertId) {
        const alertElement = document.getElementById(`alert-${alertId}`);
        if (!alertElement) return;

        // Add exit animation
        alertElement.classList.remove('alert-show');
        alertElement.classList.add('alert-exit');

        // Remove from DOM after animation
        setTimeout(() => {
            this.removeAlert(alertId);
        }, 300);

        // Remove from queue
        this.alertQueue = this.alertQueue.filter(alert => alert.id !== alertId);
    },

    /**
     * Remove alert from DOM
     * @param {string} alertId - Alert ID
     */
    removeAlert: function(alertId) {
        const alertElement = document.getElementById(`alert-${alertId}`);
        if (alertElement && alertElement.parentNode) {
            alertElement.parentNode.removeChild(alertElement);
        }
    },

    /**
     * Dismiss all alerts
     */
    dismissAll: function() {
        this.alertQueue.forEach(alert => {
            this.dismiss(alert.id);
        });
        this.alertQueue = [];
    },

    /**
     * Generate unique alert ID
     * @returns {string} Unique ID
     */
    generateAlertId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml: function(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Set alert configuration
     * @param {Object} newConfig - New configuration
     */
    setConfig: function(newConfig) {
        this.config = { ...this.config, ...newConfig };
        this.applyPosition();
    },

    /**
     * Get current alerts
     * @returns {Array} Current alerts
     */
    getCurrentAlerts: function() {
        return [...this.alertQueue];
    },

    /**
     * Clear all alerts immediately
     */
    clear: function() {
        this.alertQueue.forEach(alert => {
            this.removeAlert(alert.id);
        });
        this.alertQueue = [];
    }
};

// Add CSS styles for alerts if not already present
if (!document.getElementById('alert-styles')) {
    const style = document.createElement('style');
    style.id = 'alert-styles';
    style.textContent = `
        .alert-container {
            position: fixed;
            z-index: 10000;
            pointer-events: none;
        }
        
        .alert-container.alert-top-right {
            top: 20px;
            right: 20px;
        }
        
        .alert-container.alert-top-left {
            top: 20px;
            left: 20px;
        }
        
        .alert-container.alert-bottom-right {
            bottom: 20px;
            right: 20px;
        }
        
        .alert-container.alert-bottom-left {
            bottom: 20px;
            left: 20px;
        }
        
        .alert {
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            margin-bottom: 10px;
            max-width: 400px;
            min-width: 300px;
            overflow: hidden;
            pointer-events: auto;
            position: relative;
            transform: translateX(400px);
            transition: all 0.3s ease;
        }
        
        .alert.alert-enter {
            opacity: 0;
            transform: translateX(400px);
        }
        
        .alert.alert-show {
            opacity: 1;
            transform: translateX(0);
        }
        
        .alert.alert-exit {
            opacity: 0;
            transform: translateX(400px);
        }
        
        .alert-content {
            display: flex;
            align-items: flex-start;
            padding: 16px;
        }
        
        .alert-icon {
            flex-shrink: 0;
            margin-right: 12px;
            margin-top: 2px;
        }
        
        .alert-icon i {
            font-size: 20px;
        }
        
        .alert-message {
            flex: 1;
            font-size: 14px;
            line-height: 1.4;
            color: #333;
        }
        
        .alert-actions {
            flex-shrink: 0;
            margin-left: 12px;
        }
        
        .alert-close {
            background: none;
            border: none;
            color: #999;
            cursor: pointer;
            font-size: 14px;
            padding: 4px;
            transition: color 0.2s ease;
        }
        
        .alert-close:hover {
            color: #666;
        }
        
        .alert-progress {
            height: 3px;
            background: rgba(0,0,0,0.1);
        }
        
        .alert-progress-bar {
            height: 100%;
            width: 100%;
            transition: width linear;
        }
        
        .alert-success .alert-icon i { color: #28a745; }
        .alert-success .alert-progress-bar { background: #28a745; }
        
        .alert-error .alert-icon i { color: #dc3545; }
        .alert-error .alert-progress-bar { background: #dc3545; }
        
        .alert-warning .alert-icon i { color: #ffc107; }
        .alert-warning .alert-progress-bar { background: #ffc107; }
        
        .alert-info .alert-icon i { color: #17a2b8; }
        .alert-info .alert-progress-bar { background: #17a2b8; }
        
        @media (max-width: 480px) {
            .alert-container {
                left: 10px !important;
                right: 10px !important;
            }
            
            .alert {
                max-width: none;
                min-width: auto;
            }
            
            .alert.alert-enter,
            .alert.alert-exit {
                transform: translateY(-100px);
            }
            
            .alert.alert-show {
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AlertComponent.init());
} else {
    AlertComponent.init();
}

// Make AlertComponent available globally
if (typeof window !== 'undefined') {
    window.AlertComponent = AlertComponent;
}