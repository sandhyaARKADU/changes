import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './DeliveryHome.css';

function DeliveryHome() {
    const [stats, setStats] = useState({
        todayDeliveries: 0,
        pendingDeliveries: 0,
        completedToday: 0,
        earningsToday: 0
    });
    const [activeDeliveries, setActiveDeliveries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDeliveryStats();
        fetchActiveDeliveries();
    }, []);

    const fetchDeliveryStats = async () => {
        try {
            // This would be delivery-specific endpoints in a real app
            // For now, using placeholder data
            setStats({
                todayDeliveries: 12,
                pendingDeliveries: 5,
                completedToday: 7,
                earningsToday: 85.50
            });
        } catch (error) {
            console.error('Error fetching delivery stats:', error);
        }
    };

    const fetchActiveDeliveries = async () => {
        try {
            // Placeholder data for active deliveries
            setActiveDeliveries([
                {
                    id: 1,
                    orderId: 'ORD-001',
                    customerName: 'John Doe',
                    address: '123 Main St, City',
                    status: 'in_transit',
                    estimatedTime: '15 mins'
                },
                {
                    id: 2,
                    orderId: 'ORD-002',
                    customerName: 'Jane Smith',
                    address: '456 Oak Ave, City',
                    status: 'picked_up',
                    estimatedTime: '25 mins'
                },
                {
                    id: 3,
                    orderId: 'ORD-003',
                    customerName: 'Bob Johnson',
                    address: '789 Pine Rd, City',
                    status: 'assigned',
                    estimatedTime: '45 mins'
                }
            ]);
        } catch (error) {
            console.error('Error fetching active deliveries:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'assigned': return 'status-assigned';
            case 'picked_up': return 'status-picked-up';
            case 'in_transit': return 'status-in-transit';
            case 'delivered': return 'status-delivered';
            default: return 'status-pending';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'assigned': return 'Assigned';
            case 'picked_up': return 'Picked Up';
            case 'in_transit': return 'In Transit';
            case 'delivered': return 'Delivered';
            default: return 'Pending';
        }
    };

    if (loading) {
        return <div className="delivery-home-loading">Loading your delivery dashboard...</div>;
    }

    return (
        <div className="delivery-home">
            {/* Header */}
            <section className="delivery-header">
                <h1>🚚 Welcome to Your Delivery Dashboard</h1>
                <p>Manage your deliveries and track your performance</p>
            </section>

            {/* Today's Stats */}
            <section className="delivery-stats">
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">📦</div>
                        <div className="stat-info">
                            <h3>{stats.todayDeliveries}</h3>
                            <p>Today's Deliveries</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">⏳</div>
                        <div className="stat-info">
                            <h3>{stats.pendingDeliveries}</h3>
                            <p>Pending</p>
                        </div>
                    </div>
                    <div className="stat-card success">
                        <div className="stat-icon">✅</div>
                        <div className="stat-info">
                            <h3>{stats.completedToday}</h3>
                            <p>Completed Today</p>
                        </div>
                    </div>
                    <div className="stat-card earnings">
                        <div className="stat-icon">💰</div>
                        <div className="stat-info">
                            <h3>${stats.earningsToday.toFixed(2)}</h3>
                            <p>Earnings Today</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="delivery-actions">
                <div className="action-grid">
                    <Link to="/dashboard" className="action-card">
                        <div className="action-icon">📊</div>
                        <h3>Full Dashboard</h3>
                        <p>View detailed delivery analytics</p>
                    </Link>
                    <Link to="/deliveries" className="action-card">
                        <div className="action-icon">🚚</div>
                        <h3>My Deliveries</h3>
                        <p>Manage all your delivery assignments</p>
                    </Link>
                    <Link to="/route-map" className="action-card">
                        <div className="action-icon">🗺️</div>
                        <h3>Route Map</h3>
                        <p>View optimized delivery routes</p>
                    </Link>
                    <Link to="/earnings" className="action-card">
                        <div className="action-icon">💵</div>
                        <h3>Earnings</h3>
                        <p>Track your earnings and bonuses</p>
                    </Link>
                </div>
            </section>

            {/* Active Deliveries */}
            <section className="active-deliveries">
                <div className="section-header">
                    <h2>Active Deliveries</h2>
                    <Link to="/deliveries" className="view-all-link">View All →</Link>
                </div>
                <div className="deliveries-list">
                    {activeDeliveries.map((delivery) => (
                        <div key={delivery.id} className="delivery-card">
                            <div className="delivery-info">
                                <h4>{delivery.orderId}</h4>
                                <p className="customer-name">👤 {delivery.customerName}</p>
                                <p className="delivery-address">📍 {delivery.address}</p>
                                <p className="estimated-time">⏱️ ETA: {delivery.estimatedTime}</p>
                            </div>
                            <div className={`delivery-status ${getStatusColor(delivery.status)}`}>
                                {getStatusText(delivery.status)}
                            </div>
                            <div className="delivery-actions">
                                <button className="update-status-btn">
                                    Update Status
                                </button>
                                <button className="contact-customer-btn">
                                    Contact
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Performance Tips */}
            <section className="delivery-tips">
                <h2>💡 Delivery Tips</h2>
                <div className="tips-grid">
                    <div className="tip-card">
                        <h4>🚗 Safe Driving</h4>
                        <p>Always follow traffic rules and drive safely</p>
                    </div>
                    <div className="tip-card">
                        <h4>📱 Customer Communication</h4>
                        <p>Keep customers updated about delivery status</p>
                    </div>
                    <div className="tip-card">
                        <h4>⚡ On-Time Delivery</h4>
                        <p>Punctuality improves customer satisfaction and ratings</p>
                    </div>
                    <div className="tip-card">
                        <h4>📦 Package Care</h4>
                        <p>Handle packages with care to prevent damage</p>
                    </div>
                </div>
            </section>

            {/* Emergency Contacts */}
            <section className="emergency-section">
                <h2>🚨 Emergency Contacts</h2>
                <div className="emergency-grid">
                    <div className="emergency-card">
                        <h4>Support Team</h4>
                        <p>📞 +1-800-DELIVERY</p>
                        <p>For technical issues or support</p>
                    </div>
                    <div className="emergency-card">
                        <h4>Emergency Services</h4>
                        <p>🚑 911</p>
                        <p>For medical or safety emergencies</p>
                    </div>
                    <div className="emergency-card">
                        <h4>Roadside Assistance</h4>
                        <p>🛣️ +1-800-ROADHELP</p>
                        <p>For vehicle breakdowns</p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default DeliveryHome;