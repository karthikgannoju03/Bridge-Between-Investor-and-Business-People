/**
 * Dashboard Manager for Bridge Application
 * Handles dashboard UI and navigation for different user roles
 */

const DashboardManager = {
    currentRole: null,
    currentView: 'overview',
    userData: null,

    /**
     * Initialize dashboard for user role
     * @param {string} role - User role
     */
    initialize: function(role) {
        this.currentRole = role;
        this.userData = App.currentUser;
        
        Logger.log(`Initializing dashboard for role: ${role}`, 'info');
        
        // Setup dashboard UI
        this.setupSidebar();
        this.setupDashboardTitle();
        this.showView('overview');
        
        Logger.logUserAction('dashboard_accessed', { role });
    },

    /**
     * Setup sidebar navigation based on user role
     */
    setupSidebar: function() {
        const sidebarMenu = document.getElementById('sidebar-menu');
        if (!sidebarMenu) return;

        const menuItems = this.getMenuItems(this.currentRole);
        
        sidebarMenu.innerHTML = menuItems.map(item => `
            <li>
                <a href="#" onclick="DashboardManager.showView('${item.view}')" data-view="${item.view}">
                    <i class="fas ${item.icon}"></i>
                    ${item.label}
                </a>
            </li>
        `).join('');
    },

    /**
     * Get menu items for user role
     * @param {string} role - User role
     * @returns {Array} Menu items
     */
    getMenuItems: function(role) {
        const baseItems = [
            { view: 'overview', label: 'Overview', icon: 'fa-tachometer-alt' },
            { view: 'profile', label: 'Profile', icon: 'fa-user' },
            { view: 'messages', label: 'Messages', icon: 'fa-envelope' },
            { view: 'settings', label: 'Settings', icon: 'fa-cog' }
        ];

        const roleSpecificItems = {
            [USER_ROLES.INVESTOR]: [
                { view: 'my-proposals', label: 'My Proposals', icon: 'fa-hand-holding-usd' },
                { view: 'create-investor_proposals', label: 'Create Proposal', icon: 'fa-plus' },
                { view: 'browse-business_ideas', label: 'Browse Ideas', icon: 'fa-lightbulb' },
                { view: 'browse-loan_details', label: 'Browse Loans', icon: 'fa-university' }
            ],
            [USER_ROLES.BUSINESS_PERSON]: [
                { view: 'my-ideas', label: 'My Ideas', icon: 'fa-lightbulb' },
                { view: 'create-business_ideas', label: 'Create Business Idea', icon: 'fa-plus' },
                { view: 'browse-investor_proposals', label: 'Browse Investors', icon: 'fa-hand-holding-usd' },
                { view: 'browse-advisor_solutions', label: 'Get Advice', icon: 'fa-user-tie' }
            ],
            [USER_ROLES.BANKER]: [
                { view: 'my-loans', label: 'My Loan Products', icon: 'fa-university' },
                { view: 'create-loan_details', label: 'Create Loan Product', icon: 'fa-plus' },
                { view: 'browse-business_ideas', label: 'Browse Businesses', icon: 'fa-lightbulb' },
                { view: 'applications', label: 'Applications', icon: 'fa-file-alt' }
            ],
            [USER_ROLES.BUSINESS_ADVISOR]: [
                { view: 'my-solutions', label: 'My Solutions', icon: 'fa-user-tie' },
                { view: 'create-advisor_solutions', label: 'Create Solution', icon: 'fa-plus' },
                { view: 'browse-business_ideas', label: 'Browse Businesses', icon: 'fa-lightbulb' },
                { view: 'consultations', label: 'Consultations', icon: 'fa-handshake' }
            ]
        };

        const specificItems = roleSpecificItems[role] || [];
        
        // Insert role-specific items after overview
        return [
            baseItems[0], // Overview
            ...specificItems,
            ...baseItems.slice(1) // Profile, Messages, Settings
        ];
    },

    /**
     * Setup dashboard title
     */
    setupDashboardTitle: function() {
        const dashboardTitle = document.getElementById('dashboard-title');
        if (dashboardTitle) {
            dashboardTitle.textContent = `${Helpers.capitalizeFirst(this.currentRole.replace('_', ' '))} Dashboard`;
        }
    },

    /**
     * Show specific dashboard view
     * @param {string} view - View name
     */
    showView: async function(view) {
        this.currentView = view;
        
        // Update sidebar active state
        this.updateSidebarActive(view);
        
        // Get dashboard content container
        const contentContainer = document.getElementById('dashboard-content');
        if (!contentContainer) return;

        // Show loading state
        contentContainer.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';

        try {
            let content = '';
            
            switch (view) {
                case 'overview':
                    content = await this.renderOverview();
                    break;
                case 'profile':
                    content = await this.renderProfile();
                    break;
                case 'messages':
                    content = await this.renderMessages();
                    break;
                case 'settings':
                    content = this.renderSettings();
                    break;
                default:
                    if (view.startsWith('create-')) {
                        const contentType = view.replace('create-', '');
                        content = this.renderCreateForm(contentType);
                    } else if (view.startsWith('my-')) {
                        const contentType = this.getContentTypeFromView(view);
                        content = await this.renderMyContent(contentType);
                    } else if (view.startsWith('browse-')) {
                        const contentType = view.replace('browse-', '');
                        content = await this.renderBrowseContent(contentType);
                    } else {
                        content = this.renderNotFound();
                    }
            }
            
            contentContainer.innerHTML = content;
            
            Logger.logUserAction('dashboard_view_changed', { view, role: this.currentRole });
            
        } catch (error) {
            Logger.log('Failed to render dashboard view', 'error', error);
            contentContainer.innerHTML = this.renderError('Failed to load content');
        }
    },

    /**
     * Update sidebar active state
     * @param {string} view - Active view
     */
    updateSidebarActive: function(view) {
        const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
        sidebarLinks.forEach(link => {
            if (link.getAttribute('data-view') === view) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },

    /**
     * Render overview dashboard
     * @returns {Promise<string>} HTML content
     */
    renderOverview: async function() {
        try {
            // Get dashboard statistics
            const stats = await DataService.getDashboardStats(this.currentRole, this.userData.uid);
            
            // Role-specific stats
            const roleStats = this.getRoleSpecificStats(stats);
            
            return `
                <div class="dashboard-header">
                    <h1 class="dashboard-title">Welcome back, ${this.userData.displayName || 'User'}!</h1>
                    <p class="dashboard-subtitle">Here's what's happening with your ${this.currentRole.replace('_', ' ')} activities.</p>
                </div>
                
                <div class="dashboard-stats">
                    ${roleStats.map(stat => DashboardComponents.createStatCard(stat)).join('')}
                </div>
                
                <div class="quick-actions">
                    <h3>Quick Actions</h3>
                    <div class="action-grid">
                        ${this.getQuickActions().map(action => DashboardComponents.createActionCard(action)).join('')}
                    </div>
                </div>
                
                <div class="content-section">
                    <div class="section-header">
                        <h3 class="section-title">Recent Activity</h3>
                    </div>
                    <div class="section-content">
                        ${await this.renderRecentActivity()}
                    </div>
                </div>
            `;
        } catch (error) {
            Logger.log('Failed to render overview', 'error', error);
            return this.renderError('Failed to load dashboard overview');
        }
    },

    /**
     * Get role-specific statistics
     * @param {Object} stats - Raw statistics
     * @returns {Array} Formatted stats
     */
    getRoleSpecificStats: function(stats) {
        const baseStats = [
            {
                title: 'Total Posts',
                value: stats.totalPosts || 0,
                icon: 'fa-file-alt',
                color: 'primary',
                change: 12
            },
            {
                title: 'Total Views',
                value: stats.totalViews || 0,
                icon: 'fa-eye',
                color: 'success',
                change: 8
            },
            {
                title: 'Messages',
                value: stats.totalMessages || 0,
                icon: 'fa-envelope',
                color: 'warning',
                change: -2
            }
        ];

        const roleSpecificStats = {
            [USER_ROLES.INVESTOR]: [
                ...baseStats,
                {
                    title: 'Active Proposals',
                    value: stats.activeProposals || 0,
                    icon: 'fa-hand-holding-usd',
                    color: 'primary'
                }
            ],
            [USER_ROLES.BUSINESS_PERSON]: [
                ...baseStats,
                {
                    title: 'Business Ideas',
                    value: stats.businessIdeas || 0,
                    icon: 'fa-lightbulb',
                    color: 'warning'
                }
            ],
            [USER_ROLES.BANKER]: [
                ...baseStats,
                {
                    title: 'Loan Products',
                    value: stats.loanProducts || 0,
                    icon: 'fa-university',
                    color: 'success'
                }
            ],
            [USER_ROLES.BUSINESS_ADVISOR]: [
                ...baseStats,
                {
                    title: 'Solutions Posted',
                    value: stats.solutions || 0,
                    icon: 'fa-user-tie',
                    color: 'primary'
                }
            ]
        };

        return roleSpecificStats[this.currentRole] || baseStats;
    },

    /**
     * Get quick actions for role
     * @returns {Array} Quick actions
     */
    getQuickActions: function() {
        const roleActions = {
            [USER_ROLES.INVESTOR]: [
                {
                    title: 'Create Proposal',
                    description: 'Post a new investment proposal',
                    icon: 'fa-plus',
                    onClick: "DashboardManager.showView('create-investor_proposals')"
                },
                {
                    title: 'Browse Ideas',
                    description: 'Find business opportunities',
                    icon: 'fa-search',
                    onClick: "DashboardManager.showView('browse-business_ideas')"
                }
            ],
            [USER_ROLES.BUSINESS_PERSON]: [
                {
                    title: 'Post Business Idea',
                    description: 'Share your business concept',
                    icon: 'fa-lightbulb',
                    onClick: "DashboardManager.showView('create-business_ideas')"
                },
                {
                    title: 'Find Investors',
                    description: 'Connect with potential investors',
                    icon: 'fa-search',
                    onClick: "DashboardManager.showView('browse-investor_proposals')"
                }
            ],
            [USER_ROLES.BANKER]: [
                {
                    title: 'Add Loan Product',
                    description: 'Create new loan offering',
                    icon: 'fa-plus',
                    onClick: "DashboardManager.showView('create-loan_details')"
                },
                {
                    title: 'View Applications',
                    description: 'Review loan applications',
                    icon: 'fa-file-alt',
                    onClick: "DashboardManager.showView('applications')"
                }
            ],
            [USER_ROLES.BUSINESS_ADVISOR]: [
                {
                    title: 'Post Solution',
                    description: 'Share your expertise',
                    icon: 'fa-plus',
                    onClick: "DashboardManager.showView('create-advisor_solutions')"
                },
                {
                    title: 'Browse Businesses',
                    description: 'Find clients to help',
                    icon: 'fa-search',
                    onClick: "DashboardManager.showView('browse-business_ideas')"
                }
            ]
        };

        return roleActions[this.currentRole] || [];
    },

    /**
     * Render recent activity
     * @returns {Promise<string>} HTML content
     */
    renderRecentActivity: async function() {
        // This would fetch and display recent activities
        return `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <h3>No Recent Activity</h3>
                <p>Your recent activities will appear here once you start using the platform.</p>
            </div>
        `;
    },

    /**
     * Render profile section
     * @returns {Promise<string>} HTML content
     */
    renderProfile: async function() {
        return `
            <div class="dashboard-header">
                <h1 class="dashboard-title">Profile Settings</h1>
                <p class="dashboard-subtitle">Manage your account information and preferences.</p>
            </div>
            
            <div class="content-section">
                <div class="section-header">
                    <h3 class="section-title">Profile Information</h3>
                </div>
                <div class="section-content">
                    <div class="dashboard-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Full Name</label>
                                <input type="text" value="${this.userData.displayName || ''}" readonly>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" value="${this.userData.email || ''}" readonly>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Role</label>
                                <input type="text" value="${Helpers.capitalizeFirst(this.userData.role?.replace('_', ' ') || '')}" readonly>
                            </div>
                            <div class="form-group">
                                <label>Company</label>
                                <input type="text" value="${this.userData.company || 'Not specified'}" readonly>
                            </div>
                        </div>
                        <div class="form-actions">
                            <button type="button" class="btn btn-primary" onclick="AlertComponent.info('Profile editing will be implemented soon')">
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render messages section
     * @returns {Promise<string>} HTML content
     */
    renderMessages: async function() {
        return `
            <div class="dashboard-header">
                <h1 class="dashboard-title">Messages</h1>
                <p class="dashboard-subtitle">Communicate with other users on the platform.</p>
            </div>
            
            <div class="content-section">
                <div class="section-content">
                    <div class="empty-state">
                        <i class="fas fa-envelope"></i>
                        <h3>No Messages Yet</h3>
                        <p>Your conversations will appear here when you start connecting with other users.</p>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render settings section
     * @returns {string} HTML content
     */
    renderSettings: function() {
        return `
            <div class="dashboard-header">
                <h1 class="dashboard-title">Settings</h1>
                <p class="dashboard-subtitle">Customize your account preferences and privacy settings.</p>
            </div>
            
            <div class="content-section">
                <div class="section-header">
                    <h3 class="section-title">Account Settings</h3>
                </div>
                <div class="section-content">
                    <div class="empty-state">
                        <i class="fas fa-cog"></i>
                        <h3>Settings Coming Soon</h3>
                        <p>Advanced settings and preferences will be available in a future update.</p>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render create form for content type
     * @param {string} contentType - Content type
     * @returns {string} HTML content
     */
    renderCreateForm: function(contentType) {
        return DashboardComponents.createContentForm(contentType);
    },

    /**
     * Render user's own content
     * @param {string} contentType - Content type
     * @returns {Promise<string>} HTML content
     */
    renderMyContent: async function(contentType) {
        try {
            const content = await DataService.getUserContent(this.userData.uid, contentType);
            const displayName = DashboardComponents.getTypeDisplayName(contentType);
            
            let contentHtml = '';
            
            if (content.length === 0) {
                contentHtml = DashboardComponents.createEmptyState(contentType, `Start by creating your first ${displayName.toLowerCase()}.`);
            } else {
                contentHtml = `
                    <div class="content-grid">
                        ${content.map(item => DashboardComponents.createContentCard(item, contentType)).join('')}
                    </div>
                `;
            }
            
            return `
                <div class="dashboard-header">
                    <h1 class="dashboard-title">My ${displayName}s</h1>
                    <p class="dashboard-subtitle">Manage your ${displayName.toLowerCase()}s.</p>
                </div>
                
                <div class="content-section">
                    <div class="section-header">
                        <h3 class="section-title">Your ${displayName}s (${content.length})</h3>
                        <button class="btn btn-primary" onclick="DashboardManager.showView('create-${contentType}')">
                            <i class="fas fa-plus"></i> Create New
                        </button>
                    </div>
                    <div class="section-content">
                        ${contentHtml}
                    </div>
                </div>
            `;
            
        } catch (error) {
            Logger.log('Failed to render user content', 'error', error);
            return this.renderError('Failed to load your content');
        }
    },

    /**
     * Render browse content section
     * @param {string} contentType - Content type
     * @returns {Promise<string>} HTML content
     */
    renderBrowseContent: async function(contentType) {
        try {
            // Get appropriate data service method
            let content = [];
            const displayName = DashboardComponents.getTypeDisplayName(contentType);
            
            switch (contentType) {
                case 'investor_proposals':
                    content = await DataService.getInvestorProposals({ limit: 20 });
                    break;
                case 'business_ideas':
                    content = await DataService.getBusinessIdeas({ limit: 20 });
                    break;
                case 'loan_details':
                    content = await DataService.getLoanDetails({ limit: 20 });
                    break;
                case 'advisor_solutions':
                    content = await DataService.getAdvisorSolutions({ limit: 20 });
                    break;
            }
            
            let contentHtml = '';
            
            if (content.length === 0) {
                contentHtml = `
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <h3>No ${displayName}s Found</h3>
                        <p>There are no ${displayName.toLowerCase()}s available at the moment. Check back later!</p>
                    </div>
                `;
            } else {
                contentHtml = `
                    <div class="content-grid">
                        ${content.map(item => this.createBrowseCard(item, contentType)).join('')}
                    </div>
                `;
            }
            
            return `
                <div class="dashboard-header">
                    <h1 class="dashboard-title">Browse ${displayName}s</h1>
                    <p class="dashboard-subtitle">Discover ${displayName.toLowerCase()}s from other users.</p>
                </div>
                
                <div class="content-filters">
                    <div class="filter-row">
                        <div class="search-box">
                            <i class="fas fa-search"></i>
                            <input type="text" placeholder="Search ${displayName.toLowerCase()}s...">
                        </div>
                        <div class="filter-select">
                            <select>
                                <option value="">All Categories</option>
                                ${this.getCategoryOptions(contentType)}
                            </select>
                        </div>
                        <button class="btn btn-primary">Filter</button>
                    </div>
                </div>
                
                <div class="content-section">
                    <div class="section-header">
                        <h3 class="section-title">${displayName}s (${content.length})</h3>
                    </div>
                    <div class="section-content">
                        ${contentHtml}
                    </div>
                </div>
            `;
            
        } catch (error) {
            Logger.log('Failed to render browse content', 'error', error);
            return this.renderError('Failed to load content');
        }
    },

    /**
     * Create browse card (different from user's own content cards)
     * @param {Object} item - Content item
     * @param {string} contentType - Content type
     * @returns {string} HTML string
     */
    createBrowseCard: function(item, contentType) {
        const formattedDate = Helpers.formatRelativeTime(item.createdAt?.toDate() || item.createdAt);
        
        return `
            <div class="content-card" data-id="${item.id}">
                <div class="card-body">
                    <h3 class="card-title">${item.title || item.name || 'Untitled'}</h3>
                    <p class="card-description">${Helpers.truncateText(item.description || '', 150)}</p>
                    <div class="card-meta">
                        <span><i class="fas fa-user"></i> ${item.userEmail || 'Anonymous'}</span>
                        <span><i class="fas fa-clock"></i> ${formattedDate}</span>
                    </div>
                    ${DashboardComponents.createContentSpecificInfo(item, contentType)}
                    <div class="card-actions">
                        <button class="btn btn-sm btn-primary" onclick="DashboardManager.viewDetails('${contentType}', '${item.id}')">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                        <button class="btn btn-sm btn-outline" onclick="DashboardManager.contactUser('${item.userId}')">
                            <i class="fas fa-envelope"></i> Contact
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Get category options for content type
     * @param {string} contentType - Content type
     * @returns {string} HTML options
     */
    getCategoryOptions: function(contentType) {
        let categories = [];
        
        if (contentType === 'investor_proposals' || contentType === 'business_ideas') {
            categories = Object.values(INVESTMENT_CATEGORIES);
        } else if (contentType === 'loan_details') {
            categories = Object.values(LOAN_TYPES);
        } else {
            categories = ['strategy', 'marketing', 'finance', 'operations', 'hr', 'legal', 'technology', 'other'];
        }
        
        return categories.map(category => 
            `<option value="${category}">${Helpers.capitalizeFirst(category.replace('_', ' '))}</option>`
        ).join('');
    },

    /**
     * Get content type from view name
     * @param {string} view - View name
     * @returns {string} Content type
     */
    getContentTypeFromView: function(view) {
        const mapping = {
            'my-proposals': 'investor_proposals',
            'my-ideas': 'business_ideas',
            'my-loans': 'loan_details',
            'my-solutions': 'advisor_solutions'
        };
        
        return mapping[view] || view.replace('my-', '');
    },

    /**
     * View content details
     * @param {string} contentType - Content type
     * @param {string} id - Content ID
     */
    viewDetails: function(contentType, id) {
        AlertComponent.info('Detailed view will be implemented soon');
        Logger.logUserAction('content_viewed', { contentType, id });
    },

    /**
     * Contact user
     * @param {string} userId - User ID to contact
     */
    contactUser: function(userId) {
        AlertComponent.info('Messaging functionality will be implemented soon');
        Logger.logUserAction('user_contact_attempted', { targetUserId: userId });
    },

    /**
     * Render error state
     * @param {string} message - Error message
     * @returns {string} HTML content
     */
    renderError: function(message) {
        return `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Oops! Something went wrong</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="DashboardManager.showView('overview')">
                    Back to Dashboard
                </button>
            </div>
        `;
    },

    /**
     * Render not found state
     * @returns {string} HTML content
     */
    renderNotFound: function() {
        return `
            <div class="empty-state">
                <i class="fas fa-question-circle"></i>
                <h3>Page Not Found</h3>
                <p>The requested page could not be found.</p>
                <button class="btn btn-primary" onclick="DashboardManager.showView('overview')">
                    Back to Dashboard
                </button>
            </div>
        `;
    }
};

// Make DashboardManager available globally
if (typeof window !== 'undefined') {
    window.DashboardManager = DashboardManager;
}