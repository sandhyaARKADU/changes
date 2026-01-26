import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../config/axiosConfig';
import './Checkout.css';

function Checkout({ cart, getCartTotal, clearCart }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });
  
  const [paymentInfo, setPaymentInfo] = useState({
    method: 'cod',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  const steps = [
    { id: 1, name: 'Shipping', icon: '📦' },
    { id: 2, name: 'Payment', icon: '💳' },
    { id: 3, name: 'Review', icon: '✅' }
  ];

  const paymentMethods = [
    { id: 'cod', name: 'Cash on Delivery', icon: '💵' },
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'upi', name: 'UPI Payment', icon: '📱' },
    { id: 'net_banking', name: 'Net Banking', icon: '🏦' },
    { id: 'wallet', name: 'Digital Wallet', icon: '👛' },
    { id: 'emi', name: 'EMI', icon: '📅' }
  ];

  useEffect(() => {
    if (!cart || cart.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleShippingChange = (e) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value
    });
  };

  const handlePaymentChange = (e) => {
    setPaymentInfo({
      ...paymentInfo,
      [e.target.name]: e.target.value
    });
  };

  const validateShipping = () => {
    const required = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'zipCode'];
    return required.every(field => shippingInfo[field].trim() !== '');
  };

  const validatePayment = () => {
    if (paymentInfo.method === 'cod') return true;
    if (paymentInfo.method === 'card') {
      return paymentInfo.cardNumber && paymentInfo.expiryDate && paymentInfo.cvv && paymentInfo.cardName;
    }
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateShipping()) {
      alert('Please fill all shipping information');
      return;
    }
    if (currentStep === 2 && !validatePayment()) {
      alert('Please complete payment information');
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 3));
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const calculateTotals = () => {
    const subtotal = getCartTotal || 0;
    const shipping = subtotal > 500 ? 0 : 50;
    const tax = subtotal * 0.18; // 18% GST
    const total = subtotal + shipping + tax;
    
    return { subtotal, shipping, tax, total };
  };

  const handlePlaceOrder = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      // eslint-disable-next-line no-unused-vars
      const response = await axios.post('orders/create_from_cart/', {
        payment_method: paymentInfo.method
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setOrderPlaced(true);
      clearCart && clearCart();

    } catch (error) {
      console.error('Order placement failed:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { subtotal, shipping, tax, total } = calculateTotals();

  if (orderPlaced) {
    return (
      <div className="checkout-container">
        <div className="success-message">
          <div className="success-icon">🎉</div>
          <h2>Order Placed Successfully!</h2>
          <p>Thank you for your purchase. You will receive a confirmation email shortly.</p>
          <div style={{ marginTop: '30px' }}>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              View Orders
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/products')}
              style={{ marginLeft: '15px' }}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h1>Checkout</h1>
        <p>Complete your purchase</p>
      </div>

      {/* Progress Steps */}
      <div className="checkout-steps">
        {steps.map(step => (
          <div 
            key={step.id} 
            className={`step ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}
          >
            <span>{step.icon}</span>
            <span>{step.name}</span>
          </div>
        ))}
      </div>

      <div className="checkout-content">
        <div className="checkout-form">
          {/* Step 1: Shipping Information */}
          {currentStep === 1 && (
            <div className="form-section">
              <h3 className="section-title">Shipping Information</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={shippingInfo.firstName}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={shippingInfo.lastName}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={shippingInfo.email}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={shippingInfo.address}
                  onChange={handleShippingChange}
                  rows="3"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={shippingInfo.state}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={shippingInfo.zipCode}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country *</label>
                  <select
                    name="country"
                    value={shippingInfo.country}
                    onChange={handleShippingChange}
                  >
                    <option value="India">India</option>
                    <option value="USA">USA</option>
                    <option value="UK">UK</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Payment Information */}
          {currentStep === 2 && (
            <div className="form-section">
              <h3 className="section-title">Payment Method</h3>
              
              <div className="payment-methods">
                {paymentMethods.map(method => (
                  <div
                    key={method.id}
                    className={`payment-method ${paymentInfo.method === method.id ? 'selected' : ''}`}
                    onClick={() => setPaymentInfo({ ...paymentInfo, method: method.id })}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{method.icon}</div>
                    <div>{method.name}</div>
                  </div>
                ))}
              </div>

              {paymentInfo.method === 'card' && (
                <div>
                  <div className="form-group">
                    <label>Card Number *</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={paymentInfo.cardNumber}
                      onChange={handlePaymentChange}
                      placeholder="1234 5678 9012 3456"
                      required
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date *</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={paymentInfo.expiryDate}
                        onChange={handlePaymentChange}
                        placeholder="MM/YY"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>CVV *</label>
                      <input
                        type="text"
                        name="cvv"
                        value={paymentInfo.cvv}
                        onChange={handlePaymentChange}
                        placeholder="123"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Cardholder Name *</label>
                    <input
                      type="text"
                      name="cardName"
                      value={paymentInfo.cardName}
                      onChange={handlePaymentChange}
                      required
                    />
                  </div>
                </div>
              )}

              {paymentInfo.method === 'cod' && (
                <div style={{ padding: '20px', background: '#f9f9f9', borderRadius: '8px', marginTop: '20px' }}>
                  <h4>Cash on Delivery</h4>
                  <p>Pay when your order is delivered to your doorstep.</p>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Order Review */}
          {currentStep === 3 && (
            <div className="form-section">
              <h3 className="section-title">Order Review</h3>
              
              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                <h4>Shipping Address</h4>
                <p>{shippingInfo.firstName} {shippingInfo.lastName}</p>
                <p>{shippingInfo.address}</p>
                <p>{shippingInfo.city}, {shippingInfo.state} {shippingInfo.zipCode}</p>
                <p>{shippingInfo.country}</p>
                <p>Phone: {shippingInfo.phone}</p>
                <p>Email: {shippingInfo.email}</p>
              </div>

              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
                <h4>Payment Method</h4>
                <p>{paymentMethods.find(m => m.id === paymentInfo.method)?.name}</p>
                {paymentInfo.method === 'card' && (
                  <p>Card ending in {paymentInfo.cardNumber.slice(-4)}</p>
                )}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="checkout-actions">
            {currentStep > 1 && (
              <button className="btn btn-secondary" onClick={handlePrevStep}>
                Previous
              </button>
            )}
            
            {currentStep < 3 ? (
              <button className="btn btn-primary" onClick={handleNextStep}>
                Next
              </button>
            ) : (
              <button 
                className="btn btn-primary" 
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <h3 className="summary-title">Order Summary</h3>
          
          {cart && cart.map(item => (
            <div key={item.id} className="order-item">
              <img 
                src={item.image} 
                alt={item.name} 
                className="item-image"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/60x60?text=Product';
                }}
              />
              <div className="item-details">
                <div className="item-name">{item.name}</div>
                <div>Qty: {item.quantity}</div>
                <div className="item-price">₹{item.price * item.quantity}</div>
              </div>
            </div>
          ))}

          <div className="summary-row">
            <span>Subtotal:</span>
            <span>₹{subtotal}</span>
          </div>
          
          <div className="summary-row">
            <span>Shipping:</span>
            <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
          </div>
          
          <div className="summary-row">
            <span>Tax (GST 18%):</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>
          
          <div className="summary-total">
            <span>Total:</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;