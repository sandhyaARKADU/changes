import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RoleSwitcher from './RoleSwitcher';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './Navigation.css';

const Navigation = () => {
    const { user, logout, isAuthenticated, role } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');
    const [cartCount, setCartCount] = useState(0);
    const [wishlistCount, setWishlistCount] = useState(0);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [categories, setCategories] = useState([]);
    
    const userMenuRef = useRef(null);

    useEffect(() => {
        if (isAuthenticated) {
            fetchCartCount();
            fetchWishlistCount();
        }
        fetchCategories();
    }, [isAuthenticated]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setShowUserMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchCartCount = async () => {
        try {
            const response = await axios.get(API_CONFIG.ENDPOINTS.CART);
            setCartCount(response.data.total_items || 0);
        } catch (error) {
            console.error('Error fetching cart count:', error);
        }
    };

    const fetchWishlistCount = async () => {
        try {
            const response = await axios.get(API_CONFIG.ENDPOINTS.WISHLIST);
            setWishlistCount(response.data.products?.length || 0);
        } catch (error) {
            console.error('Error fetching wishlist count:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCT_CATEGORIES);
            setCategories(response.data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
            setShowUserMenu(false);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const getUserDisplayName = () => {
        if (!user) return '';
        return user.first_name || user.username || 'User';
    };

    return (
        <nav className="navigation">
            {/* Top Bar */}
            <div className="nav-top-bar">
                <div className="container">
                    <div className="nav-top-content">
                        <div className="nav-top-left">
                            <span>Free shipping on orders over $50!</span>
                        </div>
                        <div className="nav-top-right">
                            {isAuthenticated ? (
                                <RoleSwitcher />
                            ) : (
                                <div className="auth-links">
                                    <Link to="/login">Login</Link>
                                    <span>|</span>
                                    <Link to="/register">Register</Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Navigation */}
            <div className="nav-main">
                <div className="container">
                    <div className="nav-content">
                        {/* Logo */}
                        <Link to="/" className="nav-logo">
                            <h2>E-Store</h2>
                        </Link>

                        {/* Search Bar */}
                        <form className="nav-search" onSubmit={handleSearch}>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                            <button type="submit" className="search-btn">
                                🔍
                            </button>
                        </form>

                        {/* Navigation Actions */}
                        <div className="nav-actions">
                            {isAuthenticated && (
                                <>
                                    {/* Wishlist */}
                                    <Link to="/wishlist" className="nav-item">
                                        ♥
                                        {wishlistCount > 0 && (
                                            <span className="badge">{wishlistCount}</span>
                                        )}
                                    </Link>

                                    {/* Cart */}
                                    <Link to="/cart" className="nav-item">
                                        🛒
                                        {cartCount > 0 && (
                                            <span className="badge">{cartCount}</span>
                                        )}
                                    </Link>
                                    
                                    {/* Role-specific links */}
                                    {role === 'seller' && (
                                        <Link to="/dashboard" className="nav-item seller-link">
                                            🏪 Seller
                                        </Link>
                                    )}
                                    
                                    {role === 'admin' && (
                                        <Link to="/dashboard" className="nav-item admin-link">
                                            👑 Admin
                                        </Link>
                                    )}

                                    {/* User Menu */}
                                    <div className="user-menu-container" ref={userMenuRef}>
                                        <button
                                            className="user-menu-btn"
                                            onClick={() => setShowUserMenu(!showUserMenu)}
                                        >
                                            👤
                                        </button>

                                        {showUserMenu && (
                                            <div className="user-menu-dropdown">
                                                <div className="user-info">
                                                    <p className="user-name">{getUserDisplayName()}</p>
                                                    <p className="user-role">{role?.replace('_', ' ')}</p>
                                                </div>
                                                <hr />
                                                <Link to="/profile" onClick={() => setShowUserMenu(false)}>
                                                    👤 Profile
                                                </Link>
                                                <button
                                                    className="logout-btn"
                                                    onClick={handleLogout}
                                                >
                                                    🚪 Logout
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Mobile Menu Toggle */}
                            <button
                                className="mobile-menu-toggle"
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                            >
                                ☰
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Navigation */}
            <div className="nav-categories">
                <div className="container">
                    <div className="category-list">
                        <Link
                            to="/products"
                            className={location.pathname === '/products' ? 'active' : ''}
                        >
                            All Products
                        </Link>
                        {categories.slice(0, 6).map((category, index) => (
                            <Link
                                key={index}
                                to={`/products?category=${category}`}
                                className={location.search.includes(`category=${category}`) ? 'active' : ''}
                            >
                                {category}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {showMobileMenu && (
                <div className="mobile-menu">
                    <div className="mobile-menu-content">
                        <div className="mobile-search">
                            <form onSubmit={handleSearch}>
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button type="submit">🔍</button>
                            </form>
                        </div>
                        
                        <div className="mobile-nav-links">
                            <Link to="/" onClick={() => setShowMobileMenu(false)}>
                                Home
                            </Link>
                            <Link to="/products" onClick={() => setShowMobileMenu(false)}>
                                Products
                            </Link>
                            {isAuthenticated && (
                                <>
                                    <Link to="/dashboard" onClick={() => setShowMobileMenu(false)}>
                                        Dashboard
                                    </Link>
                                    <Link to="/wishlist" onClick={() => setShowMobileMenu(false)}>
                                        Wishlist ({wishlistCount})
                                    </Link>
                                    <Link to="/cart" onClick={() => setShowMobileMenu(false)}>
                                        Cart ({cartCount})
                                    </Link>
                                    <Link to="/profile" onClick={() => setShowMobileMenu(false)}>
                                        Profile
                                    </Link>
                                    <button
                                        className="mobile-logout-btn"
                                        onClick={() => {
                                            handleLogout();
                                            setShowMobileMenu(false);
                                        }}
                                    >
                                        Logout
                                    </button>
                                </>
                            )}
                        </div>
                        
                        {!isAuthenticated && (
                            <div className="mobile-auth">
                                <Link to="/login" onClick={() => setShowMobileMenu(false)}>
                                    Login
                                </Link>
                                <Link to="/register" onClick={() => setShowMobileMenu(false)}>
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navigation;