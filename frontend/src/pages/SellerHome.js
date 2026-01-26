import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './SellerHome.css';

function SellerHome() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSellerStats();
        fetchRecentOrders();
        fetchTopProducts();
    }, []);

    const fetchSellerStats = async () => {
        try {
            // This would be a seller-specific endpoint in a real app
            // For now, we'll use placeholder data
            setStats({
                totalProducts: 25,
                totalOrders: 145,
                totalRevenue: 12500.50,
                pendingOrders: 8
            });
        } catch (error) {
            console.error('Error fetching seller stats:', error);
        }
    };

    const fetchRecentOrders = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.ORDERS}?limit=5`);
            setRecentOrders(response.data.results || response.data);
        } catch (error) {
            console.error('Error fetching recent orders:', error);
        }
    };

    const fetchTopProducts = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.PRODUCTS}?limit=4`);
            setTopProducts(response.data.results || response.data);
        } catch (error) {
            console.error('Error fetching top products:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="seller-home-loading">Loading your seller dashboard...</div>;
    }

    return (
        <div className="seller-home">
            {/* Header */}
            <section className="seller-header">
                <h1>🏪 Welcome to Your Seller Dashboard</h1>
                <p>Manage your products, track orders, and grow your business</p>
            </section>

            {/* Quick Stats */}
            <section className="stats-overview">
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">📦</div>
                        <div className="stat-info">
                            <h3>{stats.totalProducts}</h3>
                            <p>Total Products</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📋</div>
                        <div className="stat-info">
                            <h3>{stats.totalOrders}</h3>
                            <p>Total Orders</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">💰</div>
                        <div className="stat-info">
                            <h3>${stats.totalRevenue.toFixed(2)}</h3>
                            <p>Total Revenue</p>
                        </div>
                    </div>
                    <div className="stat-card alert">
                        <div className="stat-icon">⏳</div>
                        <div className="stat-info">
                            <h3>{stats.pendingOrders}</h3>
                            <p>Pending Orders</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="seller-actions">
                <div className="action-grid">
                    <Link to="/dashboard" className="action-card">
                        <div className="action-icon">📊</div>
                        <h3>Full Dashboard</h3>
                        <p>View detailed analytics and reports</p>
                    </Link>
                    <Link to="/my-products" className="action-card">
                        <div className="action-icon">📦</div>
                        <h3>My Products</h3>
                        <p>Manage your product inventory</p>
                    </Link>
                    <Link to="/my-orders" className="action-card">
                        <div className="action-icon">📋</div>
                        <h3>My Orders</h3>
                        <p>Track and manage customer orders</p>
                    </Link>
                    <Link to="/analytics" className="action-card">
                        <div className="action-icon">📈</div>
                        <h3>Analytics</h3>
                        <p>View sales performance and insights</p>
                    </Link>
                </div>
            </section>

            {/* Recent Orders */}
            <section className="recent-orders-section">
                <div className="section-header">
                    <h2>Recent Orders</h2>
                    <Link to="/my-orders" className="view-all-link">View All →</Link>
                </div>
                <div className="orders-list">
                    {recentOrders.slice(0, 3).map((order, index) => (
                        <div key={order.id || index} className="order-card">
                            <div className="order-info">
                                <h4>Order #{order.id}</h4>
                                <p className="order-date">
                                    {new Date(order.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="order-amount">${order.total_amount}</div>
                            <div className={`order-status status-${order.status?.toLowerCase()}`}>
                                {order.status}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Top Products */}
            <section className="top-products-section">
                <div className="section-header">
                    <h2>Your Top Products</h2>
                    <Link to="/my-products" className="view-all-link">View All →</Link>
                </div>
                <div className="products-grid">
                    {topProducts.map(product => (
                        <div key={product.id} className="product-card">
                            <img
                                src={product.image || '/placeholder-product.jpg'}
                                alt={product.name}
                                className="product-image"
                            />
                            <div className="product-info">
                                <h3>{product.name}</h3>
                                <p className="product-price">${product.price}</p>
                                <div className="product-stats">
                                    <span>⭐ {product.average_rating || '4.5'}</span>
                                    <span>({product.total_ratings || '120'} reviews)</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Quick Tips */}
            <section className="seller-tips">
                <h2>💡 Seller Tips</h2>
                <div className="tips-grid">
                    <div className="tip-card">
                        <h4>📸 High-Quality Photos</h4>
                        <p>Use clear, well-lit photos to showcase your products</p>
                    </div>
                    <div className="tip-card">
                        <h4>📝 Detailed Descriptions</h4>
                        <p>Write comprehensive product descriptions to help customers</p>
                    </div>
                    <div className="tip-card">
                        <h4>⚡ Fast Shipping</h4>
                        <p>Quick processing and shipping improves customer satisfaction</p>
                    </div>
                    <div className="tip-card">
                        <h4>💬 Customer Service</h4>
                        <p>Respond promptly to customer inquiries and issues</p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default SellerHome;