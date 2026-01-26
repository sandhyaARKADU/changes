import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './RoleRegister.css';

function RoleRegister() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        role: 'buyer'
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { register } = useAuth();

    const roles = [
        { value: 'buyer', label: 'Buyer', icon: '🛒', desc: 'Shop and purchase products' },
        { value: 'seller', label: 'Seller', icon: '🏪', desc: 'Sell your products online' },
        { value: 'delivery_boy', label: 'Delivery Boy', icon: '🚚', desc: 'Deliver orders to customers' }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.username.trim()) newErrors.username = 'Username is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!formData.password) newErrors.password = 'Password is required';
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        try {
            const result = await register({
                username: formData.username,
                email: formData.email,
                password: formData.password,
                first_name: formData.firstName,
                last_name: formData.lastName,
                role: formData.role
            });

            if (result.success) {
                navigate('/dashboard');
            } else {
                // Handle specific field errors
                if (result.errors) {
                    const newErrors = {};
                    if (result.errors.username) {
                        newErrors.username = Array.isArray(result.errors.username) 
                            ? result.errors.username[0] 
                            : result.errors.username;
                    }
                    if (result.errors.email) {
                        newErrors.email = Array.isArray(result.errors.email) 
                            ? result.errors.email[0] 
                            : result.errors.email;
                    }
                    if (result.errors.password) {
                        newErrors.password = Array.isArray(result.errors.password) 
                            ? result.errors.password[0] 
                            : result.errors.password;
                    }
                    if (result.errors.non_field_errors) {
                        newErrors.general = Array.isArray(result.errors.non_field_errors) 
                            ? result.errors.non_field_errors[0] 
                            : result.errors.non_field_errors;
                    }
                    setErrors(newErrors);
                } else {
                    setErrors({ general: result.error });
                }
            }
        } catch (error) {
            setErrors({ general: 'Registration failed' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="role-register-container">
            <div className="register-card">
                <div className="register-header">
                    <h1>Create Account</h1>
                    <p>Choose your role and join our platform</p>
                </div>

                {errors.general && (
                    <div className="error-banner">{errors.general}</div>
                )}

                <form onSubmit={handleSubmit} className="register-form">
                    <div className="role-selection">
                        <h3>Select Your Role</h3>
                        <div className="roles-grid">
                            {roles.map((role) => (
                                <label key={role.value} className={`role-card ${formData.role === role.value ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="role"
                                        value={role.value}
                                        checked={formData.role === role.value}
                                        onChange={handleChange}
                                    />
                                    <div className="role-icon">{role.icon}</div>
                                    <h4>{role.label}</h4>
                                    <p>{role.desc}</p>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="Enter first name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Enter last name"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                            className={errors.username ? 'error' : ''}
                        />
                        {errors.username && <span className="error-text">{errors.username}</span>}
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter email"
                            className={errors.email ? 'error' : ''}
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter password"
                                className={errors.password ? 'error' : ''}
                            />
                            {errors.password && <span className="error-text">{errors.password}</span>}
                        </div>
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm password"
                                className={errors.confirmPassword ? 'error' : ''}
                            />
                            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                        </div>
                    </div>

                    <button type="submit" className="register-btn" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className="login-link">
                    <p>Already have an account? <Link to="/login">Sign in</Link></p>
                </div>
            </div>
        </div>
    );
}

export default RoleRegister;