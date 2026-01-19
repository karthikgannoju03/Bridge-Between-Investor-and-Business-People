/**
 * Authentication Manager for Bridge Application
 * Handles UI authentication logic and form validation
 */

const AuthManager = {
    
    /**
     * Handle login form submission
     * @param {Event} event - Form submit event
     */
    handleLogin: async function(event) {
        event.preventDefault();
        
        const form = event.target;
        const email = form.querySelector('#login-email').value.trim();
        const password = form.querySelector('#login-password').value;
        
        // Clear previous errors
        this.clearFormErrors(form);
        
        // Validate form
        if (!this.validateLoginForm(email, password)) {
            return;
        }
        
        try {
            // Show loading state
            this.setFormLoading(form, true);
            
            // Attempt login
            await AuthService.login(email, password);
            
            // Success - modal will be closed by global auth state handler
            AlertComponent.success('Welcome back! Login successful.');
            
        } catch (error) {
            Logger.log('Login attempt failed', 'error', error);
            this.showFormError(form, error.message);
            AlertComponent.error(error.message);
        } finally {
            this.setFormLoading(form, false);
        }
    },
    
    /**
     * Handle registration form submission
     * @param {Event} event - Form submit event
     */
    handleRegister: async function(event) {
        event.preventDefault();
        
        const form = event.target;
        const userData = {
            name: form.querySelector('#register-name').value.trim(),
            email: form.querySelector('#register-email').value.trim(),
            password: form.querySelector('#register-password').value,
            role: form.querySelector('#register-role').value,
            company: form.querySelector('#register-company').value.trim()
        };
        
        // Clear previous errors
        this.clearFormErrors(form);
        
        // Validate form
        if (!this.validateRegistrationForm(userData)) {
            return;
        }
        
        try {
            // Show loading state
            this.setFormLoading(form, true);
            
            // Attempt registration
            await AuthService.register(userData);
            
            // Success
            AlertComponent.success('Registration successful! Welcome to Bridge.');
            
        } catch (error) {
            Logger.log('Registration attempt failed', 'error', error);
            this.showFormError(form, error.message);
            AlertComponent.error(error.message);
        } finally {
            this.setFormLoading(form, false);
        }
    },
    
    /**
     * Validate login form
     * @param {string} email - Email address
     * @param {string} password - Password
     * @returns {boolean} Is valid
     */
    validateLoginForm: function(email, password) {
        let isValid = true;
        
        // Email validation
        if (!email) {
            this.showFieldError('login-email', 'Email is required');
            isValid = false;
        } else if (!Helpers.isValidEmail(email)) {
            this.showFieldError('login-email', 'Please enter a valid email address');
            isValid = false;
        }
        
        // Password validation
        if (!password) {
            this.showFieldError('login-password', 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            this.showFieldError('login-password', 'Password must be at least 6 characters');
            isValid = false;
        }
        
        return isValid;
    },
    
    /**
     * Validate registration form
     * @param {Object} userData - User data
     * @returns {boolean} Is valid
     */
    validateRegistrationForm: function(userData) {
        let isValid = true;
        
        // Name validation
        if (!userData.name) {
            this.showFieldError('register-name', 'Full name is required');
            isValid = false;
        } else if (userData.name.length < 2) {
            this.showFieldError('register-name', 'Name must be at least 2 characters');
            isValid = false;
        }
        
        // Email validation
        if (!userData.email) {
            this.showFieldError('register-email', 'Email is required');
            isValid = false;
        } else if (!Helpers.isValidEmail(userData.email)) {
            this.showFieldError('register-email', 'Please enter a valid email address');
            isValid = false;
        }
        
        // Password validation
        const passwordValidation = Helpers.validatePassword(userData.password);
        if (!passwordValidation.isValid) {
            this.showFieldError('register-password', passwordValidation.feedback[0] || 'Password is invalid');
            isValid = false;
        }
        
        // Role validation
        if (!userData.role) {
            this.showFieldError('register-role', 'Please select your role');
            isValid = false;
        }
        
        return isValid;
    },
    
    /**
     * Show field error
     * @param {string} fieldId - Field ID
     * @param {string} message - Error message
     */
    showFieldError: function(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        // Add error class
        field.classList.add('input-error');
        
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.form-error');
        if (existingError) {
            existingError.remove();
        }
        
        // Add error message
        const errorElement = document.createElement('span');
        errorElement.className = 'form-error';
        errorElement.textContent = message;
        field.parentNode.appendChild(errorElement);
        
        // Clear error on input
        field.addEventListener('input', () => {
            this.clearFieldError(fieldId);
        }, { once: true });
    },
    
    /**
     * Clear field error
     * @param {string} fieldId - Field ID
     */
    clearFieldError: function(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        field.classList.remove('input-error');
        
        const errorElement = field.parentNode.querySelector('.form-error');
        if (errorElement) {
            errorElement.remove();
        }
    },
    
    /**
     * Show form error
     * @param {HTMLFormElement} form - Form element
     * @param {string} message - Error message
     */
    showFormError: function(form, message) {
        // Remove existing error
        const existingError = form.querySelector('.form-error-general');
        if (existingError) {
            existingError.remove();
        }
        
        // Create error element
        const errorElement = document.createElement('div');
        errorElement.className = 'form-error form-error-general';
        errorElement.textContent = message;
        errorElement.style.marginBottom = '1rem';
        
        // Insert at the top of the form
        form.insertBefore(errorElement, form.firstChild);
    },
    
    /**
     * Clear all form errors
     * @param {HTMLFormElement} form - Form element
     */
    clearFormErrors: function(form) {
        // Clear field errors
        const errorInputs = form.querySelectorAll('.input-error');
        errorInputs.forEach(input => {
            input.classList.remove('input-error');
        });
        
        // Clear error messages
        const errorMessages = form.querySelectorAll('.form-error');
        errorMessages.forEach(error => {
            error.remove();
        });
    },
    
    /**
     * Set form loading state
     * @param {HTMLFormElement} form - Form element
     * @param {boolean} isLoading - Loading state
     */
    setFormLoading: function(form, isLoading) {
        const submitButton = form.querySelector('button[type="submit"]');
        const inputs = form.querySelectorAll('input, select, textarea');
        
        if (isLoading) {
            submitButton.classList.add('btn-loading');
            submitButton.disabled = true;
            inputs.forEach(input => input.disabled = true);
        } else {
            submitButton.classList.remove('btn-loading');
            submitButton.disabled = false;
            inputs.forEach(input => input.disabled = false);
        }
    },
    
    /**
     * Add real-time form validation
     * @param {HTMLFormElement} form - Form element
     */
    addRealtimeValidation: function(form) {
        const inputs = form.querySelectorAll('input[required], select[required]');
        
        inputs.forEach(input => {
            // Add validation on blur
            input.addEventListener('blur', () => {
                this.validateField(input);
            });
            
            // Clear errors on input
            input.addEventListener('input', () => {
                if (input.classList.contains('input-error')) {
                    this.clearFieldError(input.id);
                }
            });
        });
    },
    
    /**
     * Validate individual field
     * @param {HTMLInputElement} field - Field element
     */
    validateField: function(field) {
        const value = field.value.trim();
        let isValid = true;
        let message = '';
        
        // Required validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'This field is required';
        }
        
        // Type-specific validation
        if (isValid && value) {
            switch (field.type) {
                case 'email':
                    if (!Helpers.isValidEmail(value)) {
                        isValid = false;
                        message = 'Please enter a valid email address';
                    }
                    break;
                    
                case 'password':
                    if (field.id === 'register-password') {
                        const passwordValidation = Helpers.validatePassword(value);
                        if (!passwordValidation.isValid) {
                            isValid = false;
                            message = passwordValidation.feedback[0] || 'Password is invalid';
                        }
                    }
                    break;
            }
        }
        
        // Show/clear error
        if (!isValid) {
            this.showFieldError(field.id, message);
        } else {
            this.clearFieldError(field.id);
        }
        
        return isValid;
    },
    
    /**
     * Initialize password strength indicator
     * @param {HTMLInputElement} passwordField - Password field
     */
    initPasswordStrength: function(passwordField) {
        // Create strength indicator
        const strengthContainer = document.createElement('div');
        strengthContainer.className = 'password-strength';
        strengthContainer.innerHTML = `
            <div class="strength-bar">
                <div class="strength-fill"></div>
            </div>
            <div class="strength-text"></div>
        `;
        
        passwordField.parentNode.appendChild(strengthContainer);
        
        const strengthFill = strengthContainer.querySelector('.strength-fill');
        const strengthText = strengthContainer.querySelector('.strength-text');
        
        // Update on input
        passwordField.addEventListener('input', () => {
            const password = passwordField.value;
            const validation = Helpers.validatePassword(password);
            
            let strengthClass = '';
            let strengthLabel = '';
            
            if (!password) {
                strengthClass = '';
                strengthLabel = '';
            } else if (validation.score <= 2) {
                strengthClass = 'strength-weak';
                strengthLabel = 'Weak';
            } else if (validation.score <= 3) {
                strengthClass = 'strength-fair';
                strengthLabel = 'Fair';
            } else if (validation.score <= 4) {
                strengthClass = 'strength-good';
                strengthLabel = 'Good';
            } else {
                strengthClass = 'strength-strong';
                strengthLabel = 'Strong';
            }
            
            strengthFill.className = `strength-fill ${strengthClass}`;
            strengthText.textContent = strengthLabel;
        });
    },
    
    /**
     * Handle forgot password
     * @param {string} email - Email address
     */
    handleForgotPassword: async function(email) {
        if (!email) {
            AlertComponent.error('Please enter your email address first');
            return;
        }
        
        if (!Helpers.isValidEmail(email)) {
            AlertComponent.error('Please enter a valid email address');
            return;
        }
        
        try {
            await AuthService.sendPasswordResetEmail(email);
            AlertComponent.success('Password reset email sent! Check your inbox.');
        } catch (error) {
            Logger.log('Password reset failed', 'error', error);
            AlertComponent.error(error.message);
        }
    }
};

// Initialize authentication event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Add real-time validation to forms
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        AuthManager.addRealtimeValidation(loginForm);
    }
    
    if (registerForm) {
        AuthManager.addRealtimeValidation(registerForm);
        
        // Add password strength indicator
        const passwordField = document.getElementById('register-password');
        if (passwordField) {
            AuthManager.initPasswordStrength(passwordField);
        }
    }
});

// Make AuthManager available globally
if (typeof window !== 'undefined') {
    window.AuthManager = AuthManager;
}