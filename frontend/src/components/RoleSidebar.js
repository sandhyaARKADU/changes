import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../contexts/DashboardContext';
import './RoleSidebar.css';

function RoleSidebar() {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { activeTab, setActiveTab } = useDashboard();
  // Use role from auth context, fallback to user.role, then 'buyer'
  // Normalize role name (delivery_boy -> delivery)
  let userRole = role || user?.role || 'buyer';
  if (userRole === 'delivery_boy') {
    userRole = 'delivery';
  }

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
    }
  };

  const getMenuItems = () => {
    const commonItems = [
      { path: '/dashboard', tab: 'dashboard', icon: '📊', label: 'Dashboard' }
    ];

    switch (userRole) {
      case 'admin':
        return [
          ...commonItems,
          { path: '/products', tab: 'products', icon: '📦', label: 'Products' },
          { path: '/categories', tab: 'categories', icon: '🏷️', label: 'Categories' },
          { path: '/customers', tab: 'customers', icon: '👥', label: 'Customers' },
          { path: '/orders', tab: 'orders', icon: '📋', label: 'Orders' },
          { path: '/coupons', tab: 'coupons', icon: '🎫', label: 'Coupons' },
          { path: '/staff', tab: 'staff', icon: '👨‍💼', label: 'Staff' }
        ];

      case 'seller':
        return [
          ...commonItems,
          { path: '/my-products', tab: 'my-products', icon: '📦', label: 'My Products' },
          { path: '/my-orders', tab: 'my-orders', icon: '📋', label: 'My Orders' },
          { path: '/inventory', tab: 'inventory', icon: '📊', label: 'Inventory' },
          { path: '/analytics', tab: 'analytics', icon: '📈', label: 'Analytics' }
        ];

      case 'delivery':
        return [
          ...commonItems,
          { path: '/deliveries', tab: 'deliveries', icon: '🚚', label: 'Deliveries' },
          { path: '/route-map', tab: 'route-map', icon: '🗺️', label: 'Route Map' },
          { path: '/earnings', tab: 'earnings', icon: '💰', label: 'Earnings' }
        ];

      default: // buyer
        return [
          ...commonItems,
          { path: '/products', tab: 'products', icon: '🛍️', label: 'Shop' },
          { path: '/orders', tab: 'orders', icon: '📦', label: 'My Orders' },
          { path: '/wishlist', tab: 'wishlist', icon: '❤️', label: 'Wishlist' },
          { path: '/cart', tab: 'cart', icon: '🛒', label: 'Cart' }
        ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="role-sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🛒</span>
          <span className="logo-text">Zorvex</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          // Check if current route matches or if we're on dashboard with matching tab
          const isActive = location.pathname === item.path ||
            (location.pathname === '/dashboard' && item.tab === activeTab);

          const handleClick = (e) => {
            e.preventDefault();

            // If we have a tab and we're on dashboard or navigating to dashboard, handle tab switching
            if (item.tab) {
              // If not on dashboard, navigate there first
              if (location.pathname !== '/dashboard') {
                navigate('/dashboard');
              }
              // Set the active tab
              setActiveTab(item.tab);
            } else {
              // For non-tab items, navigate normally
              navigate(item.path);
            }
          };

          return (
            <div
              key={item.path}
              onClick={handleClick}
              className={`nav-item ${isActive ? 'active' : ''}`}
              style={{ cursor: 'pointer' }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClick(e);
                }
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </div>
          );
        })}
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">👤</div>
          <div className="user-details">
            <p className="user-name">{user?.username || user?.first_name || 'User'}</p>
            <p className="user-role">{userRole.replace('_', ' ').toUpperCase()}</p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="logout-btn"
          title="Logout"
        >
          <span className="logout-icon">🚪</span>
          <span className="logout-label">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default RoleSidebar;