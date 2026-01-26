import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './MeeshoHeader.css';

const MeeshoHeader = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="meesho-header">
      {/* Top Bar */}
      <div className="header-top">
        <div className="container">
          <div className="top-content">
            <div className="top-left">
              <span>Try the all-new Meesho app</span>
            </div>
            <div className="top-right">
              <Link to="/download">Download App</Link>
              <span>|</span>
              <Link to="/become-supplier">Become a Supplier</Link>
              <span>|</span>
              <Link to="/newsroom">Newsroom</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="header-main">
        <div className="container">
          <div className="main-content">
            {/* Logo */}
            <Link to="/" className="logo">
              <img src="/logo-meesho.png" alt="Meesho" />
            </Link>

            {/* Search Bar */}
            <form className="search-container" onSubmit={handleSearch}>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Try Saree, Kurti or Search by Product Code"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="header-actions">
              {/* Mobile App Download */}
              <div className="mobile-app">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M17 2H7C5.9 2 5 2.9 5 4V20C5 21.1 5.9 22 7 22H17C18.1 22 19 21.1 19 20V4C19 2.9 18.1 2 17 2Z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <span>Download App</span>
              </div>

              {/* Become Supplier */}
              <Link to="/supplier" className="supplier-link">
                Become a Supplier
              </Link>

              {/* Profile & Cart */}
              <div className="user-actions">
                {isAuthenticated ? (
                  <div className="user-menu" onClick={() => setShowUserMenu(!showUserMenu)}>
                    <div className="profile-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>Profile</span>
                    </div>
                    {showUserMenu && (
                      <div className="dropdown-menu">
                        <Link to="/profile">My Profile</Link>
                        <Link to="/orders">My Orders</Link>
                        <Link to="/wishlist">Wishlist</Link>
                        <button onClick={async () => { await logout(); navigate('/login'); }}>Logout</button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/login" className="login-btn">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <span>Profile</span>
                  </Link>
                )}

                <Link to="/cart" className="cart-link">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V17C17 18.1 16.1 19 15 19H9C7.9 19 7 18.1 7 17V13" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span>Cart</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Navigation */}
      <div className="categories-nav">
        <div className="container">
          <nav className="categories-list">
            <Link to="/category/women-ethnic" className="category-link">Women Ethnic</Link>
            <Link to="/category/women-western" className="category-link">Women Western</Link>
            <Link to="/category/men" className="category-link">Men</Link>
            <Link to="/category/kids" className="category-link">Kids</Link>
            <Link to="/category/home-kitchen" className="category-link">Home & Kitchen</Link>
            <Link to="/category/beauty-health" className="category-link">Beauty & Health</Link>
            <Link to="/category/jewellery-accessories" className="category-link">Jewellery & Accessories</Link>
            <Link to="/category/bags-footwear" className="category-link">Bags & Footwear</Link>
            <Link to="/category/electronics" className="category-link">Electronics</Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default MeeshoHeader;