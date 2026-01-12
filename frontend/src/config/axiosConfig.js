/**
 * Axios Configuration
 * Sets up default headers and interceptors for API calls
 */

import axios from 'axios';
import API_CONFIG from './api';

// Set default base URL
axios.defaults.baseURL = API_CONFIG.BASE_URL;

// Set default headers
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Add token to requests if it exists
const setupAxiosInterceptors = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
};

// Initialize interceptors on module load
setupAxiosInterceptors();

export default axios;
