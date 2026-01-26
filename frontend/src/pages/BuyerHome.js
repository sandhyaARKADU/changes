import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './BuyerHome.css';

function BuyerHome({ recentlyViewed }) {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFeaturedProducts();
        fetchCategories();
    }, []);

    const fetchFeaturedProducts = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.PRODUCTS}?limit=8`);
            setFeaturedProducts(response.data.results || response.data);
        } catch (error) {
            console.error('Error fetching featured products:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCT_CATEGORIES);
            setCategories(response.data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="buyer-home-loading">Loading your shopping experience...</div>;
    }

    return (
        <div className="buyer-home">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1>Welcome to Your Shopping Paradise! 🛍️</h1>
                    <p>Discover amazing products, great deals, and everything you need</p>
                    <Link to="/products" className="cta-button">
                        Start Shopping
                    </Link>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="quick-actions">
                <div className="action-grid">
                    <Link to="/products" className="action-card">
                        <div className="action-icon">🛍️</div>
                        <h3>Browse Products</h3>
                        <p>Explore our wide range of products</p>
                    </Link>
                    <Link to="/cart" className="action-card">
                        <div className="action-icon">🛒</div>
                        <h3>Your Cart</h3>
                        <p>View and manage your shopping cart</p>
                    </Link>
                    <Link to="/orders" className="action-card">
                        <div className="action-icon">📦</div>
                        <h3>Your Orders</h3>
                        <p>Track your order history</p>
                    </Link>
                    <Link to="/wishlist" className="action-card">
                        <div className="action-icon">❤️</div>
                        <h3>Wishlist</h3>
                        <p>Your saved favorite items</p>
                    </Link>
                </div>
            </section>

            {/* Featured Products */}
            <section className="featured-products">
                <h2>Featured Products</h2>
                <div className="products-grid">
                    {featuredProducts.map(product => (
                        <div key={product.id} className="product-card">
                            <Link to={`/products/${product.id}`}>
                                <img
                                    src={product.image || '/placeholder-product.jpg'}
                                    alt={product.name}
                                    className="product-image"
                                />
                                <div className="product-info">
                                    <h3>{product.name}</h3>
                                    <p className="product-price">${product.price}</p>
                                    {product.discount_price && (
                                        <p className="product-discount">${product.discount_price}</p>
                                    )}
                                </div>
                            </Link>
                            <div className="product-actions">
                                <Link to={`/products/${product.id}`} className="view-product-btn">
                                    View Product
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="view-all">
                    <Link to="/products" className="view-all-btn">
                        View All Products →
                    </Link>
                </div>
            </section>

            {/* Categories */}
            <section className="categories-section">
                <h2>Shop by Category</h2>
                <div className="categories-grid">
                    {categories.slice(0, 6).map((category, index) => (
                        <Link
                            key={index}
                            to={`/products?category=${category}`}
                            className="category-card"
                        >
                            <div className="category-icon">🏷️</div>
                            <h3>{category}</h3>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Recently Viewed */}
            {recentlyViewed && recentlyViewed.length > 0 && (
                <section className="recently-viewed">
                    <h2>Recently Viewed</h2>
                    <div className="recent-products">
                        {recentlyViewed.map(product => (
                            <Link key={product.id} to={`/products/${product.id}`} className="recent-product">
                                <img src={product.image || '/placeholder-product.jpg'} alt={product.name} />
                                <p>{product.name}</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

export default BuyerHome;