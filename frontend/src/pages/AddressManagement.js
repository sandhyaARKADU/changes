import React, { useState, useEffect } from 'react';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './AddressManagement.css';

function AddressManagement() {
    const [addresses, setAddresses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [formData, setFormData] = useState({
        address_type: 'home',
        first_name: '',
        last_name: '',
        phone: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'India',
        is_default: false
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAddresses();
    }, []);

    const fetchAddresses = async () => {
        try {
            const response = await axios.get(`${API_CONFIG.ENDPOINTS.ORDERS}addresses/`);
            setAddresses(response.data);
        } catch (error) {
            console.error('Error fetching addresses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAddress) {
                await axios.put(`${API_CONFIG.ENDPOINTS.ORDERS}addresses/${editingAddress.id}/`, formData);
            } else {
                await axios.post(`${API_CONFIG.ENDPOINTS.ORDERS}addresses/`, formData);
            }
            fetchAddresses();
            resetForm();
        } catch (error) {
            console.error('Error saving address:', error);
            alert('Failed to save address');
        }
    };

    const handleEdit = (address) => {
        setEditingAddress(address);
        setFormData(address);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this address?')) {
            return;
        }

        try {
            await axios.delete(`${API_CONFIG.ENDPOINTS.ORDERS}addresses/${id}/`);
            fetchAddresses();
        } catch (error) {
            console.error('Error deleting address:', error);
            alert('Failed to delete address');
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await axios.post(`${API_CONFIG.ENDPOINTS.ORDERS}addresses/${id}/set_default/`);
            fetchAddresses();
        } catch (error) {
            console.error('Error setting default:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            address_type: 'home',
            first_name: '',
            last_name: '',
            phone: '',
            address_line_1: '',
            address_line_2: '',
            city: '',
            state: '',
            postal_code: '',
            country: 'India',
            is_default: false
        });
        setEditingAddress(null);
        setShowForm(false);
    };

    if (loading) {
        return <div className="addresses-loading">Loading addresses...</div>;
    }

    return (
        <div className="address-management-container">
            <div className="addresses-header">
                <h1>My Addresses</h1>
                <button onClick={() => setShowForm(true)} className="add-address-btn">
                    + Add New Address
                </button>
            </div>

            {showForm && (
                <div className="address-form-modal">
                    <div className="modal-overlay" onClick={resetForm}></div>
                    <div className="modal-content">
                        <h2>{editingAddress ? 'Edit Address' : 'Add New Address'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Address Type</label>
                                    <select name="address_type" value={formData.address_type} onChange={handleInputChange}>
                                        <option value="home">Home</option>
                                        <option value="work">Work</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>First Name *</label>
                                    <input type="text" name="first_name" value={formData.first_name} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group">
                                    <label>Last Name *</label>
                                    <input type="text" name="last_name" value={formData.last_name} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group">
                                    <label>Phone *</label>
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group full-width">
                                    <label>Address Line 1 *</label>
                                    <input type="text" name="address_line_1" value={formData.address_line_1} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group full-width">
                                    <label>Address Line 2</label>
                                    <input type="text" name="address_line_2" value={formData.address_line_2} onChange={handleInputChange} />
                                </div>

                                <div className="form-group">
                                    <label>City *</label>
                                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group">
                                    <label>State *</label>
                                    <input type="text" name="state" value={formData.state} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group">
                                    <label>Postal Code *</label>
                                    <input type="text" name="postal_code" value={formData.postal_code} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group">
                                    <label>Country *</label>
                                    <input type="text" name="country" value={formData.country} onChange={handleInputChange} required />
                                </div>

                                <div className="form-group checkbox-group full-width">
                                    <label>
                                        <input type="checkbox" name="is_default" checked={formData.is_default} onChange={handleInputChange} />
                                        Set as default address
                                    </label>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="save-btn">Save Address</button>
                                <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="addresses-list">
                {addresses.length === 0 ? (
                    <div className="no-addresses">
                        <p>No addresses found</p>
                        <button onClick={() => setShowForm(true)} className="add-first-btn">
                            Add Your First Address
                        </button>
                    </div>
                ) : (
                    addresses.map(address => (
                        <div key={address.id} className={`address-card ${address.is_default ? 'default' : ''}`}>
                            {address.is_default && <div className="default-badge">Default</div>}
                            <div className="address-type">{address.address_type.toUpperCase()}</div>
                            <div className="address-details">
                                <p className="name">{address.first_name} {address.last_name}</p>
                                <p>{address.address_line_1}</p>
                                {address.address_line_2 && <p>{address.address_line_2}</p>}
                                <p>{address.city}, {address.state} {address.postal_code}</p>
                                <p>{address.country}</p>
                                <p className="phone">Phone: {address.phone}</p>
                            </div>
                            <div className="address-actions">
                                <button onClick={() => handleEdit(address)} className="edit-btn">Edit</button>
                                {!address.is_default && (
                                    <button onClick={() => handleSetDefault(address.id)} className="default-btn">
                                        Set as Default
                                    </button>
                                )}
                                <button onClick={() => handleDelete(address.id)} className="delete-btn">Delete</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default AddressManagement;
