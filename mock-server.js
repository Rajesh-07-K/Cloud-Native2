// mock-server.js - Simulates backend for Netlify

// Mock database in localStorage
const mockDB = {
    users: JSON.parse(localStorage.getItem('cloud_users')) || [],
    nextId: 1
};

// Mock API functions
window.MockAPI = {
    // Health check
    health: () => ({
        success: true,
        status: 'OK',
        service: 'Cloud Native API (Mock Mode)',
        version: '1.0.0'
    }),

    // Login
    login: (email, password) => {
        console.log('Mock login called:', email);
        
        const user = mockDB.users.find(u => u.email === email);
        
        if (!user) {
            return { 
                success: false, 
                message: 'User not found. Please sign up first.' 
            };
        }

        // Simple password check (for demo only)
        if (user.password === password) {
            // Create simple token
            const token = `mock-token-${Date.now()}-${user.id}`;
            
            return {
                success: true,
                message: 'Login successful!',
                user: {
                    id: user.id,
                    email: user.email,
                    displayName: user.displayName
                },
                token: token
            };
        }
        
        return { success: false, message: 'Invalid password' };
    },

    // Signup
    signup: (email, password, displayName) => {
        console.log('Mock signup called:', email);
        
        // Check if user exists
        if (mockDB.users.find(u => u.email === email)) {
            return { success: false, message: 'User already exists' };
        }

        // Create new user
        const newUser = {
            id: mockDB.nextId++,
            email: email,
            password: password,
            displayName: displayName || email.split('@')[0],
            createdAt: new Date().toISOString()
        };

        mockDB.users.push(newUser);
        
        // Save to localStorage
        localStorage.setItem('cloud_users', JSON.stringify(mockDB.users));
        
        // Create token
        const token = `mock-token-${Date.now()}-${newUser.id}`;
        
        return {
            success: true,
            message: 'Registration successful!',
            user: newUser,
            token: token
        };
    },

    // Get profile
    getProfile: (token) => {
        if (!token || !token.startsWith('mock-token-')) {
            return { success: false, message: 'Invalid token' };
        }
        
        // Extract user ID from token
        const userId = parseInt(token.split('-').pop());
        const user = mockDB.users.find(u => u.id === userId);
        
        if (user) {
            return {
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    displayName: user.displayName,
                    createdAt: user.createdAt
                }
            };
        }
        
        return { success: false, message: 'User not found' };
    },

    // Dashboard stats
    getDashboardStats: () => ({
        success: true,
        data: {
            unreadEmails: Math.floor(Math.random() * 20) + 5,
            pendingTasks: Math.floor(Math.random() * 10) + 1,
            upcomingEvents: Math.floor(Math.random() * 5) + 1,
            totalEmails: 245,
            completedTasks: 189,
            pendingItems: 42,
            issues: 14
        }
    }),

    // Google OAuth test
    testGoogleAuth: () => ({
        success: false,
        message: 'Google OAuth requires backend server. Running in mock mode.',
        configured: false
    })
};