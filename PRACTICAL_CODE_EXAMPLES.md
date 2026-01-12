# 🎓 Practical Code Examples & Walkthroughs

## Table of Contents
1. [Example 1: Displaying Products](#example-1-displaying-products)
2. [Example 2: User Login](#example-2-user-login)
3. [Example 3: Adding Items to Cart](#example-3-adding-items-to-cart)
4. [Example 4: Creating an Order](#example-4-creating-an-order)
5. [Example 5: Dashboard with Data](#example-5-dashboard-with-data)
6. [API Response Examples](#api-response-examples)
7. [Error Handling](#error-handling)
8. [Best Practices](#best-practices)

---

## Example 1: Displaying Products

### What Happens
User visits `/products` → All products from database load → Shows product list

### Frontend Code

**File: `frontend/src/pages/ProductList.js`**

```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';
import './ProductList.css';

/**
 * ProductList Component
 * Displays all products from the database
 */
function ProductList() {
  // State variables to track component data
  const [products, setProducts] = useState([]);        // List of products
  const [loading, setLoading] = useState(true);        // Is loading?
  const [error, setError] = useState(null);            // Error message
  const [searchTerm, setSearchTerm] = useState('');    // Search input
  const [selectedCategory, setSelectedCategory] = useState('');  // Filter

  // When component loads, fetch products
  useEffect(() => {
    fetchProducts();
  }, []);  // Empty array = run once on component mount

  /**
   * Fetch products from backend
   */
  const fetchProducts = async () => {
    try {
      setLoading(true);  // Show loading state
      setError(null);    // Clear any previous errors

      // Make API call to backend
      // API_CONFIG.ENDPOINTS.PRODUCTS = 'http://localhost:8000/api/products'
      const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);

      // Response structure:
      // {
      //   data: [
      //     { id: 1, name: "Laptop", price: 999.99, category: "Electronics", ... },
      //     { id: 2, name: "Phone", price: 599.99, category: "Electronics", ... },
      //     ...
      //   ]
      // }

      setProducts(response.data);  // Store products in state
    } catch (error) {
      // If API call fails
      console.error('Error fetching products:', error);
      setError('Failed to load products. Please try again.');
    } finally {
      // Always run this code, success or failure
      setLoading(false);  // Stop showing loading state
    }
  };

  /**
   * Filter products based on search and category
   */
  const filteredProducts = products.filter((product) => {
    // Check if product name matches search
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    // Check if product category matches filter
    const matchesCategory = selectedCategory === '' ||
      product.category === selectedCategory;

    // Only show products that match both filters
    return matchesSearch && matchesCategory;
  });

  // Show loading state
  if (loading) {
    return (
      <div className="loading">
        <p>Loading products...</p>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="error">
        <p>{error}</p>
        <button onClick={fetchProducts}>Try Again</button>
      </div>
    );
  }

  // Show products
  return (
    <div className="product-list-container">
      {/* Search and filter controls */}
      <div className="controls">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-select"
        >
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Books">Books</option>
        </select>
      </div>

      {/* Show count of filtered products */}
      <p className="product-count">
        Showing {filteredProducts.length} products
      </p>

      {/* Display products in grid */}
      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            {/* Product Image */}
            {product.image && (
              <img
                src={product.image}
                alt={product.name}
                className="product-image"
              />
            )}

            {/* Product Details */}
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>

              <p className="product-description">
                {product.description.substring(0, 100)}...
              </p>

              <div className="product-details">
                <span className="price">${product.price.toFixed(2)}</span>
                <span className="category">{product.category}</span>
              </div>

              {/* Stock status */}
              <p className={`stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </p>

              {/* Action buttons */}
              <div className="product-actions">
                <button className="btn-view">
                  <a href={`/product/${product.id}`}>View Details</a>
                </button>
                <button
                  className="btn-cart"
                  disabled={product.stock === 0}
                  onClick={() => handleAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Show message if no products match filter */}
      {filteredProducts.length === 0 && (
        <div className="no-results">
          <p>No products found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}

/**
 * Add product to shopping cart
 */
const handleAddToCart = (product) => {
  try {
    // Get existing cart from browser storage
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    // Default to empty array if no cart exists

    // Check if product already in cart
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      // Product already in cart, increase quantity
      existingItem.quantity += 1;
    } else {
      // New product, add to cart
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1
      });
    }

    // Save updated cart
    localStorage.setItem('cart', JSON.stringify(cart));

    // Show success message
    alert(`${product.name} added to cart!`);
  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Failed to add to cart');
  }
};

export default ProductList;
```

### Backend Code

**File: `backend/products/views.py`**

```python
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Product
from .serializers import ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    """
    API endpoints for products
    
    Automatic endpoints:
    - GET /api/products/ → list all products
    - POST /api/products/ → create new product
    - GET /api/products/1/ → get product #1
    - PUT /api/products/1/ → update product #1
    - DELETE /api/products/1/ → delete product #1
    """
    
    # Get all products from database
    queryset = Product.objects.all()
    
    # Use ProductSerializer to convert to JSON
    serializer_class = ProductSerializer

    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        """Custom endpoint: GET /api/products/dashboard_stats/"""
        total_products = Product.objects.count()
        total_sales = Product.objects.aggregate(Sum('sales'))['sales__sum'] or 0
        avg_rating = Product.objects.aggregate(Avg('average_rating'))['average_rating__avg'] or 0
        
        return Response({
            'total_products': total_products,
            'total_sales': total_sales,
            'avg_rating': round(avg_rating, 2),
        })
```

**File: `backend/products/models.py`**

```python
from django.db import models

class Product(models.Model):
    """Product model - represents items in the store"""
    
    name = models.CharField(max_length=255)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.IntegerField(default=0)
    category = models.CharField(max_length=100)
    image = models.ImageField(upload_to='products/')
    average_rating = models.FloatField(default=0)
    total_ratings = models.IntegerField(default=0)
    sales = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']  # Newest first

    def __str__(self):
        return self.name
```

### What Happens Step-by-Step

1. **Component Mounts**: useEffect hook runs
2. **fetchProducts()**: Makes axios.get() call
3. **HTTP Request**: GET /api/products/ sent to Django
4. **Django Routes**: config/urls.py → ProductViewSet
5. **Database Query**: Product.objects.all()
6. **Serialization**: ProductSerializer converts to JSON
7. **HTTP Response**: 200 OK + JSON array
8. **Frontend**: setProducts() updates state
9. **Re-render**: Component renders product grid
10. **User Sees**: List of products in browser

---

## Example 2: User Login

### What Happens
User enters credentials → Backend validates → Tokens generated → User logged in

### Frontend Code

**File: `frontend/src/pages/Login.js`**

```javascript
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

function Login() {
  // Form state
  const [formData, setFormData] = useState({
    username: '',      // Email or username
    password: '',      // Password
    rememberMe: false  // Keep me logged in
  });

  const [errors, setErrors] = useState({});    // Form validation errors
  const [loading, setLoading] = useState(false);  // Is submitting?

  // Get login function from auth context
  const { login } = useAuth();
  const navigate = useNavigate();

  /**
   * Handle form input changes
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  /**
   * Validate form before submission
   */
  const validateForm = () => {
    const newErrors = {};

    // Check if username/email entered
    if (!formData.username.trim()) {
      newErrors.username = 'Username or email is required';
    }

    // Check if password entered and long enough
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;  // True if no errors
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();  // Prevent page refresh

    // Validate before submitting
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Call login function from useAuth hook
      const result = await login(
        formData.username,
        formData.password,
        formData.rememberMe
      );

      if (result.success) {
        // Login successful!
        // result.user contains: { id, username, email, first_name, last_name }
        
        // Show success message
        alert(`Welcome back, ${result.user.first_name || result.user.username}!`);
        
        // Redirect to dashboard or home
        navigate('/dashboard');
      } else {
        // Login failed
        setErrors({ general: result.error });
      }
    } catch (error) {
      setErrors({ general: 'An unexpected error occurred' });
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Welcome Back</h1>
        <p>Sign in to your account</p>

        {/* Display general error */}
        {errors.general && (
          <div className="error-message">
            {errors.general}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Username/Email Field */}
          <div className="form-group">
            <label htmlFor="username">Username or Email</label>
            <input
              id="username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your email or username"
              className={errors.username ? 'error' : ''}
            />
            {errors.username && (
              <span className="field-error">{errors.username}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className={errors.password ? 'error' : ''}
            />
            {errors.password && (
              <span className="field-error">{errors.password}</span>
            )}
          </div>

          {/* Remember Me Checkbox */}
          <div className="form-group checkbox">
            <input
              id="rememberMe"
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
            />
            <label htmlFor="rememberMe">Remember me</label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-login"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Links */}
        <div className="links">
          <p>Don't have an account?
            <Link to="/register">Sign up for free</Link>
          </p>
          <p><Link to="/forgot-password">Forgot password?</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Login;
```

### Backend Code

**File: `backend/users/views.py`**

```python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import UserSerializer, UserRegistrationSerializer

class UserViewSet(viewsets.ModelViewSet):
    """User management API endpoints"""
    
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        """Different endpoints require different permissions"""
        if self.action == 'register' or self.action == 'login':
            return [AllowAny()]  # Anyone can login/register
        return [IsAuthenticated()]  # Everything else requires login

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def login(self, request):
        """
        Login endpoint
        POST /api/users/login/
        
        Expected data:
        {
            "username": "user@example.com",
            "password": "password123"
        }
        
        Returns:
        {
            "user": { id, username, email, first_name, last_name },
            "access": "JWT_ACCESS_TOKEN",
            "refresh": "JWT_REFRESH_TOKEN"
        }
        """
        # Get username and password from request
        username = request.data.get('username')
        password = request.data.get('password')

        # Validate input
        if not username or not password:
            return Response({
                'error': 'Both username and password are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Try to authenticate user with username
        user = authenticate(username=username, password=password)

        # If username fails, try email
        if not user:
            try:
                # Find user by email
                user_obj = User.objects.get(email=username)
                # Try to authenticate with username
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

        # If user found and password correct
        if user:
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            
            # Send successful response with tokens
            return Response({
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name
                },
                'refresh': str(refresh),
                'access': str(refresh.access_token),  # Frontend uses this
            })

        # Authentication failed
        return Response({
            'error': 'Invalid credentials'
        }, status=status.HTTP_401_UNAUTHORIZED)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """
        Get current user data
        GET /api/users/me/
        Requires: Authorization: Bearer TOKEN
        """
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
```

### What Happens Step-by-Step

```
1. User enters email and password
   └─> form.onSubmit triggers

2. handleSubmit() validates form
   └─> if valid, calls login()

3. Frontend: login() in useAuth hook
   └─> axios.post('http://localhost:8000/api/users/login/', {
         username: "user@example.com",
         password: "password123"
       })

4. HTTP POST request sent to backend
   └─> Headers: Content-Type: application/json
   └─> Body: JSON with username and password

5. Django receives request
   └─> UserViewSet.login() method runs
       └─> authenticate(username, password)
           └─> Check User table in database
               └─> Verify password hash

6. If user found and password correct
   └─> Generate JWT tokens
       └─> access token (short-lived, ~5 min)
           └─> refresh token (long-lived, used to get new access token)

7. Backend sends response
   └─> Status: 200 OK
   └─> Body: { user, access, refresh }

8. Frontend receives response
   └─> localStorage.setItem('token', access)
   └─> OR sessionStorage if "Remember me" unchecked
       └─> axios.defaults.headers.common['Authorization'] = 'Bearer TOKEN'
           └─> setUser(response.data.user)
               └─> setIsAuthenticated(true)

9. Frontend navigates to /dashboard
   └─> User sees authenticated content

10. Now all API calls include token
    └─> GET /api/products/
        └─> Headers: Authorization: Bearer TOKEN
            └─> Backend recognizes authenticated user
```

---

## Example 3: Adding Items to Cart

### What Happens
User clicks "Add to Cart" → Item stored in browser → Cart count updates

### Frontend Code

**File: `frontend/src/pages/ProductDetail.js`** (simplified)

```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';
import { useParams } from 'react-router-dom';

function ProductDetail() {
  const { productId } = useParams();  // Get product ID from URL
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);  // How many to add
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    // Fetch single product details
    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}${productId}/`
          // URL: http://localhost:8000/api/products/1/
        );
        setProduct(response.data);
      } catch (error) {
        console.error('Error loading product:', error);
      }
    };

    fetchProduct();
  }, [productId]);

  /**
   * Add product to shopping cart
   */
  const handleAddToCart = () => {
    try {
      // Get existing cart from localStorage
      // localStorage = browser's local storage for persisting data
      const cartJson = localStorage.getItem('cart');
      let cart = cartJson ? JSON.parse(cartJson) : [];
      // If cart exists, parse JSON. Otherwise, start with empty array.

      // Find if product already in cart
      const existingItem = cart.find(item => item.id === product.id);

      if (existingItem) {
        // Product already in cart, increase quantity
        existingItem.quantity += quantity;
      } else {
        // New product, add to cart
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: quantity
        });
      }

      // Save updated cart back to localStorage
      localStorage.setItem('cart', JSON.stringify(cart));

      // Show success
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);

      // Optionally dispatch event so other components know cart updated
      window.dispatchEvent(new Event('cartUpdated'));
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    }
  };

  if (!product) return <div>Loading...</div>;

  return (
    <div className="product-detail">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="product-info">
        <h1>{product.name}</h1>
        <p className="price">${product.price.toFixed(2)}</p>
        <p className="description">{product.description}</p>

        <div className="rating">
          <span>⭐ {product.average_rating.toFixed(1)}</span>
          <span>({product.total_ratings} reviews)</span>
        </div>

        <div className="stock">
          {product.stock > 0 ? (
            <span className="in-stock">✓ In Stock ({product.stock})</span>
          ) : (
            <span className="out-of-stock">Out of Stock</span>
          )}
        </div>

        <div className="purchase-section">
          {/* Quantity selector */}
          <div className="quantity-selector">
            <label>Quantity:</label>
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              −
            </button>
            <input
              type="number"
              value={quantity}
              min="1"
              max={product.stock}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              readOnly
            />
            <button
              onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              disabled={quantity >= product.stock}
            >
              +
            </button>
          </div>

          {/* Add to cart button */}
          <button
            className="btn-add-to-cart"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            Add to Cart
          </button>

          {/* Success message */}
          {addedToCart && (
            <p className="success-message">
              ✓ Added to cart!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
```

### How Cart Storage Works

```javascript
// Cart structure in localStorage:
const cart = [
  {
    id: 1,
    name: "Laptop",
    price: 999.99,
    image: "/products/laptop.jpg",
    quantity: 1
  },
  {
    id: 5,
    name: "Mouse",
    price: 29.99,
    image: "/products/mouse.jpg",
    quantity: 2
  }
]

// Saved as JSON string in browser:
localStorage.setItem('cart', JSON.stringify(cart));

// Retrieve:
const savedCart = JSON.parse(localStorage.getItem('cart'));
```

---

## Example 4: Creating an Order

### What Happens
User clicks "Checkout" → Cart sent to backend → Order created in database

### Frontend Code

**File: `frontend/src/pages/Checkout.js`** (simplified)

```javascript
import React, { useState } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';
import { useAuth } from '../hooks/useAuth';

function Checkout() {
  const { user } = useAuth();
  const [checkoutData, setCheckoutData] = useState({
    shipping_address: '',
    payment_method: 'card'
  });
  const [loading, setLoading] = useState(false);

  /**
   * Handle checkout submission
   */
  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get cart from localStorage
      const cartJson = localStorage.getItem('cart');
      if (!cartJson) {
        alert('Your cart is empty');
        return;
      }

      const cart = JSON.parse(cartJson);

      // Calculate total
      const total = cart.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
      }, 0);

      // Prepare order data
      const orderData = {
        items: cart.map(item => ({
          product: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        total_amount: total.toFixed(2),
        shipping_address: checkoutData.shipping_address,
        payment_method: checkoutData.payment_method,
        status: 'pending'
      };

      // Send order to backend
      const response = await axios.post(
        API_CONFIG.ENDPOINTS.ORDERS,
        orderData,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || sessionStorage.getItem('token')}`
          }
        }
      );

      // Order created successfully
      const orderId = response.data.id;

      // Clear cart
      localStorage.removeItem('cart');

      // Show success and redirect
      alert(`Order created! Order #${orderId}`);
      window.location.href = `/orders/${orderId}`;

    } catch (error) {
      console.error('Checkout error:', error);
      alert(error.response?.data?.error || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  // Calculate cart total
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="checkout">
      <h1>Checkout</h1>

      {/* Order Summary */}
      <div className="order-summary">
        <h2>Order Summary</h2>
        <div className="items">
          {cart.map(item => (
            <div key={item.id} className="item">
              <span>{item.name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="total">
          <strong>Total: ${total.toFixed(2)}</strong>
        </div>
      </div>

      {/* Checkout Form */}
      <form onSubmit={handleCheckout}>
        <div className="form-group">
          <label>Shipping Address</label>
          <textarea
            value={checkoutData.shipping_address}
            onChange={(e) => setCheckoutData({
              ...checkoutData,
              shipping_address: e.target.value
            })}
            required
            placeholder="Enter your shipping address"
          />
        </div>

        <div className="form-group">
          <label>Payment Method</label>
          <select
            value={checkoutData.payment_method}
            onChange={(e) => setCheckoutData({
              ...checkoutData,
              payment_method: e.target.value
            })}
          >
            <option value="card">Credit/Debit Card</option>
            <option value="paypal">PayPal</option>
            <option value="bank">Bank Transfer</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading || cart.length === 0}
          className="btn-checkout"
        >
          {loading ? 'Processing...' : `Place Order (${total.toFixed(2)})`}
        </button>
      </form>
    </div>
  );
}

export default Checkout;
```

### Backend Code

**File: `backend/orders/views.py`**

```python
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Order, OrderItem
from .serializers import OrderSerializer
from products.models import Product

class OrderViewSet(viewsets.ModelViewSet):
    """Order management API"""
    
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request):
        """
        Create a new order
        POST /api/orders/
        
        Expected data:
        {
            "items": [
                {"product": 1, "quantity": 2, "price": 99.99},
                {"product": 5, "quantity": 1, "price": 29.99}
            ],
            "total_amount": 229.97,
            "shipping_address": "123 Main St",
            "payment_method": "card"
        }
        """
        try:
            # Get items from request
            items_data = request.data.get('items', [])
            if not items_data:
                return Response(
                    {'error': 'No items in order'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Create order
            order = Order.objects.create(
                user=request.user,  # Current logged in user
                total_amount=request.data.get('total_amount'),
                shipping_address=request.data.get('shipping_address'),
                payment_method=request.data.get('payment_method'),
                status='pending'
            )

            # Add items to order
            for item_data in items_data:
                product_id = item_data.get('product')
                quantity = item_data.get('quantity')
                price = item_data.get('price')

                # Get product from database
                product = Product.objects.get(id=product_id)

                # Create order item
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=quantity,
                    price=price
                )

                # Update product stock
                product.stock -= quantity
                product.save()

            # Serialize and return created order
            serializer = OrderSerializer(order)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
```

**File: `backend/orders/models.py`**

```python
from django.db import models
from django.contrib.auth.models import User
from products.models import Product

class Order(models.Model):
    """Shopping order"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    shipping_address = models.TextField()
    payment_method = models.CharField(max_length=50)
    tracking_number = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.username}"


class OrderItem(models.Model):
    """Individual item in an order"""
    
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.IntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"
```

---

## Example 5: Dashboard with Data

### Frontend Code

**File: `frontend/src/pages/Dashboard.js`** (simplified)

```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState({
    products: { total_products: 0, total_sales: 0, avg_rating: 0 },
    orders: { total_orders: 0, total_revenue: 0 },
    users: { total_users: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats();
    }
  }, [isAuthenticated]);

  /**
   * Fetch all dashboard statistics
   */
  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      // Get all stats in parallel
      const [productsRes, ordersRes, usersRes] = await Promise.all([
        // Get products stats
        axios.get(
          `${API_CONFIG.ENDPOINTS.PRODUCTS}dashboard_stats/`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        ),
        // Get orders stats
        axios.get(
          `${API_CONFIG.ENDPOINTS.ORDERS}dashboard_stats/`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        ),
        // Get users stats
        axios.get(
          `${API_CONFIG.ENDPOINTS.USERS}dashboard_stats/`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        ),
      ]);

      // Update state with all stats
      setStats({
        products: productsRes.data,
        orders: ordersRes.data,
        users: usersRes.data
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        {/* Total Products Stat Card */}
        <div className="stat-card">
          <h3>📦 Total Products</h3>
          <p className="stat-value">{stats.products.total_products}</p>
          <p className="stat-label">Products in inventory</p>
        </div>

        {/* Total Sales Stat Card */}
        <div className="stat-card">
          <h3>💰 Total Sales</h3>
          <p className="stat-value">${stats.products.total_sales.toFixed(2)}</p>
          <p className="stat-label">Total revenue</p>
        </div>

        {/* Average Rating Stat Card */}
        <div className="stat-card">
          <h3>⭐ Average Rating</h3>
          <p className="stat-value">{stats.products.avg_rating.toFixed(2)}</p>
          <p className="stat-label">Out of 5</p>
        </div>

        {/* Total Orders Stat Card */}
        <div className="stat-card">
          <h3>🛒 Total Orders</h3>
          <p className="stat-value">{stats.orders.total_orders}</p>
          <p className="stat-label">Orders placed</p>
        </div>

        {/* Total Revenue Stat Card */}
        <div className="stat-card">
          <h3>💵 Total Revenue</h3>
          <p className="stat-value">${stats.orders.total_revenue.toFixed(2)}</p>
          <p className="stat-label">From all orders</p>
        </div>

        {/* Total Users Stat Card */}
        <div className="stat-card">
          <h3>👥 Total Users</h3>
          <p className="stat-value">{stats.users.total_users}</p>
          <p className="stat-label">Registered users</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
```

### Backend Code

```python
# File: backend/products/views.py

@action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
def dashboard_stats(self, request):
    """GET /api/products/dashboard_stats/"""
    total_products = Product.objects.count()
    total_sales = Product.objects.aggregate(Sum('sales'))['sales__sum'] or 0
    avg_rating = Product.objects.aggregate(Avg('average_rating'))['average_rating__avg'] or 0
    
    return Response({
        'total_products': total_products,
        'total_sales': float(total_sales),
        'avg_rating': round(float(avg_rating), 2),
    })

# File: backend/orders/views.py

@action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
def dashboard_stats(self, request):
    """GET /api/orders/dashboard_stats/"""
    total_orders = Order.objects.count()
    total_revenue = Order.objects.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
    
    return Response({
        'total_orders': total_orders,
        'total_revenue': float(total_revenue),
    })

# File: backend/users/views.py

@action(detail=False, methods=['get'], permission_classes=[AllowAny])
def dashboard_stats(self, request):
    """GET /api/users/dashboard_stats/"""
    total_users = User.objects.count()
    return Response({
        'total_users': total_users,
    })
```

---

## API Response Examples

### GET /api/products/

**Request:**
```javascript
axios.get('http://localhost:8000/api/products/')
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Premium Wireless Headphones",
    "description": "High quality audio with noise cancellation",
    "price": "99.99",
    "stock": 15,
    "category": "Electronics",
    "image": "http://localhost:8000/media/products/headphones.jpg",
    "average_rating": 4.5,
    "total_ratings": 120,
    "sales": 450,
    "created_at": "2026-01-01T10:00:00Z"
  },
  {
    "id": 2,
    "name": "Laptop Stand",
    "description": "Adjustable laptop stand for better ergonomics",
    "price": "29.99",
    "stock": 40,
    "category": "Office",
    "image": "http://localhost:8000/media/products/stand.jpg",
    "average_rating": 4.2,
    "total_ratings": 85,
    "sales": 280,
    "created_at": "2026-01-02T10:00:00Z"
  }
]
```

### POST /api/users/login/

**Request:**
```javascript
axios.post('http://localhost:8000/api/users/login/', {
  username: 'user@example.com',
  password: 'password123'
})
```

**Response (200 OK):**
```json
{
  "user": {
    "id": 3,
    "username": "user@example.com",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### POST /api/orders/

**Request:**
```javascript
axios.post('http://localhost:8000/api/orders/', {
  items: [
    { product: 1, quantity: 2, price: 99.99 },
    { product: 5, quantity: 1, price: 29.99 }
  ],
  total_amount: 229.97,
  shipping_address: "123 Main Street",
  payment_method: "card"
}, {
  headers: { Authorization: `Bearer ${token}` }
})
```

**Response (201 Created):**
```json
{
  "id": 42,
  "user": 3,
  "items": [
    {
      "id": 101,
      "product": 1,
      "quantity": 2,
      "price": "99.99"
    },
    {
      "id": 102,
      "product": 5,
      "quantity": 1,
      "price": "29.99"
    }
  ],
  "total_amount": "229.97",
  "status": "pending",
  "shipping_address": "123 Main Street",
  "payment_method": "card",
  "created_at": "2026-01-11T10:30:45Z"
}
```

---

## Error Handling

```javascript
/**
 * Best practice error handling in React
 */
try {
  const response = await axios.get('/api/products/');
  setProducts(response.data);
} catch (error) {
  // Check if it's a server error (4xx, 5xx)
  if (error.response) {
    const status = error.response.status;
    const errorMessage = error.response.data.error || error.response.statusText;
    
    switch (status) {
      case 400:
        console.error('Bad Request:', errorMessage);
        break;
      case 401:
        console.error('Unauthorized - Please login');
        // Redirect to login
        break;
      case 403:
        console.error('Forbidden - Access denied');
        break;
      case 404:
        console.error('Not Found - Resource does not exist');
        break;
      case 500:
        console.error('Server Error - Please try again later');
        break;
      default:
        console.error(`Error ${status}: ${errorMessage}`);
    }
  }
  // Network error
  else if (error.request) {
    console.error('Network error - Cannot reach server');
  }
  // Other errors
  else {
    console.error('Error:', error.message);
  }
}
```

---

## Best Practices

### 1. **Always use environment variables for API URL**
```javascript
// ✅ Good
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// ❌ Bad
const API_URL = 'http://localhost:8000/api';
```

### 2. **Centralize API configuration**
```javascript
// ✅ Good - All in one place
export const API_CONFIG = {
  BASE_URL: API_BASE,
  ENDPOINTS: {
    PRODUCTS: `${API_BASE}/products`,
    ORDERS: `${API_BASE}/orders`,
  }
};

// ❌ Bad - Scattered everywhere
const url1 = 'http://localhost:8000/api/products';
const url2 = 'http://localhost:8000/api/orders';
```

### 3. **Always include authentication token when needed**
```javascript
// ✅ Good
const response = await axios.get(endpoint, {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

// ❌ Bad
const response = await axios.get(endpoint);
```

### 4. **Show loading and error states**
```javascript
// ✅ Good
if (loading) return <div>Loading...</div>;
if (error) return <div>Error: {error}</div>;
return <div>{data}</div>;

// ❌ Bad
return <div>{data}</div>;  // What if data is still loading?
```

### 5. **Use async/await with try-catch**
```javascript
// ✅ Good
const fetchData = async () => {
  try {
    const response = await axios.get(url);
    setData(response.data);
  } catch (error) {
    setError(error.message);
  }
};

// ❌ Bad
const fetchData = () => {
  axios.get(url).then(response => {
    setData(response.data);
  });
};
```

---

**You now have complete practical examples of how the application works! 🎉**
