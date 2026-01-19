/**
 * Main JavaScript file for Bridge Application
 * Handles application initialization and global functionality
 */

// Application state
const App = {
    currentUser: null,
    currentView: 'landing',
    initialized: false
};

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', function() {
    Logger.log('Application initializing...', 'info');
    
    try {
        initializeFirebase();
        setupEventListeners();
        checkAuthState();
        hideLoadingSpinner();
        
        App.initialized = true;
        Logger.log('Application initialized successfully', 'success');
    } catch (error) {
        Logger.log('Application initialization failed', 'error', error);
        AlertComponent.show('Failed to initialize application', 'error');
    }
});

/**
 * Initialize Firebase configuration
 */
function initializeFirebase() {
    try {
        firebase.initializeApp(FIREBASE_CONFIG);
        Logger.log('Firebase initialized successfully', 'success');
    } catch (error) {
        Logger.log('Firebase initialization failed', 'error', error);
        throw error;
    }
}

/**
 * Setup global event listeners
 */
function setupEventListeners() {
    // Navigation buttons
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const heroRegisterBtn = document.getElementById('hero-register-btn');
    const heroLearnBtn = document.getElementById('hero-learn-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Modal elements
    const authModal = document.getElementById('auth-modal');
    const closeModal = document.querySelector('.close-modal');
    
    // Form switch buttons
    const switchToRegister = document.getElementById('switch-to-register');
    const switchToLogin = document.getElementById('switch-to-login');
    
    // Event listeners
    if (loginBtn) loginBtn.addEventListener('click', showLoginModal);
    if (registerBtn) registerBtn.addEventListener('click', showRegisterModal);
    if (heroRegisterBtn) heroRegisterBtn.addEventListener('click', showRegisterModal);
    if (heroLearnBtn) heroLearnBtn.addEventListener('click', scrollToFeatures);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    
    if (closeModal) closeModal.addEventListener('click', hideAuthModal);
    if (authModal) authModal.addEventListener('click', handleModalBackdropClick);
    
    if (switchToRegister) switchToRegister.addEventListener('click', switchToRegisterForm);
    if (switchToLogin) switchToLogin.addEventListener('click', switchToLoginForm);
    
    // Form submissions
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) loginForm.addEventListener('submit', AuthManager.handleLogin.bind(AuthManager));
    if (registerForm) registerForm.addEventListener('submit', AuthManager.handleRegister.bind(AuthManager));
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
    
    Logger.log('Event listeners setup completed', 'info');
}

/**
 * Check current authentication state
 */
function checkAuthState() {
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            Logger.log('User authenticated', 'success', { uid: user.uid, email: user.email });
            handleUserAuthenticated(user);
        } else {
            Logger.log('User not authenticated', 'info');
            handleUserSignedOut();
        }
    });
}

/**
 * Handle authenticated user
 */
async function handleUserAuthenticated(user) {
    try {
        App.currentUser = user;
        
        // Get user data from Firestore
        const userData = await DataService.getUserData(user.uid);
        
        if (userData) {
            App.currentUser.role = userData.role;
            App.currentUser.displayName = userData.name || user.displayName;
            App.currentUser.company = userData.company;
            
            showDashboard();
            updateUserInterface();
            Logger.log('User data loaded successfully', 'success');
        } else {
            Logger.log('User data not found in database', 'warning');
            AlertComponent.show('User profile not found. Please contact support.', 'warning');
        }
    } catch (error) {
        Logger.log('Error loading user data', 'error', error);
        AlertComponent.show('Error loading user profile', 'error');
    }
}

/**
 * Handle user signed out
 */
function handleUserSignedOut() {
    App.currentUser = null;
    showLandingPage();
    updateUserInterface();
}

/**
 * Update user interface based on auth state
 */
function updateUserInterface() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (App.currentUser) {
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        if (userName) {
            userName.textContent = App.currentUser.displayName || 'User';
        }
    } else {
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
    }
}

/**
 * Show login modal
 */
function showLoginModal(e) {
    if (e) e.preventDefault();
    
    const authModal = document.getElementById('auth-modal');
    
    switchToLoginForm();
    authModal.classList.remove('hidden');
    
    // Focus on email input
    setTimeout(() => {
        const emailInput = document.getElementById('login-email');
        if (emailInput) emailInput.focus();
    }, 100);
    
    Logger.log('Login modal displayed', 'info');
}

/**
 * Show register modal
 */
function showRegisterModal(e) {
    if (e) e.preventDefault();
    
    const authModal = document.getElementById('auth-modal');
    
    switchToRegisterForm();
    authModal.classList.remove('hidden');
    
    // Focus on name input
    setTimeout(() => {
        const nameInput = document.getElementById('register-name');
        if (nameInput) nameInput.focus();
    }, 100);
    
    Logger.log('Register modal displayed', 'info');
}

/**
 * Hide authentication modal
 */
function hideAuthModal() {
    const authModal = document.getElementById('auth-modal');
    authModal.classList.add('hidden');
    
    // Clear form data
    clearAuthForms();
    
    Logger.log('Auth modal hidden', 'info');
}

/**
 * Switch to register form
 */
function switchToRegisterForm(e) {
    if (e) e.preventDefault();
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    
    clearAuthForms();
}

/**
 * Switch to login form
 */
function switchToLoginForm(e) {
    if (e) e.preventDefault();
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    
    clearAuthForms();
}

/**
 * Clear authentication forms
 */
function clearAuthForms() {
    const forms = document.querySelectorAll('.auth-form');
    forms.forEach(form => {
        if (form.reset) form.reset();
        
        // Clear validation states
        const inputs = form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.classList.remove('input-error', 'input-success');
        });
        
        // Clear error messages
        const errors = form.querySelectorAll('.form-error');
        errors.forEach(error => error.remove());
    });
}

/**
 * Handle modal backdrop click
 */
function handleModalBackdropClick(e) {
    if (e.target === e.currentTarget) {
        hideAuthModal();
    }
}

/**
 * Handle logout
 */
async function handleLogout(e) {
    if (e) e.preventDefault();
    
    try {
        showLoadingSpinner();
        
        await firebase.auth().signOut();
        
        Logger.log('User logged out successfully', 'success');
        AlertComponent.show('Logged out successfully', 'success');
        
        // Redirect to landing page
        showLandingPage();
        
    } catch (error) {
        Logger.log('Logout failed', 'error', error);
        AlertComponent.show('Logout failed. Please try again.', 'error');
    } finally {
        hideLoadingSpinner();
    }
}

/**
 * Show landing page
 */
function showLandingPage() {
    const landingPage = document.getElementById('landing-page');
    const dashboardSection = document.getElementById('dashboard-section');
    
    if (landingPage) landingPage.classList.remove('hidden');
    if (dashboardSection) dashboardSection.classList.add('hidden');
    
    App.currentView = 'landing';
    document.title = 'Bridge - Connecting Investors & Business People';
}

/**
 * Show dashboard
 */
function showDashboard() {
    const landingPage = document.getElementById('landing-page');
    const dashboardSection = document.getElementById('dashboard-section');
    
    if (landingPage) landingPage.classList.add('hidden');
    if (dashboardSection) dashboardSection.classList.remove('hidden');
    
    App.currentView = 'dashboard';
    
    // Initialize dashboard
    if (App.currentUser && App.currentUser.role) {
        DashboardManager.initialize(App.currentUser.role);
        document.title = `Bridge - ${Helpers.capitalizeFirst(App.currentUser.role)} Dashboard`;
    }
}

/**
 * Scroll to features section
 */
function scrollToFeatures(e) {
    if (e) e.preventDefault();
    
    const featuresSection = document.querySelector('.features-section');
    if (featuresSection) {
        featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
}

/**
 * Handle keyboard navigation
 */
function handleKeyboardNavigation(e) {
    // Close modals with Escape key
    if (e.key === 'Escape') {
        const authModal = document.getElementById('auth-modal');
        if (authModal && !authModal.classList.contains('hidden')) {
            hideAuthModal();
        }
    }
    
    // Quick keyboard shortcuts
    if (e.altKey && e.key === 'l') {  // Alt+L for login
        e.preventDefault();
        if (!App.currentUser) showLoginModal();
    }
    
    if (e.altKey && e.key === 'r') {  // Alt+R for register
        e.preventDefault();
        if (!App.currentUser) showRegisterModal();
    }
}

/**
 * Show loading spinner
 */
function showLoadingSpinner() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) spinner.classList.remove('hidden');
}

/**
 * Hide loading spinner
 */
function hideLoadingSpinner() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) spinner.classList.add('hidden');
}

/**
 * Global error handler
 */
window.addEventListener('error', function(e) {
    Logger.log('Global error caught', 'error', {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        error: e.error
    });
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', function(e) {
    Logger.log('Unhandled promise rejection', 'error', e.reason);
    e.preventDefault(); // Prevent the default handling
});

// Export for debugging
window.App = App;