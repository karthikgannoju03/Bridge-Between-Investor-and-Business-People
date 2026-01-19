/**
 * Dashboard Components for Bridge Application
 * Contains reusable components for dashboard functionality
 */

const DashboardComponents = {
    
    /**
     * Create stats card HTML
     * @param {Object} stat - Stat data {title, value, icon, color, change}
     * @returns {string} HTML string
     */
    createStatCard: function(stat) {
        const changeClass = stat.change && stat.change > 0 ? 'positive' : 'negative';
        const changeIcon = stat.change && stat.change > 0 ? 'fa-arrow-up' : 'fa-arrow-down';
        
        return `
            <div class="stat-card">
                <div class="stat-header">
                    <div class="stat-icon ${stat.color}">
                        <i class="fas ${stat.icon}"></i>
                    </div>
                </div>
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.title}</div>
                ${stat.change ? `
                    <div class="stat-change ${changeClass}">
                        <i class="fas ${changeIcon}"></i>
                        ${Math.abs(stat.change)}% from last month
                    </div>
                ` : ''}
            </div>
        `;
    },

    /**
     * Create action card HTML
     * @param {Object} action - Action data {title, description, icon, onClick}
     * @returns {string} HTML string
     */
    createActionCard: function(action) {
        return `
            <div class="action-card" onclick="${action.onClick}">
                <i class="fas ${action.icon}"></i>
                <h4>${action.title}</h4>
                <p>${action.description}</p>
            </div>
        `;
    },

    /**
     * Create content card HTML
     * @param {Object} content - Content data
     * @param {string} type - Content type
     * @returns {string} HTML string
     */
    createContentCard: function(content, type) {
        const formattedDate = Helpers.formatRelativeTime(content.createdAt?.toDate() || content.createdAt);
        const statusColor = Helpers.getStatusColor(content.status);
        
        return `
            <div class="content-card" data-id="${content.id}">
                <div class="card-header">
                    <div class="card-category" style="background-color: ${statusColor}20; color: ${statusColor}">
                        ${Helpers.capitalizeFirst(content.status || 'draft')}
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-sm" onclick="DashboardComponents.editContent('${type}', '${content.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="DashboardComponents.deleteContent('${type}', '${content.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
                <div class="card-body">
                    <h3 class="card-title">${content.title || content.name || 'Untitled'}</h3>
                    <p class="card-description">${Helpers.truncateText(content.description || '', 150)}</p>
                    <div class="card-meta">
                        <span><i class="fas fa-eye"></i> ${content.views || 0} views</span>
                        <span><i class="fas fa-clock"></i> ${formattedDate}</span>
                    </div>
                    ${this.createContentSpecificInfo(content, type)}
                </div>
            </div>
        `;
    },

    /**
     * Create content-specific information
     * @param {Object} content - Content data
     * @param {string} type - Content type
     * @returns {string} HTML string
     */
    createContentSpecificInfo: function(content, type) {
        switch (type) {
            case 'investor_proposals':
                return `
                    <div class="content-specific">
                        <div class="tag tag-primary">${content.investmentType || 'Investment'}</div>
                        <div class="tag">${Helpers.formatCurrency(content.minInvestment || 0)}</div>
                        ${content.category ? `<div class="tag">${content.category}</div>` : ''}
                    </div>
                `;
            case 'business_ideas':
                return `
                    <div class="content-specific">
                        <div class="tag tag-success">${content.stage || 'Idea'}</div>
                        <div class="tag">${Helpers.formatCurrency(content.fundingNeeded || 0)}</div>
                        ${content.category ? `<div class="tag">${content.category}</div>` : ''}
                    </div>
                `;
            case 'loan_details':
                return `
                    <div class="content-specific">
                        <div class="tag tag-warning">${content.loanType || 'Loan'}</div>
                        <div class="tag">${content.interestRate || 0}% Interest</div>
                        <div class="tag">${Helpers.formatCurrency(content.maxAmount || 0)}</div>
                    </div>
                `;
            case 'advisor_solutions':
                return `
                    <div class="content-specific">
                        <div class="tag">${content.category || 'General'}</div>
                        <div class="tag"><i class="fas fa-heart"></i> ${content.likes || 0}</div>
                        ${content.tags ? content.tags.slice(0, 2).map(tag => `<div class="tag">${tag}</div>`).join('') : ''}
                    </div>
                `;
            default:
                return '';
        }
    },

    /**
     * Create form HTML for content creation/editing
     * @param {string} type - Content type
     * @param {Object} data - Existing data (for editing)
     * @returns {string} HTML string
     */
    createContentForm: function(type, data = {}) {
        const formId = `${type}-form`;
        const isEditing = !!data.id;
        
        let formFields = '';
        
        switch (type) {
            case 'investor_proposals':
                formFields = this.createInvestorProposalForm(data);
                break;
            case 'business_ideas':
                formFields = this.createBusinessIdeaForm(data);
                break;
            case 'loan_details':
                formFields = this.createLoanDetailsForm(data);
                break;
            case 'advisor_solutions':
                formFields = this.createAdvisorSolutionForm(data);
                break;
        }
        
        return `
            <div class="dashboard-form">
                <div class="section-header">
                    <h2 class="section-title">${isEditing ? 'Edit' : 'Create'} ${this.getTypeDisplayName(type)}</h2>
                </div>
                <form id="${formId}" onsubmit="DashboardComponents.handleFormSubmit(event, '${type}', ${isEditing ? `'${data.id}'` : 'null'})">
                    ${formFields}
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline" onclick="DashboardManager.showView('overview')">
                            Cancel
                        </button>
                        <button type="submit" class="btn btn-primary">
                            ${isEditing ? 'Update' : 'Create'} ${this.getTypeDisplayName(type)}
                        </button>
                    </div>
                </form>
            </div>
        `;
    },

    /**
     * Create investor proposal form fields
     * @param {Object} data - Existing data
     * @returns {string} HTML string
     */
    createInvestorProposalForm: function(data) {
        return `
            <div class="form-row">
                <div class="form-group">
                    <label for="title">Investment Title *</label>
                    <input type="text" id="title" name="title" value="${data.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="investmentType">Investment Type *</label>
                    <select id="investmentType" name="investmentType" required>
                        <option value="">Select type</option>
                        <option value="equity" ${data.investmentType === 'equity' ? 'selected' : ''}>Equity Investment</option>
                        <option value="debt" ${data.investmentType === 'debt' ? 'selected' : ''}>Debt Financing</option>
                        <option value="convertible" ${data.investmentType === 'convertible' ? 'selected' : ''}>Convertible Note</option>
                        <option value="grant" ${data.investmentType === 'grant' ? 'selected' : ''}>Grant/Award</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="minInvestment">Minimum Investment ($) *</label>
                    <input type="number" id="minInvestment" name="minInvestment" value="${data.minInvestment || ''}" min="0" required>
                </div>
                <div class="form-group">
                    <label for="maxInvestment">Maximum Investment ($)</label>
                    <input type="number" id="maxInvestment" name="maxInvestment" value="${data.maxInvestment || ''}" min="0">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="category">Category *</label>
                    <select id="category" name="category" required>
                        <option value="">Select category</option>
                        ${Object.entries(INVESTMENT_CATEGORIES).map(([key, value]) => 
                            `<option value="${value}" ${data.category === value ? 'selected' : ''}>${Helpers.capitalizeFirst(value.replace('_', ' '))}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="expectedReturn">Expected Return (%)</label>
                    <input type="number" id="expectedReturn" name="expectedReturn" value="${data.expectedReturn || ''}" min="0" max="100" step="0.1">
                </div>
            </div>
            <div class="form-group">
                <label for="description">Investment Description *</label>
                <textarea id="description" name="description" required placeholder="Describe your investment opportunity, criteria, and requirements...">${data.description || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="timeline">Investment Timeline</label>
                    <input type="text" id="timeline" name="timeline" value="${data.timeline || ''}" placeholder="e.g., 3-5 years">
                </div>
                <div class="form-group">
                    <label for="location">Preferred Location</label>
                    <input type="text" id="location" name="location" value="${data.location || ''}" placeholder="e.g., San Francisco, CA">
                </div>
            </div>
        `;
    },

    /**
     * Create business idea form fields
     * @param {Object} data - Existing data
     * @returns {string} HTML string
     */
    createBusinessIdeaForm: function(data) {
        return `
            <div class="form-row">
                <div class="form-group">
                    <label for="title">Business Idea Title *</label>
                    <input type="text" id="title" name="title" value="${data.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="stage">Business Stage *</label>
                    <select id="stage" name="stage" required>
                        <option value="">Select stage</option>
                        ${Object.entries(BUSINESS_STAGES).map(([key, value]) => 
                            `<option value="${value}" ${data.stage === value ? 'selected' : ''}>${Helpers.capitalizeFirst(value)}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="category">Industry Category *</label>
                    <select id="category" name="category" required>
                        <option value="">Select category</option>
                        ${Object.entries(INVESTMENT_CATEGORIES).map(([key, value]) => 
                            `<option value="${value}" ${data.category === value ? 'selected' : ''}>${Helpers.capitalizeFirst(value.replace('_', ' '))}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="fundingNeeded">Funding Needed ($) *</label>
                    <input type="number" id="fundingNeeded" name="fundingNeeded" value="${data.fundingNeeded || ''}" min="0" required>
                </div>
            </div>
            <div class="form-group">
                <label for="description">Business Description *</label>
                <textarea id="description" name="description" required placeholder="Describe your business idea, target market, and unique value proposition...">${data.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="marketAnalysis">Market Analysis</label>
                <textarea id="marketAnalysis" name="marketAnalysis" placeholder="Describe your target market, size, and competition...">${data.marketAnalysis || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="revenueModel">Revenue Model</label>
                    <input type="text" id="revenueModel" name="revenueModel" value="${data.revenueModel || ''}" placeholder="e.g., Subscription, One-time purchase">
                </div>
                <div class="form-group">
                    <label for="teamSize">Team Size</label>
                    <input type="number" id="teamSize" name="teamSize" value="${data.teamSize || ''}" min="1">
                </div>
            </div>
        `;
    },

    /**
     * Create loan details form fields
     * @param {Object} data - Existing data
     * @returns {string} HTML string
     */
    createLoanDetailsForm: function(data) {
        return `
            <div class="form-row">
                <div class="form-group">
                    <label for="title">Loan Product Name *</label>
                    <input type="text" id="title" name="title" value="${data.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="loanType">Loan Type *</label>
                    <select id="loanType" name="loanType" required>
                        <option value="">Select type</option>
                        ${Object.entries(LOAN_TYPES).map(([key, value]) => 
                            `<option value="${value}" ${data.loanType === value ? 'selected' : ''}>${Helpers.capitalizeFirst(value.replace('_', ' '))}</option>`
                        ).join('')}
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="minAmount">Minimum Loan Amount ($) *</label>
                    <input type="number" id="minAmount" name="minAmount" value="${data.minAmount || ''}" min="0" required>
                </div>
                <div class="form-group">
                    <label for="maxAmount">Maximum Loan Amount ($) *</label>
                    <input type="number" id="maxAmount" name="maxAmount" value="${data.maxAmount || ''}" min="0" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="interestRate">Interest Rate (%) *</label>
                    <input type="number" id="interestRate" name="interestRate" value="${data.interestRate || ''}" min="0" max="50" step="0.1" required>
                </div>
                <div class="form-group">
                    <label for="term">Loan Term (months) *</label>
                    <input type="number" id="term" name="term" value="${data.term || ''}" min="1" required>
                </div>
            </div>
            <div class="form-group">
                <label for="description">Loan Description *</label>
                <textarea id="description" name="description" required placeholder="Describe the loan product, requirements, and terms...">${data.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="requirements">Eligibility Requirements</label>
                <textarea id="requirements" name="requirements" placeholder="List the requirements for loan approval...">${data.requirements || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="processingTime">Processing Time</label>
                    <input type="text" id="processingTime" name="processingTime" value="${data.processingTime || ''}" placeholder="e.g., 5-7 business days">
                </div>
                <div class="form-group">
                    <label for="collateral">Collateral Required</label>
                    <select id="collateral" name="collateral">
                        <option value="yes" ${data.collateral === 'yes' ? 'selected' : ''}>Yes</option>
                        <option value="no" ${data.collateral === 'no' ? 'selected' : ''}>No</option>
                        <option value="optional" ${data.collateral === 'optional' ? 'selected' : ''}>Optional</option>
                    </select>
                </div>
            </div>
        `;
    },

    /**
     * Create advisor solution form fields
     * @param {Object} data - Existing data
     * @returns {string} HTML string
     */
    createAdvisorSolutionForm: function(data) {
        return `
            <div class="form-row">
                <div class="form-group">
                    <label for="title">Solution Title *</label>
                    <input type="text" id="title" name="title" value="${data.title || ''}" required>
                </div>
                <div class="form-group">
                    <label for="category">Category *</label>
                    <select id="category" name="category" required>
                        <option value="">Select category</option>
                        <option value="strategy" ${data.category === 'strategy' ? 'selected' : ''}>Business Strategy</option>
                        <option value="marketing" ${data.category === 'marketing' ? 'selected' : ''}>Marketing</option>
                        <option value="finance" ${data.category === 'finance' ? 'selected' : ''}>Finance</option>
                        <option value="operations" ${data.category === 'operations' ? 'selected' : ''}>Operations</option>
                        <option value="hr" ${data.category === 'hr' ? 'selected' : ''}>Human Resources</option>
                        <option value="legal" ${data.category === 'legal' ? 'selected' : ''}>Legal</option>
                        <option value="technology" ${data.category === 'technology' ? 'selected' : ''}>Technology</option>
                        <option value="other" ${data.category === 'other' ? 'selected' : ''}>Other</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label for="description">Solution Description *</label>
                <textarea id="description" name="description" required placeholder="Describe your solution, approach, and expected outcomes...">${data.description || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="problem">Problem/Challenge Addressed</label>
                <textarea id="problem" name="problem" placeholder="What specific problem does this solution address?">${data.problem || ''}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="tags">Tags (comma-separated)</label>
                    <input type="text" id="tags" name="tags" value="${data.tags ? data.tags.join(', ') : ''}" placeholder="e.g., strategy, growth, efficiency">
                </div>
                <div class="form-group">
                    <label for="experience">Years of Experience</label>
                    <input type="number" id="experience" name="experience" value="${data.experience || ''}" min="0">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="price">Consultation Fee ($)</label>
                    <input type="number" id="price" name="price" value="${data.price || ''}" min="0" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="availability">Availability</label>
                    <select id="availability" name="availability">
                        <option value="immediately" ${data.availability === 'immediately' ? 'selected' : ''}>Immediately</option>
                        <option value="within_week" ${data.availability === 'within_week' ? 'selected' : ''}>Within a week</option>
                        <option value="within_month" ${data.availability === 'within_month' ? 'selected' : ''}>Within a month</option>
                        <option value="flexible" ${data.availability === 'flexible' ? 'selected' : ''}>Flexible</option>
                    </select>
                </div>
            </div>
        `;
    },

    /**
     * Get display name for content type
     * @param {string} type - Content type
     * @returns {string} Display name
     */
    getTypeDisplayName: function(type) {
        const names = {
            'investor_proposals': 'Investment Proposal',
            'business_ideas': 'Business Idea',
            'loan_details': 'Loan Product',
            'advisor_solutions': 'Advisory Solution'
        };
        return names[type] || type;
    },

    /**
     * Handle form submission
     * @param {Event} event - Form submit event
     * @param {string} type - Content type
     * @param {string} id - Content ID (for editing)
     */
    handleFormSubmit: async function(event, type, id = null) {
        event.preventDefault();
        
        try {
            const form = event.target;
            const formData = new FormData(form);
            const data = {};
            
            // Convert FormData to object
            for (const [key, value] of formData.entries()) {
                if (key === 'tags' && value) {
                    data[key] = value.split(',').map(tag => tag.trim()).filter(tag => tag);
                } else if (value !== '') {
                    data[key] = isNaN(value) ? value : Number(value);
                }
            }
            
            // Show loading state
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            submitButton.textContent = id ? 'Updating...' : 'Creating...';
            submitButton.disabled = true;
            
            let result;
            
            if (id) {
                // Update existing content
                const collection = this.getCollectionName(type);
                await DataService.updateContent(collection, id, data);
                AlertComponent.success('Content updated successfully!');
            } else {
                // Create new content
                switch (type) {
                    case 'investor_proposals':
                        result = await DataService.createInvestorProposal(data);
                        break;
                    case 'business_ideas':
                        result = await DataService.createBusinessIdea(data);
                        break;
                    case 'loan_details':
                        result = await DataService.createLoanDetails(data);
                        break;
                    case 'advisor_solutions':
                        result = await DataService.createAdvisorSolution(data);
                        break;
                }
                AlertComponent.success('Content created successfully!');
            }
            
            // Navigate back to overview
            DashboardManager.showView('overview');
            
        } catch (error) {
            Logger.log('Form submission failed', 'error', error);
            AlertComponent.error('Failed to save content. Please try again.');
        } finally {
            // Reset button state
            const submitButton = event.target.querySelector('button[type="submit"]');
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    },

    /**
     * Get collection name for content type
     * @param {string} type - Content type
     * @returns {string} Collection name
     */
    getCollectionName: function(type) {
        return COLLECTIONS[type.toUpperCase()] || type;
    },

    /**
     * Edit content
     * @param {string} type - Content type
     * @param {string} id - Content ID
     */
    editContent: async function(type, id) {
        try {
            // This would need to be implemented to fetch and show edit form
            AlertComponent.info('Edit functionality will be implemented soon');
        } catch (error) {
            Logger.log('Failed to edit content', 'error', error);
            AlertComponent.error('Failed to load content for editing');
        }
    },

    /**
     * Delete content
     * @param {string} type - Content type
     * @param {string} id - Content ID
     */
    deleteContent: async function(type, id) {
        if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) {
            return;
        }
        
        try {
            const collection = this.getCollectionName(type);
            await DataService.deleteContent(collection, id);
            
            // Remove from DOM
            const contentCard = document.querySelector(`[data-id="${id}"]`);
            if (contentCard) {
                contentCard.remove();
            }
            
            AlertComponent.success('Content deleted successfully!');
            
        } catch (error) {
            Logger.log('Failed to delete content', 'error', error);
            AlertComponent.error('Failed to delete content. Please try again.');
        }
    },

    /**
     * Create empty state HTML
     * @param {string} type - Content type
     * @param {string} message - Custom message
     * @returns {string} HTML string
     */
    createEmptyState: function(type, message) {
        const icons = {
            'investor_proposals': 'fa-hand-holding-usd',
            'business_ideas': 'fa-lightbulb',
            'loan_details': 'fa-university',
            'advisor_solutions': 'fa-user-tie'
        };
        
        const icon = icons[type] || 'fa-plus';
        const displayName = this.getTypeDisplayName(type);
        
        return `
            <div class="empty-state">
                <i class="fas ${icon}"></i>
                <h3>No ${displayName}s Yet</h3>
                <p>${message || `You haven't created any ${displayName.toLowerCase()}s yet.`}</p>
                <button class="btn btn-primary" onclick="DashboardManager.showView('create-${type}')">
                    Create Your First ${displayName}
                </button>
            </div>
        `;
    }
};

// Make DashboardComponents available globally
if (typeof window !== 'undefined') {
    window.DashboardComponents = DashboardComponents;
}