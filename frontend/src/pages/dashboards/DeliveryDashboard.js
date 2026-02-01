import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import Navigation from '../../components/Navigation';
import ProfilePopup from '../../components/ProfilePopup';
import { useAuth } from '../../hooks/useAuth';
import './DeliveryDashboard.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

function DeliveryDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const { user } = useAuth();

  // Set active tab based on current route
  useEffect(() => {
    const pathToTabMap = {
      '/deliveries': 'deliveries',
      '/route-map': 'route-map',
      '/earnings': 'earnings'
    };

    const currentTab = pathToTabMap[location.pathname] || 'dashboard';
    if (activeTab !== currentTab) {
      setActiveTab(currentTab);
    }
  }, [location.pathname, activeTab]);

  // Handle tab clicks with navigation
  const handleTabClick = (tabKey) => {
    const tabToPathMap = {
      'deliveries': '/deliveries',
      'route-map': '/route-map',
      'earnings': '/earnings'
    };

    const path = tabToPathMap[tabKey];
    if (path && location.pathname !== path) {
      navigate(path);
    } else {
      setActiveTab(tabKey);
    }
  };
  const [stats] = useState({
    assignedDeliveries: 15,
    completedToday: 8,
    pendingDeliveries: 7,
    totalEarnings: 450.25,
    weeklyDeliveries: 45,
    rating: 4.8
  });

  const [deliveries] = useState([
    { id: '#D001', customer: 'John Doe', address: '123 Main St', status: 'in_transit', amount: 25.50 },
    { id: '#D002', customer: 'Jane Smith', address: '456 Oak Ave', status: 'pending', amount: 18.75 },
    { id: '#D003', customer: 'Bob Johnson', address: '789 Pine Rd', status: 'delivered', amount: 32.00 }
  ]);

  const earningsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Daily Earnings ($)',
      data: [45, 52, 38, 65, 48, 72, 58],
      backgroundColor: 'rgba(241, 196, 15, 0.8)',
      borderColor: '#f1c40f',
      borderWidth: 2
    }]
  };

  const deliveryTrend = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      label: 'Deliveries Completed',
      data: [42, 38, 45, 48],
      borderColor: '#27ae60',
      backgroundColor: 'rgba(39, 174, 96, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#ecf0f1',
          font: {
            size: 12,
            weight: '500'
          }
        }
      }
    },
    scales: {
      x: {
        type: 'category',
        display: true,
        title: {
          display: true,
          text: 'Days',
          color: '#ecf0f1',
          font: {
            size: 14,
            weight: '600'
          }
        },
        ticks: {
          color: '#bdc3c7',
          font: {
            size: 12
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      y: {
        type: 'linear',
        display: true,
        title: {
          display: true,
          text: 'Earnings ($)',
          color: '#ecf0f1',
          font: {
            size: 14,
            weight: '600'
          }
        },
        ticks: {
          color: '#bdc3c7',
          font: {
            size: 12
          },
          callback: function(value) {
            return '$' + value;
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    }
  };

  const tabs = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'deliveries', label: 'My Deliveries', icon: '🚚' },
    { key: 'route-map', label: 'Route Map', icon: '🗺️' },
    { key: 'earnings', label: 'Earnings', icon: '💰' }
  ];

  const renderDashboardContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            <div className="dashboard-header">
              <h1>Delivery Dashboard</h1>
              <div className="header-actions">
                <button className="btn-primary">Start Route</button>
                <button className="btn-secondary">View Map</button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="delivery-stats-grid">
              <div className="stat-card yellow">
                <div className="stat-icon">🚚</div>
                <div className="stat-content">
                  <h3>Assigned Deliveries</h3>
                  <p className="stat-value">{stats.assignedDeliveries}</p>
                  <span className="stat-change positive">+3 new</span>
                </div>
              </div>

              <div className="stat-card green">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Completed Today</h3>
                  <p className="stat-value">{stats.completedToday}</p>
                  <span className="stat-change positive">+2 from yesterday</span>
                </div>
              </div>

              <div className="stat-card red">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending Deliveries</h3>
                  <p className="stat-value">{stats.pendingDeliveries}</p>
                  <span className="stat-change neutral">7 remaining</span>
                </div>
              </div>

              <div className="stat-card blue">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <h3>Total Earnings</h3>
                  <p className="stat-value">${stats.totalEarnings}</p>
                  <span className="stat-change positive">+12.5%</span>
                </div>
              </div>
            </div>

            {/* Performance Cards */}
            <div className="performance-grid">
              <div className="performance-card">
                <div className="performance-icon">📊</div>
                <div className="performance-content">
                  <h4>Weekly Deliveries</h4>
                  <p className="performance-value">{stats.weeklyDeliveries}</p>
                </div>
              </div>

              <div className="performance-card">
                <div className="performance-icon">⭐</div>
                <div className="performance-content">
                  <h4>Customer Rating</h4>
                  <p className="performance-value">{stats.rating}/5.0</p>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="delivery-content-grid">
              <div className="chart-section">
                <div className="chart-card">
                  <h3>Daily Earnings</h3>
                  <div className="chart-container">
                    <Bar key="earnings-chart" data={earningsData} options={chartOptions} />
                  </div>
                </div>
              </div>

              <div className="chart-section">
                <div className="chart-card">
                  <h3>Delivery Trend</h3>
                  <div className="chart-container">
                    <Line key="delivery-trend-chart" data={deliveryTrend} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Deliveries */}
            <div className="deliveries-section">
              <div className="section-header">
                <h3>Active Deliveries</h3>
                <button className="refresh-btn">🔄 Refresh</button>
              </div>
              <div className="deliveries-grid">
                {deliveries.map((delivery) => (
                  <div key={delivery.id} className="delivery-card">
                    <div className="delivery-header">
                      <span className="delivery-id">{delivery.id}</span>
                      <span className={`delivery-status ${delivery.status}`}>
                        {delivery.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="delivery-info">
                      <h4>{delivery.customer}</h4>
                      <p className="delivery-address">{delivery.address}</p>
                      <p className="delivery-amount">Delivery Fee: ${delivery.amount}</p>
                    </div>
                    <div className="delivery-actions">
                      <button className="action-btn primary">Navigate</button>
                      <button className="action-btn secondary">Call</button>
                      <button className="action-btn tertiary">Update Status</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="delivery-actions">
              <button className="action-btn primary">🗺️ View Route Map</button>
              <button className="action-btn secondary">📱 Contact Support</button>
              <button className="action-btn tertiary">📊 View Earnings</button>
              <button className="action-btn quaternary">⚙️ Settings</button>
            </div>
          </>
        );

      case 'deliveries':
        return (
          <div className="deliveries-section">
            <h1>🚚 My Deliveries</h1>
            <div className="deliveries-grid">
              {deliveries.map((delivery) => (
                <div key={delivery.id} className="delivery-card">
                  <div className="delivery-header">
                    <span className="delivery-id">{delivery.id}</span>
                    <span className={`delivery-status ${delivery.status}`}>
                      {delivery.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="delivery-info">
                    <h4>{delivery.customer}</h4>
                    <p className="delivery-address">{delivery.address}</p>
                    <p className="delivery-amount">Delivery Fee: ${delivery.amount}</p>
                  </div>
                  <div className="delivery-actions">
                    <button className="action-btn primary">Navigate</button>
                    <button className="action-btn secondary">Call</button>
                    <button className="action-btn tertiary">Update Status</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'route-map':
        return (
          <div className="route-map-section">
            <h1>🗺️ Route Map</h1>
            <div className="map-placeholder">
              <div className="map-content">
                <div className="map-icon">🗺️</div>
                <h3>Interactive Route Map</h3>
                <p>View optimized delivery routes and track your current location</p>
                <div className="map-features">
                  <div className="feature">
                    <span className="feature-icon">📍</span>
                    <span>Real-time GPS tracking</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">🛣️</span>
                    <span>Optimized route planning</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">⏱️</span>
                    <span>ETA calculations</span>
                  </div>
                  <div className="feature">
                    <span className="feature-icon">🚦</span>
                    <span>Traffic-aware routing</span>
                  </div>
                </div>
                <button className="btn-primary map-btn">Open Full Map</button>
              </div>
            </div>
          </div>
        );

      case 'earnings':
        return (
          <div className="earnings-section">
            <h1>💰 My Earnings</h1>
            <div className="earnings-summary">
              <div className="earnings-card">
                <h3>Today's Earnings</h3>
                <p className="earnings-amount">${stats.totalEarnings}</p>
              </div>
              <div className="earnings-card">
                <h3>This Week</h3>
                <p className="earnings-amount">$285.50</p>
              </div>
              <div className="earnings-card">
                <h3>This Month</h3>
                <p className="earnings-amount">$1,245.75</p>
              </div>
            </div>
            <div className="chart-container">
              <Bar key="earnings-chart-2" data={earningsData} options={chartOptions} />
            </div>
            <div className="earnings-breakdown">
              <h3>Earnings Breakdown</h3>
              <div className="breakdown-items">
                <div className="breakdown-item">
                  <span>Delivery Fees</span>
                  <span>$185.50</span>
                </div>
                <div className="breakdown-item">
                  <span>Tips</span>
                  <span>$45.25</span>
                </div>
                <div className="breakdown-item">
                  <span>Bonuses</span>
                  <span>$25.00</span>
                </div>
                <div className="breakdown-item total">
                  <span>Total</span>
                  <span>$255.75</span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="delivery-section">
            <h1>Section Coming Soon</h1>
            <p>This section is under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="delivery-dashboard">
      <Navigation />
      <div className="delivery-content">
        <div className="delivery-header-actions">
          <button 
            className="profile-button"
            onClick={() => setShowProfilePopup(true)}
            aria-label="Profile"
          >
            <span className="profile-avatar">{user?.first_name?.charAt(0) || 'U'}</span>
            <span className="profile-name">{user?.first_name || user?.username}</span>
          </button>
        </div>
        <div className="delivery-tab-navigation">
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
    </div>
  );
}

export default DeliveryDashboard;