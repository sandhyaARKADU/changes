import { useState, useEffect, createContext, useContext } from 'react';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import { useAuth } from './useAuth';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [cart, setCart] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch cart from backend
    const fetchCart = async () => {
        if (!isAuthenticated) return;
        
        try {
            setLoading(true);
            const response = await axios.get(API_CONFIG.ENDPOINTS.CART);
            setCart(response.data.items || []);
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch wishlist from backend
    const fetchWishlist = async () => {
        if (!isAuthenticated) return;
        
        try {
            const response = await axios.get(API_CONFIG.ENDPOINTS.WISHLIST);
            setWishlist(response.data.products || []);
        } catch (error) {
            console.error('Error fetching wishlist:', error);
        }
    };

    // Add item to cart
    const addToCart = async (product, quantity = 1) => {
        if (!isAuthenticated) {
            // Fallback to localStorage for non-authenticated users
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
            const existingItem = localCart.find(item => item.id === product.id);
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                localCart.push({ ...product, quantity });
            }
            
            localStorage.setItem('cart', JSON.stringify(localCart));
            setCart(localCart);
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.CART_ADD, {
                product_id: product.id,
                quantity
            });
            fetchCart();
        } catch (error) {
            console.error('Error adding to cart:', error);
        }
    };

    // Update cart item quantity
    const updateCartQuantity = async (productId, quantity) => {
        if (!isAuthenticated) {
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
            const updatedCart = localCart.map(item =>
                item.id === productId ? { ...item, quantity } : item
            ).filter(item => item.quantity > 0);
            
            localStorage.setItem('cart', JSON.stringify(updatedCart));
            setCart(updatedCart);
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.CART_UPDATE, {
                product_id: productId,
                quantity
            });
            fetchCart();
        } catch (error) {
            console.error('Error updating cart:', error);
        }
    };

    // Remove item from cart
    const removeFromCart = async (productId) => {
        if (!isAuthenticated) {
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
            const updatedCart = localCart.filter(item => item.id !== productId);
            localStorage.setItem('cart', JSON.stringify(updatedCart));
            setCart(updatedCart);
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.CART_REMOVE, {
                product_id: productId
            });
            fetchCart();
        } catch (error) {
            console.error('Error removing from cart:', error);
        }
    };

    // Clear cart
    const clearCart = async () => {
        if (!isAuthenticated) {
            localStorage.removeItem('cart');
            setCart([]);
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.CART_CLEAR);
            setCart([]);
        } catch (error) {
            console.error('Error clearing cart:', error);
        }
    };

    // Add to wishlist
    const addToWishlist = async (product) => {
        if (!isAuthenticated) {
            const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            if (!localWishlist.find(item => item.id === product.id)) {
                localWishlist.push(product);
                localStorage.setItem('wishlist', JSON.stringify(localWishlist));
                setWishlist(localWishlist);
            }
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.WISHLIST_ADD, {
                product_id: product.id
            });
            fetchWishlist();
        } catch (error) {
            console.error('Error adding to wishlist:', error);
        }
    };

    // Remove from wishlist
    const removeFromWishlist = async (productId) => {
        if (!isAuthenticated) {
            const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            const updatedWishlist = localWishlist.filter(item => item.id !== productId);
            localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
            setWishlist(updatedWishlist);
            return;
        }

        try {
            await axios.post(API_CONFIG.ENDPOINTS.WISHLIST_REMOVE, {
                product_id: productId
            });
            fetchWishlist();
        } catch (error) {
            console.error('Error removing from wishlist:', error);
        }
    };

    // Calculate totals
    const getCartTotal = () => {
        return cart.reduce((total, item) => {
            const price = item.product?.price || item.price || 0;
            const quantity = item.quantity || 1;
            return total + (price * quantity);
        }, 0);
    };

    const getCartCount = () => {
        return cart.reduce((count, item) => count + (item.quantity || 1), 0);
    };

    // Load from localStorage on mount for non-authenticated users
    useEffect(() => {
        if (!isAuthenticated) {
            const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
            const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            setCart(localCart);
            setWishlist(localWishlist);
        } else {
            fetchCart();
            fetchWishlist();
        }
    }, [isAuthenticated]);

    const value = {
        cart,
        wishlist,
        loading,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        getCartTotal,
        getCartCount,
        fetchCart,
        fetchWishlist
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

export default CartProvider;