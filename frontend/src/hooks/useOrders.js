import { useState } from 'react';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';

export const useOrders = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const createOrder = async (cartItems) => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await axios.post('orders/create-order/', {
                items: cartItems.map(item => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.price
                }))
            });
            
            setLoading(false);
            return { success: true, data: response.data };
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create order');
            setLoading(false);
            return { success: false, error: err.response?.data?.error || 'Failed to create order' };
        }
    };

    const getOrders = async () => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await axios.get('orders/my-orders/');
            setLoading(false);
            return { success: true, data: response.data.orders };
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch orders');
            setLoading(false);
            return { success: false, error: err.response?.data?.error || 'Failed to fetch orders' };
        }
    };

    return {
        createOrder,
        getOrders,
        loading,
        error
    };
};