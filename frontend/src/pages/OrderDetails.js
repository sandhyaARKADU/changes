import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './OrderDetails.css';

function OrderDetails() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [tracking, setTracking] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancellingOrder, setCancellingOrder] = useState(false);

    useEffect(() => {
        fetchOrderDetails();
        fetchTrackingHistory();
        fetchPaymentDetails();
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.ORDERS}${orderId}/`);
            setOrder(response.data);
        } catch (error) {
            console.error('Error fetching order:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPaymentDetails = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.PAYMENTS}?order_id=${orderId}`);
            if (response.data.length > 0) {
                setOrder(prev => ({ ...prev, payment: response.data[0] }));
            }
        } catch (error) {
            console.error('Error fetching payment:', error);
        }
    };

    const fetchTrackingHistory = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.ORDERS}tracking/by_order/?order_id=${orderId}`);
            setTracking(response.data);
        } catch (error) {
            console.error('Error fetching tracking:', error);
        }
    };

    const handleCancelOrder = async () => {
        if (!window.confirm('Are you sure you want to cancel this order?')) {
            return;
        }

        setCancellingOrder(true);
        try {
            await axios.post(`${API_CONFIG.ENDPOINTS.ORDERS}${orderId}/cancel/`);
            fetchOrderDetails();
            fetchTrackingHistory();
            alert('Order cancelled successfully');
        } catch (error) {
            console.error('Error cancelling order:', error);
            alert('Failed to cancel order');
        } finally {
            setCancellingOrder(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'order_placed': '#FFA500',
            'confirmed': '#4CAF50',
            'processing': '#2196F3',
            'packed': '#FF9800',
            'shipped': '#9C27B0',
            'picked_up': '#673AB7',
            'out_for_delivery': '#3F51B5',
            'delivered': '#4CAF50',
            'cancelled': '#F44336',
            'returned': '#795548'
        };
        return colors[status] || '#666';
    };

    if (loading) {
        return <div className="order-details-loading">Loading order details...</div>;
    }

    if (!order) {
        return (
            <div className="order-not-found">
                <h2>Order Not Found</h2>
                <Link to="/dashboard">Go to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="order-details-container">
            <div className="order-details-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    ← Back
                </button>
                <h1>Order #{order.id}</h1>
            </div>

            <div className="order-info-grid">
                {/* Order Status Card */}
                <div className="info-card">
                    <h2>Order Status</h2>
                    <div className="status-badge" style={{ backgroundColor: getStatusColor(order.status) }}>
                        {order.status.toUpperCase()}
                    </div>
                    <div className="order-meta">
                        <div className="meta-item">
                            <span className="label">Order Date:</span>
                            <span className="value">{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        {order.tracking_number && (
                            <div className="meta-item">
                                <span className="label">Tracking Number:</span>
                                <span className="value tracking-number">{order.tracking_number}</span>
                            </div>
                        )}
                        <div className="meta-item">
                            <span className="label">Total Amount:</span>
                            <span className="value total-amount">₹{order.total_price}</span>
                        </div>
                    </div>

                    {order.can_cancel && (
                        <button
                            onClick={handleCancelOrder}
                            className="cancel-order-btn"
                            disabled={cancellingOrder}
                        >
                            {cancellingOrder ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                    )}
                    {!order.can_cancel && order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <div className="cancel-info">
                            <p>Orders can only be cancelled within 24 hours of placement.</p>
                        </div>
                    )}
                </div>

                {/* Payment Status Card */}
                {order.payment && (
                    <div className="info-card">
                        <h2>Payment Information</h2>
                        <div className="payment-details">
                            <div className="meta-item">
                                <span className="label">Payment Method:</span>
                                <span className="value">{order.payment.payment_method_display || order.payment.payment_method}</span>
                            </div>
                            <div className="meta-item">
                                <span className="label">Payment Status:</span>
                                <span className="value payment-status" style={{
                                    color: order.payment.status === 'completed' ? '#4CAF50' :
                                           order.payment.status === 'pending' ? '#FFA500' : '#F44336'
                                }}>
                                    {order.payment.status_display || order.payment.status}
                                </span>
                            </div>
                            {order.payment.transaction_id && (
                                <div className="meta-item">
                                    <span className="label">Transaction ID:</span>
                                    <span className="value">{order.payment.transaction_id}</span>
                                </div>
                            )}
                            {order.payment.payment_date && (
                                <div className="meta-item">
                                    <span className="label">Payment Date:</span>
                                    <span className="value">{new Date(order.payment.payment_date).toLocaleDateString()}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Tracking History */}
                {tracking.length > 0 && (
                    <div className="info-card tracking-card">
                        <h2>Tracking History</h2>
                        <div className="tracking-timeline">
                            {tracking.map((item, index) => (
                                <div key={item.id} className="tracking-item">
                                    <div className="tracking-dot"></div>
                                    <div className="tracking-content">
                                        <div className="tracking-status">{item.status_display}</div>
                                        {item.location && <div className="tracking-location">📍 {item.location}</div>}
                                        {item.description && <div className="tracking-description">{item.description}</div>}
                                        <div className="tracking-time">
                                            {new Date(item.created_at).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Order Items */}
            <div className="order-items-section">
                <h2>Order Items</h2>
                <div className="items-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.items && order.items.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <div className="product-cell">
                                            <Link to={`/products/${item.product}`}>
                                                {item.product || 'Product'}
                                            </Link>
                                        </div>
                                    </td>
                                    <td className="text-center">{item.quantity}</td>
                                    <td>₹{parseFloat(item.price).toFixed(2)}</td>
                                    <td className="item-total">₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan="3" className="text-right"><strong>Total:</strong></td>
                                <td className="total-amount"><strong>₹{order.total_price}</strong></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Shipping Information */}
            {(order.shipping_first_name || order.shipping_address) && (
                <div className="shipping-info-section">
                    <h2>Shipping Information</h2>
                    <div className="shipping-details">
                        {order.shipping_first_name && (
                            <p><strong>Name:</strong> {order.shipping_first_name} {order.shipping_last_name}</p>
                        )}
                        {order.shipping_address && (
                            <p><strong>Address:</strong> {order.shipping_address}</p>
                        )}
                        {order.shipping_city && (
                            <p><strong>City:</strong> {order.shipping_city}, {order.shipping_state} {order.shipping_zip_code}</p>
                        )}
                        {order.shipping_email && (
                            <p><strong>Email:</strong> {order.shipping_email}</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrderDetails;
