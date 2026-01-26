import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

function Login() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rememberMe: false
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    // Get the intended destination from location state, or default to home
    const from = location.state?.from?.pathname || '/';

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const result = await login(formData.username, formData.password, formData.rememberMe);

            if (result.success) {
                // Show success message
                const notification = document.createElement('div');
                notification.className = 'auth-notification success';
                notification.textContent = `Welcome back, ${result.user.first_name || result.user.username}!`;
                document.body.appendChild(notification);

                // Normalize role name (delivery_boy -> delivery)
                let normalizedRole = result.role;
                if (normalizedRole === 'delivery_boy') {
                    normalizedRole = 'delivery';
                }

                // Redirect to role-specific home page
                const roleHomePages = {
                    'buyer': '/',
                    'seller': '/seller',
                    'delivery': '/delivery',
                    'delivery_boy': '/delivery',
                    'admin': '/dashboard'
                };

                const redirectTo = roleHomePages[normalizedRole] || '/';

                setTimeout(() => {
                    document.body.removeChild(notification);
                    navigate(redirectTo, { replace: true });
                }, 1500);
            } else {
                setErrors({ general: result.error });
            }
        } catch (error) {
            console.error('Login failed:', error);
            setErrors({ general: 'Login failed. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = (provider) => {
        // Placeholder for social login implementation
        alert(`${provider} login coming soon!`);
    };

    return (
        <div className="login-container">
            <div className="login-background">
                <div className="background-overlay"></div>
            </div>

            <div className="login-content">
                <div className="login-card">
                    <div className="login-header">
                        <Link to="/" className="logo">
                            <span className="logo-icon">🛒</span>
                            <span className="logo-text">EcommercePro</span>
                        </Link>
                        <h1>Welcome Back</h1>
                        <p>Sign in to your account to continue shopping</p>
                    </div>

                    {errors.general && (
                        <div className="error-banner">
                            <span className="error-icon">⚠️</span>
                            {errors.general}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label htmlFor="username">Username or Email</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className={errors.username ? 'error' : ''}
                                    placeholder="Enter your username or email"
                                    autoComplete="username"
                                />
                            </div>
                            {errors.username && (
                                <span className="error-message">{errors.username}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className={errors.password ? 'error' : ''}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {errors.password && (
                                <span className="error-message">{errors.password}</span>
                            )}
                        </div>

                        <div className="form-options">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                />
                                <span className="checkmark"></span>
                                Remember me
                            </label>
                            <Link to="/forgot-password" className="forgot-password-link">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className={`login-btn ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner-small"></div>
                                    Signing In...
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="divider">
                        <span>or continue with</span>
                    </div>

                    <div className="social-login">
                        <button
                            type="button"
                            className="social-btn google"
                            onClick={() => handleSocialLogin('Google')}
                        >
                            <span className="social-icon">🔍</span>
                            Google
                        </button>
                        <button
                            type="button"
                            className="social-btn facebook"
                            onClick={() => handleSocialLogin('Facebook')}
                        >
                            <span className="social-icon">📘</span>
                            Facebook
                        </button>
                    </div>

                    <div className="register-prompt">
                        <p>
                            Don't have an account?{' '}
                            <Link to="/register" className="register-link">
                                Sign up for free
                            </Link>
                        </p>
                    </div>

                    <div className="trust-indicators">
                        <div className="trust-item">
                            <span className="trust-icon">🔒</span>
                            <span>Secure Login</span>
                        </div>
                        <div className="trust-item">
                            <span className="trust-icon">🛡️</span>
                            <span>Data Protected</span>
                        </div>
                        <div className="trust-item">
                            <span className="trust-icon">⚡</span>
                            <span>Fast Access</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;