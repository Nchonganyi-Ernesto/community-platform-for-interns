// Authentication module
class Auth {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.init();
    }

    // Initialize authentication
    init() {
        const token = localStorage.getItem('token');
        if (token) {
            api.setToken(token);
            this.checkAuthStatus();
        }
    }

    // Check if user is authenticated
    async checkAuthStatus() {
        try {
            const response = await api.getProfile();
            if (response.success) {
                this.currentUser = response.data.user;
                this.isAuthenticated = true;
                this.showApp();
                return true;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.logout();
        }
        return false;
    }

    // Login user
    async login(email, password) {
        try {
            const response = await api.login(email, password);
            
            if (response.success) {
                const { user, token } = response.data;
                
                // Store token and user data
                api.setToken(token);
                this.currentUser = user;
                this.isAuthenticated = true;
                
                // Show success notification
                ui.showNotification('Login successful!', 'success');
                
                // Show main app
                this.showApp();
                
                return true;
            }
        } catch (error) {
            console.error('Login failed:', error);
            ui.showNotification(error.message || 'Login failed', 'error');
            return false;
        }
    }

    // Register user
    async register(name, email, password, school) {
        try {
            const response = await api.register(name, email, password, school);
            
            if (response.success) {
                const { user, token } = response.data;
                
                // Store token and user data
                api.setToken(token);
                this.currentUser = user;
                this.isAuthenticated = true;
                
                // Show success notification
                ui.showNotification('Registration successful! Welcome to the community!', 'success');
                
                // Show main app
                this.showApp();
                
                return true;
            }
        } catch (error) {
            console.error('Registration failed:', error);
            ui.showNotification(error.message || 'Registration failed', 'error');
            return false;
        }
    }

    // Logout user
    async logout() {
        try {
            if (this.isAuthenticated) {
                await api.logout();
            }
        } catch (error) {
            console.error('Logout request failed:', error);
        } finally {
            // Clear local data
            api.setToken(null);
            this.currentUser = null;
            this.isAuthenticated = false;
            
            // Disconnect socket if connected
            if (window.chatManager && window.chatManager.socket) {
                window.chatManager.disconnect();
            }
            
            // Show auth container
            this.showAuth();
            
            ui.showNotification('Logged out successfully', 'success');
        }
    }

    // Update user profile
    async updateProfile(data) {
        try {
            const response = await api.updateProfile(data);
            
            if (response.success) {
                this.currentUser = { ...this.currentUser, ...response.data.user };
                ui.showNotification('Profile updated successfully', 'success');
                this.updateUserDisplay();
                return true;
            }
        } catch (error) {
            console.error('Profile update failed:', error);
            ui.showNotification(error.message || 'Profile update failed', 'error');
            return false;
        }
    }

    // Change password
    async changePassword(currentPassword, newPassword) {
        try {
            const response = await api.changePassword(currentPassword, newPassword);
            
            if (response.success) {
                ui.showNotification('Password changed successfully', 'success');
                return true;
            }
        } catch (error) {
            console.error('Password change failed:', error);
            ui.showNotification(error.message || 'Password change failed', 'error');
            return false;
        }
    }

    // Show authentication container
    showAuth() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    }

    // Show main application
    showApp() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        
        // Update user display
        this.updateUserDisplay();
        
        // Initialize app components
        this.initializeApp();
    }

    // Update user display in header
    updateUserDisplay() {
        if (this.currentUser) {
            const userNameEl = document.getElementById('user-name');
            const userEmailEl = document.getElementById('user-email');
            const userAvatarEl = document.getElementById('user-avatar');
            
            if (userNameEl) userNameEl.textContent = this.currentUser.name;
            if (userEmailEl) userEmailEl.textContent = this.currentUser.email;
            
            // Update avatar with first letter of name
            if (userAvatarEl) {
                userAvatarEl.innerHTML = `<i class="fas fa-user"></i>`;
                if (this.currentUser.name) {
                    userAvatarEl.textContent = this.currentUser.name.charAt(0).toUpperCase();
                }
            }
            
            // Show/hide admin navigation
            const adminNav = document.getElementById('admin-nav');
            if (adminNav) {
                if (this.currentUser.role === 'general_admin' || this.currentUser.role === 'group_admin') {
                    adminNav.style.display = 'block';
                } else {
                    adminNav.style.display = 'none';
                }
            }
        }
    }

    // Initialize app components after authentication
    async initializeApp() {
        try {
            // Initialize chat manager
            if (window.ChatManager) {
                window.chatManager = new ChatManager();
                await window.chatManager.connect();
            }
                this.showApp();
                // Show only the group chat for the user's school
                if (user.school && window.loadSchoolGroupChat) {
                    window.loadSchoolGroupChat(user.school);
                }
            // Load user groups
            await this.loadUserGroups();
            
            // Initialize other components
            if (window.resourceManager) {
                window.resourceManager.init();
            }
            
        } catch (error) {
            console.error('App initialization failed:', error);
            ui.showNotification('Failed to initialize application', 'error');
        }
    }

    // Load user groups
    async loadUserGroups() {
        try {
            const response = await api.getUserGroups();
            if (response.success) {
                const groups = response.data.groups;
                
                // Update groups in UI
                if (window.ui) {
                    ui.updateGroupsList(groups);
                    ui.updateResourceGroupFilter(groups);
                }
                
                // Store groups for chat manager
                if (window.chatManager) {
                    window.chatManager.setUserGroups(groups);
                }
            }
        } catch (error) {
            console.error('Failed to load user groups:', error);
            ui.showNotification('Failed to load groups', 'error');
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user has admin role
    isAdmin() {
        return this.currentUser && 
               (this.currentUser.role === 'general_admin' || this.currentUser.role === 'group_admin');
    }

    // Check if user is general admin
    isGeneralAdmin() {
        return this.currentUser && this.currentUser.role === 'general_admin';
    }
}

// Create global auth instance
const auth = new Auth();

// Export for use in other modules
window.auth = auth;

