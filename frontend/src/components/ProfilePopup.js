import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './ProfilePopup.css';

function ProfilePopup({ isOpen, onClose }) {
    const { user, role, logout } = useAuth();

    if (!isOpen) return null;

    const handleLogout = async () => {
        try {
            await logout();
            onClose();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const getUserDisplayName = () => {
        if (!user) return 'User';
        return user.first_name || user.username || 'User';
    };

    const getUserInitials = () => {
        if (!user) return 'U';
        if (user.first_name) {
            return user.first_name.charAt(0).toUpperCase();
        }
        return user.username.charAt(0).toUpperCase();
    };

    return (
        <div className="profile-popup-overlay" onClick={handleOverlayClick}>
            <div className="profile-popup">
                <div className="profile-popup-header">
                    <h2>My Profile</h2>
                    <button 
                        className="profile-popup-close" 
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>
                
                <div className="profile-popup-content">
                    {/* Profile Info */}
                    <div className="profile-info">
                        <div className="profile-avatar">
                            {getUserInitials()}
                        </div>
                        <h3 className="profile-name">{getUserDisplayName()}</h3>
                        <p className="profile-email">{user?.email}</p>
                        <span className="profile-role">{role?.replace('_', ' ')}</span>
                    </div>

                    {/* Account Details */}
                    <div className="account-details">
                        <h3>Account Details</h3>
                        <div className="detail-item">
                            <span className="detail-label">Username</span>
                            <span className="detail-value">{user?.username}</span>
                        </div>
                        {user?.phone && (
                            <div className="detail-item">
                                <span className="detail-label">Phone</span>
                                <span className="detail-value">{user.phone}</span>
                            </div>
                        )}
                        <div className="detail-item">
                            <span className="detail-label">Role</span>
                            <span className="detail-value">{role?.replace('_', ' ')}</span>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="quick-actions">
                        <h3>Quick Actions</h3>
                        <div className="action-list">
                            <Link 
                                to="/profile" 
                                className="action-item"
                                onClick={onClose}
                            >
                                <i>👤</i>
                                <span>View Profile</span>
                            </Link>
                            <Link 
                                to="/addresses" 
                                className="action-item"
                                onClick={onClose}
                            >
                                <i>📍</i>
                                <span>Manage Addresses</span>
                            </Link>
                            <Link 
                                to="/orders" 
                                className="action-item"
                                onClick={onClose}
                            >
                                <i>📦</i>
                                <span>My Orders</span>
                            </Link>
                            {role === 'buyer' && (
                                <Link 
                                    to="/wishlist" 
                                    className="action-item"
                                    onClick={onClose}
                                >
                                    <i>❤️</i>
                                    <span>Wishlist</span>
                                </Link>
                            )}
                            {role === 'seller' && (
                                <Link 
                                    to="/my-products" 
                                    className="action-item"
                                    onClick={onClose}
                                >
                                    <i>🏪</i>
                                    <span>My Products</span>
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Logout */}
                    <div className="logout-section">
                        <button 
                            className="logout-button"
                            onClick={handleLogout}
                        >
                            <i>🚪</i>
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfilePopup;
