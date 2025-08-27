// Chat Management module
class ChatManager {
    constructor() {
        this.socket = null;
        this.currentGroupChat = null;
        this.currentPrivateChat = null;
        this.userGroups = [];
        this.conversations = [];
        this.typingTimeouts = new Map();
        this.init();
    }

    // Initialize chat manager
    init() {
        this.initializeEventListeners();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Group chat input
        document.addEventListener('keydown', (e) => {
            if (e.target.id === 'group-chat-input' && e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendGroupMessage();
            }
        });

        // Private chat input
        document.addEventListener('keydown', (e) => {
            if (e.target.id === 'private-chat-input' && e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendPrivateMessage();
            }
        });

        // Typing indicators
        document.addEventListener('input', (e) => {
            if (e.target.id === 'group-chat-input') {
                this.handleGroupTyping();
            } else if (e.target.id === 'private-chat-input') {
                this.handlePrivateTyping();
            }
        });
    }

    // Connect to Socket.IO server
    async connect() {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No token available for socket connection');
            return;
        }

        try {
            this.socket = io('http://localhost:5000', {
                auth: { token }
            });

            this.setupSocketListeners();
            
            return new Promise((resolve, reject) => {
                this.socket.on('connect', () => {
                    console.log('Connected to chat server');
                    resolve();
                });

                this.socket.on('connect_error', (error) => {
                    console.error('Socket connection failed:', error);
                    reject(error);
                });
            });
        } catch (error) {
            console.error('Failed to connect to chat server:', error);
            throw error;
        }
    }

    // Setup socket event listeners
    setupSocketListeners() {
        // Connection events
        this.socket.on('connect', () => {
            console.log('Connected to chat server');
            ui.showNotification('Connected to chat server', 'success');
        });

        this.socket.on('disconnect', () => {
            console.log('Disconnected from chat server');
            ui.showNotification('Disconnected from chat server', 'warning');
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
            ui.showNotification('Failed to connect to chat server', 'error');
        });

        // Message events
        this.socket.on('new_group_message', (data) => {
            this.handleNewGroupMessage(data.message);
        });

        this.socket.on('new_private_message', (data) => {
            this.handleNewPrivateMessage(data.message);
        });

        // Typing events
        this.socket.on('user_typing_group', (data) => {
            this.handleUserTypingGroup(data);
        });

        this.socket.on('user_typing_private', (data) => {
            this.handleUserTypingPrivate(data);
        });

        // User status events
        this.socket.on('user_online', (data) => {
            this.handleUserOnline(data);
        });

        this.socket.on('user_offline', (data) => {
            this.handleUserOffline(data);
        });

        // Message read events
        this.socket.on('messages_read', (data) => {
            this.handleMessagesRead(data);
        });

        // Error events
        this.socket.on('error', (data) => {
            console.error('Socket error:', data);
            ui.showNotification(data.message || 'Chat error occurred', 'error');
        });
    }

    // Disconnect from socket
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    // Set user groups
    setUserGroups(groups) {
        this.userGroups = groups;
        
        // Join group rooms
        groups.forEach(group => {
            if (this.socket) {
                this.socket.emit('join_group', { groupId: group._id });
            }
        });
    }

    // Load group chat
    async loadGroupChat(group) {
        this.currentGroupChat = group;
        this.currentPrivateChat = null;

        try {
            // Load messages
            const response = await api.getGroupMessages(group._id);
            if (response.success) {
                this.renderGroupChat(group, response.data.messages);
            }
        } catch (error) {
            console.error('Failed to load group chat:', error);
            ui.showNotification('Failed to load group chat', 'error');
        }
    }

    // Render group chat
    renderGroupChat(group, messages) {
        const container = document.getElementById('group-chat-container');
        if (!container) return;

        container.innerHTML = `
            <div class="chat-header">
                <div>
                    <div class="chat-title">${group.name}</div>
                    <div class="chat-subtitle">${group.memberCount} members</div>
                </div>
            </div>
            <div class="chat-messages" id="group-chat-messages">
                ${this.renderMessages(messages)}
            </div>
            <div class="chat-input">
                <textarea 
                    id="group-chat-input" 
                    class="chat-input-field" 
                    placeholder="Type a message..."
                    rows="1"
                ></textarea>
                <button class="btn btn-primary chat-send-btn" onclick="chatManager.sendGroupMessage()">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;

        // Scroll to bottom
        this.scrollToBottom('group-chat-messages');
    }

    // Send group message
    async sendGroupMessage() {
        const input = document.getElementById('group-chat-input');
        const content = input?.value.trim();

        if (!content || !this.currentGroupChat) return;

        try {
            // Clear input immediately
            input.value = '';

            // Send via socket for real-time delivery
            if (this.socket) {
                this.socket.emit('send_group_message', {
                    groupId: this.currentGroupChat._id,
                    content
                });
            }
        } catch (error) {
            console.error('Failed to send group message:', error);
            ui.showNotification('Failed to send message', 'error');
        }
    }

    // Handle new group message
    handleNewGroupMessage(message) {
        // Only show if it's for the current group
        if (this.currentGroupChat && message.group === this.currentGroupChat._id) {
            const messagesContainer = document.getElementById('group-chat-messages');
            if (messagesContainer) {
                messagesContainer.innerHTML += this.renderMessage(message);
                this.scrollToBottom('group-chat-messages');
            }
        }
    }

    // Load conversations list
    async loadConversations() {
        try {
            const response = await api.getConversationsList();
            if (response.success) {
                this.conversations = response.data.conversations;
                this.renderConversationsList(this.conversations);
                this.updatePrivateChatBadge();
            }
        } catch (error) {
            console.error('Failed to load conversations:', error);
            ui.showNotification('Failed to load conversations', 'error');
        }
    }

    // Render conversations list
    renderConversationsList(conversations) {
        const container = document.getElementById('conversations-list');
        if (!container) return;

        if (conversations.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comments"></i>
                    <h3>No conversations yet</h3>
                    <p>Start a new conversation to begin chatting</p>
                </div>
            `;
            return;
        }

        container.innerHTML = conversations.map(conversation => `
            <div class="conversation-item ${conversation.unreadCount > 0 ? 'unread' : ''}" 
                 data-user-id="${conversation.user._id}"
                 onclick="chatManager.loadPrivateChat('${conversation.user._id}')">
                ${conversation.unreadCount > 0 ? '<div class="conversation-unread"></div>' : ''}
                <div class="conversation-header">
                    <div class="conversation-name">${conversation.user.name}</div>
                    <div class="conversation-time">${this.formatTime(conversation.lastMessage.createdAt)}</div>
                </div>
                <div class="conversation-preview">${conversation.lastMessage.content}</div>
            </div>
        `).join('');
    }

    // Load private chat
    async loadPrivateChat(userId) {
        try {
            const response = await api.getConversation(userId);
            if (response.success) {
                this.currentPrivateChat = response.data.otherUser;
                this.currentGroupChat = null;
                
                this.renderPrivateChat(response.data.otherUser, response.data.messages);
                
                // Mark messages as read
                await api.markMessagesAsRead(userId);
                this.updateConversationReadStatus(userId);
                this.updatePrivateChatBadge();
            }
        } catch (error) {
            console.error('Failed to load private chat:', error);
            ui.showNotification('Failed to load private chat', 'error');
        }
    }

    // Start new private chat
    startPrivateChat(user) {
        this.currentPrivateChat = user;
        this.currentGroupChat = null;
        
        this.renderPrivateChat(user, []);
        
        // Update conversations list
        this.updateConversationSelection(user._id);
    }

    // Render private chat
    renderPrivateChat(user, messages) {
        const container = document.getElementById('private-chat-container');
        if (!container) return;

        container.innerHTML = `
            <div class="chat-header">
                <div>
                    <div class="chat-title">${user.name}</div>
                    <div class="chat-subtitle">${user.email}</div>
                </div>
            </div>
            <div class="chat-messages" id="private-chat-messages">
                ${this.renderMessages(messages)}
            </div>
            <div class="chat-input">
                <textarea 
                    id="private-chat-input" 
                    class="chat-input-field" 
                    placeholder="Type a message..."
                    rows="1"
                ></textarea>
                <button class="btn btn-primary chat-send-btn" onclick="chatManager.sendPrivateMessage()">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        `;

        // Scroll to bottom
        this.scrollToBottom('private-chat-messages');
    }

    // Send private message
    async sendPrivateMessage() {
        const input = document.getElementById('private-chat-input');
        const content = input?.value.trim();

        if (!content || !this.currentPrivateChat) return;

        try {
            // Clear input immediately
            input.value = '';

            // Send via socket for real-time delivery
            if (this.socket) {
                this.socket.emit('send_private_message', {
                    receiverId: this.currentPrivateChat._id,
                    content
                });
            }
        } catch (error) {
            console.error('Failed to send private message:', error);
            ui.showNotification('Failed to send message', 'error');
        }
    }

    // Handle new private message
    handleNewPrivateMessage(message) {
        // Update conversations list
        this.loadConversations();

        // Show in current chat if it's the active conversation
        if (this.currentPrivateChat && 
            (message.sender._id === this.currentPrivateChat._id || 
             message.receiver._id === this.currentPrivateChat._id)) {
            
            const messagesContainer = document.getElementById('private-chat-messages');
            if (messagesContainer) {
                messagesContainer.innerHTML += this.renderMessage(message);
                this.scrollToBottom('private-chat-messages');
            }

            // Mark as read if user is the receiver
            if (message.receiver._id === auth.getCurrentUser()._id) {
                this.socket?.emit('mark_messages_read', { senderId: message.sender._id });
            }
        }
    }

    // Render messages
    renderMessages(messages) {
        if (!messages || messages.length === 0) {
            return '<div class="empty-messages">No messages yet. Start the conversation!</div>';
        }

        return messages.map(message => this.renderMessage(message)).join('');
    }

    // Render single message
    renderMessage(message) {
        const currentUser = auth.getCurrentUser();
        const isOwn = message.sender._id === currentUser._id;
        const senderName = message.sender.name || 'Unknown';
        const avatar = senderName.charAt(0).toUpperCase();

        return `
            <div class="message ${isOwn ? 'own' : ''}">
                <div class="message-avatar">${avatar}</div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-sender">${senderName}</span>
                        <span class="message-time">${this.formatTime(message.createdAt)}</span>
                    </div>
                    <div class="message-text">${this.escapeHtml(message.content)}</div>
                </div>
            </div>
        `;
    }

    // Handle typing indicators
    handleGroupTyping() {
        if (!this.currentGroupChat || !this.socket) return;

        // Emit typing event
        this.socket.emit('typing_group', {
            groupId: this.currentGroupChat._id,
            isTyping: true
        });

        // Clear previous timeout
        if (this.typingTimeouts.has('group')) {
            clearTimeout(this.typingTimeouts.get('group'));
        }

        // Set timeout to stop typing
        const timeout = setTimeout(() => {
            this.socket.emit('typing_group', {
                groupId: this.currentGroupChat._id,
                isTyping: false
            });
        }, 1000);

        this.typingTimeouts.set('group', timeout);
    }

    handlePrivateTyping() {
        if (!this.currentPrivateChat || !this.socket) return;

        // Emit typing event
        this.socket.emit('typing_private', {
            receiverId: this.currentPrivateChat._id,
            isTyping: true
        });

        // Clear previous timeout
        if (this.typingTimeouts.has('private')) {
            clearTimeout(this.typingTimeouts.get('private'));
        }

        // Set timeout to stop typing
        const timeout = setTimeout(() => {
            this.socket.emit('typing_private', {
                receiverId: this.currentPrivateChat._id,
                isTyping: false
            });
        }, 1000);

        this.typingTimeouts.set('private', timeout);
    }

    // Handle user typing events
    handleUserTypingGroup(data) {
        // Show typing indicator in group chat
        console.log('User typing in group:', data);
    }

    handleUserTypingPrivate(data) {
        // Show typing indicator in private chat
        console.log('User typing in private chat:', data);
    }

    // Handle user status events
    handleUserOnline(data) {
        console.log('User came online:', data.user.name);
    }

    handleUserOffline(data) {
        console.log('User went offline:', data.user.name);
    }

    // Handle messages read
    handleMessagesRead(data) {
        console.log('Messages read by:', data.readBy);
    }

    // Update conversation selection
    updateConversationSelection(userId) {
        document.querySelectorAll('.conversation-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-user-id="${userId}"]`)?.classList.add('active');
    }

    // Update conversation read status
    updateConversationReadStatus(userId) {
        const conversationItem = document.querySelector(`[data-user-id="${userId}"]`);
        if (conversationItem) {
            conversationItem.classList.remove('unread');
            const unreadIndicator = conversationItem.querySelector('.conversation-unread');
            if (unreadIndicator) {
                unreadIndicator.remove();
            }
        }
    }

    // Update private chat badge
    updatePrivateChatBadge() {
        const badge = document.getElementById('private-chat-badge');
        if (!badge) return;

        const unreadCount = this.conversations.reduce((total, conv) => total + conv.unreadCount, 0);
        
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount.toString();
            badge.style.display = 'inline';
        } else {
            badge.style.display = 'none';
        }
    }

    // Utility functions
    scrollToBottom(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 24 * 7) {
            return date.toLocaleDateString([], { weekday: 'short' });
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Export for use in other modules
window.ChatManager = ChatManager;

