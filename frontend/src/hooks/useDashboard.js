/**
 * Custom hook for Dashboard data management
 * Implements advanced React patterns with proper error handling, caching, and performance optimization
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

/**
 * Advanced API client with retry logic, caching, and error handling
 */
class ApiClient {
  constructor(baseURL, defaultHeaders = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = defaultHeaders;
    this.cache = new Map();
  }

  async request(config, retries = RETRY_ATTEMPTS) {
    const cacheKey = JSON.stringify(config);
    const cachedData = this.getCachedData(cacheKey);

    if (cachedData && !this.isCacheExpired(cachedData.timestamp)) {
      return cachedData.data;
    }

    try {
      const response = await axios({
        baseURL: this.baseURL,
        ...config,
        headers: {
          ...this.defaultHeaders,
          ...config.headers,
        },
      });

      // Cache successful responses
      this.setCachedData(cacheKey, response.data);
      return response.data;
    } catch (error) {
      if (retries > 0) {
        await this.delay(RETRY_DELAY);
        return this.request(config, retries - 1);
      }
      
      // Use cached data even if expired as fallback
      if (cachedData) {
        console.warn('Using expired cache due to network error');
        return cachedData.data;
      }
      
      throw this.handleError(error);
    }
  }

  getCachedData(key) {
    const cached = this.cache.get(key);
    return cached;
  }

  setCachedData(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  isCacheExpired(timestamp) {
    return Date.now() - timestamp > CACHE_DURATION;
  }

  handleError(error) {
    if (error.response) {
      // Server responded with error status
      return new Error(error.response.data?.detail || `HTTP ${error.response.status}: ${error.response.statusText}`);
    } else if (error.request) {
      // Network error
      return new Error('Network error: Unable to connect to server');
    } else {
      // Other error
      return new Error(error.message || 'An unexpected error occurred');
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  clearCache() {
    this.cache.clear();
  }
}

/**
 * Dashboard data fetching hook with advanced features
 */
export const useDashboardData = () => {
  const [stats, setStats] = useState({
    products: {},
    orders: {},
    users: {},
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const apiClient = useMemo(() => new ApiClient(API_BASE_URL), []);

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication required');
    }
    return { Authorization: `Bearer ${token}` };
  }, []);

  const fetchDashboardData = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);
      
      if (forceRefresh) {
        setRefreshing(true);
        apiClient.clearCache();
      } else {
        setLoading(true);
      }

      const headers = getAuthHeaders();

      const requests = [
        apiClient.request({
          url: '/products/dashboard_stats/',
          method: 'GET',
          headers,
        }),
        apiClient.request({
          url: '/orders/dashboard_stats/',
          method: 'GET',
          headers,
        }),
        apiClient.request({
          url: '/users/dashboard_stats/',
          method: 'GET',
          headers,
        }),
        apiClient.request({
          url: '/orders/recent_orders/',
          method: 'GET',
          headers,
        }),
        apiClient.request({
          url: '/products/',
          method: 'GET',
          headers,
          params: { ordering: '-sales', limit: 5 },
        }),
      ];

      const [
        productsStats,
        ordersStats,
        usersStats,
        recentOrdersData,
        topProductsData,
      ] = await Promise.allSettled(requests);

      // Handle partial failures
      const results = [productsStats, ordersStats, usersStats, recentOrdersData, topProductsData];
      const failures = results.filter(result => result.status === 'rejected');

      if (failures.length > 0) {
        console.warn(`${failures.length} requests failed:`, failures.map(f => f.reason));
      }

      // Update state with successful results
      if (productsStats.status === 'fulfilled') {
        setStats(prevStats => ({
          ...prevStats,
          products: productsStats.value,
        }));
      }

      if (ordersStats.status === 'fulfilled') {
        setStats(prevStats => ({
          ...prevStats,
          orders: ordersStats.value,
        }));
      }

      if (usersStats.status === 'fulfilled') {
        setStats(prevStats => ({
          ...prevStats,
          users: usersStats.value,
        }));
      }

      if (recentOrdersData.status === 'fulfilled') {
        setRecentOrders(recentOrdersData.value);
      }

      if (topProductsData.status === 'fulfilled') {
        setTopProducts(topProductsData.value.results || []);
      }

      setLastUpdated(new Date());

      // If all requests failed, throw error
      if (failures.length === results.length) {
        throw new Error('Failed to fetch dashboard data. Please check your connection and try again.');
      }

    } catch (err) {
      setError(err.message);
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiClient, getAuthHeaders]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, CACHE_DURATION);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Initial data fetch
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    stats,
    recentOrders,
    topProducts,
    loading,
    error,
    refreshing,
    lastUpdated,
    refetch: fetchDashboardData,
    refresh: () => fetchDashboardData(true),
  };
};

/**
 * Utility functions for dashboard formatting
 */
export const dashboardUtils = {
  formatCurrency: (amount, currency = 'USD', locale = 'en-US') => {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount || 0);
  },

  formatNumber: (number, locale = 'en-US') => {
    return new Intl.NumberFormat(locale).format(number || 0);
  },

  formatDate: (dateString, options = {}) => {
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    
    return new Intl.DateTimeFormat('en-US', { ...defaultOptions, ...options })
      .format(new Date(dateString));
  },

  formatRelativeTime: (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) {
      return 'just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    }
  },

  calculatePercentageChange: (current, previous) => {
    if (!previous || previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  },

  truncateText: (text, maxLength = 50) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  },

  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  generateInitials: (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  },

  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
};

export default useDashboardData;