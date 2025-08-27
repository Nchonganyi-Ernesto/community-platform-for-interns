// Resource Management module
class ResourceManager {
    constructor() {
        this.currentGroupId = null;
        this.currentFilters = {
            category: 'all',
            search: ''
        };
        this.resources = [];
        this.init();
    }

    // Initialize resource manager
    init() {
        this.initializeEventListeners();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Resource rating
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('star-rating')) {
                this.handleStarRating(e);
            }
        });

        // Resource actions
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('download-resource')) {
                this.downloadResource(e.target.dataset.resourceId);
            } else if (e.target.classList.contains('delete-resource')) {
                this.deleteResource(e.target.dataset.resourceId);
            }
        });
    }

    // Load resources for current group
    async loadResources() {
        if (!this.currentGroupId) return;

        try {
            const response = await api.getGroupResources(
                this.currentGroupId,
                1,
                20,
                this.currentFilters
            );

            if (response.success) {
                this.resources = response.data.resources;
                this.renderResources(this.resources);
            }
        } catch (error) {
            console.error('Failed to load resources:', error);
            ui.showNotification('Failed to load resources', 'error');
        }
    }

    // Upload resource
    async uploadResource(formData) {
        try {
            const response = await api.uploadResource(formData);
            
            if (response.success) {
                ui.showNotification('Resource uploaded successfully!', 'success');
                
                // Reload resources if we're viewing the same group
                const groupId = formData.get('groupId');
                if (groupId === this.currentGroupId) {
                    await this.loadResources();
                }
                
                return true;
            }
        } catch (error) {
            console.error('Resource upload failed:', error);
            ui.showNotification(error.message || 'Resource upload failed', 'error');
            return false;
        }
    }

    // Filter resources by group
    async filterByGroup(groupId) {
        this.currentGroupId = groupId;
        
        if (groupId) {
            await this.loadResources();
        } else {
            this.renderResources([]);
        }
    }

    // Filter resources by category
    async filterByCategory(category) {
        this.currentFilters.category = category;
        
        if (this.currentGroupId) {
            await this.loadResources();
        }
    }

    // Search resources
    async searchResources(query) {
        this.currentFilters.search = query;
        
        if (this.currentGroupId) {
            // Debounce search
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.loadResources();
            }, 500);
        }
    }

    // Render resources grid
    renderResources(resources) {
        const container = document.getElementById('resources-grid');
        if (!container) return;

        if (resources.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-folder-open"></i>
                    <h3>No resources found</h3>
                    <p>${this.currentGroupId ? 'No resources in this group yet' : 'Select a group to view resources'}</p>
                </div>
            `;
            return;
        }

        container.innerHTML = resources.map(resource => this.renderResourceCard(resource)).join('');
    }

    // Render single resource card
    renderResourceCard(resource) {
        const currentUser = auth.getCurrentUser();
        const canDelete = resource.uploader._id === currentUser._id || auth.isAdmin();
        
        return `
            <div class="resource-card" data-resource-id="${resource._id}">
                <div class="resource-header">
                    <div class="resource-icon">
                        ${this.getResourceIcon(resource.category)}
                    </div>
                    <div class="resource-info">
                        <div class="resource-title">${this.escapeHtml(resource.title)}</div>
                        <div class="resource-meta">
                            <span><i class="fas fa-user"></i> ${resource.uploader.name}</span>
                            <span><i class="fas fa-calendar"></i> ${this.formatDate(resource.createdAt)}</span>
                            <span><i class="fas fa-download"></i> ${resource.downloadCount}</span>
                        </div>
                    </div>
                </div>
                
                ${resource.description ? `
                    <div class="resource-description">
                        ${this.escapeHtml(resource.description)}
                    </div>
                ` : ''}
                
                <div class="resource-footer">
                    <div class="resource-rating">
                        ${this.renderStarRating(resource)}
                    </div>
                    
                    <div class="resource-actions">
                        <button class="btn btn-small btn-primary download-resource" 
                                data-resource-id="${resource._id}">
                            <i class="fas fa-download"></i> Download
                        </button>
                        
                        ${canDelete ? `
                            <button class="btn btn-small btn-danger delete-resource" 
                                    data-resource-id="${resource._id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        ` : ''}
                    </div>
                </div>
                
                ${resource.tags && resource.tags.length > 0 ? `
                    <div class="resource-tags">
                        ${resource.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Render star rating
    renderStarRating(resource) {
        const averageRating = resource.averageRating || 0;
        const totalRatings = resource.totalRatings || 0;
        const userRating = resource.userRating || 0;
        const currentUser = auth.getCurrentUser();
        const canRate = resource.uploader._id !== currentUser._id;

        let starsHtml = '<div class="stars">';
        
        for (let i = 1; i <= 5; i++) {
            const isFilled = i <= Math.round(averageRating);
            const isUserRated = i <= userRating;
            
            starsHtml += `
                <i class="star fas fa-star ${isFilled ? '' : 'empty'} ${canRate ? 'star-rating' : ''}" 
                   data-resource-id="${resource._id}" 
                   data-rating="${i}"
                   ${isUserRated ? 'style="color: #ffc107;"' : ''}></i>
            `;
        }
        
        starsHtml += '</div>';
        
        return `
            ${starsHtml}
            <span class="rating-count">(${totalRatings})</span>
            ${userRating > 0 ? `<span class="user-rating">Your rating: ${userRating}</span>` : ''}
        `;
    }

    // Handle star rating click
    async handleStarRating(e) {
        const resourceId = e.target.dataset.resourceId;
        const rating = parseInt(e.target.dataset.rating);
        
        if (!resourceId || !rating) return;

        try {
            const response = await api.rateResource(resourceId, rating);
            
            if (response.success) {
                ui.showNotification('Rating submitted successfully!', 'success');
                
                // Update the resource card with new rating
                await this.loadResources();
            }
        } catch (error) {
            console.error('Rating submission failed:', error);
            ui.showNotification(error.message || 'Failed to submit rating', 'error');
        }
    }

    // Download resource
    async downloadResource(resourceId) {
        try {
            const response = await api.downloadResource(resourceId);
            
            if (response.success) {
                // Open file URL in new tab
                window.open(response.data.fileUrl, '_blank');
                
                ui.showNotification('Download started', 'success');
                
                // Reload resources to update download count
                await this.loadResources();
            }
        } catch (error) {
            console.error('Download failed:', error);
            ui.showNotification(error.message || 'Download failed', 'error');
        }
    }

    // Delete resource
    async deleteResource(resourceId) {
        if (!confirm('Are you sure you want to delete this resource?')) {
            return;
        }

        try {
            const response = await api.deleteResource(resourceId);
            
            if (response.success) {
                ui.showNotification('Resource deleted successfully', 'success');
                
                // Remove from current resources and re-render
                this.resources = this.resources.filter(r => r._id !== resourceId);
                this.renderResources(this.resources);
            }
        } catch (error) {
            console.error('Delete failed:', error);
            ui.showNotification(error.message || 'Failed to delete resource', 'error');
        }
    }

    // Get resource icon based on category
    getResourceIcon(category) {
        const icons = {
            document: '<i class="fas fa-file-alt"></i>',
            image: '<i class="fas fa-image"></i>',
            video: '<i class="fas fa-video"></i>',
            audio: '<i class="fas fa-music"></i>',
            other: '<i class="fas fa-file"></i>'
        };
        
        return icons[category] || icons.other;
    }

    // Format date
    formatDate(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleDateString([], { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }

    // Escape HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Get file size in human readable format
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Get file type display name
    getFileTypeDisplay(mimeType) {
        const types = {
            'application/pdf': 'PDF',
            'application/msword': 'Word Document',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word Document',
            'application/vnd.ms-excel': 'Excel Spreadsheet',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel Spreadsheet',
            'application/vnd.ms-powerpoint': 'PowerPoint Presentation',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint Presentation',
            'text/plain': 'Text File',
            'image/jpeg': 'JPEG Image',
            'image/png': 'PNG Image',
            'image/gif': 'GIF Image',
            'video/mp4': 'MP4 Video',
            'audio/mpeg': 'MP3 Audio'
        };
        
        return types[mimeType] || 'File';
    }

    // Validate file before upload
    validateFile(file) {
        const maxSize = 10 * 1024 * 1024; // 10MB
        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'text/plain',
            'image/jpeg',
            'image/png',
            'image/gif',
            'video/mp4',
            'audio/mpeg',
            'application/zip',
            'application/x-rar-compressed'
        ];

        if (file.size > maxSize) {
            throw new Error('File size must be less than 10MB');
        }

        if (!allowedTypes.includes(file.type)) {
            throw new Error('File type not supported');
        }

        return true;
    }

    // Preview file before upload
    previewFile(file) {
        return new Promise((resolve, reject) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            } else {
                resolve(null); // No preview for non-image files
            }
        });
    }
}

// Create global resource manager instance
const resourceManager = new ResourceManager();

// Export for use in other modules
window.resourceManager = resourceManager;

