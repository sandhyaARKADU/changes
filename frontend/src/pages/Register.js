import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Register.css';

function Register() {
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        role: 'buyer',
        acceptTerms: false
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    
    const navigate = useNavigate();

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
        
        // Check password strength
        if (name === 'password') {
            checkPasswordStrength(value);
        }
    };

    const checkPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[a-z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;
        setPasswordStrength(strength);
    };

    const validateForm = () => {
        const newErrors = {};
        
        // Username validation
        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
            newErrors.username = 'Username can only contain letters, numbers, and underscores';
        }
        
        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        
        // First name validation
        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }
        
        // Last name validation
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }
        
        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        } else if (passwordStrength < 3) {
            newErrors.password = 'Password is too weak. Please use a stronger password';
        }
        
        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        
        // Terms acceptance
        if (!formData.acceptTerms) {
            newErrors.acceptTerms = 'You must accept the terms and conditions';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const showSuccessModal = (user) => {
        console.log('Showing success modal for user:', user);
        
        // Create modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'success-modal-overlay';
        modalOverlay.innerHTML = `
            <div class="success-modal">
                <div class="success-icon">✅</div>
                <h2>Profile Created Successfully!</h2>
                <div class="user-profile-info">
                    <div class="profile-avatar">👤</div>
                    <div class="profile-details">
                        <h3>Welcome, ${user.first_name} ${user.last_name}!</h3>
                        <p><strong>Username:</strong> ${user.username}</p>
                        <p><strong>Email:</strong> ${user.email}</p>
                        <p><strong>Role:</strong> ${user.role || formData.role}</p>
                        <p><strong>Member since:</strong> ${new Date().toLocaleDateString()}</p>
                    </div>
                </div>
                <div class="success-actions">
                    <button class="explore-btn">Start Shopping</button>
                    <button class="dashboard-btn">Go to Dashboard</button>
                </div>
                <button class="modal-close">×</button>
            </div>
        `;

        document.body.appendChild(modalOverlay);
        console.log('Modal added to DOM');

        // Add event listeners
        const exploreBtn = modalOverlay.querySelector('.explore-btn');
        const dashboardBtn = modalOverlay.querySelector('.dashboard-btn');
        const closeBtn = modalOverlay.querySelector('.modal-close');

        const closeModal = () => {
            console.log('Closing modal and navigating...');
            document.body.removeChild(modalOverlay);
            // Navigate based on role
            const userRole = user.role || formData.role;
            console.log('User role for navigation:', userRole);
            
            if (userRole === 'delivery') {
                console.log('Navigating to delivery dashboard');
                navigate('/delivery-dashboard', { replace: true });
            } else if (userRole === 'seller') {
                console.log('Navigating to seller dashboard');
                navigate('/seller-dashboard', { replace: true });
            } else {
                console.log('Navigating to buyer dashboard');
                navigate('/dashboard', { replace: true });
            }
        };

        exploreBtn.addEventListener('click', () => {
            console.log('Explore button clicked');
            document.body.removeChild(modalOverlay);
            navigate('/', { replace: true });
        });
        
        dashboardBtn.addEventListener('click', () => {
            console.log('Dashboard button clicked');
            document.body.removeChild(modalOverlay);
            // Navigate based on role
            const userRole = user.role || formData.role;
            console.log('User role for dashboard navigation:', userRole);
            
            if (userRole === 'delivery') {
                console.log('Navigating to delivery dashboard');
                navigate('/delivery-dashboard', { replace: true });
            } else if (userRole === 'seller') {
                console.log('Navigating to seller dashboard');
                navigate('/seller-dashboard', { replace: true });
            } else {
                console.log('Navigating to buyer dashboard');
                navigate('/dashboard', { replace: true });
            }
        });
        
        closeBtn.addEventListener('click', closeModal);

        // Auto-close after 10 seconds
        setTimeout(() => {
            console.log('Auto-closing modal after 10 seconds');
            if (document.body.contains(modalOverlay)) {
                closeModal();
            }
        }, 10000);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('Form submitted with data:', formData);
        
        if (!validateForm()) {
            console.log('Form validation failed:', errors);
            return;
        }
        
        setLoading(true);
        console.log('Starting registration process...');
        
        try {
            const registrationData = {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                first_name: formData.firstName,
                last_name: formData.lastName,
                role: formData.role
            };
            
            console.log('Sending registration data:', registrationData);
            
            const result = await register(registrationData);
            
            console.log('Registration result:', result);
            
            if (result.success) {
                console.log('Registration successful, showing modal...');
                // Show success modal
                showSuccessModal(result.user);
                setLoading(false);
            } else {
                console.log('Registration failed:', result);
                // Handle registration errors
                if (result.errors) {
                    const newErrors = {};
                    Object.keys(result.errors).forEach(key => {
                        const errorValue = result.errors[key];
                        newErrors[key] = Array.isArray(errorValue) ? errorValue[0] : String(errorValue);
                    });
                    setErrors(newErrors);
                } else {
                    setErrors({ general: result.error || 'Registration failed. Please try again.' });
                }
                setLoading(false);
            }
        } catch (error) {
            console.error('Registration failed:', error);
            setErrors({ general: 'Registration failed. Please try again.' });
            
            // Show error notification
            const notification = document.createElement('div');
            notification.className = 'auth-notification error';
            notification.textContent = 'Registration failed. Please try again.';
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 3000);
            setLoading(false);
        }
    };

    const handleSocialRegister = (provider) => {
        // Placeholder for social registration implementation
        alert(`${provider} registration coming soon!`);
    };

    const getPasswordStrengthColor = () => {
        switch (passwordStrength) {
            case 0:
            case 1: return '#e74c3c';
            case 2: return '#f39c12';
            case 3: return '#f1c40f';
            case 4: return '#2ecc71';
            case 5: return '#27ae60';
            default: return '#e74c3c';
        }
    };

    const getPasswordStrengthText = () => {
        switch (passwordStrength) {
            case 0:
            case 1: return 'Weak';
            case 2: return 'Fair';
            case 3: return 'Good';
            case 4: return 'Strong';
            case 5: return 'Very Strong';
            default: return 'Weak';
        }
    };

    return (
        <div className="register-container">
            <div className="register-background">
                <div className="background-overlay"></div>
            </div>
            
            <div className="register-content">
                <div className="register-card">
                    <div className="register-header">
                        <Link to="/" className="logo">
                            <span className="logo-icon">🛒</span>
                            <span className="logo-text">EcommercePro</span>
                        </Link>
                        <h1>Create Account</h1>
                        <p>Join us and start your shopping journey</p>
                    </div>

                    {errors.general && (
                        <div className="error-banner">
                            <span className="error-icon">⚠️</span>
                            {errors.general}
                        </div>
                    )}

                    <div className="role-selection">
                        <h3>Select Your Role</h3>
                        <div className="role-options">
                            <div 
                                className={`role-option ${formData.role === 'buyer' ? 'selected' : ''}`}
                                onClick={() => setFormData(prev => ({ ...prev, role: 'buyer' }))}
                            >
                                <div className="role-icon">🛒</div>
                                <div className="role-title">Buyer</div>
                                <div className="role-description">Shop and purchase products</div>
                            </div>
                            <div 
                                className={`role-option ${formData.role === 'seller' ? 'selected' : ''}`}
                                onClick={() => setFormData(prev => ({ ...prev, role: 'seller' }))}
                            >
                                <div className="role-icon">🏪</div>
                                <div className="role-title">Seller</div>
                                <div className="role-description">Sell your products online</div>
                            </div>
                            <div 
                                className={`role-option ${formData.role === 'delivery' ? 'selected' : ''}`}
                                onClick={() => setFormData(prev => ({ ...prev, role: 'delivery' }))}
                            >
                                <div className="role-icon">🚚</div>
                                <div className="role-title">Delivery Boy</div>
                                <div className="role-description">Deliver orders to customers</div>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="register-form">
                        <div className="name-fields">
                            <div className="form-group half">
                                <label htmlFor="firstName">First Name</label>
                                <div className="input-wrapper">
                                    <span className="input-icon">👤</span>
                                    <input
                                        type="text"
                                        id="firstName"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className={errors.firstName ? 'error' : ''}
                                        placeholder="John"
                                        autoComplete="given-name"
                                    />
                                </div>
                                {errors.firstName && (
                                    <span className="error-message">{errors.firstName}</span>
                                )}
                            </div>

                            <div className="form-group half">
                                <label htmlFor="lastName">Last Name</label>
                                <div className="input-wrapper">
                                    <span className="input-icon">👤</span>
                                    <input
                                        type="text"
                                        id="lastName"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className={errors.lastName ? 'error' : ''}
                                        placeholder="Doe"
                                        autoComplete="family-name"
                                    />
                                </div>
                                {errors.lastName && (
                                    <span className="error-message">{errors.lastName}</span>
                                )}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="username">Username</label>
                            <div className="input-wrapper">
                                <span className="input-icon">@</span>
                                <input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    className={errors.username ? 'error' : ''}
                                    placeholder="johndoe"
                                    autoComplete="username"
                                />
                            </div>
                            {errors.username && (
                                <span className="error-message">{errors.username}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <div className="input-wrapper">
                                <span className="input-icon">📧</span>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={errors.email ? 'error' : ''}
                                    placeholder="john@example.com"
                                    autoComplete="email"
                                />
                            </div>
                            {errors.email && (
                                <span className="error-message">{errors.email}</span>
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
                                    placeholder="Create a strong password"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            
                            {formData.password && (
                                <div className="password-strength">
                                    <div className="strength-bar">
                                        <div 
                                            className="strength-fill"
                                            style={{ 
                                                width: `${(passwordStrength / 5) * 100}%`,
                                                backgroundColor: getPasswordStrengthColor()
                                            }}
                                        ></div>
                                    </div>
                                    <span className="strength-text" style={{ color: getPasswordStrengthColor() }}>
                                        {getPasswordStrengthText()}
                                    </span>
                                </div>
                            )}
                            
                            {errors.password && (
                                <span className="error-message">{errors.password}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    className={errors.confirmPassword ? 'error' : ''}
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <span className="error-message">{errors.confirmPassword}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="acceptTerms"
                                    checked={formData.acceptTerms}
                                    onChange={handleChange}
                                />
                                <span className="checkmark"></span>
                                I agree to the{' '}
                                <Link to="/terms" className="terms-link">Terms of Service</Link>
                                {' '}and{' '}
                                <Link to="/privacy" className="terms-link">Privacy Policy</Link>
                            </label>
                            {errors.acceptTerms && (
                                <span className="error-message">{errors.acceptTerms}</span>
                            )}
                        </div>

                        <button
                            type="submit"
                            className={`register-btn ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner-small"></div>
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <div className="divider">
                        <span>or sign up with</span>
                    </div>

                    <div className="social-register">
                        <button
                            type="button"
                            className="social-btn google"
                            onClick={() => handleSocialRegister('Google')}
                        >
                            <span className="social-icon">🔍</span>
                            Google
                        </button>
                        <button
                            type="button"
                            className="social-btn facebook"
                            onClick={() => handleSocialRegister('Facebook')}
                        >
                            <span className="social-icon">📘</span>
                            Facebook
                        </button>
                    </div>

                    <div className="login-prompt">
                        <p>
                            Already have an account?{' '}
                            <Link to="/login" className="login-link">
                                Sign in here
                            </Link>
                        </p>
                    </div>

                    <div className="trust-indicators">
                        <div className="trust-item">
                            <span className="trust-icon">🛡️</span>
                            <span>Secure Registration</span>
                        </div>
                        <div className="trust-item">
                            <span className="trust-icon">📧</span>
                            <span>Email Verification</span>
                        </div>
                        <div className="trust-item">
                            <span className="trust-icon">⚡</span>
                            <span>Quick Setup</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;