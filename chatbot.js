// chatbot.js - Cloud Native Assistant Chatbot

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatbotWidget = document.getElementById('chatbotWidget');
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotBody = document.getElementById('chatbotBody');
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const chatbotMinimize = document.getElementById('chatbotMinimize');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotMinimized = document.getElementById('chatbotMinimized');
    const chatbotMinimizedToggle = document.getElementById('chatbotMinimizedToggle');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    const notificationBadge = document.getElementById('chatNotificationBadge');
    const attachFileBtn = document.getElementById('attachFileBtn');
    const emojiBtn = document.getElementById('emojiBtn');
    const voiceInputBtn = document.getElementById('voiceInputBtn');

    // Chatbot State
    let isOpen = false;
    let isMinimized = false;
    let unreadMessages = 0;
    let conversationHistory = [];
    let isTyping = false;
    let currentSessionId = generateSessionId();

    // Knowledge Base
    const knowledgeBase = {
        greetings: {
            patterns: ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'],
            responses: [
                "Hello! I'm your Cloud Native Assistant. How can I help you today? 👋",
                "Hi there! Ready to assist you with cloud native technologies.",
                "Hey! I'm here to help you navigate the cloud native world."
            ],
            options: [
                { text: "Tell me about cloud native", action: "explain_cloud_native" },
                { text: "Help with authentication", action: "auth_help" },
                { text: "Dashboard features", action: "dashboard_features" }
            ]
        },
        farewell: {
            patterns: ['bye', 'goodbye', 'see you', 'exit', 'quit'],
            responses: [
                "Goodbye! Feel free to reach out if you need more help. 👋",
                "See you later! Happy cloud computing! ☁️",
                "Bye! Don't hesitate to ask if you have more questions."
            ]
        },
        help: {
            patterns: ['help', 'support', 'assistance', 'need help'],
            responses: [
                "I'm here to help! You can ask me about:",
                "Sure! I can assist you with:",
                "Here's what I can help you with:"
            ],
            options: [
                { text: "Authentication issues", action: "auth_help" },
                { text: "Dashboard features", action: "dashboard_features" },
                { text: "Profile settings", action: "profile_help" },
                { text: "Knowledge map", action: "knowledge_map_help" }
            ]
        },
        auth: {
            patterns: ['login', 'signin', 'authentication', 'password', 'google auth', 'jwt'],
            responses: [
                "The authentication system uses JWT tokens and supports Google OAuth.",
                "For login issues, try resetting your password or using Google Sign-In.",
                "Authentication features include: JWT tokens, Google OAuth, and secure sessions."
            ],
            details: {
                features: [
                    "🔐 JWT Token Authentication",
                    "🌐 Google OAuth Integration",
                    "🔑 Password hashing with bcrypt",
                    "📱 Session management",
                    "🛡️ Secure token storage"
                ],
                troubleshooting: [
                    "Check if your token has expired",
                    "Verify Google OAuth credentials in .env file",
                    "Clear browser cookies and try again",
                    "Ensure server is running on port 3000"
                ]
            }
        },
        dashboard: {
            patterns: ['dashboard', 'home', 'main', 'overview', 'stats'],
            responses: [
                "The dashboard provides: real-time stats, email management, task tracking, and activity monitoring.",
                "Dashboard features include: Important updates, Email priority, Mandatory tasks, and Quick stats."
            ],
            features: [
                "📊 Real-time statistics",
                "📧 Email priority management",
                "✅ Task tracking system",
                "📈 Activity monitoring",
                "🔔 Notification center",
                "⚡ Quick actions panel"
            ]
        },
        profile: {
            patterns: ['profile', 'account', 'settings', 'preferences', 'personal info'],
            responses: [
                "Profile management includes: personal information, security settings, account preferences, and data management."
            ],
            sections: [
                "👤 Personal Information",
                "🛡️ Security Settings",
                "⚙️ Account Preferences",
                "📊 Profile Statistics",
                "⚠️ Danger Zone (Data management)"
            ]
        },
        knowledge: {
            patterns: ['knowledge', 'learn', 'education', 'tutorial', 'guide', 'map'],
            responses: [
                "The Knowledge Map visualizes learning paths for cloud native technologies."
            ],
            topics: [
                "☁️ Cloud Computing",
                "🛡️ Security",
                "🔧 DevOps",
                "📊 Data & Analytics",
                "🤖 AI & Machine Learning"
            ]
        },
        features: {
            patterns: ['features', 'what can you do', 'capabilities', 'functionality'],
            responses: [
                "I can help you with:",
                "Here are my capabilities:",
                "My features include:"
            ],
            list: [
                "🤖 Answer questions about the system",
                "🔍 Troubleshoot issues",
                "📚 Provide learning resources",
                "⚡ Quick assistance with features",
                "📋 Guide you through processes",
                "💡 Offer tips and best practices"
            ]
        },
        troubleshooting: {
            patterns: ['error', 'issue', 'problem', 'not working', 'broken', 'fix'],
            responses: [
                "Let me help you troubleshoot. Please describe the issue or choose from common problems:"
            ],
            commonIssues: [
                { problem: "Login not working", solution: "Check credentials or try Google Sign-In" },
                { problem: "Dashboard not loading", solution: "Clear cache and refresh page" },
                { problem: "Profile not updating", solution: "Check required fields and try again" },
                { problem: "Google auth failing", solution: "Verify OAuth credentials in .env file" }
            ]
        },
        default: {
            responses: [
                "I'm not sure I understand. Could you rephrase that?",
                "That's interesting! Could you tell me more?",
                "I'm still learning. Try asking about authentication, dashboard, or profile features.",
                "Let me help you with something specific. Try asking about: login, dashboard, profile, or knowledge map."
            ],
            suggestions: [
                "How do I reset my password?",
                "What features does the dashboard have?",
                "Tell me about cloud native",
                "How to update my profile?"
            ]
        }
    };

    // Initialize chatbot
    function initializeChatbot() {
        // Load conversation history from localStorage
        loadConversationHistory();
        
        // Show welcome message after 1 second
        setTimeout(() => {
            showWelcomeMessage();
        }, 1000);
        
        // Show minimized chatbot initially
        chatbotMinimized.classList.remove('hidden');
        
        // Add event listeners
        setupEventListeners();
        
        console.log('🤖 Chatbot initialized with session ID:', currentSessionId);
    }

    // Generate unique session ID
    function generateSessionId() {
        return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Load conversation history
    function loadConversationHistory() {
        const savedHistory = localStorage.getItem('chatbot_history');
        if (savedHistory) {
            conversationHistory = JSON.parse(savedHistory);
            
            // Render previous messages (limit to last 20)
            const recentHistory = conversationHistory.slice(-20);
            recentHistory.forEach(msg => {
                addMessageToUI(msg.text, msg.sender, msg.timestamp);
            });
        }
        
        // Save session start
        saveToHistory("Chat session started", "system", new Date().toISOString());
    }

    // Save message to history
    function saveToHistory(text, sender, timestamp) {
        const message = {
            id: Date.now(),
            text: text,
            sender: sender,
            timestamp: timestamp,
            sessionId: currentSessionId
        };
        
        conversationHistory.push(message);
        
        // Keep only last 100 messages
        if (conversationHistory.length > 100) {
            conversationHistory = conversationHistory.slice(-100);
        }
        
        // Save to localStorage
        localStorage.setItem('chatbot_history', JSON.stringify(conversationHistory));
    }

    // Setup event listeners
    function setupEventListeners() {
        // Toggle chatbot
        chatbotToggle.addEventListener('click', toggleChatbot);
        chatbotMinimizedToggle.addEventListener('click', toggleChatbot);
        
        // Send message on button click
        sendMessageBtn.addEventListener('click', sendUserMessage);
        
        // Send message on Enter key
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendUserMessage();
            }
        });
        
        // Minimize chatbot
        chatbotMinimize.addEventListener('click', minimizeChatbot);
        
        // Close chatbot
        chatbotClose.addEventListener('click', closeChatbot);
        
        // Quick action buttons
        quickActionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                handleQuickAction(action);
            });
        });
        
        // Input action buttons
        attachFileBtn.addEventListener('click', () => {
            showBotMessage("File attachment feature is coming soon! 📎");
        });
        
        emojiBtn.addEventListener('click', () => {
            showBotMessage("Emoji picker will be available in the next update! 😊");
        });
        
        voiceInputBtn.addEventListener('click', () => {
            showBotMessage("Voice input is under development. Stay tuned! 🎤");
        });
        
        // Auto-focus input when chatbot opens
        chatbotToggle.addEventListener('click', () => {
            if (isOpen && !isMinimized) {
                setTimeout(() => chatInput.focus(), 300);
            }
        });
    }

    // Toggle chatbot visibility
    function toggleChatbot() {
        if (isMinimized) {
            // Restore from minimized
            chatbotMinimized.classList.add('hidden');
            chatbotWidget.classList.add('active');
            isMinimized = false;
            isOpen = true;
            
            // Reset notification badge
            resetNotificationBadge();
            
            // Focus input
            setTimeout(() => chatInput.focus(), 300);
        } else if (isOpen) {
            // Minimize
            minimizeChatbot();
        } else {
            // Open
            chatbotWidget.classList.add('active');
            chatbotMinimized.classList.add('hidden');
            isOpen = true;
            
            // Reset notification badge
            resetNotificationBadge();
            
            // Focus input
            setTimeout(() => chatInput.focus(), 300);
        }
    }

    // Minimize chatbot
    function minimizeChatbot() {
        chatbotWidget.classList.remove('active');
        chatbotMinimized.classList.remove('hidden');
        isMinimized = true;
        isOpen = false;
    }

    // Close chatbot
    function closeChatbot() {
        chatbotWidget.classList.remove('active');
        chatbotMinimized.classList.add('hidden');
        isMinimized = false;
        isOpen = false;
        
        // Show confirmation message
        showBotMessage("Chatbot closed. Click the assistant icon to reopen. 👋");
    }

    // Show welcome message
    function showWelcomeMessage() {
        const welcomeMessages = [
            "Welcome to Cloud Native Assistant! 🤖",
            "I'm here to help you navigate your cloud native journey.",
            "You can ask me about authentication, dashboard features, or any other questions!",
            "Try asking: 'How do I reset my password?' or 'What features does the dashboard have?'"
        ];
        
        // Add a small delay between messages
        welcomeMessages.forEach((msg, index) => {
            setTimeout(() => {
                showBotMessage(msg);
            }, index * 1500);
        });
    }

    // Send user message
    function sendUserMessage() {
        const message = chatInput.value.trim();
        
        if (!message) return;
        
        // Add user message to UI
        addUserMessage(message);
        
        // Clear input
        chatInput.value = '';
        
        // Process message and get bot response
        setTimeout(() => {
            processUserMessage(message);
        }, 500);
    }

    // Add user message to UI
    function addUserMessage(text) {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        addMessageToUI(text, 'user', timestamp);
        saveToHistory(text, 'user', new Date().toISOString());
    }

    // Show bot message
    function showBotMessage(text, options = null, showTyping = true) {
        if (showTyping) {
            showTypingIndicator();
            
            // Simulate typing delay
            const typingTime = Math.min(text.length * 30, 1500); // Max 1.5 seconds
            setTimeout(() => {
                removeTypingIndicator();
                const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                addMessageToUI(text, 'bot', timestamp, options);
                saveToHistory(text, 'bot', new Date().toISOString());
                
                // Scroll to bottom
                scrollToBottom();
            }, typingTime);
        } else {
            const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            addMessageToUI(text, 'bot', timestamp, options);
            saveToHistory(text, 'bot', new Date().toISOString());
            scrollToBottom();
        }
    }

    // Add message to UI
    function addMessageToUI(text, sender, timestamp, options = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = text;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = timestamp;
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        
        // Add options if provided
        if (options && options.length > 0) {
            const optionsDiv = document.createElement('div');
            optionsDiv.className = 'message-options';
            
            options.forEach(option => {
                const optionBtn = document.createElement('button');
                optionBtn.className = 'message-option-btn';
                optionBtn.textContent = option.text;
                optionBtn.dataset.action = option.action;
                optionBtn.addEventListener('click', () => handleQuickAction(option.action));
                optionsDiv.appendChild(optionBtn);
            });
            
            messageDiv.appendChild(optionsDiv);
        }
        
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        scrollToBottom();
        
        // Increment notification if chatbot is minimized
        if (!isOpen || isMinimized) {
            incrementNotificationBadge();
        }
    }

    // Show typing indicator
    function showTypingIndicator() {
        if (isTyping) return;
        
        isTyping = true;
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        
        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'typing-dot';
            typingDiv.appendChild(dot);
        }
        
        chatMessages.appendChild(typingDiv);
        scrollToBottom();
    }

    // Remove typing indicator
    function removeTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
        isTyping = false;
    }

    // Process user message
    function processUserMessage(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for greeting
        if (knowledgeBase.greetings.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.greetings.responses);
            showBotMessage(response, knowledgeBase.greetings.options);
            return;
        }
        
        // Check for farewell
        if (knowledgeBase.farewell.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.farewell.responses);
            showBotMessage(response);
            return;
        }
        
        // Check for help
        if (knowledgeBase.help.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.help.responses);
            showBotMessage(response, knowledgeBase.help.options);
            return;
        }
        
        // Check for authentication
        if (knowledgeBase.auth.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.auth.responses);
            const details = `
${response}

📋 **Features:**
${knowledgeBase.auth.details.features.map(f => `• ${f}`).join('\n')}

🔧 **Troubleshooting:**
${knowledgeBase.auth.details.troubleshooting.map(t => `• ${t}`).join('\n')}
            `;
            showBotMessage(details);
            return;
        }
        
        // Check for dashboard
        if (knowledgeBase.dashboard.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.dashboard.responses);
            const details = `
${response}

✨ **Features:**
${knowledgeBase.dashboard.features.map(f => `• ${f}`).join('\n')}
            `;
            showBotMessage(details);
            return;
        }
        
        // Check for profile
        if (knowledgeBase.profile.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.profile.responses);
            const details = `
${response}

📋 **Sections:**
${knowledgeBase.profile.sections.map(s => `• ${s}`).join('\n')}
            `;
            showBotMessage(details);
            return;
        }
        
        // Check for knowledge
        if (knowledgeBase.knowledge.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.knowledge.responses);
            const details = `
${response}

📚 **Topics:**
${knowledgeBase.knowledge.topics.map(t => `• ${t}`).join('\n')}
            `;
            showBotMessage(details);
            return;
        }
        
        // Check for features
        if (knowledgeBase.features.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.features.responses);
            const details = `
${response}

${knowledgeBase.features.list.map(f => `• ${f}`).join('\n')}
            `;
            showBotMessage(details);
            return;
        }
        
        // Check for troubleshooting
        if (knowledgeBase.troubleshooting.patterns.some(pattern => lowerMessage.includes(pattern))) {
            const response = getRandomResponse(knowledgeBase.troubleshooting.responses);
            const options = knowledgeBase.troubleshooting.commonIssues.map(issue => ({
                text: issue.problem,
                action: `solution:${btoa(issue.solution)}`
            }));
            showBotMessage(response, options);
            return;
        }
        
        // Default response
        const response = getRandomResponse(knowledgeBase.default.responses);
        const suggestions = knowledgeBase.default.suggestions.map(suggestion => ({
            text: suggestion,
            action: `suggest:${suggestion}`
        }));
        showBotMessage(response, suggestions);
    }

    // Handle quick action
    function handleQuickAction(action) {
        switch(action) {
            case 'help':
                const helpResponse = getRandomResponse(knowledgeBase.help.responses);
                showBotMessage(helpResponse, knowledgeBase.help.options);
                break;
                
            case 'features':
                const featuresResponse = getRandomResponse(knowledgeBase.features.responses);
                const featuresList = knowledgeBase.features.list.map(f => `• ${f}`).join('\n');
                showBotMessage(`${featuresResponse}\n\n${featuresList}`);
                break;
                
            case 'troubleshoot':
                const troubleshootResponse = getRandomResponse(knowledgeBase.troubleshooting.responses);
                const options = knowledgeBase.troubleshooting.commonIssues.map(issue => ({
                    text: issue.problem,
                    action: `solution:${btoa(issue.solution)}`
                }));
                showBotMessage(troubleshootResponse, options);
                break;
                
            case 'knowledge':
                const knowledgeResponse = getRandomResponse(knowledgeBase.knowledge.responses);
                const topicsList = knowledgeBase.knowledge.topics.map(t => `• ${t}`).join('\n');
                showBotMessage(`${knowledgeResponse}\n\n${topicsList}`);
                break;
                
            case 'auth_help':
                const authResponse = getRandomResponse(knowledgeBase.auth.responses);
                const authDetails = `
${authResponse}

📋 **Features:**
${knowledgeBase.auth.details.features.map(f => `• ${f}`).join('\n')}
                `;
                showBotMessage(authDetails);
                break;
                
            case 'dashboard_features':
                const dashboardResponse = getRandomResponse(knowledgeBase.dashboard.responses);
                const dashboardFeatures = knowledgeBase.dashboard.features.map(f => `• ${f}`).join('\n');
                showBotMessage(`${dashboardResponse}\n\n${dashboardFeatures}`);
                break;
                
            case 'profile_help':
                const profileResponse = getRandomResponse(knowledgeBase.profile.responses);
                const profileSections = knowledgeBase.profile.sections.map(s => `• ${s}`).join('\n');
                showBotMessage(`${profileResponse}\n\n${profileSections}`);
                break;
                
            case 'knowledge_map_help':
                const kmResponse = getRandomResponse(knowledgeBase.knowledge.responses);
                const kmTopics = knowledgeBase.knowledge.topics.map(t => `• ${t}`).join('\n');
                showBotMessage(`${kmResponse}\n\n${kmTopics}`);
                break;
                
            case 'explain_cloud_native':
                const explanation = `
☁️ **Cloud Native** refers to applications built to leverage cloud computing models.

**Key Principles:**
• Microservices architecture
• Containerization (Docker)
• Orchestration (Kubernetes)
• CI/CD automation
• Infrastructure as Code
• Observability and monitoring

**Benefits:**
🚀 Faster deployment
📈 Scalability
💪 Resilience
🔒 Security
💰 Cost efficiency
                `;
                showBotMessage(explanation);
                break;
                
            default:
                if (action.startsWith('solution:')) {
                    const solution = atob(action.replace('solution:', ''));
                    showBotMessage(`**Solution:** ${solution}\n\nTry this and let me know if it helps!`);
                } else if (action.startsWith('suggest:')) {
                    const question = action.replace('suggest:', '');
                    chatInput.value = question;
                    sendUserMessage();
                } else {
                    showBotMessage("I'm here to help! What specific question do you have?");
                }
        }
    }

    // Get random response from array
    function getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Scroll to bottom of chat
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Increment notification badge
    function incrementNotificationBadge() {
        unreadMessages++;
        notificationBadge.textContent = unreadMessages;
        notificationBadge.style.display = 'flex';
    }

    // Reset notification badge
    function resetNotificationBadge() {
        unreadMessages = 0;
        notificationBadge.textContent = '0';
        notificationBadge.style.display = 'none';
    }

    // Initialize chatbot when page loads
    initializeChatbot();
});