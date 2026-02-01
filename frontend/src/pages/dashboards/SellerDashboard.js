import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Navigation from '../../components/Navigation';
import ProfilePopup from '../../components/ProfilePopup';
import axios from '../../config/axiosConfig';
import API_CONFIG from '../../config/api';
import './SellerDashboard.css';

function SellerDashboard() {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showProfilePopup, setShowProfilePopup] = useState(false);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalSales: 0,
        totalRevenue: 0,
        pendingOrders: 0
    });
    const [loading, setLoading] = useState(true);
    const [showAddProduct, setShowAddProduct] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [newProduct, setNewProduct] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        image: ''
    });

    // Set active tab based on current route
    useEffect(() => {
        const pathToTabMap = {
            '/my-products': 'my-products',
            '/my-orders': 'my-orders',
            '/inventory': 'inventory',
            '/analytics': 'analytics'
        };

        const currentTab = pathToTabMap[location.pathname] || 'dashboard';
        if (activeTab !== currentTab) {
            setActiveTab(currentTab);
        }
    }, [location.pathname, activeTab, setActiveTab]);

    // Handle tab clicks with navigation
    const handleTabClick = (tabKey) => {
        const tabToPathMap = {
            'my-products': '/my-products',
            'my-orders': '/my-orders',
            'inventory': '/inventory',
            'analytics': '/analytics'
        };

        const path = tabToPathMap[tabKey];
        if (path && location.pathname !== path) {
            navigate(path);
        } else {
            setActiveTab(tabKey);
        }
    };

    useEffect(() => {
        fetchSellerData();
    }, []);

    const fetchSellerData = async () => {
        try {
            setLoading(true);
            const [productsRes, ordersRes] = await Promise.all([
                axios.get(API_CONFIG.ENDPOINTS.PRODUCTS),
                axios.get(API_CONFIG.ENDPOINTS.ORDERS)
            ]);

            const productsData = productsRes.data.results || productsRes.data || [];
            const ordersData = ordersRes.data.results || ordersRes.data || [];

            setProducts(productsData);
            setOrders(ordersData);
            
            // Calculate stats
            const deliveredOrders = ordersData.filter(order => order.status === 'delivered');
            const deliveredRevenue = deliveredOrders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);
            
            setStats({
                totalProducts: productsData.length,
                totalSales: deliveredOrders.length,
                totalRevenue: deliveredRevenue,
                pendingOrders: ordersData.filter(order => order.status === 'order_placed').length
            });
        } catch (error) {
            console.error('Error fetching seller data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const productData = {
                name: newProduct.name,
                description: newProduct.description,
                price: newProduct.price,
                stock: newProduct.stock,
                category: newProduct.category,
                image: newProduct.image || null
            };

            await axios.post(API_CONFIG.ENDPOINTS.PRODUCTS, productData);
            setShowAddProduct(false);
            setNewProduct({
                name: '',
                description: '',
                price: '',
                stock: '',
                category: '',
                image: ''
            });
            fetchSellerData();
        } catch (error) {
            console.error('Error adding product:', error);
        }
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setNewProduct({
            name: product.name,
            description: product.description,
            price: product.price,
            stock: product.stock,
            category: product.category,
            image: product.image || ''
        });
        setShowAddProduct(true);
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        try {
            const productData = {
                name: newProduct.name,
                description: newProduct.description,
                price: newProduct.price,
                stock: newProduct.stock,
                category: newProduct.category,
                image: newProduct.image || null
            };

            await axios.patch(`${API_CONFIG.ENDPOINTS.PRODUCTS}${editingProduct.id}/`, productData);
            setShowAddProduct(false);
            setEditingProduct(null);
            setNewProduct({
                name: '',
                description: '',
                price: '',
                stock: '',
                category: '',
                image: ''
            });
            fetchSellerData();
        } catch (error) {
            console.error('Error updating product:', error);
        }
    };

    if (loading) {
        return <div className="seller-loading">Loading seller dashboard...</div>;
    }

    const renderDashboardContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <>
                        <div className="seller-header">
                            <h1>🏪 Seller Dashboard</h1>
                            <p>Welcome back, {user?.username}!</p>
                            <button
                                className="add-product-btn"
                                onClick={() => setShowAddProduct(true)}
                            >
                                + Add Product
                            </button>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">📦</div>
                                <div className="stat-info">
                                    <h3>{stats.totalProducts}</h3>
                                    <p>My Products</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">🛒</div>
                                <div className="stat-info">
                                    <h3>{stats.totalSales}</h3>
                                    <p>Total Sales</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">💰</div>
                                <div className="stat-info">
                                    <h3>₹{stats.totalRevenue}</h3>
                                    <p>Total Revenue</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">⏳</div>
                                <div className="stat-info">
                                    <h3>{stats.pendingOrders}</h3>
                                    <p>Pending Orders</p>
                                </div>
                            </div>
                        </div>

                        <div className="seller-sections">
                            <div className="seller-section">
                                <h2>My Products</h2>
                                <div className="products-grid">
                                    {products.map(product => (
                                        <div key={product.id} className="product-card">
                                            <img src={product.image || '/placeholder.jpg'} alt={product.name} />
                                            <div className="product-info">
                                                <h3>{product.name}</h3>
                                                <p>₹{product.price}</p>
                                                <p>Stock: {product.stock}</p>
                                                <div className="product-actions">
                                                <button className="edit-btn" onClick={() => handleEditProduct(product)}>Edit</button>
                                                <button className="delete-btn">Delete</button>
                                            </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="seller-section">
                                <h2>Recent Orders</h2>
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Order ID</th>
                                                <th>Customer</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.slice(0, 5).map(order => (
                                                <tr key={order.id}>
                                                    <td>#{order.id}</td>
                                                    <td>{order.user?.username || 'N/A'}</td>
                                                    <td>₹{order.total_price}</td>
                                                    <td>
                                                        <span className={`status ${order.status}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </>
                );

            case 'my-products':
                return (
                    <div className="seller-section">
                        <h1>📦 My Products</h1>
                        <button
                            className="add-product-btn"
                            onClick={() => setShowAddProduct(true)}
                        >
                            + Add Product
                        </button>
                        <div className="products-grid">
                            {products.map(product => (
                                <div key={product.id} className="product-card">
                                    <img src={product.image || '/placeholder.jpg'} alt={product.name} />
                                    <div className="product-info">
                                        <h3>{product.name}</h3>
                                        <p>₹{product.price}</p>
                                        <p>Stock: {product.stock}</p>
                                        <div className="product-actions">
                                        <button className="edit-btn" onClick={() => handleEditProduct(product)}>Edit</button>
                                        <button className="delete-btn">Delete</button>
                                    </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'my-orders':
                return (
                    <div className="seller-section">
                        <h1>📋 My Orders</h1>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>
                                            <td>{order.user?.username || 'N/A'}</td>
                                            <td>₹{order.total_price}</td>
                                            <td>
                                                <span className={`status ${order.status}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 'inventory':
                return (
                    <div className="seller-section">
                        <h1>📊 Inventory Management</h1>
                        <p>Manage your product inventory and stock levels.</p>
                        {/* Add inventory management content here */}
                    </div>
                );

            case 'analytics':
                return (
                    <div className="seller-section">
                        <h1>📈 Sales Analytics</h1>
                        <p>View detailed analytics about your sales performance.</p>
                        {/* Add analytics content here */}
                    </div>
                );

            default:
                return (
                    <div className="seller-section">
                        <h1>Section Coming Soon</h1>
                        <p>This section is under development.</p>
                    </div>
                );
        }
    };

    const tabs = [
        { key: 'dashboard', label: 'Dashboard', icon: '📊' },
        { key: 'my-products', label: 'My Products', icon: '📦' },
        { key: 'my-orders', label: 'My Orders', icon: '📋' },
        { key: 'inventory', label: 'Inventory', icon: '📊' },
        { key: 'analytics', label: 'Analytics', icon: '📈' }
    ];

    return (
        <div className="seller-dashboard">
            <Navigation />
            <div className="seller-content">
                <div className="seller-header-actions">
                    <button 
                        className="profile-button"
                        onClick={() => setShowProfilePopup(true)}
                        aria-label="Profile"
                    >
                        <span className="profile-avatar">{user?.first_name?.charAt(0) || 'U'}</span>
                        <span className="profile-name">{user?.first_name || user?.username}</span>
                    </button>
                </div>
                <div className="seller-tab-navigation">
                    {tabs.map(tab => (
                        <button
                            key={tab.key}
                            className={`tab-button ${activeTab === tab.key ? 'active' : ''}`}
                            onClick={() => handleTabClick(tab.key)}
                        >
                            <span className="tab-icon">{tab.icon}</span>
                            <span className="tab-label">{tab.label}</span>
                        </button>
                    ))}
                </div>
                {renderDashboardContent()}
            </div>
            
            <ProfilePopup 
                isOpen={showProfilePopup}
                onClose={() => setShowProfilePopup(false)}
            />

            {showAddProduct && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                            <button onClick={() => {
                                setShowAddProduct(false);
                                setEditingProduct(null);
                                setNewProduct({
                                    name: '',
                                    description: '',
                                    price: '',
                                    stock: '',
                                    category: '',
                                    image: ''
                                });
                            }}>×</button>
                        </div>
                        <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct}>
                            <input
                                type="text"
                                placeholder="Product Name"
                                value={newProduct.name}
                                onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                                required
                            />
                            <textarea
                                placeholder="Description"
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Price"
                                value={newProduct.price}
                                onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Stock"
                                value={newProduct.stock}
                                onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Category"
                                value={newProduct.category}
                                onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                                required
                            />
                            <input
                                type="url"
                                placeholder="Image URL (optional)"
                                value={newProduct.image}
                                onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                            />
                            <div className="modal-actions">
                                <button type="button" onClick={() => {
                                    setShowAddProduct(false);
                                    setEditingProduct(null);
                                    setNewProduct({
                                        name: '',
                                        description: '',
                                        price: '',
                                        stock: '',
                                        category: '',
                                        image: ''
                                    });
                                }}>Cancel</button>
                                <button type="submit">{editingProduct ? 'Update Product' : 'Add Product'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SellerDashboard;