import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Navigation from '../../components/Navigation';
import ProfilePopup from '../../components/ProfilePopup';
import axios from '../../config/axiosConfig';
import API_CONFIG from '../../config/api';
import './AdminDashboard.css';

function AdminDashboard() {
    const { user } = useAuth();
    const [activeTab] = useState('dashboard');
    const [showProfilePopup, setShowProfilePopup] = useState(false);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0
    });
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const [statsRes, usersRes, productsRes, ordersRes] = await Promise.all([
                axios.get('users/dashboard_stats/'),
                axios.get(API_CONFIG.ENDPOINTS.USERS),
                axios.get(API_CONFIG.ENDPOINTS.PRODUCTS),
                axios.get(API_CONFIG.ENDPOINTS.ORDERS)
            ]);

            setStats(statsRes.data);
            setUsers(usersRes.data.results || usersRes.data || []);
            setProducts(productsRes.data.results || productsRes.data || []);
            setOrders(ordersRes.data.results || ordersRes.data || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="admin-loading">Loading admin dashboard...</div>;
    }

    const renderDashboardContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <>
                        <div className="admin-header">
                            <h1>👑 Admin Dashboard</h1>
                            <p>Welcome back, {user?.username}!</p>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">👥</div>
                                <div className="stat-info">
                                    <h3>{stats.totalUsers || users.length}</h3>
                                    <p>Total Users</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📦</div>
                                <div className="stat-info">
                                    <h3>{products.length}</h3>
                                    <p>Total Products</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">🛒</div>
                                <div className="stat-info">
                                    <h3>{orders.length}</h3>
                                    <p>Total Orders</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">💰</div>
                                <div className="stat-info">
                                    <h3>₹{stats.totalRevenue || 0}</h3>
                                    <p>Total Revenue</p>
                                </div>
                            </div>
                        </div>

                        <div className="admin-sections">
                            <div className="admin-section">
                                <h2>Recent Users</h2>
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Username</th>
                                                <th>Email</th>
                                                <th>Joined</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.slice(0, 5).map(user => (
                                                <tr key={user.id}>
                                                    <td>{user.username}</td>
                                                    <td>{user.email}</td>
                                                    <td>{new Date(user.date_joined).toLocaleDateString()}</td>
                                                    <td>
                                                        <span className={`status ${user.is_active ? 'active' : 'inactive'}`}>
                                                            {user.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="admin-section">
                                <h2>Recent Products</h2>
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Category</th>
                                                <th>Price</th>
                                                <th>Stock</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {products.slice(0, 5).map(product => (
                                                <tr key={product.id}>
                                                    <td>{product.name}</td>
                                                    <td>{product.category}</td>
                                                    <td>₹{product.price}</td>
                                                    <td>{product.stock}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </>
                );

            case 'products':
                return (
                    <div className="admin-section">
                        <h1>📦 Products Management</h1>
                        <p>Manage all products in the system.</p>
                        {/* Add products management content here */}
                    </div>
                );

            case 'orders':
                return (
                    <div className="admin-section">
                        <h1>📋 Orders Management</h1>
                        <p>View and manage all orders.</p>
                        {/* Add orders management content here */}
                    </div>
                );

            case 'customers':
                return (
                    <div className="admin-section">
                        <h1>👥 Customers Management</h1>
                        <p>Manage customer accounts and information.</p>
                        {/* Add customers management content here */}
                    </div>
                );

            default:
                return (
                    <div className="admin-section">
                        <h1>Section Coming Soon</h1>
                        <p>This section is under development.</p>
                    </div>
                );
        }
    };

    return (
        <div className="admin-dashboard">
            <Navigation />
            <div className="admin-content">
                <div className="admin-header-actions">
                    <button 
                        className="profile-button"
                        onClick={() => setShowProfilePopup(true)}
                        aria-label="Profile"
                    >
                        <span className="profile-avatar">{user?.first_name?.charAt(0) || 'U'}</span>
                        <span className="profile-name">{user?.first_name || user?.username}</span>
                    </button>
                </div>
                {renderDashboardContent()}
            </div>
            
            <ProfilePopup 
                isOpen={showProfilePopup}
                onClose={() => setShowProfilePopup(false)}
            />
        </div>
    );
}

export default AdminDashboard;