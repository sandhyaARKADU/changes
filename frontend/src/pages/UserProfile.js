import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './UserProfile.css';

function UserProfile() {
    const { user, role } = useAuth();
    const [profile, setProfile] = useState({
        phone: '',
        date_of_birth: '',
        gender: '',
        avatar: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'India',
        newsletter_subscription: true,
        sms_notifications: false,
        email_notifications: true
    });
    const [userInfo, setUserInfo] = useState({
        first_name: '',
        last_name: '',
        email: ''
    });
    const [buyerStats, setBuyerStats] = useState({
        totalOrders: 0,
        totalSpent: 0,
        wishlistItems: 0,
        recentOrders: []
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    const fetchProfile = useCallback(async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.USERS}profile/`);
            if (response.data.user) {
                setUserInfo({
                    first_name: response.data.user.first_name || '',
                    last_name: response.data.user.last_name || '',
                    email: response.data.user.email || ''
                });
            }
            setProfile(prev => ({
                ...prev,
                ...response.data
            }));
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchBuyerStats = async () => {
        try {
            // Fetch orders count and total spent
            const ordersResponse = await axios.get(API_CONFIG.ENDPOINTS.ORDERS);
            const orders = ordersResponse.data.results || ordersResponse.data;

            // Fetch wishlist count
            const wishlistResponse = await axios.get(API_CONFIG.ENDPOINTS.WISHLIST);

            const totalOrders = orders.length;
            const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.total_amount || 0), 0);
            const wishlistItems = wishlistResponse.data.products?.length || 0;
            const recentOrders = orders.slice(0, 3); // Get last 3 orders

            setBuyerStats({
                totalOrders,
                totalSpent: totalSpent.toFixed(2),
                wishlistItems,
                recentOrders
            });
        } catch (error) {
            console.error('Error fetching buyer stats:', error);
        }
    };

    useEffect(() => {
        fetchProfile();
        if (role === 'buyer') {
            fetchBuyerStats();
        }
    }, [role, fetchProfile]);

    const handleProfileChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProfile(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleUserInfoChange = (e) => {
        const { name, value } = e.target;
        setUserInfo(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            // Update user info
            await axios.patch(`${API_CONFIG.ENDPOINTS.USERS}${user.id}/`, userInfo);
            
            // Update profile
            await axios.put(`${API_CONFIG.ENDPOINTS.USERS}profile/`, profile);
            
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <div className="user-profile-container">
            <div className="profile-header">
                <h1>My Profile</h1>
                <p>Manage your account information</p>
            </div>

            {message && (
                <div className={`profile-message ${message.type}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="profile-form">
                {/* Personal Information */}
                <div className="form-section">
                    <h2>Personal Information</h2>
                    <div className="form-grid">
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                name="first_name"
                                value={userInfo.first_name}
                                onChange={handleUserInfoChange}
                                placeholder="Enter first name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                name="last_name"
                                value={userInfo.last_name}
                                onChange={handleUserInfoChange}
                                placeholder="Enter last name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={userInfo.email}
                                onChange={handleUserInfoChange}
                                placeholder="Enter email"
                                readOnly
                            />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input
                                type="tel"
                                name="phone"
                                value={profile.phone}
                                onChange={handleProfileChange}
                                placeholder="Enter phone number"
                            />
                        </div>
                        <div className="form-group">
                            <label>Date of Birth</label>
                            <input
                                type="date"
                                name="date_of_birth"
                                value={profile.date_of_birth}
                                onChange={handleProfileChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Gender</label>
                            <select name="gender" value={profile.gender} onChange={handleProfileChange}>
                                <option value="">Select gender</option>
                                <option value="M">Male</option>
                                <option value="F">Female</option>
                                <option value="O">Other</option>
                                <option value="P">Prefer not to say</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Address Information */}
                <div className="form-section">
                    <h2>Address Information</h2>
                    <div className="form-grid">
                        <div className="form-group full-width">
                            <label>Address Line 1</label>
                            <input
                                type="text"
                                name="address_line_1"
                                value={profile.address_line_1}
                                onChange={handleProfileChange}
                                placeholder="Street address"
                            />
                        </div>
                        <div className="form-group full-width">
                            <label>Address Line 2</label>
                            <input
                                type="text"
                                name="address_line_2"
                                value={profile.address_line_2}
                                onChange={handleProfileChange}
                                placeholder="Apartment, suite, etc. (optional)"
                            />
                        </div>
                        <div className="form-group">
                            <label>City</label>
                            <input
                                type="text"
                                name="city"
                                value={profile.city}
                                onChange={handleProfileChange}
                                placeholder="City"
                            />
                        </div>
                        <div className="form-group">
                            <label>State/Province</label>
                            <input
                                type="text"
                                name="state"
                                value={profile.state}
                                onChange={handleProfileChange}
                                placeholder="State/Province"
                            />
                        </div>
                        <div className="form-group">
                            <label>Postal Code</label>
                            <input
                                type="text"
                                name="postal_code"
                                value={profile.postal_code}
                                onChange={handleProfileChange}
                                placeholder="Postal code"
                            />
                        </div>
                        <div className="form-group">
                            <label>Country</label>
                            <input
                                type="text"
                                name="country"
                                value={profile.country}
                                onChange={handleProfileChange}
                                placeholder="Country"
                            />
                        </div>
                    </div>
                </div>

                {/* Preferences */}
                <div className="form-section">
                    <h2>Preferences</h2>
                    <div className="preferences-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="newsletter_subscription"
                                checked={profile.newsletter_subscription}
                                onChange={handleProfileChange}
                            />
                            <span>Subscribe to newsletter</span>
                        </label>
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="email_notifications"
                                checked={profile.email_notifications}
                                onChange={handleProfileChange}
                            />
                            <span>Receive email notifications</span>
                        </label>
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="sms_notifications"
                                checked={profile.sms_notifications}
                                onChange={handleProfileChange}
                            />
                            <span>Receive SMS notifications</span>
                        </label>
                    </div>
                </div>

                {/* Buyer Statistics - Only show for buyers */}
                {role === 'buyer' && (
                    <div className="form-section">
                        <h2>Shopping Activity</h2>
                        <div className="buyer-stats">
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <div className="stat-icon">📦</div>
                                    <div className="stat-info">
                                        <h3>{buyerStats.totalOrders}</h3>
                                        <p>Total Orders</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon">💰</div>
                                    <div className="stat-info">
                                        <h3>${buyerStats.totalSpent}</h3>
                                        <p>Total Spent</p>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon">❤️</div>
                                    <div className="stat-info">
                                        <h3>{buyerStats.wishlistItems}</h3>
                                        <p>Wishlist Items</p>
                                    </div>
                                </div>
                            </div>

                            {buyerStats.recentOrders.length > 0 && (
                                <div className="recent-orders">
                                    <h3>Recent Orders</h3>
                                    <div className="orders-list">
                                        {buyerStats.recentOrders.map((order, index) => (
                                            <div key={order.id || index} className="order-item">
                                                <div className="order-info">
                                                    <span className="order-id">Order #{order.id}</span>
                                                    <span className="order-date">
                                                        {new Date(order.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="order-amount">${order.total_amount}</div>
                                                <div className={`order-status status-${order.status?.toLowerCase()}`}>
                                                    {order.status}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Link to="/orders" className="view-all-link">
                                        View All Orders →
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="form-actions">
                    <button type="submit" className="btn-save" disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" className="btn-cancel" onClick={fetchProfile}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

export default UserProfile;
