import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Import chart components
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Configuration constants
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

// Custom hook for API calls with retry logic
const useApiCall = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const executeWithRetry = useCallback(async (apiCall, retries = RETRY_ATTEMPTS) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiCall();
      setData(result.data);
      return result;
    } catch (err) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        return executeWithRetry(apiCall, retries - 1);
      }
      setError(err.response?.data?.detail || err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, executeWithRetry, setData };
};

// Custom hook for dashboard data
const useDashboardData = () => {
  const [stats, setStats] = useState({
    products: {},
    orders: {},
    users: {},
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  const { executeWithRetry } = useApiCall();

  const fetchDashboardData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication required');
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [
        productsStats,
        ordersStats,
        usersStats,
        recentOrdersData,
        topProductsData,
      ] = await Promise.all([
        executeWithRetry(() => axios.get(`${API_BASE_URL}/products/dashboard_stats/`, { headers })),
        executeWithRetry(() => axios.get(`${API_BASE_URL}/orders/dashboard_stats/`, { headers })),
        executeWithRetry(() => axios.get(`${API_BASE_URL}/users/dashboard_stats/`, { headers })),
        executeWithRetry(() => axios.get(`${API_BASE_URL}/orders/recent_orders/`, { headers })),
        executeWithRetry(() => axios.get(`${API_BASE_URL}/products/?ordering=-sales&limit=5`, { headers })),
      ]);

      setStats({
        products: productsStats.data,
        orders: ordersStats.data,
        users: usersStats.data,
      });
      setRecentOrders(recentOrdersData.data);
      setTopProducts(topProductsData.data.results || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      throw error;
    }
  }, [executeWithRetry]);

  return {
    stats,
    recentOrders,
    topProducts,
    fetchDashboardData,
  };
};

// Reusable Components
const StatCard = React.memo(({ title, value, change, icon, isLoading }) => (
  <div className="stat-card" role="article" aria-label={`${title} statistics`}>
    <h4>{title}</h4>
    {isLoading ? (
      <div className="loading-placeholder" aria-label="Loading data">
        <div className="skeleton"></div>
      </div>
    ) : (
      <p>{typeof value === 'number' ? `$${value.toFixed(2)}` : value}</p>
    )}
    {change && (
      <span 
        className={`stat-change ${change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'}`}
        aria-label={`Change: ${change}%`}
      >
        {change > 0 ? '+' : ''}{change}%
      </span>
    )}
  </div>
));

const ChartContainer = React.memo(({ title, children, isLoading }) => (
  <div className="chart-container" role="region" aria-label={title}>
    <h3>{title}</h3>
    {isLoading ? (
      <div className="chart-loading" aria-label="Loading chart">
        <div className="loading-placeholder">
          <div className="skeleton chart-skeleton"></div>
        </div>
      </div>
    ) : (
      children
    )}
  </div>
));

const DataTable = React.memo(({ title, data, columns, isLoading }) => (
  <div className="data-table-container" role="region" aria-label={title}>
    <h3>{title}</h3>
    {isLoading ? (
      <div className="table-loading" aria-label="Loading table data">
        <div className="loading-placeholder">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton-row"></div>
          ))}
        </div>
      </div>
    ) : (
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.key} scope="col">{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map(column => (
                <td key={column.key}>
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
));

const LoadingSpinner = () => (
  <div className="dashboard-loading" role="status" aria-label="Loading dashboard">
    <div className="spinner"></div>
    <p>Loading Dashboard...</p>
  </div>
);

const ErrorMessage = ({ message, onRetry }) => (
  <div className="dashboard-error" role="alert">
    <h2>Error</h2>
    <p>{message}</p>
    {onRetry && (
      <button 
        className="retry-btn" 
        onClick={onRetry}
        aria-label="Retry loading dashboard"
      >
        Retry
      </button>
    )}
  </div>
);

// Chart Configuration
const getChartOptions = (type = 'line') => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top',
      labels: {
        usePointStyle: true,
        padding: 20,
      },
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: 'rgba(0,0,0,0.8)',
      titleColor: '#fff',
      bodyColor: '#fff',
      borderColor: '#667eea',
      borderWidth: 1,
    },
  },
  scales: type === 'doughnut' ? {} : {
    x: {
      grid: {
        display: false,
      },
    },
    y: {
      beginAtZero: true,
      grid: {
        color: 'rgba(0,0,0,0.1)',
      },
    },
  },
  interaction: {
    mode: 'nearest',
    axis: 'x',
    intersect: false,
  },
});

// Main Dashboard Component
const Dashboard = () => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const {
    stats,
    recentOrders,
    topProducts,
    fetchDashboardData,
  } = useDashboardData();

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshing(true);
      fetchDashboardData().finally(() => setRefreshing(false));
      setLastRefresh(new Date());
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchDashboardData();
        // Show profile modal after data loads
        setTimeout(() => setShowProfileModal(true), 1000);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      }
    };
    loadData();
  }, [fetchDashboardData]);

  // Memoized chart data for performance
  const revenueChartData = useMemo(() => ({
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Monthly Revenue',
        data: [1200, 1900, 3000, 5000, 2300, 3100, 4200, 3800, 6000, 5400, 7200, 8000], // Should come from API
        fill: true,
        backgroundColor: 'rgba(118, 75, 162, 0.2)',
        borderColor: '#764ba2',
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: '#764ba2',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  }), []);

  const topCategoriesChartData = useMemo(() => ({
    labels: stats.products.top_categories?.map(c => c.category) || [],
    datasets: [
      {
        label: 'Top Categories',
        data: stats.products.top_categories?.map(c => c.count) || [],
        backgroundColor: [
          '#667eea',
          '#764ba2',
          '#8E2DE2',
          '#4A00E0',
          '#3a6186',
        ],
        hoverBackgroundColor: [
          '#5a6fd8',
          '#6a4190',
          '#7e1dd1',
          '#3e00d1',
          '#345571',
        ],
        hoverOffset: 8,
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  }), [stats.products.top_categories]);

  const handleRetry = useCallback(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const formatCurrency = useCallback((amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  }, []);

  const formatDate = useCallback((dateString) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(dateString));
  }, []);

  // Show loading state
  if (refreshing && !stats.orders.total_revenue) {
    return <LoadingSpinner />;
  }

  return (
    <div className="dashboard-container">
      {/* Profile Welcome Modal */}
      {showProfileModal && (
        <div className="profile-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-header">
              <div className="profile-avatar-large">
                <span className="avatar-emoji">👤</span>
              </div>
              <button className="modal-close-btn" onClick={() => setShowProfileModal(false)}>×</button>
            </div>

            <div className="profile-modal-content">
              <h2>Welcome to Your Dashboard!</h2>
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <span className="info-label">Username:</span>
                  <span className="info-value">{user?.username || 'N/A'}</span>
                </div>
                <div className="profile-info-item">
                  <span className="info-label">Email:</span>
                  <span className="info-value">{user?.email || 'N/A'}</span>
                </div>
                <div className="profile-info-item">
                  <span className="info-label">Full Name:</span>
                  <span className="info-value">
                    {user?.first_name || ''} {user?.last_name || ''}
                    {(!user?.first_name && !user?.last_name) ? 'Not set' : ''}
                  </span>
                </div>
                <div className="profile-info-item">
                  <span className="info-label">Account Status:</span>
                  <span className="info-value status-active">Active</span>
                </div>
              </div>

              <div className="profile-stats">
                <div className="stat-item">
                  <span className="stat-number">{stats.products.total_products || 0}</span>
                  <span className="stat-label">Products Available</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{stats.orders.total_orders || 0}</span>
                  <span className="stat-label">Your Orders</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">{stats.users.total_users || 0}</span>
                  <span className="stat-label">Total Users</span>
                </div>
              </div>
            </div>

            <div className="profile-modal-actions">
              <button className="action-btn primary" onClick={() => setShowProfileModal(false)}>
                Start Shopping
              </button>
              <button className="action-btn secondary" onClick={() => setShowProfileModal(false)}>
                Explore Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <small>Last updated: {lastRefresh.toLocaleTimeString()}</small>
        </div>
        <div className="header-actions">
          <button 
            className="action-button secondary"
            onClick={handleRetry}
            disabled={refreshing}
            aria-label="Refresh dashboard data"
          >
            {refreshing ? 'Refreshing...' : '↻ Refresh'}
          </button>
          <Link to="/products/new" className="action-button primary" aria-label="Add new product">
            + Add Product
          </Link>
          <button className="action-button secondary" aria-label="Generate report">
            📊 Generate Report
          </button>
        </div>
      </header>

      <div className="stats-grid">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.orders.total_revenue)}
          change={5.2}
          icon="💰"
        />
        <StatCard
          title="Total Orders"
          value={stats.orders.total_orders}
          change={2.1}
          icon="🛒"
        />
        <StatCard
          title="Total Customers"
          value={stats.users.total_users}
          change={1.5}
          icon="👥"
        />
        <StatCard
          title="Total Products"
          value={stats.products.total_products}
          change={0}
          icon="📦"
        />
      </div>

      <div className="charts-grid">
        <ChartContainer title="Revenue Over Time">
          <Line 
            data={revenueChartData} 
            options={getChartOptions('line')} 
            aria-label="Revenue line chart"
          />
        </ChartContainer>
        <ChartContainer title="Top Categories">
          <Doughnut 
            data={topCategoriesChartData} 
            options={getChartOptions('doughnut')} 
            aria-label="Categories doughnut chart"
          />
        </ChartContainer>
      </div>

      <div className="data-grid">
        <DataTable
          title="Recent Orders"
          data={recentOrders}
          isLoading={!recentOrders.length}
          columns={[
            { key: 'id', label: 'Order ID', render: (value) => `#${value}` },
            { key: 'user', label: 'Customer', render: (value) => value?.username || 'Guest' },
            { key: 'total_amount', label: 'Total', render: (value) => formatCurrency(value) },
            { key: 'status', label: 'Status' },
            { key: 'created_at', label: 'Date', render: (value) => formatDate(value) },
            { 
              key: 'actions', 
              label: 'Actions',
              render: (_, row) => (
                <Link 
                  to={`/orders/${row.id}`} 
                  className="table-action-btn"
                  aria-label={`View order ${row.id}`}
                >
                  View
                </Link>
              )
            },
          ]}
        />
        
        <DataTable
          title="Top Selling Products"
          data={topProducts}
          isLoading={!topProducts.length}
          columns={[
            { key: 'name', label: 'Product' },
            { 
              key: 'image', 
              label: 'Image',
              render: (value, row) => (
                <img
                  src={value || '/placeholder.jpg'}
                  alt={row.name}
                  style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                  loading="lazy"
                />
              )
            },
            { key: 'price', label: 'Price', render: (value) => formatCurrency(value) },
            { key: 'sales', label: 'Sales', render: (value) => value || 0 },
          ]}
        />
      </div>
    </div>
  );
};

// PropTypes for type checking
StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  change: PropTypes.number,
  icon: PropTypes.string,
  isLoading: PropTypes.bool,
};

ChartContainer.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  isLoading: PropTypes.bool,
};

DataTable.propTypes = {
  title: PropTypes.string.isRequired,
  data: PropTypes.array.isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      render: PropTypes.func,
    })
  ).isRequired,
  isLoading: PropTypes.bool,
};

ErrorMessage.propTypes = {
  message: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
};

Dashboard.propTypes = {};

export default Dashboard;