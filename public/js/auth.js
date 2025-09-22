// Authentication related functions
const API_URL = '/api';

// Register a new user
async function registerUser(userData) {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    const data = await response.json();
    
    if (response.ok) {
      // Save token to localStorage
      localStorage.setItem('token', data.token);
      return { success: true, data };
    } else {
      return { success: false, error: data.message || 'Registration failed' };
    }
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: 'Network error during registration' };
  }
}

// Login user
async function loginUser(credentials) {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    
    const data = await response.json();
    
    if (response.ok) {
      // Save token to localStorage
      localStorage.setItem('token', data.token);
      return { success: true, data };
    } else {
      return { success: false, error: data.message || 'Login failed' };
    }
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Network error during login' };
  }
}

// Logout user
function logoutUser() {
  localStorage.removeItem('token');
  window.location.href = '/login.html';
}

// Get current user
async function getCurrentUser() {
  try {
    const token = localStorage.getItem('token');
    
    if (!token) {
      return { success: false, error: 'No token found' };
    }
    
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, data: data.data };
    } else {
      // If token is invalid, logout
      if (response.status === 401) {
        logoutUser();
      }
      return { success: false, error: data.message || 'Failed to get user data' };
    }
  } catch (error) {
    console.error('Get user error:', error);
    return { success: false, error: 'Network error' };
  }
}

// Check if user is logged in
function isLoggedIn() {
  return localStorage.getItem('token') !== null;
}

// Protect routes - redirect to login if not authenticated
function protectRoute() {
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
  }
}

// Add auth header to fetch requests
function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Export functions
window.Auth = {
  register: registerUser,
  login: loginUser,
  logout: logoutUser,
  getCurrentUser,
  isLoggedIn,
  protectRoute,
  getAuthHeader
};