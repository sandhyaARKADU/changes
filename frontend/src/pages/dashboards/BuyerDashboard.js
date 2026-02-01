import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import Navigation from '../../components/Navigation';
import ProfilePopup from '../../components/ProfilePopup';
import axios from '../../config/axiosConfig';
import API_CONFIG from '../../config/api';
import './BuyerDashboard.css';

function BuyerDashboard() {
    const { user } = useAuth();
    const { cart, wishlist } = useCart();
    const [activeTab] = useState('dashboard');
    const [showProfilePopup, setShowProfilePopup] = useState(false);
    const [orders, setOrders] = useState([]);
    const [recentProducts, setRecentProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBuyerData();
    }, []);

    const fetchBuyerData = async () => {
        try {
            setLoading(true);
            const [ordersRes, productsRes] = await Promise.all([
                axios.get(API_CONFIG.ENDPOINTS.ORDERS),
                axios.get(API_CONFIG.ENDPOINTS.PRODUCTS)
            ]);

            setOrders(ordersRes.data.results || ordersRes.data || []);
            setRecentProducts((productsRes.data.results || productsRes.data || []).slice(0, 6));
        } catch (error) {
            console.error('Error fetching buyer data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="buyer-loading">Loading your dashboard...</div>;
    }

    const renderDashboardContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <>
                        <div className="buyer-header">
                            <h1>🛒 Welcome back, {user?.first_name || user?.username}!</h1>
                            <p>Your shopping dashboard</p>
                        </div>

                        <div className="quick-stats">
                            <div className="stat-card">
                                <div className="stat-icon">🛒</div>
                                <div className="stat-info">
                                    <h3>{cart?.length || 0}</h3>
                                    <p>Items in Cart</p>
                                    <Link to="/cart" className="stat-link">View Cart</Link>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">❤️</div>
                                <div className="stat-info">
                                    <h3>{wishlist?.length || 0}</h3>
                                    <p>Wishlist Items</p>
                                    <Link to="/wishlist" className="stat-link">View Wishlist</Link>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📦</div>
                                <div className="stat-info">
                                    <h3>{orders.length}</h3>
                                    <p>Total Orders</p>
                                    <Link to="/orders" className="stat-link">View Orders</Link>
                                </div>
                            </div>
                        </div>

                        <div className="buyer-sections">
                            <div className="buyer-section">
                                <div className="section-header">
                                    <h2>Recent Orders</h2>
                                    <Link to="/orders" className="view-all">View All</Link>
                                </div>
                                {orders.length > 0 ? (
                                    <div className="orders-list">
                                        {orders.slice(0, 3).map(order => (
                                            <div key={order.id} className="order-card">
                                                <div className="order-info">
                                                    <h3>Order #{order.id}</h3>
                                                    <p>₹{order.total_price}</p>
                                                    <span className={`status ${order.status}`}>{order.status}</span>
                                                </div>
                                                <div className="order-date">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <p>No orders yet</p>
                                        <Link to="/products" className="shop-now-btn">Start Shopping</Link>
                                    </div>
                                )}
                            </div>

                            <div className="buyer-section">
                                <div className="section-header">
                                    <h2>Recommended Products</h2>
                                    <Link to="/products" className="view-all">View All</Link>
                                </div>
                                <div className="products-grid">
                                    {recentProducts.map(product => (
                                        <div key={product.id} className="product-card">
                                            <Link to={`/products/${product.id}`}>
                                                <img
                                                    src={product.image || '/placeholder.jpg'}
                                                    alt={product.name}
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/200x200?text=Product';
                                                    }}
                                                />
                                                <div className="product-info">
                                                    <h3>{product.name}</h3>
                                                    <p className="price">₹{product.price}</p>
                                                    <p className="category">{product.category}</p>
                                                </div>
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="quick-actions">
                            <h2>Quick Actions</h2>
                            <div className="actions-grid">
                                <Link to="/products" className="action-card">
                                    <div className="action-icon">🛍️</div>
                                    <h3>Browse Products</h3>
                                    <p>Discover new items</p>
                                </Link>
                                <Link to="/cart" className="action-card">
                                    <div className="action-icon">🛒</div>
                                    <h3>View Cart</h3>
                                    <p>Complete your purchase</p>
                                </Link>
                                <Link to="/wishlist" className="action-card">
                                    <div className="action-icon">❤️</div>
                                    <h3>My Wishlist</h3>
                                    <p>Saved for later</p>
                                </Link>
                                <Link to="/profile" className="action-card">
                                    <div className="action-icon">👤</div>
                                    <h3>My Profile</h3>
                                    <p>Update your info</p>
                                </Link>
                            </div>
                        </div>
                    </>
                );

            case 'products':
                return (
                    <div className="buyer-section">
                        <h1>🛍️ Shop Products</h1>
                        <p>Browse all available products.</p>
                        {/* Add products browsing content here */}
                    </div>
                );

            case 'orders':
                return (
                    <div className="buyer-section">
                        <h1>📦 My Orders</h1>
                        <p>View all your orders.</p>
                        {/* Add orders content here */}
                    </div>
                );

            case 'wishlist':
                return (
                    <div className="buyer-section">
                        <h1>❤️ My Wishlist</h1>
                        <p>Your saved items.</p>
                        {/* Add wishlist content here */}
                    </div>
                );

            case 'cart':
                return (
                    <div className="buyer-section">
                        <h1>🛒 My Cart</h1>
                        <p>Items ready for checkout.</p>
                        {/* Add cart content here */}
                    </div>
                );

            default:
                return (
                    <div className="buyer-section">
                        <h1>Section Coming Soon</h1>
                        <p>This section is under development.</p>
                    </div>
                );
        }
    };

    return (
        <div className="buyer-dashboard">
            <Navigation />
            <div className="buyer-content">
                <div className="buyer-header-actions">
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

export default BuyerDashboard;