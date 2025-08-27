// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API utility class
class API {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem('token');
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    // Get authentication headers
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(options.auth !== false),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // GET request
    async get(endpoint, options = {}) {
        return this.request(endpoint, {
            method: 'GET',
            ...options
        });
    }

    // POST request
    async post(endpoint, data = null, options = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: data ? JSON.stringify(data) : null,
            ...options
        });
    }

    // PUT request
    async put(endpoint, data = null, options = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: data ? JSON.stringify(data) : null,
            ...options
        });
    }

    // DELETE request
    async delete(endpoint, options = {}) {
        return this.request(endpoint, {
            method: 'DELETE',
            ...options
        });
    }

    // File upload request
    async uploadFile(endpoint, formData, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.token}`
            },
            body: formData,
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('File upload failed:', error);
            throw error;
        }
    }

    // Authentication endpoints
    async login(email, password) {
        return this.post('/auth/login', { email, password }, { auth: false });
    }

    async register(name, email, password, school) {
        return this.post('/auth/register', { name, email, password, school }, { auth: false });
    }

    async getProfile() {
        return this.get('/auth/profile');
    }

    async updateProfile(data) {
        return this.put('/auth/profile', data);
    }

    async changePassword(currentPassword, newPassword) {
        return this.put('/auth/change-password', { currentPassword, newPassword });
    }

    async logout() {
        return this.post('/auth/logout');
    }

    // User endpoints
    async searchUsers(query, limit = 10) {
        return this.get(`/users/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    }

    async getUserById(userId) {
        return this.get(`/users/profile/${userId}`);
    }

    async getUserGroups() {
        return this.get('/users/groups');
    }

    async getUsersBySchool(school, page = 1, limit = 20) {
        return this.get(`/users/school/${encodeURIComponent(school)}?page=${page}&limit=${limit}`);
    }

    // Admin user endpoints
    async getAllUsers(page = 1, limit = 20, filters = {}) {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            ...filters
        });
        return this.get(`/users?${params}`);
    }

    async updateUserRole(userId, role) {
        return this.put(`/users/${userId}/role`, { role });
    }

    async deactivateUser(userId) {
        return this.put(`/users/${userId}/deactivate`);
    }

    async reactivateUser(userId) {
        return this.put(`/users/${userId}/reactivate`);
    }

    async getUserStatistics() {
        return this.get('/users/statistics');
    }

    // Chat endpoints
    async sendGroupMessage(groupId, content, messageType = 'text', fileUrl = null, fileName = null) {
        return this.post('/chat/group/send', {
            groupId,
            content,
            messageType,
            fileUrl,
            fileName
        });
    }

    async getGroupMessages(groupId, page = 1, limit = 50) {
        return this.get(`/chat/group/${groupId}/messages?page=${page}&limit=${limit}`);
    }

    async sendPrivateMessage(receiverId, content, messageType = 'text', fileUrl = null, fileName = null) {
        return this.post('/chat/private/send', {
            receiverId,
            content,
            messageType,
            fileUrl,
            fileName
        });
    }

    async getConversation(userId, page = 1, limit = 50) {
        return this.get(`/chat/private/${userId}/conversation?page=${page}&limit=${limit}`);
    }

    async getConversationsList() {
        return this.get('/chat/private/conversations');
    }

    async markMessagesAsRead(senderId) {
        return this.put('/chat/private/mark-read', { senderId });
    }

    async deleteMessage(messageId, messageType) {
        return this.delete(`/chat/message/${messageId}?messageType=${messageType}`);
    }

    // Resource endpoints
    async uploadResource(formData) {
        return this.uploadFile('/resources/upload', formData);
    }

    async getGroupResources(groupId, page = 1, limit = 20, filters = {}) {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
            ...filters
        });
        return this.get(`/resources/group/${groupId}?${params}`);
    }

    async getResource(resourceId) {
        return this.get(`/resources/${resourceId}`);
    }

    async rateResource(resourceId, score, comment = '') {
        return this.post(`/resources/${resourceId}/rate`, { score, comment });
    }

    async downloadResource(resourceId) {
        return this.post(`/resources/${resourceId}/download`);
    }

    async deleteResource(resourceId) {
        return this.delete(`/resources/${resourceId}`);
    }
}

// Create global API instance
const api = new API();

// Export for use in other modules
window.api = api;

