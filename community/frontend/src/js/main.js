// Main application entry point
class App {
    constructor() {
        this.isInitialized = false;
        this.init();
    }

    // Initialize application
    async init() {
        try {
            // Show loading screen
            this.showLoadingScreen();

            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.start());
            } else {
                await this.start();
            }
        } catch (error) {
            console.error('App initialization failed:', error);
            this.handleInitializationError(error);
        }
    }

    // Start application
    async start() {
        try {
            // Initialize global error handling
            this.setupGlobalErrorHandling();

            // Check authentication status
            const isAuthenticated = await auth.checkAuthStatus();
            
            if (isAuthenticated) {
                // User is authenticated, show app
                console.log('User authenticated, showing app');
            } else {
                // User not authenticated, show auth forms
                console.log('User not authenticated, showing auth');
                auth.showAuth();
            }

            this.isInitialized = true;
            this.hideLoadingScreen();

        } catch (error) {
            console.error('App start failed:', error);
            this.handleInitializationError(error);
        }
    }

    // Show loading screen
    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.remove('hidden');
        }
    }

    // Hide loading screen
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
            }, 500);
        }
    }

    // Handle initialization errors
    handleInitializationError(error) {
        console.error('Critical app error:', error);
        
        this.hideLoadingScreen();
        
        // Show error message to user
        document.body.innerHTML = `
            <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                font-family: 'Inter', sans-serif;
                text-align: center;
                padding: 20px;
            ">
                <div>
                    <h1 style="margin-bottom: 20px;">
                        <i class="fas fa-exclamation-triangle" style="margin-right: 10px;"></i>
                        Application Error
                    </h1>
                    <p style="margin-bottom: 20px; opacity: 0.9;">
                        Sorry, there was an error loading the application.
                    </p>
                    <button onclick="window.location.reload()" style="
                        background: white;
                        color: #667eea;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                    ">
                        Reload Page
                    </button>
                </div>
            </div>
        `;
    }

    // Setup global error handling
    setupGlobalErrorHandling() {
        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            
            // Show user-friendly error message
            if (window.ui) {
                ui.showNotification('An unexpected error occurred', 'error');
            }
            
            // Prevent default browser error handling
            event.preventDefault();
        });

        // Handle JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('JavaScript error:', event.error);
            
            // Show user-friendly error message for critical errors
            if (window.ui && event.error && event.error.stack) {
                ui.showNotification('A technical error occurred', 'error');
            }
        });

        // Handle network errors
        window.addEventListener('offline', () => {
            if (window.ui) {
                ui.showNotification('You are offline. Some features may not work.', 'warning');
            }
        });

        window.addEventListener('online', () => {
            if (window.ui) {
                ui.showNotification('You are back online!', 'success');
            }
        });
    }

    // Get app status
    getStatus() {
        return {
            initialized: this.isInitialized,
            authenticated: auth.isAuthenticated,
            currentUser: auth.getCurrentUser(),
            currentSection: ui.currentSection
        };
    }

    // Restart application
    async restart() {
        console.log('Restarting application...');
        
        // Disconnect chat if connected
        if (window.chatManager) {
            window.chatManager.disconnect();
        }
        
        // Clear authentication
        auth.logout();
        
        // Reload page
        window.location.reload();
    }

    // Handle app updates (for future PWA support)
    handleAppUpdate() {
        // This would handle service worker updates in a PWA
        console.log('App update available');
        
        if (window.ui) {
            ui.showNotification(
                'A new version is available. Refresh to update.',
                'info',
                10000
            );
        }
    }

    // Performance monitoring
    measurePerformance() {
        if ('performance' in window) {
            const navigation = performance.getEntriesByType('navigation')[0];
            const loadTime = navigation.loadEventEnd - navigation.loadEventStart;
            
            console.log(`App load time: ${loadTime}ms`);
            
            // Log other performance metrics
            if (navigation.domContentLoadedEventEnd) {
                const domReady = navigation.domContentLoadedEventEnd - navigation.loadEventStart;
                console.log(`DOM ready time: ${domReady}ms`);
            }
        }
    }

    // Debug information
    getDebugInfo() {
        return {
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            localStorage: {
                token: !!localStorage.getItem('token'),
                keys: Object.keys(localStorage)
            },
            status: this.getStatus(),
            performance: 'performance' in window ? {
                memory: performance.memory ? {
                    used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) + 'MB',
                    total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024) + 'MB'
                } : null
            } : null
        };
    }
}

// Utility functions for global use
window.utils = {
    // Format date/time
    formatDateTime: (timestamp) => {
        return new Date(timestamp).toLocaleString();
    },

    // Format file size
    formatFileSize: (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Debounce function
    debounce: (func, wait) => {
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

    // Throttle function
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Copy to clipboard
    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            if (window.ui) {
                ui.showNotification('Copied to clipboard!', 'success');
            }
            return true;
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            if (window.ui) {
                ui.showNotification('Failed to copy to clipboard', 'error');
            }
            return false;
        }
    },

    // Generate random ID
    generateId: () => {
        return Math.random().toString(36).substr(2, 9);
    },

    // Validate email
    isValidEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Sanitize HTML
    sanitizeHtml: (html) => {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    },

    // Get file extension
    getFileExtension: (filename) => {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
    },

    // Check if mobile device
    isMobile: () => {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // Get browser info
    getBrowserInfo: () => {
        const ua = navigator.userAgent;
        let browser = 'Unknown';
        
        if (ua.includes('Chrome')) browser = 'Chrome';
        else if (ua.includes('Firefox')) browser = 'Firefox';
        else if (ua.includes('Safari')) browser = 'Safari';
        else if (ua.includes('Edge')) browser = 'Edge';
        
        return {
            name: browser,
            userAgent: ua,
            language: navigator.language,
            platform: navigator.platform
        };
    }
};

// Initialize application
const app = new App();

// Make app globally available for debugging
window.app = app;

// Log app initialization
console.log('Student Community Platform initialized');
console.log('Debug info:', app.getDebugInfo());

// Measure performance after load
window.addEventListener('load', () => {
    setTimeout(() => {
        app.measurePerformance();
    }, 100);
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}

