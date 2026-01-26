import React, { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../contexts/DashboardContext';
import { useLocation } from 'react-router-dom';
import AdminDashboard from './dashboards/AdminDashboard';
import SellerDashboard from './dashboards/SellerDashboard';
import BuyerDashboard from './dashboards/BuyerDashboard';
import DeliveryDashboard from './dashboards/DeliveryDashboard';
import './RoleDashboard.css';

function RoleDashboard() {
  const { user, role } = useAuth();
  const { activeTab, setActiveTab } = useDashboard();
  const location = useLocation();
  
  // Use role from auth context, fallback to user.role, then 'buyer'
  // Normalize role names (delivery_boy -> delivery)
  let userRole = role || user?.role || 'buyer';
  if (userRole === 'delivery_boy') {
    userRole = 'delivery';
  }

  // Set default tab if on dashboard
  useEffect(() => {
    if (location.pathname === '/dashboard' && !activeTab) {
      setActiveTab('dashboard');
    }
  }, [location.pathname, activeTab, setActiveTab]);

  const renderDashboard = () => {
    switch (userRole) {
      case 'admin':
        return <AdminDashboard />;
      case 'seller':
        return <SellerDashboard />;
      case 'delivery':
        return <DeliveryDashboard />;
      case 'buyer':
      default:
        return <BuyerDashboard />;
    }
  };

  return (
    <div className="role-dashboard">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <div className="user-role-badge">
          <span className={`role-badge ${userRole}`}>
            {userRole.replace('_', ' ').toUpperCase()}
          </span>
        </div>
      </div>
      {renderDashboard()}
    </div>
  );
}

export default RoleDashboard;