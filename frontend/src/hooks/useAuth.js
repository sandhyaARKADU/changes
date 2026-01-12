import { useState, useEffect, createContext, useContext } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';

const API_BASE = API_CONFIG.BASE_URL;

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            const response = await axios.get(`${API_BASE}/users/me/`);
            setUser(response.data);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('Auth check failed:', error);
            // Token might be expired, clear it
            localStorage.removeItem('token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('refresh_token');
            sessionStorage.removeItem('user');
            delete axios.defaults.headers.common['Authorization'];
        } finally {
            setLoading(false);
        }
    };

    const login = async (username, password, rememberMe = false) => {
        try {
            const response = await axios.post(`${API_BASE}/users/login/`, {
                username,
                password
            });

            const { user, access, refresh } = response.data;

            // Store tokens
            if (rememberMe) {
                localStorage.setItem('token', access);
                localStorage.setItem('refresh_token', refresh);
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                sessionStorage.setItem('token', access);
                sessionStorage.setItem('refresh_token', refresh);
                sessionStorage.setItem('user', JSON.stringify(user));
            }

            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            setUser(user);
            setIsAuthenticated(true);

            return { success: true, user };
        } catch (error) {
            console.error('Login failed:', error);
            return { 
                success: false, 
                error: error.response?.data?.error || 'Login failed' 
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await axios.post(`${API_BASE}/users/register/`, userData);

            const { user, access, refresh } = response.data;

            // Store tokens
            localStorage.setItem('token', access);
            localStorage.setItem('refresh_token', refresh);
            localStorage.setItem('user', JSON.stringify(user));

            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            setUser(user);
            setIsAuthenticated(true);

            return { success: true, user };
        } catch (error) {
            console.error('Registration failed:', error);
            return { 
                success: false, 
                error: error.response?.data || 'Registration failed' 
            };
        }
    };

    const logout = () => {
        // Clear all stored data
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('refresh_token');
        sessionStorage.removeItem('user');

        // Remove Authorization header
        delete axios.defaults.headers.common['Authorization'];

        setUser(null);
        setIsAuthenticated(false);
    };

    const refreshToken = async () => {
        const refresh = localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');
        
        if (!refresh) {
            logout();
            return false;
        }

        try {
            const response = await axios.post(`${API_BASE}/token/refresh/`, {
                refresh
            });

            const { access } = response.data;

            // Update stored token
            if (localStorage.getItem('refresh_token')) {
                localStorage.setItem('token', access);
            } else {
                sessionStorage.setItem('token', access);
            }

            // Update Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            return true;
        } catch (error) {
            console.error('Token refresh failed:', error);
            logout();
            return false;
        }
    };

    // Axios interceptor for automatic token refresh
    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;

                    const refreshed = await refreshToken();
                    if (refreshed) {
                        // Retry the original request
                        return axios(originalRequest);
                    }
                }

                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, []);

    const value = {
        user,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        refreshToken
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;