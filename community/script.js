// Dashboard JavaScript Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the dashboard
    initializeNavigation();
    initializeChatFunctionality();
    initializeProjectFilters();
    initializeDirectMessages();
    initializeProfileActions();
    
    // Set default active section
    showSection('dashboard');
});

// Navigation functionality
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item a');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav items
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.parentElement.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            showSection(sectionId);
        });
    });
}

// Show specific section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Chat functionality
function initializeChatFunctionality() {
    // School chat functionality
    const schoolChatInput = document.getElementById('school-chat-input');
    const schoolSendBtn = document.getElementById('school-send-btn');
    const schoolMessages = document.getElementById('school-messages');
    
    if (schoolSendBtn && schoolChatInput) {
        schoolSendBtn.addEventListener('click', function() {
            sendMessage(schoolChatInput, schoolMessages, 'school');
        });
        
        schoolChatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage(schoolChatInput, schoolMessages, 'school');
            }
        });
    }
    
    // Initialize file and image upload functionality
    initializeFileUpload();
    
    // Message action buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('.action-btn')) {
            const btn = e.target.closest('.action-btn');
            if (btn.querySelector('.fa-heart')) {
                toggleLike(btn);
            }
        }
        
        if (e.target.closest('.like-btn')) {
            const btn = e.target.closest('.like-btn');
            toggleLike(btn);
        }
    });
}

// Send message function
function sendMessage(inputElement, messagesContainer, chatType) {
    const messageText = inputElement.value.trim();
    if (!messageText) return;
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <img src="https://via.placeholder.com/40x40/6366f1/ffffff?text=JD" alt="User">
        </div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-author">John Doe</span>
                <span class="message-time">${getCurrentTime()}</span>
            </div>
            <p>${messageText}</p>
            <div class="message-actions">
                <button class="action-btn"><i class="fas fa-heart"></i> 0</button>
                <button class="action-btn"><i class="fas fa-reply"></i> Reply</button>
            </div>
        </div>
    `;
    
    // Add message to container
    messagesContainer.appendChild(messageDiv);
    
    // Clear input
    inputElement.value = '';
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add animation
    messageDiv.style.opacity = '0';
    messageDiv.style.transform = 'translateY(20px)';
    setTimeout(() => {
        messageDiv.style.transition = 'all 0.3s ease';
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);
}

// Initialize file and image upload functionality
function initializeFileUpload() {
    // Handle file upload button clicks
    document.addEventListener('click', function(e) {
        if (e.target.closest('.tool-btn')) {
            const btn = e.target.closest('.tool-btn');
            const icon = btn.querySelector('i');
            
            if (icon.classList.contains('fa-paperclip')) {
                // File upload
                triggerFileUpload('file');
            } else if (icon.classList.contains('fa-image')) {
                // Image upload
                triggerFileUpload('image');
            }
        }
    });
}

// Trigger file upload dialog
function triggerFileUpload(type) {
    const input = document.createElement('input');
    input.type = 'file';
    
    if (type === 'image') {
        input.accept = 'image/*';
    } else {
        input.accept = '*/*';
    }
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            handleFileUpload(file, type);
        }
    };
    
    input.click();
}

// Handle file upload and display in chat
function handleFileUpload(file, type) {
    const activeSection = document.querySelector('.content-section.active');
    let messagesContainer;
    
    // Determine which chat is active
    if (activeSection.id === 'school-chat') {
        messagesContainer = document.getElementById('school-messages');
    } else if (activeSection.id === 'messages') {
        messagesContainer = document.querySelector('.chat-messages-area');
    }
    
    if (!messagesContainer) return;
    
    // Create file message
    const messageDiv = document.createElement('div');
    
    if (activeSection.id === 'school-chat') {
        // School chat message format
        messageDiv.className = 'message';
        messageDiv.setAttribute('data-sender', 'current-user'); // Mark as sent by current user
        
        if (type === 'image' && file.type.startsWith('image/')) {
            // Create image preview - ALWAYS VISIBLE FOR ALL USERS
            const reader = new FileReader();
            reader.onload = function(e) {
                messageDiv.innerHTML = `
                    <div class="message-avatar">
                        <img src="https://via.placeholder.com/40x40/6366f1/ffffff?text=JD" alt="User">
                    </div>
                    <div class="message-content">
                        <div class="message-header">
                            <span class="message-author">John Doe</span>
                            <span class="message-time">${getCurrentTime()}</span>
                        </div>
                        <div class="file-message image-message">
                            <img src="${e.target.result}" alt="${file.name}" style="max-width: 300px; max-height: 200px; border-radius: 8px; margin-bottom: 8px; cursor: pointer;" onclick="this.style.maxWidth = this.style.maxWidth === '100%' ? '300px' : '100%';">
                            <p class="file-name">${file.name}</p>
                        </div>
                        <div class="message-actions">
                            <button class="action-btn"><i class="fas fa-heart"></i> 0</button>
                            <button class="action-btn"><i class="fas fa-reply"></i> Reply</button>
                        </div>
                    </div>
                `;
                
                // Add message to container
                messagesContainer.appendChild(messageDiv);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
                
                // Add animation
                addMessageAnimation(messageDiv);
                
                // Show success notification
                showNotification(`Image "${file.name}" uploaded successfully!`, 'success');
            };
            reader.readAsDataURL(file);
        } else {
            // Regular file upload
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <img src="https://via.placeholder.com/40x40/6366f1/ffffff?text=JD" alt="User">
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-author">John Doe</span>
                        <span class="message-time">${getCurrentTime()}</span>
                    </div>
                    <div class="file-message">
                        <div class="file-icon">
                            <i class="fas fa-file"></i>
                        </div>
                        <div class="file-info">
                            <p class="file-name">${file.name}</p>
                            <p class="file-size">${formatFileSize(file.size)}</p>
                        </div>
                        <button class="download-btn">
                            <i class="fas fa-download"></i>
                        </button>
                    </div>
                    <div class="message-actions">
                        <button class="action-btn"><i class="fas fa-heart"></i> 0</button>
                        <button class="action-btn"><i class="fas fa-reply"></i> Reply</button>
                    </div>
                </div>
            `;
            
            // Add message to container
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // Add animation
            addMessageAnimation(messageDiv);
            
            // Show success notification
            showNotification(`File "${file.name}" uploaded successfully!`, 'success');
        }
    } else if (activeSection.id === 'messages') {
        // Direct message format
        messageDiv.className = 'dm-message sent';
        messageDiv.setAttribute('data-sender', 'current-user'); // Mark as sent by current user
        
        if (type === 'image' && file.type.startsWith('image/')) {
            // Create image preview for DM - ALWAYS VISIBLE FOR ALL USERS
            const reader = new FileReader();
            reader.onload = function(e) {
                messageDiv.innerHTML = `
                    <div class="dm-message-content">
                        <div class="file-message image-message">
                            <img src="${e.target.result}" alt="${file.name}" style="max-width: 250px; max-height: 150px; border-radius: 8px; margin-bottom: 8px; cursor: pointer;" onclick="this.style.maxWidth = this.style.maxWidth === '100%' ? '250px' : '100%';">
                            <p class="file-name" style="font-size: 12px; color: rgba(255,255,255,0.8);">${file.name}</p>
                        </div>
                        <span class="dm-message-time">${getCurrentTime()}</span>
                    </div>
                `;
                
                // Add message to container
                messagesContainer.appendChild(messageDiv);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
                
                // Add animation
                addMessageAnimation(messageDiv);
                
                // Show success notification
                showNotification(`Image "${file.name}" sent successfully!`, 'success');
            };
            reader.readAsDataURL(file);
        } else {
            // Regular file upload for DM
            messageDiv.innerHTML = `
                <div class="dm-message-content">
                    <div class="file-message dm-file">
                        <div class="file-icon">
                            <i class="fas fa-file"></i>
                        </div>
                        <div class="file-info">
                            <p class="file-name">${file.name}</p>
                            <p class="file-size">${formatFileSize(file.size)}</p>
                        </div>
                        <button class="download-btn">
                            <i class="fas fa-download"></i>
                        </button>
                    </div>
                    <span class="dm-message-time">${getCurrentTime()}</span>
                </div>
            `;
            
            // Add message to container
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // Add animation
            addMessageAnimation(messageDiv);
            
            // Show success notification
            showNotification(`File "${file.name}" sent successfully!`, 'success');
        }
    }
}

// Add animation to message
function addMessageAnimation(messageDiv) {
    messageDiv.style.opacity = '0';
    messageDiv.style.transform = 'translateY(20px)';
    setTimeout(() => {
        messageDiv.style.transition = 'all 0.3s ease';
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Toggle like functionality
function toggleLike(button) {
    const heartIcon = button.querySelector('.fa-heart');
    // Check if heart icon exists before trying to access its classes
    const isLiked = heartIcon && heartIcon.classList.contains('fas');
    
    // Update like count
    const buttonText = button.textContent.trim();
    const currentCount = parseInt(buttonText.match(/\d+/)) || 0;
    const newCount = isLiked ? currentCount - 1 : currentCount + 1;
    
    // Check if this is a "likes" button (for announcements) or a simple count button (for messages)
    if (buttonText.includes('likes')) {
        // For announcement like buttons that show "X likes"
        if (isLiked) {
            // Unlike - change to normal state
            button.style.background = 'transparent';
            button.style.color = '#a0aec0';
        } else {
            // Like - change to red state
            button.style.background = '#ef4444';
            button.style.color = '#ffffff';
        }
        // Update the button text with the new count
        button.innerHTML = `<i class="${isLiked ? 'far' : 'fas'} fa-heart"></i> ${newCount} likes`;
    } else {
        // For message like buttons that show just a count
        if (isLiked) {
            // Unlike - change to normal state
            button.style.background = 'transparent';
            button.style.color = '#a0aec0';
        } else {
            // Like - change to red state
            button.style.background = '#ef4444';
            button.style.color = '#ffffff';
        }
        // Update the button text with the new count
        button.innerHTML = `<i class="${isLiked ? 'far' : 'fas'} fa-heart"></i> ${newCount}`;
    }
}

// Project filters functionality
function initializeProjectFilters() {
    const skillFilter = document.getElementById('skill-filter');
    const schoolFilter = document.getElementById('school-filter');
    
    if (skillFilter) {
        skillFilter.addEventListener('change', filterProjects);
    }
    
    if (schoolFilter) {
        schoolFilter.addEventListener('change', filterProjects);
    }
}

// Filter projects based on selected criteria
function filterProjects() {
    const skillFilter = document.getElementById('skill-filter').value;
    const schoolFilter = document.getElementById('school-filter').value;
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        const cardSkill = card.getAttribute('data-skill');
        const cardSchool = card.getAttribute('data-school');
        
        const skillMatch = skillFilter === 'all' || cardSkill === skillFilter;
        const schoolMatch = schoolFilter === 'all' || cardSchool === schoolFilter;
        
        if (skillMatch && schoolMatch) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.5s ease-in-out';
        } else {
            card.style.display = 'none';
        }
    });
}

// Conversation data
const conversations = {
    'Sarah Miller': [
        { type: 'received', text: 'Hey! I saw your Smart Campus App project. It looks really impressive!', time: '2:30 PM' },
        { type: 'sent', text: 'Thank you! I\'d love to hear your thoughts on the UI design.', time: '2:32 PM' },
        { type: 'received', text: 'The interface is very intuitive. Have you considered adding a dark mode option?', time: '2:35 PM' }
    ],
    'Mike Kim': [
        { type: 'received', text: 'Thanks for the feedback on my design portfolio!', time: '1:15 PM' },
        { type: 'sent', text: 'You\'re welcome! Your work is really impressive. Want to collaborate on a project?', time: '1:20 PM' },
        { type: 'received', text: 'That sounds interesting! What kind of project?', time: '1:25 PM' }
    ],
    'Anna Lee': [
        { type: 'received', text: 'Would love to collaborate on your AI research project!', time: '11:30 AM' },
        { type: 'sent', text: 'Great! I was just looking for a collaborator. When can we meet to discuss?', time: '11:35 AM' },
        { type: 'received', text: 'How about tomorrow at 3 PM? I can share my research notes with you.', time: '11:40 AM' }
    ]
};

// Direct messages functionality
function initializeDirectMessages() {
    const dmInput = document.getElementById('dm-input');
    const dmSendBtn = document.querySelector('.dm-send-btn');
    const conversationItems = document.querySelectorAll('.conversation-item');
    
    // Send direct message
    if (dmSendBtn && dmInput) {
        dmSendBtn.addEventListener('click', function() {
            sendDirectMessage(dmInput);
        });
        
        dmInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendDirectMessage(dmInput);
            }
        });
    }
    
    // Conversation selection
    conversationItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all conversations
            conversationItems.forEach(conv => conv.classList.remove('active'));
            
            // Add active class to clicked conversation
            this.classList.add('active');
            
            // Update chat header and messages
            updateChatArea(this);
        });
    });
    
    // Load initial conversation
    const activeConversation = document.querySelector('.conversation-item.active');
    if (activeConversation) {
        updateChatArea(activeConversation);
    }
}

// Send direct message
function sendDirectMessage(inputElement) {
    const messageText = inputElement.value.trim();
    if (!messageText) return;
    
    const messagesArea = document.querySelector('.chat-messages-area');
    const activeConversation = document.querySelector('.conversation-item.active');
    const userName = activeConversation ? activeConversation.querySelector('.conversation-name').textContent : 'Sarah Miller';
    
    // Add message to conversation data
    const currentTime = getCurrentTime();
    if (!conversations[userName]) {
        conversations[userName] = [];
    }
    conversations[userName].push({
        type: 'sent',
        text: messageText,
        time: currentTime
    });
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = 'dm-message sent';
    messageDiv.innerHTML = `
        <div class="dm-message-content">
            <p>${messageText}</p>
            <span class="dm-message-time">${currentTime}</span>
        </div>
    `;
    
    // Add message to container
    messagesArea.appendChild(messageDiv);
    
    // Clear input
    inputElement.value = '';
    
    // Scroll to bottom
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    // Add animation
    messageDiv.style.opacity = '0';
    messageDiv.style.transform = 'translateY(20px)';
    setTimeout(() => {
        messageDiv.style.transition = 'all 0.3s ease';
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);
    
    // Simulate response after 2 seconds
    setTimeout(() => {
        simulateResponse(messagesArea, userName);
    }, 2000);
}

// Simulate a response message
function simulateResponse(messagesArea, userName) {
    const responses = [
        "That's a great idea!",
        "I'd love to collaborate on that.",
        "Sounds interesting, tell me more.",
        "I have some experience with that technology.",
        "Let's schedule a call to discuss this further."
    ];
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    const currentTime = getCurrentTime();
    
    // Add response to conversation data
    if (!conversations[userName]) {
        conversations[userName] = [];
    }
    conversations[userName].push({
        type: 'received',
        text: randomResponse,
        time: currentTime
    });
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'dm-message received';
    messageDiv.innerHTML = `
        <div class="dm-message-content">
            <p>${randomResponse}</p>
            <span class="dm-message-time">${currentTime}</span>
        </div>
    `;
    
    messagesArea.appendChild(messageDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
    
    // Add animation
    messageDiv.style.opacity = '0';
    messageDiv.style.transform = 'translateY(20px)';
    setTimeout(() => {
        messageDiv.style.transition = 'all 0.3s ease';
        messageDiv.style.opacity = '1';
        messageDiv.style.transform = 'translateY(0)';
    }, 10);
}

// Update chat area when conversation is selected
function updateChatArea(conversationItem) {
    const userName = conversationItem.querySelector('.conversation-name').textContent;
    const userAvatar = conversationItem.querySelector('.conversation-avatar img').src;
    
    // Update chat header
    const chatUserName = document.querySelector('.chat-user-name');
    const chatUserAvatar = document.querySelector('.chat-user-info img');
    
    if (chatUserName) chatUserName.textContent = userName;
    if (chatUserAvatar) chatUserAvatar.src = userAvatar;
    
    // Update chat messages
    const messagesArea = document.querySelector('.chat-messages-area');
    if (messagesArea) {
        // Clear existing messages
        messagesArea.innerHTML = '';
        
        // Load messages for this conversation
        if (conversations[userName]) {
            conversations[userName].forEach(msg => {
                const messageDiv = document.createElement('div');
                messageDiv.className = `dm-message ${msg.type}`;
                messageDiv.innerHTML = `
                    <div class="dm-message-content">
                        <p>${msg.text}</p>
                        <span class="dm-message-time">${msg.time}</span>
                    </div>
                `;
                messagesArea.appendChild(messageDiv);
            });
            
            // Scroll to bottom
            messagesArea.scrollTop = messagesArea.scrollHeight;
        }
    }
}

// Profile actions
function initializeProfileActions() {
    const editProfileBtn = document.querySelector('.btn-primary');
    const shareProfileBtn = document.querySelector('.btn-secondary');
    
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function() {
            showNotification('Edit Profile functionality would be implemented here', 'info');
        });
    }
    
    if (shareProfileBtn) {
        shareProfileBtn.addEventListener('click', function() {
            // Simulate copying profile link to clipboard
            const profileLink = 'https://jongonet.com/profile/john-doe';
            navigator.clipboard.writeText(profileLink).then(() => {
                showNotification('Profile link copied to clipboard!', 'success');
            }).catch(() => {
                showNotification('Profile link: ' + profileLink, 'info');
            });
        });
    }
}

// Utility function to get current time
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#6366f1'};
        color: white;
        padding: 16px 20px;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
    `;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Project card interactions
document.addEventListener('click', function(e) {
    // Handle project card actions
    if (e.target.closest('.project-actions .action-btn')) {
        const btn = e.target.closest('.action-btn');
        const action = btn.querySelector('i').classList.contains('fa-heart') ? 'like' : 
                      btn.querySelector('i').classList.contains('fa-comment') ? 'comment' : 'share';
        
        switch(action) {
            case 'like':
                toggleLike(btn);
                break;
            case 'comment':
                showNotification('Comment functionality would be implemented here', 'info');
                break;
            case 'share':
                showNotification('Project shared successfully!', 'success');
                break;
        }
    }
    
    // Handle logout
    if (e.target.closest('.logout-btn')) {
        if (confirm('Are you sure you want to logout?')) {
            showNotification('Logging out...', 'info');
            setTimeout(() => {
                window.location.href = '#login';
            }, 1500);
        }
    }
});

// Add smooth scrolling for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading states for better UX
function addLoadingState(element) {
    const originalText = element.textContent;
    element.textContent = 'Loading...';
    element.disabled = true;
    
    return function removeLoadingState() {
        element.textContent = originalText;
        element.disabled = false;
    };
}

// Mobile menu toggle (for responsive design)
function toggleMobileMenu() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('open');
}

// Add mobile menu button for smaller screens
if (window.innerWidth <= 768) {
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 1001;
        background: #10b981;
        color: white;
        border: none;
        padding: 12px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 18px;
    `;
    
    mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    document.body.appendChild(mobileMenuBtn);
}

// Handle window resize
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.remove('open');
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search (if implemented)
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Focus search input if available
        const searchInput = document.querySelector('input[type="search"]');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // Escape to close modals or mobile menu
    if (e.key === 'Escape') {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
        }
    }
});

// Initialize tooltips and other interactive elements
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.getAttribute('data-tooltip');
            tooltip.style.cssText = `
                position: absolute;
                background: #1a202c;
                color: #e2e8f0;
                padding: 8px 12px;
                border-radius: 6px;
                font-size: 12px;
                z-index: 10000;
                pointer-events: none;
                border: 1px solid #4a5568;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            `;
            
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
            tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
            
            this._tooltip = tooltip;
        });
        
        element.addEventListener('mouseleave', function() {
            if (this._tooltip) {
                document.body.removeChild(this._tooltip);
                this._tooltip = null;
            }
        });
    });
}

// Initialize tooltips on page load
initializeTooltips();



// Project submission functionality
function initializeProjectSubmission() {
    const addProjectBtn = document.getElementById('add-project-btn');
    const projectModal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    const cancelBtn = document.getElementById('cancel-project');
    const projectForm = document.getElementById('project-form');
    
    // Open modal
    if (addProjectBtn) {
        addProjectBtn.addEventListener('click', function() {
            projectModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Close modal functions
    function closeModal() {
        projectModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        projectForm.reset();
    }
    
    // Close modal events
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside
    projectModal.addEventListener('click', function(e) {
        if (e.target === projectModal) {
            closeModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && projectModal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Handle form submission
    if (projectForm) {
        projectForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(projectForm);
            const projectData = {
                title: formData.get('title'),
                description: formData.get('description'),
                skill: formData.get('skill'),
                school: formData.get('school'),
                tags: formData.get('tags'),
                image: formData.get('image') || `https://via.placeholder.com/300x200/10b981/ffffff?text=${encodeURIComponent(formData.get('title'))}`
            };
            
            // Validate required fields
            if (!projectData.title || !projectData.description || !projectData.skill || !projectData.school) {
                showNotification('Please fill in all required fields', 'error');
                return;
            }
            
            // Add project to the grid
            addProjectToGrid(projectData);
            
            // Close modal and show success message
            closeModal();
            showNotification('Project uploaded successfully! 🎉', 'success');
            showProjectSuccessPopup();
        });
    }
}

// Show project success popup
function showProjectSuccessPopup() {
    const popup = document.getElementById('project-success-popup');
    if (popup) {
        // Show the popup
        popup.style.display = 'flex';
        
        // Trigger reflow to ensure animation works
        void popup.offsetWidth;
        
        // Add active class for animation
        popup.classList.add('active');
        
        // Add event listener to close button
        const closeBtn = document.getElementById('close-popup');
        if (closeBtn) {
            // Remove any existing event listeners to prevent duplicates
            closeBtn.removeEventListener('click', closePopupHandler);
            closeBtn.addEventListener('click', closePopupHandler);
        }
        
        // Close popup when clicking outside
        popup.removeEventListener('click', closePopupClickHandler);
        popup.addEventListener('click', closePopupClickHandler);
    }
}

// Handler functions for popup closing
function closePopupHandler(e) {
    e.preventDefault();
    const popup = document.getElementById('project-success-popup');
    if (popup) {
        popup.classList.remove('active');
        // Delay hiding to allow animation to complete
        setTimeout(() => {
            popup.style.display = 'none';
        }, 500);
    }
}

function closePopupClickHandler(e) {
    if (e.target.id === 'project-success-popup') {
        const popup = document.getElementById('project-success-popup');
        if (popup) {
            popup.classList.remove('active');
            // Delay hiding to allow animation to complete
            setTimeout(() => {
                popup.style.display = 'none';
            }, 500);
        }
    }
}

// Function to add project to the grid
function addProjectToGrid(projectData) {
    const projectsGrid = document.querySelector('.projects-grid');
    
    // Parse tags
    const tags = projectData.tags ? projectData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    // Generate star rating (random for demo)
    const rating = (Math.random() * 2 + 3).toFixed(1); // Random rating between 3.0 and 5.0
    const reviewCount = Math.floor(Math.random() * 50) + 5; // Random review count between 5 and 55
    
    // Generate unique project ID
    const projectId = 'project_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Create project card HTML
    const projectCard = document.createElement('div');
    projectCard.className = 'project-card user-project';
    projectCard.setAttribute('data-skill', projectData.skill);
    projectCard.setAttribute('data-school', projectData.school);
    projectCard.setAttribute('data-project-id', projectId);
    projectCard.setAttribute('data-owner', 'current-user'); // Mark as owned by current user
    
    // Generate stars HTML
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let starsHTML = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHTML += '<i class="fas fa-star"></i>';
    }
    if (hasHalfStar) {
        starsHTML += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = fullStars + (hasHalfStar ? 1 : 0); i < 5; i++) {
        starsHTML += '<i class="far fa-star"></i>';
    }
    
    // Generate tags HTML
    const tagsHTML = tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    
    projectCard.innerHTML = `
        <div class="project-image">
            <img src="${projectData.image}" alt="Project" onerror="this.src='https://via.placeholder.com/300x200/10b981/ffffff?text=${encodeURIComponent(projectData.title)}'">
            <div class="project-controls">
                <button class="delete-project-btn" data-project-id="${projectId}" title="Delete Project">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
        <div class="project-content">
            <h3>${projectData.title}</h3>
            <p>${projectData.description}</p>
            <div class="project-meta">
                <div class="project-author">
                    <img src="https://via.placeholder.com/24x24/6366f1/ffffff?text=JD" alt="Author">
                    <span>John Doe</span>
                </div>
                <div class="project-rating">
                    <div class="stars">
                        ${starsHTML}
                    </div>
                    <span>${rating} (${reviewCount})</span>
                </div>
            </div>
            ${tagsHTML ? `<div class="project-tags">${tagsHTML}</div>` : ''}
            <div class="project-actions">
                <button class="action-btn like-btn"><i class="fas fa-heart"></i> 0</button>
                <button class="action-btn comment-btn"><i class="fas fa-comment"></i> 0</button>
                <button class="action-btn share-btn"><i class="fas fa-share"></i></button>
            </div>
        </div>
    `;
    
    // Add delete functionality
    const deleteBtn = projectCard.querySelector('.delete-project-btn');
    deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        deleteProject(projectId);
    });
    
    // Add animation
    projectCard.style.opacity = '0';
    projectCard.style.transform = 'translateY(20px)';
    
    // Insert at the beginning of the grid
    projectsGrid.insertBefore(projectCard, projectsGrid.firstChild);
    
    // Animate in
    setTimeout(() => {
        projectCard.style.transition = 'all 0.5s ease';
        projectCard.style.opacity = '1';
        projectCard.style.transform = 'translateY(0)';
    }, 10);
    
    // Update filters to include the new project
    updateProjectFilters();
}

// Enhanced notification function
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const iconMap = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle'
    };
    
    const colorMap = {
        success: '#10b981',
        error: '#ef4444',
        info: '#6366f1'
    };
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${iconMap[type]}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Enhanced styles for better visibility
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, ${colorMap[type]}, ${type === 'success' ? '#059669' : type === 'error' ? '#dc2626' : '#4f46e5'});
        color: white;
        padding: 20px 24px;
        border-radius: 16px;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
        z-index: 10001;
        transform: translateX(100%);
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        max-width: 400px;
        font-weight: 600;
        font-size: 16px;
        border: 2px solid rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(10px);
    `;
    
    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
    `;
    
    // Enhanced icon styling
    const icon = notification.querySelector('i');
    icon.style.cssText = `
        font-size: 20px;
        animation: ${type === 'success' ? 'bounce' : 'pulse'} 0.6s ease-out;
    `;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Animate in with enhanced effect
    setTimeout(() => {
        notification.style.transform = 'translateX(0) scale(1.02)';
    }, 10);
    
    // Scale back to normal
    setTimeout(() => {
        notification.style.transform = 'translateX(0) scale(1)';
    }, 200);
    
    // Remove after 5 seconds (longer for success messages)
    const duration = type === 'success' ? 5000 : 4000;
    setTimeout(() => {
        notification.style.transform = 'translateX(100%) scale(0.95)';
        notification.style.opacity = '0';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 400);
    }, duration);
}


// Update the main initialization to include project submission
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the dashboard
    initializeNavigation();
    initializeChatFunctionality();
    initializeProjectFilters();
    initializeDirectMessages();
    initializeProfileActions();
    initializeProjectSubmission(); // Add this line
    
    // Set default active section
    showSection('dashboard');
});


// Function to delete a project
function deleteProject(projectId) {
    const projectCard = document.querySelector(`[data-project-id="${projectId}"]`);
    if (!projectCard) {
        showNotification('Project not found', 'error');
        return;
    }
    
    // Show confirmation dialog
    showDeleteConfirmation(projectId, projectCard);
}

// Function to show delete confirmation modal
function showDeleteConfirmation(projectId, projectCard) {
    const projectTitle = projectCard.querySelector('h3').textContent;
    
    // Create confirmation modal
    const confirmModal = document.createElement('div');
    confirmModal.className = 'modal delete-confirmation-modal active';
    confirmModal.innerHTML = `
        <div class="modal-content delete-confirmation-content">
            <div class="modal-header">
                <h2>Delete Project</h2>
                <button class="modal-close delete-cancel-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="delete-confirmation-body">
                <div class="delete-warning-icon">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <h3>Are you sure you want to delete this project?</h3>
                <p><strong>"${projectTitle}"</strong></p>
                <p>This action cannot be undone. The project will be permanently removed from the platform.</p>
            </div>
            <div class="delete-confirmation-actions">
                <button class="btn-secondary delete-cancel-btn">Cancel</button>
                <button class="btn-danger delete-confirm-btn">Delete Project</button>
            </div>
        </div>
    `;
    
    // Add to body
    document.body.appendChild(confirmModal);
    document.body.style.overflow = 'hidden';
    
    // Add event listeners
    const cancelBtns = confirmModal.querySelectorAll('.delete-cancel-btn');
    const confirmBtn = confirmModal.querySelector('.delete-confirm-btn');
    
    // Cancel deletion
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            closeDeleteConfirmation(confirmModal);
        });
    });
    
    // Confirm deletion
    confirmBtn.addEventListener('click', function() {
        confirmDeleteProject(projectId, projectCard);
        closeDeleteConfirmation(confirmModal);
    });
    
    // Close on outside click
    confirmModal.addEventListener('click', function(e) {
        if (e.target === confirmModal) {
            closeDeleteConfirmation(confirmModal);
        }
    });
    
    // Close with Escape key
    const escapeHandler = function(e) {
        if (e.key === 'Escape') {
            closeDeleteConfirmation(confirmModal);
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
}

// Function to close delete confirmation modal
function closeDeleteConfirmation(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    setTimeout(() => {
        if (document.body.contains(modal)) {
            document.body.removeChild(modal);
        }
    }, 300);
}

// Function to confirm and execute project deletion
function confirmDeleteProject(projectId, projectCard) {
    // Add deletion animation
    projectCard.style.transition = 'all 0.5s ease';
    projectCard.style.opacity = '0';
    projectCard.style.transform = 'translateY(-20px) scale(0.95)';
    
    // Remove from DOM after animation
    setTimeout(() => {
        if (projectCard.parentNode) {
            projectCard.parentNode.removeChild(projectCard);
        }
        
        // Update filters after deletion
        updateProjectFilters();
        
        // Show success notification
        showNotification('Project deleted successfully', 'success');
    }, 500);
}

