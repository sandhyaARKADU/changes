import React, { useState } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';
import './Checkout.css';

function Checkout({ cart }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const total = cart.reduce((sum, product) => sum + parseFloat(product.price), 0);
    const orderData = {
      user: 1, // Assuming user with ID 1 is logged in
      total_price: total.toFixed(2),
      items: cart.map(product => ({
        product: product.id,
        quantity: 1, // Assuming quantity is 1 for each product
        price: product.price
      }))
    };

    try {
      await axios.post(`${API_CONFIG.BASE_URL}/orders/`, orderData);
      alert('Order placed successfully!');
      // TODO: Redirect to an order confirmation page or clear the cart
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order.');
    }
  };

  const total = cart.reduce((sum, product) => sum + parseFloat(product.price), 0);

  return (
    <main className="container">
      <h1>Checkout</h1>
      <div className="checkout-container">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping Information</h2>
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="address"
            placeholder="Address"
            value={formData.address}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="zipCode"
            placeholder="Zip Code"
            value={formData.zipCode}
            onChange={handleChange}
            required
          />
          <button type="submit">Place Order (${total.toFixed(2)})</button>
        </form>
        <div className="order-summary">
          <h2>Order Summary</h2>
          {cart.map((product, index) => (
            <div key={index} className="summary-item">
              <span>{product.name}</span>
              <span>${product.price}</span>
            </div>
          ))}
          <div className="summary-total">
            <strong>Total: ${total.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Checkout;