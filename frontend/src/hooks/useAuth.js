import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';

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
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const clearAuthData = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('refresh_token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('role');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
        setRole(null);
        setIsAuthenticated(false);
    };

    const refreshToken = useCallback(async () => {
        const refresh = localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');
        
        if (!refresh) {
            return false;
        }

        try {
            const response = await axios.post('token/refresh/', {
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
            clearAuthData();
            return false;
        }
    }, []);

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const storedRole = localStorage.getItem('role') || sessionStorage.getItem('role');
        
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            const response = await axios.get('users/me/');
            setUser(response.data);
            // Normalize role name (delivery_boy -> delivery)
            let userRole = response.data.role || storedRole || 'buyer';
            if (userRole === 'delivery_boy') {
                userRole = 'delivery';
            }
            setRole(userRole);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('Auth check failed:', error);
            clearAuthData();
        } finally {
            setLoading(false);
        }
    };

    const login = async (username, password, selectedRole = 'buyer', rememberMe = false) => {
        try {
            const response = await axios.post('users/login/', {
                username,
                password
            });

            const { user, role: userRole, access, refresh } = response.data;
            let finalRole = userRole || selectedRole;
            
            // Normalize role name (delivery_boy -> delivery)
            if (finalRole === 'delivery_boy') {
                finalRole = 'delivery';
            }

            // Store tokens and user data
            const storage = rememberMe ? localStorage : sessionStorage;
            storage.setItem('token', access);
            storage.setItem('refresh_token', refresh);
            storage.setItem('user', JSON.stringify(user));
            storage.setItem('role', finalRole);

            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            setUser(user);
            setRole(finalRole);
            setIsAuthenticated(true);

            return { success: true, user, role: finalRole };
        } catch (error) {
            console.error('Login failed:', error);
            return { 
                success: false, 
                error: error.response?.data?.message || 'Invalid credentials. Please try again.' 
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await axios.post('users/register/', {
                username: userData.username,
                email: userData.email,
                password: userData.password,
                password_confirm: userData.password,
                first_name: userData.first_name,
                last_name: userData.last_name,
                role: userData.role || 'buyer'
            });

            const { user, role: userRole, access, refresh } = response.data;
            
            // Normalize role name (delivery_boy -> delivery)
            let normalizedRole = userRole;
            if (normalizedRole === 'delivery_boy') {
                normalizedRole = 'delivery';
            }

            // Store tokens and user data
            localStorage.setItem('token', access);
            localStorage.setItem('refresh_token', refresh);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('role', normalizedRole);

            // Set default Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            setUser(user);
            setRole(normalizedRole);
            setIsAuthenticated(true);

            return { success: true, user, role: normalizedRole };
        } catch (error) {
            console.error('Registration failed:', error);
            
            if (error.response?.data) {
                return { 
                    success: false, 
                    errors: error.response.data,
                    error: 'Registration failed. Please check the form for errors.' 
                };
            }
            
            return { 
                success: false, 
                error: 'Registration failed. Please try again.' 
            };
        }
    };

    const logout = async () => {
        try {
            const refresh_token = localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');
            if (refresh_token) {
                try {
                    await axios.post('users/logout/', {
                        refresh_token
                    });
                } catch (error) {
                    // Even if logout API fails, clear local data
                    console.error('Logout API call failed:', error);
                }
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            clearAuthData();
            // Redirect to login page
            window.location.href = '/login';
        }
    };

    const switchRole = async (newRole) => {
        try {
            const response = await axios.post('users/switch_role/', {
                role: newRole
            });

            const { user, role: userRole, access, refresh } = response.data;

            // Update stored tokens and role
            const hasLocalStorage = localStorage.getItem('token');
            const storage = hasLocalStorage ? localStorage : sessionStorage;
            
            storage.setItem('token', access);
            storage.setItem('refresh_token', refresh);
            storage.setItem('user', JSON.stringify(user));
            storage.setItem('role', userRole);

            // Update Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            setUser(user);
            setRole(userRole);

            return { success: true, role: userRole };
        } catch (error) {
            console.error('Role switch failed:', error);
            return { 
                success: false, 
                error: 'Failed to switch role. Please try again.' 
            };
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
                        return axios(originalRequest);
                    } else {
                        // Redirect to login if refresh fails
                        window.location.href = '/login';
                    }
                }

                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, [refreshToken]);

    const value = {
        user,
        role,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        switchRole,
        refreshToken,
        isBuyer: role === 'buyer',
        isSeller: role === 'seller',
        isAdmin: role === 'admin'
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;