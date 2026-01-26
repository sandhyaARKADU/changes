import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './OrdersList.css';

function OrdersList() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(API_CONFIG.ENDPOINTS.ORDERS);
      setOrders(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="orders-loading">Loading your orders...</div>;
  }

  return (
    <div className="orders-list-page">
      <div className="orders-header">
        <h1>📦 My Orders</h1>
        <p>View and track all your orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <p>You haven't placed any orders yet.</p>
          <Link to="/products" className="shop-now-btn">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-container">
          {orders.map(order => (
            <Link 
              key={order.id} 
              to={`/orders/${order.id}`}
              className="order-card-link"
            >
              <div className="order-card">
                <div className="order-header">
                  <h3>Order #{order.id}</h3>
                  <span className={`order-status ${order.status}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="order-details">
                  <p className="order-total">Total: ₹{order.total_price}</p>
                  <p className="order-date">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="order-items-count">
                  {order.items?.length || 0} item(s)
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersList;
