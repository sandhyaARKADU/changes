import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './Cart.css';

function Cart({ cart, updateCartQuantity, removeFromCart, getCartTotal }) {
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [notification, setNotification] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [cartValidation, setCartValidation] = useState({});

  // Calculate totals
  const subtotal = getCartTotal;
  const total = subtotal - discount + shippingCost;
  const itemCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Cart validation
  const validateCart = useCallback(async () => {
    const validation = {};

    for (const item of cart) {
      try {
        const product = item.product || item; // Handle both nested and flat structures
        const productId = product.id;

        validation[productId] = {
          isValid: product.stock >= (item.quantity || 1),
          currentStock: product.stock,
          maxQuantity: product.stock,
          price: product.price,
          name: product.name
        };
      } catch (error) {
        const productId = item.product?.id || item.id;
        validation[productId] = {
          isValid: false,
          error: 'Product not found'
        };
      }
    }

    setCartValidation(validation);
  }, [cart]);

  // Get cart recommendations
  const getRecommendations = useCallback(async () => {
    if (cart.length === 0) return;
    
    try {
      const categories = [...new Set(cart.map(item => item.product?.category || item.category))];
      const response = await axios.get(`${API_CONFIG.ENDPOINTS.PRODUCTS}?category=${categories[0]}&limit=4`);
      const products = response.data.results || response.data;
      const recommended = products.filter(p => !cart.find(item => item.id === p.id)).slice(0, 3);
      setRecommendations(recommended);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  }, [cart]);

  const getShippingCost = useCallback(() => {
    if (subtotal >= 100) return 0;
    if (subtotal >= 50) return 5.99;
    return 9.99;
  }, [subtotal]);

  // Enhanced coupon validation with real-time feedback
  const validateCoupon = async (couponCode) => {
    const coupons = {
      'SAVE10': { discount: 0.10, minAmount: 50, description: '10% off orders over $50' },
      'WELCOME20': { discount: 0.20, minAmount: 100, description: '20% off orders over $100' },
      'FREESHIP': { discount: 0, minAmount: 0, description: 'Free shipping', type: 'shipping' },
      'BULK15': { discount: 0.15, minAmount: 200, description: '15% off bulk orders over $200' },
    };
    
    const coupon = coupons[couponCode.toUpperCase()];
    
    if (!coupon) {
      showNotification('Invalid coupon code. Please try again.', 'error');
      return false;
    }
    
    if (subtotal < coupon.minAmount) {
      showNotification(`Minimum order of ${coupon.minAmount} required for this coupon.`, 'error');
      return false;
    }
    
    if (coupon.type === 'shipping') {
      setShippingCost(0);
    } else {
      setDiscount(subtotal * coupon.discount);
    }
    
    setAppliedCoupon(couponCode.toUpperCase());
    showNotification(`Coupon applied: ${coupon.description}`, 'success');
    return true;
  };

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    if (appliedCoupon) {
      showNotification('Coupon already applied!', 'info');
      return;
    }
    
    if (await validateCoupon(appliedCoupon)) {
      // Coupon applied successfully
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon('');
    setDiscount(0);
    setShippingCost(getShippingCost());
    showNotification('Coupon removed', 'info');
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      showNotification('Item removed from cart', 'info');
      return;
    }
    
    const validation = cartValidation[itemId];
    if (validation && newQuantity > validation.maxQuantity) {
      showNotification(`Only ${validation.maxQuantity} items available in stock`, 'error');
      return;
    }
    
    updateCartQuantity(itemId, newQuantity);
    showNotification('Quantity updated', 'success');
  };

  const saveForLater = (item) => {
    // Implementation for save for later feature
    const product = item.product || item;
    showNotification(`${product.name} saved for later`, 'info');
  };

  // Set default shipping cost and validate cart
  useEffect(() => {
    if (cart.length > 0) {
      setShippingCost(getShippingCost());
      validateCart();
      getRecommendations();
    } else {
      setShippingCost(0);
      setRecommendations([]);
    }
  }, [cart.length, getRecommendations, validateCart, getShippingCost]);

  // Validate cart when it changes
  useEffect(() => {
    if (cart.length > 0) {
      validateCart();
    }
  }, [cart, validateCart]);

  if (cart.length === 0) {
    return (
      <main className="container">
        <div className="empty-cart">
          <h1>Shopping Cart</h1>
          <div className="empty-cart-content">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything to your cart yet</p>
            <div className="empty-cart-actions">
              <Link to="/products" className="continue-shopping-btn">Start Shopping</Link>
              <Link to="/" className="home-btn">← Back to Home</Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      {/* Global Notification */}
      {notification && (
        <div className={`cart-notification cart-notification-${notification.type}`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>×</button>
        </div>
      )}
      
      <h1>Shopping Cart ({itemCount} items)</h1>
      <div className="cart-container">
        <div className="cart-items-section">
          {/* Cart Validation Warnings */}
          {Object.values(cartValidation).some(v => !v.isValid) && (
            <div className="cart-warnings">
              <h3>⚠️ Cart Updates Needed</h3>
              <p>Some items in your cart have quantity limits. Please review and adjust.</p>
            </div>
          )}
          
          <div className="cart-table-container">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => {
                   const product = item.product || item; // Handle nested structure
                   const productId = product.id;
                   const validation = cartValidation[productId];
                   const isOverStock = validation && !validation.isValid;

                   return (
                     <tr key={item.id || productId} className={`cart-item-row ${isOverStock ? 'overstock' : ''}`}>
                       <td className="product-info">
                         <img
                           src={product.image || '/placeholder.jpg'}
                           alt={product.name}
                           className="cart-product-image"
                         />
                         <div className="product-details">
                           <h4>{product.name}</h4>
                           <p className="product-category">{product.category}</p>
                          <div className="stock-info">
                            {validation ? (
                              validation.isValid ? (
                                <span className="in-stock">✓ In Stock ({validation.currentStock} available)</span>
                              ) : (
                                <span className="stock-warning">⚠️ Only {validation.currentStock} left</span>
                              )
                            ) : (
                              <span className="checking-stock">Checking stock...</span>
                            )}
                          </div>
                          {isOverStock && (
                            <div className="quantity-suggestion">
                              <button 
                                onClick={() => handleQuantityChange(item.id, validation.currentStock)}
                                className="adjust-quantity-btn"
                              >
                                Adjust to {validation.currentStock}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="price">${parseFloat(product.price).toFixed(2)}</td>
                      <td className="quantity-controls">
                        <div className="quantity-selector">
                          <button 
                            onClick={() => handleQuantityChange(item.id, (item.quantity || 1) - 1)}
                            className="qty-btn"
                            disabled={(item.quantity || 1) <= 1}
                          >
                            −
                          </button>
                          <input 
                            type="number" 
                            value={item.quantity || 1} 
                            onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                            min="1"
                            max={validation?.maxQuantity || 999}
                            className="quantity-input"
                          />
                          <button 
                            onClick={() => handleQuantityChange(item.id, (item.quantity || 1) + 1)}
                            className="qty-btn"
                            disabled={(item.quantity || 1) >= (validation?.maxQuantity || 999)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="subtotal">
                        ${(parseFloat(product.price) * (item.quantity || 1)).toFixed(2)}
                      </td>
                      <td className="actions">
                        <div className="action-buttons">
                          <button 
                            onClick={() => saveForLater(item)}
                            className="save-later-btn"
                            title="Save for later"
                          >
                            💾
                          </button>
                          <button
                            onClick={() => {
                              removeFromCart(item.id);
                              showNotification(`${product.name} removed from cart`, 'info');
                            }}
                            className="remove-btn"
                            title="Remove item"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="cart-actions">
            <Link to="/products" className="continue-shopping-btn">
              ← Continue Shopping
            </Link>
            <button 
              onClick={() => {
                if (window.confirm('Are you sure you want to clear your cart?')) {
                  cart.forEach(item => removeFromCart(item.id));
                  showNotification('Cart cleared', 'info');
                }
              }}
              className="clear-cart-btn"
            >
              🗑️ Clear Cart
            </button>
          </div>
        </div>

        <div className="cart-summary-section">
          {/* Cart Summary */}
          <div className="cart-summary">
            <h3>Order Summary</h3>
            
            <div className="summary-row">
              <span>Subtotal ({itemCount} items)</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? 'Free' : `${shippingCost.toFixed(2)}`}</span>
            </div>
            
            {discount > 0 && (
              <div className="summary-row discount-row">
                <span>Discount ({appliedCoupon})</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}
            
            {/* Shipping threshold progress */}
            {subtotal < 100 && (
              <div className="shipping-progress">
                <p>Add ${(100 - subtotal).toFixed(2)} more for free shipping!</p>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${Math.min((subtotal / 100) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            <div className="summary-row total-row">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {/* Enhanced Coupon Section */}
            <div className="coupon-section">
              {appliedCoupon ? (
                <div className="applied-coupon">
                  <div className="coupon-info">
                    <span className="coupon-code">{appliedCoupon}</span>
                    <span className="coupon-description">
                      {appliedCoupon === 'SAVE10' && '10% off orders over $50'}
                      {appliedCoupon === 'WELCOME20' && '20% off orders over $100'}
                      {appliedCoupon === 'FREESHIP' && 'Free shipping'}
                      {appliedCoupon === 'BULK15' && '15% off bulk orders over $200'}
                    </span>
                  </div>
                  <button onClick={removeCoupon} className="remove-coupon-btn">×</button>
                </div>
              ) : (
                <form onSubmit={handleCouponSubmit} className="coupon-form">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={appliedCoupon}
                    onChange={(e) => setAppliedCoupon(e.target.value)}
                    className="coupon-input"
                  />
                  <button type="submit" className="apply-coupon-btn">Apply</button>
                </form>
              )}
              
              {/* Available coupons hints */}
              {!appliedCoupon && (
                <div className="coupon-suggestions">
                  <p>Available coupons:</p>
                  <div className="coupon-tags">
                    <span className="coupon-tag">SAVE10</span>
                    <span className="coupon-tag">WELCOME20</span>
                    <span className="coupon-tag">FREESHIP</span>
                  </div>
                </div>
              )}
            </div>

            <div className="checkout-actions">
              <Link to="/checkout" className="checkout-button">
                🚀 Proceed to Checkout
              </Link>
              <div className="payment-methods">
                <p>We accept:</p>
                <div className="payment-icons">
                  <span title="Credit Card">💳</span>
                  <span title="PayPal">📱</span>
                  <span title="Apple Pay">🍎</span>
                  <span title="Google Pay"></span>
                </div>
              </div>
              <div className="security-badges">
                <span className="security-badge">🔒 SSL Secured</span>
                <span className="security-badge">✅ Money Back Guarantee</span>
              </div>
            </div>
          </div>

          {/* Cart Recommendations */}
          {recommendations.length > 0 && (
            <div className="cart-recommendations">
              <h4>🎆 You might also like</h4>
              <p>Based on your current items</p>
              <div className="recommendations-grid">
                {recommendations.map((product) => (
                  <div key={product.id} className="recommendation-card">
                    <img 
                      src={product.image || '/placeholder.jpg'} 
                      alt={product.name}
                      className="recommendation-image"
                    />
                    <div className="recommendation-info">
                      <h5>{product.name}</h5>
                      <p className="recommendation-category">{product.category}</p>
                      <p className="recommendation-price">${parseFloat(product.price).toFixed(2)}</p>
                      <button 
                        onClick={() => {
                          // Add to cart logic here
                          showNotification(`${product.name} added to cart!`, 'success');
                        }}
                        className="recommendation-add-btn"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recently Viewed Products */}
          <div className="recently-viewed">
            <h4>🕰️ Recently Viewed</h4>
            <p>Check out products you've recently looked at</p>
            <div className="recently-viewed-placeholder">
              <p>Your recently viewed items will appear here</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Cart;