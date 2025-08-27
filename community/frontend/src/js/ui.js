// UI Management module
class UI {
    constructor() {
        this.currentSection = 'groups';
        this.modals = {};
        this.init();
    }

    // Initialize UI components
    init() {
        this.initializeEventListeners();
        this.initializeModals();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Authentication form switching
        document.getElementById('show-register')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('show-login')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        // Authentication form submissions
        document.getElementById('login-form-element')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e);
        });

        document.getElementById('register-form-element')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister(e);
        });

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                if (section) {
                    this.showSection(section);
                }
            });
        });

        // User dropdown
        document.getElementById('user-avatar')?.addEventListener('click', () => {
            this.toggleUserDropdown();
        });

        // Logout
        document.getElementById('logout-link')?.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });

        // Search functionality
        document.getElementById('user-search')?.addEventListener('input', (e) => {
            this.handleUserSearch(e.target.value);
        });

        // Modal triggers
        document.getElementById('new-chat-btn')?.addEventListener('click', () => {
            this.showModal('new-chat-modal');
        });

        document.getElementById('upload-resource-btn')?.addEventListener('click', () => {
            this.showModal('upload-resource-modal');
        });

        // Resource filters
        document.getElementById('resource-group-filter')?.addEventListener('change', (e) => {
            this.handleResourceGroupFilter(e.target.value);
        });

        document.getElementById('resource-category-filter')?.addEventListener('change', (e) => {
            this.handleResourceCategoryFilter(e.target.value);
        });

        document.getElementById('resource-search')?.addEventListener('input', (e) => {
            this.handleResourceSearch(e.target.value);
        });

        // Admin tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                if (tab) {
                    this.showAdminTab(tab);
                }
            });
        });

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) {
                this.hideUserDropdown();
            }
        });
    }

    // Initialize modals
    initializeModals() {
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // New chat modal
        document.getElementById('new-chat-search')?.addEventListener('input', (e) => {
            this.handleNewChatSearch(e.target.value);
        });

        // Upload resource form
        document.getElementById('upload-resource-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleResourceUpload(e);
        });
    }

    // Show login form
    showLoginForm() {
        document.getElementById('login-form').classList.add('active');
        document.getElementById('register-form').classList.remove('active');
    }

    // Show register form
    showRegisterForm() {
        document.getElementById('register-form').classList.add('active');
        document.getElementById('login-form').classList.remove('active');
    }

    // Handle login form submission
    async handleLogin(e) {
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        const loginBtn = e.target.querySelector('button[type="submit"]');
        const originalText = loginBtn.innerHTML;
        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
        loginBtn.disabled = true;

        try {
            await auth.login(email, password);
        } finally {
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        }
    }

    // Handle register form submission
    async handleRegister(e) {
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const school = formData.get('school');

        if (!name || !email || !password || !school) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters', 'error');
            return;
        }

        const registerBtn = e.target.querySelector('button[type="submit"]');
        const originalText = registerBtn.innerHTML;
        registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        registerBtn.disabled = true;

        try {
            await auth.register(name, email, password, school);
        } finally {
            registerBtn.innerHTML = originalText;
            registerBtn.disabled = false;
        }
    }

    // Show section
    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`)?.classList.add('active');

        // Update content sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`)?.classList.add('active');

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    // Load section-specific data
    async loadSectionData(sectionName) {
        switch (sectionName) {
            case 'groups':
                // Groups data is loaded during auth initialization
                break;
            case 'private-chat':
                if (window.chatManager) {
                    await window.chatManager.loadConversations();
                }
                break;
            case 'resources':
                if (window.resourceManager) {
                    await window.resourceManager.loadResources();
                }
                break;
            case 'admin':
                if (auth.isAdmin()) {
                    await this.loadAdminData();
                }
                break;
        }
    }

    // Toggle user dropdown
    toggleUserDropdown() {
        const dropdown = document.getElementById('user-dropdown');
        dropdown?.classList.toggle('active');
    }

    // Hide user dropdown
    hideUserDropdown() {
        const dropdown = document.getElementById('user-dropdown');
        dropdown?.classList.remove('active');
    }

    // Show modal
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            this.modals[modalId] = true;
        }
    }

    // Hide modal
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            this.modals[modalId] = false;
            
            // Clear modal content
            this.clearModalContent(modalId);
        }
    }

    // Clear modal content
    clearModalContent(modalId) {
        switch (modalId) {
            case 'new-chat-modal':
                document.getElementById('new-chat-search').value = '';
                document.getElementById('new-chat-users-list').innerHTML = '';
                break;
            case 'upload-resource-modal':
                document.getElementById('upload-resource-form').reset();
                break;
        }
    }

    // Show notification
    showNotification(message, type = 'info', duration = 5000) {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-header">
                <span class="notification-title">${this.getNotificationTitle(type)}</span>
                <button class="notification-close">&times;</button>
            </div>
            <div class="notification-message">${message}</div>
        `;

        // Add close functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            this.removeNotification(notification);
        });

        container.appendChild(notification);

        // Auto remove after duration
        setTimeout(() => {
            this.removeNotification(notification);
        }, duration);
    }

    // Get notification title based on type
    getNotificationTitle(type) {
        switch (type) {
            case 'success': return 'Success';
            case 'error': return 'Error';
            case 'warning': return 'Warning';
            default: return 'Info';
        }
    }

    // Remove notification
    removeNotification(notification) {
        if (notification && notification.parentNode) {
            notification.style.animation = 'notificationSlide 0.3s ease reverse';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }

    // Update groups list
    updateGroupsList(groups) {
        const groupsList = document.getElementById('groups-list');
        if (!groupsList) return;

        groupsList.innerHTML = '';

        groups.forEach(group => {
            const groupItem = document.createElement('div');
            groupItem.className = 'group-item';
            groupItem.dataset.groupId = group._id;
            groupItem.innerHTML = `
                <div class="group-name">${group.name}</div>
                <div class="group-type">${group.type}</div>
                <div class="group-members">${group.memberCount} members</div>
            `;

            groupItem.addEventListener('click', () => {
                this.selectGroup(group);
            });

            groupsList.appendChild(groupItem);
        });
    }

    // Select group for chat
    selectGroup(group) {
        // Update active group
        document.querySelectorAll('.group-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-group-id="${group._id}"]`)?.classList.add('active');

        // Load group chat
        if (window.chatManager) {
            window.chatManager.loadGroupChat(group);
        }
    }

    // Update resource group filter
    updateResourceGroupFilter(groups) {
        const filter = document.getElementById('resource-group-filter');
        const resourceGroup = document.getElementById('resource-group');
        
        if (filter) {
            filter.innerHTML = '<option value="">Select Group</option>';
            groups.forEach(group => {
                const option = document.createElement('option');
                option.value = group._id;
                option.textContent = group.name;
                filter.appendChild(option);
            });
        }

        if (resourceGroup) {
            resourceGroup.innerHTML = '<option value="">Select Group</option>';
            groups.forEach(group => {
                const option = document.createElement('option');
                option.value = group._id;
                option.textContent = group.name;
                resourceGroup.appendChild(option);
            });
        }
    }

    // Handle user search
    async handleUserSearch(query) {
        if (query.length < 2) return;

        try {
            const response = await api.searchUsers(query);
            if (response.success) {
                // Handle search results
                console.log('User search results:', response.data.users);
            }
        } catch (error) {
            console.error('User search failed:', error);
        }
    }

    // Handle new chat search
    async handleNewChatSearch(query) {
        const usersList = document.getElementById('new-chat-users-list');
        if (!usersList) return;

        if (query.length < 2) {
            usersList.innerHTML = '';
            return;
        }

        try {
            const response = await api.searchUsers(query);
            if (response.success) {
                usersList.innerHTML = '';
                
                response.data.users.forEach(user => {
                    const userItem = document.createElement('div');
                    userItem.className = 'user-item';
                    userItem.innerHTML = `
                        <div class="user-avatar-small">${user.name.charAt(0).toUpperCase()}</div>
                        <div class="user-details">
                            <div class="user-name">${user.name}</div>
                            <div class="user-email">${user.email}</div>
                        </div>
                    `;

                    userItem.addEventListener('click', () => {
                        this.startNewChat(user);
                    });

                    usersList.appendChild(userItem);
                });
            }
        } catch (error) {
            console.error('User search failed:', error);
        }
    }

    // Start new chat
    startNewChat(user) {
        this.hideModal('new-chat-modal');
        this.showSection('private-chat');
        
        if (window.chatManager) {
            window.chatManager.startPrivateChat(user);
        }
    }

    // Handle resource upload
    async handleResourceUpload(e) {
        const formData = new FormData(e.target);
        
        if (!formData.get('file') || !formData.get('title') || !formData.get('groupId')) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
        submitBtn.disabled = true;

        try {
            if (window.resourceManager) {
                await window.resourceManager.uploadResource(formData);
                this.hideModal('upload-resource-modal');
            }
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    // Handle resource filters
    handleResourceGroupFilter(groupId) {
        if (window.resourceManager) {
            window.resourceManager.filterByGroup(groupId);
        }
    }

    handleResourceCategoryFilter(category) {
        if (window.resourceManager) {
            window.resourceManager.filterByCategory(category);
        }
    }

    handleResourceSearch(query) {
        if (window.resourceManager) {
            window.resourceManager.searchResources(query);
        }
    }

    // Show admin tab
    showAdminTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');

        // Update tab content
        document.querySelectorAll('.admin-tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`admin-${tabName}`)?.classList.add('active');

        // Load tab-specific data
        this.loadAdminTabData(tabName);
    }

    // Load admin data
    async loadAdminData() {
        if (!auth.isAdmin()) return;
        
        // Load default tab (users)
        this.loadAdminTabData('users');
    }

    // Load admin tab data
    async loadAdminTabData(tabName) {
        switch (tabName) {
            case 'users':
                await this.loadAdminUsers();
                break;
            case 'groups':
                await this.loadAdminGroups();
                break;
            case 'statistics':
                await this.loadAdminStatistics();
                break;
        }
    }

    // Load admin users
    async loadAdminUsers() {
        try {
            const response = await api.getAllUsers();
            if (response.success) {
                this.renderAdminUsers(response.data.users);
            }
        } catch (error) {
            console.error('Failed to load admin users:', error);
            this.showNotification('Failed to load users', 'error');
        }
    }

    // Render admin users
    renderAdminUsers(users) {
        const container = document.getElementById('admin-users');
        if (!container) return;

        container.innerHTML = `
            <div class="admin-table">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>School</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr>
                                <td>${user.name}</td>
                                <td>${user.email}</td>
                                <td>${user.school}</td>
                                <td>${user.role}</td>
                                <td>${user.isActive ? 'Active' : 'Inactive'}</td>
                                <td>
                                    <button class="btn btn-small btn-secondary" onclick="ui.editUser('${user._id}')">
                                        Edit
                                    </button>
                                    ${user.isActive ? 
                                        `<button class="btn btn-small btn-danger" onclick="ui.deactivateUser('${user._id}')">Deactivate</button>` :
                                        `<button class="btn btn-small btn-primary" onclick="ui.reactivateUser('${user._id}')">Reactivate</button>`
                                    }
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // Load admin groups (placeholder)
    async loadAdminGroups() {
        const container = document.getElementById('admin-groups');
        if (container) {
            container.innerHTML = '<p>Groups management coming soon...</p>';
        }
    }

    // Load admin statistics
    async loadAdminStatistics() {
        try {
            const response = await api.getUserStatistics();
            if (response.success) {
                this.renderAdminStatistics(response.data);
            }
        } catch (error) {
            console.error('Failed to load admin statistics:', error);
            this.showNotification('Failed to load statistics', 'error');
        }
    }

    // Render admin statistics
    renderAdminStatistics(stats) {
        const container = document.getElementById('admin-statistics');
        if (!container) return;

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Total Users</h3>
                    <div class="stat-number">${stats.totalUsers}</div>
                </div>
                <div class="stat-card">
                    <h3>Students</h3>
                    <div class="stat-number">${stats.totalStudents}</div>
                </div>
                <div class="stat-card">
                    <h3>Group Admins</h3>
                    <div class="stat-number">${stats.totalGroupAdmins}</div>
                </div>
                <div class="stat-card">
                    <h3>General Admins</h3>
                    <div class="stat-number">${stats.totalGeneralAdmins}</div>
                </div>
                <div class="stat-card">
                    <h3>Recent Registrations</h3>
                    <div class="stat-number">${stats.recentRegistrations}</div>
                    <div class="stat-label">Last 30 days</div>
                </div>
            </div>
        `;
    }

    // Admin user actions
    async editUser(userId) {
        // Placeholder for user editing
        this.showNotification('User editing coming soon', 'info');
    }

    async deactivateUser(userId) {
        if (confirm('Are you sure you want to deactivate this user?')) {
            try {
                await api.deactivateUser(userId);
                this.showNotification('User deactivated successfully', 'success');
                this.loadAdminUsers();
            } catch (error) {
                this.showNotification('Failed to deactivate user', 'error');
            }
        }
    }

    async reactivateUser(userId) {
        try {
            await api.reactivateUser(userId);
            this.showNotification('User reactivated successfully', 'success');
            this.loadAdminUsers();
        } catch (error) {
            this.showNotification('Failed to reactivate user', 'error');
        }
    }
}

// Create global UI instance
const ui = new UI();

// Export for use in other modules
window.ui = ui;

