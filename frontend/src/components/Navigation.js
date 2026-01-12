import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Navigation.css';

function Navigation({ cartItems, cartCount, getCartTotal, wishlist = [] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🛍️</span>
          EcommercePro
        </Link>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              to="/products" 
              className={`nav-link ${isActive('/products') ? 'active' : ''}`}
            >
              Products
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              to="/cart" 
              className={`nav-link cart-link ${isActive('/cart') ? 'active' : ''}`}
            >
              <span className="cart-icon">🛒</span>
              Cart ({cartCount})
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              to="/wishlist" 
              className={`nav-link ${isActive('/wishlist') ? 'active' : ''}`}
              title="Wishlist"
            >
              <span className="wishlist-icon">♥</span>
              Wishlist ({wishlist.length})
            </Link>
          </li>
          {isAuthenticated ? (
            <li className="nav-item user-menu-container">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="user-menu-trigger"
              >
                <span className="user-avatar">👤</span>
                {user?.username || 'User'}
                <span className="dropdown-arrow">▼</span>
              </button>
              {showUserMenu && (
                <div className="user-dropdown-menu">
                  <Link to="/dashboard" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    📊 Dashboard
                  </Link>
                  <Link to="/orders" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    📦 My Orders
                  </Link>
                  <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    ⚙️ Profile Settings
                  </Link>
                  <hr className="dropdown-separator" />
                  <button onClick={handleLogout} className="dropdown-item logout-btn">
                    🚪 Logout
                  </button>
                </div>
              )}
            </li>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>
                  🔑 Login
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className={`nav-link cta-link ${isActive('/register') ? 'active' : ''}`}>
                  ✨ Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
      
      {/* Cart Dropdown Preview */}
      {cartItems.length > 0 && (
        <div className="cart-dropdown">
          <div className="cart-dropdown-header">
            <h4>Cart Items ({cartItems.length})</h4>
            <span className="cart-total">Total: ${getCartTotal.toFixed(2)}</span>
          </div>
          <div className="cart-dropdown-items">
            {cartItems.slice(0, 3).map((item, index) => (
              <div key={item.id || index} className="cart-dropdown-item">
                <img
                  src={item.image || '/placeholder.jpg'}
                  alt={item.name}
                  className="dropdown-item-image"
                />
                <div className="dropdown-item-details">
                  <h5 className="dropdown-item-name">{item.name}</h5>
                  <p className="dropdown-item-price">${item.price} x {item.quantity}</p>
                </div>
              </div>
            ))}
            {cartItems.length > 3 && (
              <div className="cart-dropdown-more">
                +{cartItems.length - 3} more items
              </div>
            )}
          </div>
          <div className="cart-dropdown-actions">
            <Link to="/cart" className="view-cart-btn">View Cart</Link>
            <Link to="/checkout" className="checkout-btn">Checkout</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navigation;