/**
 * Centralized API Configuration
 * Allows easy switching between different backend URLs/ports
 */

// Get API base URL from environment variable or default
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Export the configuration
export const API_CONFIG = {
  BASE_URL: API_BASE,
  ENDPOINTS: {
    PRODUCTS: `${API_BASE}/products`,
    ORDERS: `${API_BASE}/orders`,
    USERS: `${API_BASE}/users`,
    TOKEN: `${API_BASE}/token`,
  }
};

// Helper function to get full endpoint URL
export const getEndpoint = (endpoint) => {
  return API_CONFIG.ENDPOINTS[endpoint] || `${API_BASE}${endpoint}`;
};

export default API_CONFIG;
