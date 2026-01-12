# 📚 E-Commerce Application - Complete Step-by-Step Code Explanation

## 🎯 Table of Contents
1. [Project Overview](#project-overview)
2. [Project Architecture](#project-architecture)
3. [Backend Explained (Django)](#backend-explained)
4. [Frontend Explained (React)](#frontend-explained)
5. [API Communication Flow](#api-communication-flow)
6. [Line-by-Line Code Explanation](#line-by-line-code-explanation)
7. [How to Call API from Frontend](#how-to-call-api-from-frontend)
8. [Complete Request-Response Cycle](#complete-request-response-cycle)

---

## 🏢 Project Overview

### What is This Project?
This is a **Full-Stack E-Commerce Application** that lets users:
- Browse products
- View product details
- Add products to shopping cart
- Place orders
- User registration and login
- Admin dashboard

### Technology Stack
```
┌─────────────────────────────────────────────────┐
│                  USER BROWSER                    │
│  (What user sees - http://localhost:3000)       │
└──────────────────┬──────────────────────────────┘
                   │
        ┌──────────▼──────────┐
        │   FRONTEND (React)   │
        │  JavaScript/HTML/CSS │
        │  (port 3000)         │
        └──────────┬───────────┘
                   │
                   │ HTTP/API Calls
                   │ JSON format
                   │
        ┌──────────▼──────────────┐
        │   BACKEND (Django)       │
        │   Python REST API        │
        │   (port 8000)            │
        └──────────┬───────────────┘
                   │
        ┌──────────▼──────────┐
        │   DATABASE (SQLite)  │
        │   File: db.sqlite3   │
        │   Products, Orders,  │
        │   Users, etc.        │
        └──────────────────────┘
```

---

## 🏗️ Project Architecture

### Directory Structure
```
ecommerce application/
│
├── backend/                          # Django REST API (Python)
│   ├── config/                       # Django configuration
│   │   ├── settings.py              # 🔑 Main configuration file
│   │   ├── urls.py                  # 🔑 URL routing
│   │   ├── wsgi.py                  # Server application
│   │   └── asgi.py
│   │
│   ├── products/                     # Product management app
│   │   ├── models.py                # 🔑 Product database model
│   │   ├── views.py                 # 🔑 Product API endpoints
│   │   ├── serializers.py           # 🔑 Convert data to/from JSON
│   │   ├── urls.py                  # Product URL routes
│   │   ├── admin.py                 # Admin panel configuration
│   │   └── management/commands/
│   │       └── add_sample_products.py # Script to load sample data
│   │
│   ├── orders/                       # Order management app
│   │   ├── models.py                # Order & OrderItem models
│   │   ├── views.py                 # Order API endpoints
│   │   ├── serializers.py           # Order JSON conversion
│   │   └── urls.py
│   │
│   ├── users/                        # User management app
│   │   ├── views.py                 # 🔑 Login/Register/Dashboard
│   │   ├── serializers.py           # User JSON conversion
│   │   └── urls.py
│   │
│   ├── db.sqlite3                    # 🔑 SQLite database (40 products)
│   ├── requirements.txt              # Python dependencies
│   └── manage.py                     # Django command tool
│
├── frontend/                         # React Frontend (JavaScript)
│   ├── public/
│   │   └── index.html               # Main HTML page
│   │
│   ├── src/
│   │   ├── config/
│   │   │   ├── api.js               # 🔑 API configuration
│   │   │   └── axiosConfig.js       # 🔑 HTTP client setup
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.js           # 🔑 Authentication hook
│   │   │   └── useDashboard.js      # 🔑 Dashboard data fetching
│   │   │
│   │   ├── components/
│   │   │   ├── Navigation.js        # Top navigation bar
│   │   │   └── PrivateRoute.js      # 🔑 Protected routes
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.js              # 🔑 Home page (products)
│   │   │   ├── Login.js             # 🔑 Login page
│   │   │   ├── Register.js          # 🔑 Register page
│   │   │   ├── ProductList.js       # 🔑 All products page
│   │   │   ├── ProductDetail.js     # 🔑 Single product page
│   │   │   ├── Cart.js              # 🔑 Shopping cart
│   │   │   ├── Checkout.js          # Order creation
│   │   │   ├── Dashboard.js         # Admin dashboard
│   │   │   └── Wishlist.js          # Favorites list
│   │   │
│   │   ├── App.js                   # 🔑 Main app component
│   │   └── index.js                 # 🔑 Entry point
│   │
│   ├── package.json                 # JavaScript dependencies
│   └── .env                         # 🔑 Environment variables
│
└── Documentation files (README, GUIDES, etc.)
```

**Legend: 🔑 = Most important files to understand**

---

## 🔧 Backend Explained (Django)

### Step 1: Backend Entry Point

**File: `backend/manage.py`**
```bash
# This is how you run Django commands:
python manage.py runserver 8000      # Start web server
python manage.py migrate             # Run database migrations
python manage.py createsuperuser     # Create admin user
python manage.py add_sample_products # Load test data
```

### Step 2: Main Configuration

**File: `backend/config/settings.py`**
```python
# This file configures everything about Django
INSTALLED_APPS = [
    # ... Django default apps ...
    'products',      # Our product app
    'orders',        # Our order app
    'users',         # Our user app
    'rest_framework', # Django REST Framework
    'corsheaders',   # Allow frontend to call backend
]

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',  # Database file location
    }
}

CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',  # Allow frontend on port 3000
    'http://localhost:3001',  # Also allow port 3001
    # ...
]
```

**What this does:**
- Tells Django which apps to load
- Configures database location
- Allows frontend to communicate with backend

### Step 3: URL Routing

**File: `backend/config/urls.py`**
```python
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),                    # Admin panel
    path('api/products/', include('products.urls')),    # Products API
    path('api/orders/', include('orders.urls')),        # Orders API
    path('api/', include('users.urls')),                # Users API
]
```

**What this does:**
- Maps URLs to app handlers
- `/api/products/` → handled by products app
- `/api/orders/` → handled by orders app
- `/api/users/` → handled by users app

### Step 4: Database Models

**File: `backend/products/models.py`**
```python
from django.db import models

class Product(models.Model):
    """Represents a product in the e-commerce store"""
    
    # Define what fields each product has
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

    def __str__(self):
        return self.name
```

**What this does:**
- Defines the structure of products in database
- `name` = text field for product name
- `price` = decimal for product price
- `stock` = number of items available
- Django automatically creates a database table for this

**Example data in database:**
```
ID: 1
Name: "Premium Wireless Headphones"
Price: 99.99
Stock: 15
Category: "Electronics"
```

### Step 5: Converting Models to JSON (Serializers)

**File: `backend/products/serializers.py`**
```python
from rest_framework import serializers
from .models import Product

class ProductSerializer(serializers.ModelSerializer):
    """Convert Product model to/from JSON"""
    
    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'description',
            'price',
            'stock',
            'category',
            'image',
            'average_rating',
            'sales',
            'created_at'
        ]
```

**What this does:**
- Takes a Product object from database
- Converts it to JSON format for API response
- Also converts incoming JSON to Product objects

**Example:**
```python
# From database (Python object)
product = {
    'id': 1,
    'name': 'Headphones',
    'price': 99.99
}

# Converted to JSON (what API sends)
{
    "id": 1,
    "name": "Headphones",
    "price": 99.99,
    "description": "High quality audio",
    "stock": 15
}
```

### Step 6: API Views/Endpoints

**File: `backend/products/views.py`**
```python
from rest_framework import viewsets
from .models import Product
from .serializers import ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    """
    API endpoints for products:
    - GET /api/products/ - Get all products
    - GET /api/products/1/ - Get product with ID 1
    - POST /api/products/ - Create new product
    - PUT /api/products/1/ - Update product
    - DELETE /api/products/1/ - Delete product
    """
    
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
```

**What this does:**
- `viewsets.ModelViewSet` = provides automatic CRUD (Create, Read, Update, Delete)
- `queryset = Product.objects.all()` = get all products from database
- `serializer_class = ProductSerializer` = use ProductSerializer for JSON conversion

**Automatic endpoints:**
```
GET    /api/products/              → List all products
POST   /api/products/              → Create new product
GET    /api/products/1/            → Get product #1
PUT    /api/products/1/            → Update product #1
DELETE /api/products/1/            → Delete product #1
```

---

## 🎨 Frontend Explained (React)

### Step 1: Entry Point

**File: `frontend/src/index.js`**
```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Create root and render App component into #root element
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**What this does:**
- Finds the `<div id="root">` element in index.html
- Renders the App component into it
- Starts the entire React application

### Step 2: Main App Component

**File: `frontend/src/App.js`** (simplified)
```javascript
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Navigation from './components/Navigation';

// Import pages
import Home from './pages/Home';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Cart from './pages/Cart';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>  {/* Provide authentication context */}
      <BrowserRouter>  {/* Enable routing */}
        <Navigation />  {/* Top navigation bar */}
        
        <Routes>
          {/* Define all routes */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
```

**What this does:**
- `<AuthProvider>` = provides login/user data to entire app
- `<BrowserRouter>` = enables page navigation without reloading
- `<Routes>` = maps URLs to components

**User Navigation Example:**
```
User clicks "Products" → /products route → ProductList component renders
User clicks "Login" → /login route → Login component renders
```

### Step 3: API Configuration

**File: `frontend/src/config/api.js`** (🔑 MOST IMPORTANT)
```javascript
/**
 * Centralized API Configuration
 * This file controls how the frontend connects to the backend
 */

// Get API URL from environment variable, or use default
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Example: API_BASE = 'http://localhost:8000/api'

export const API_CONFIG = {
  BASE_URL: API_BASE,
  ENDPOINTS: {
    PRODUCTS: `${API_BASE}/products`,      // Full URL: http://localhost:8000/api/products
    ORDERS: `${API_BASE}/orders`,          // Full URL: http://localhost:8000/api/orders
    USERS: `${API_BASE}/users`,            // Full URL: http://localhost:8000/api/users
    TOKEN: `${API_BASE}/token`,
  }
};

// Helper function to get full endpoint URL
export const getEndpoint = (endpoint) => {
  return API_CONFIG.ENDPOINTS[endpoint] || `${API_BASE}${endpoint}`;
};

export default API_CONFIG;
```

**What this does:**
- Defines base URL for backend API
- Creates convenience constants for endpoints
- Allows easy switching of backend port/host

**How to use:**
```javascript
import API_CONFIG from './config/api';

// Instead of hardcoding:
// const url = 'http://localhost:8000/api/products/';

// Use:
const url = API_CONFIG.ENDPOINTS.PRODUCTS;
// Now if you change backend port, only update one place!
```

### Step 4: HTTP Client Setup (Axios)

**File: `frontend/src/config/axiosConfig.js`**
```javascript
/**
 * Axios Configuration
 * Sets up default headers and interceptors for API calls
 */

import axios from 'axios';
import API_CONFIG from './api';

// Set default base URL for all requests
axios.defaults.baseURL = API_CONFIG.BASE_URL;

// Set default headers (all requests will include these)
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Add token to requests if it exists
const setupAxiosInterceptors = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
        // All future requests will have: Authorization: Bearer TOKEN
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
};

setupAxiosInterceptors();

export default axios;
```

**What this does:**
- Configures `axios` (HTTP client library)
- Automatically adds authentication token to all requests
- Sets Content-Type header for all requests

### Step 5: Authentication Hook

**File: `frontend/src/hooks/useAuth.js`** (🔑 IMPORTANT)
```javascript
import { useState, useEffect, createContext, useContext } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';

const API_BASE = API_CONFIG.BASE_URL;
const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Check if user is already logged in when app starts
    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        // Look for token in storage
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        
        if (!token) {
            setLoading(false);
            return;  // No token = not logged in
        }

        try {
            // Set Authorization header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // Call backend to get user data
            const response = await axios.get(`${API_BASE}/users/me/`);
            
            // User is logged in
            setUser(response.data);
            setIsAuthenticated(true);
        } catch (error) {
            console.error('Auth check failed:', error);
            // Token is invalid/expired, clear it
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
        } finally {
            setLoading(false);
        }
    };

    const login = async (username, password, rememberMe = false) => {
        try {
            // Send login request to backend
            const response = await axios.post(`${API_BASE}/users/login/`, {
                username,
                password
            });

            const { user, access, refresh } = response.data;

            // Store tokens based on "Remember me" checkbox
            if (rememberMe) {
                localStorage.setItem('token', access);      // Long-term storage
                localStorage.setItem('refresh_token', refresh);
                localStorage.setItem('user', JSON.stringify(user));
            } else {
                sessionStorage.setItem('token', access);    // Session only
                sessionStorage.setItem('refresh_token', refresh);
                sessionStorage.setItem('user', JSON.stringify(user));
            }

            // Set auth header for future requests
            axios.defaults.headers.common['Authorization'] = `Bearer ${access}`;

            // Update React state
            setUser(user);
            setIsAuthenticated(true);

            return { success: true, user };
        } catch (error) {
            return { 
                success: false, 
                error: error.response?.data?.error || 'Login failed' 
            };
        }
    };

    const logout = () => {
        // Clear all stored data
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        
        // Remove Authorization header
        delete axios.defaults.headers.common['Authorization'];

        // Update React state
        setUser(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ user, loading, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
```

**What this does:**
- Manages user authentication state
- Provides `login()`, `logout()`, `checkAuthStatus()` functions
- Stores JWT token in localStorage/sessionStorage
- Provides authentication data to entire app

### Step 6: Using Components

**File: `frontend/src/pages/ProductList.js`** (Example)
```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_CONFIG from '../config/api';

function ProductList() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load products when component mounts
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            
            // Call backend API
            const response = await axios.get(
                API_CONFIG.ENDPOINTS.PRODUCTS
                // This becomes: http://localhost:8000/api/products
            );
            
            // response.data is the JSON array of products
            setProducts(response.data);
        } catch (error) {
            setError('Failed to load products');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div className="product-list">
            {products.map((product) => (
                <div key={product.id} className="product-card">
                    <h3>{product.name}</h3>
                    <p>${product.price}</p>
                    <p>{product.description}</p>
                    <button>Add to Cart</button>
                </div>
            ))}
        </div>
    );
}

export default ProductList;
```

**What this does:**
- When component loads, calls backend API
- Backend returns array of products (JSON)
- React renders each product as a card
- User sees list of products in browser

---

## 📡 API Communication Flow

### How Frontend and Backend Talk

```
┌─────────────────────┐
│   User Browser      │
│ (React Application) │
└──────────┬──────────┘
           │
           │ 1. User clicks "View Products"
           │
           ▼
    ┌──────────────────────────┐
    │   ProductList Component   │
    │   (React Component)       │
    └──────────┬───────────────┘
               │
               │ 2. useEffect hook runs
               │    Calls: fetchProducts()
               │
               ▼
    ┌──────────────────────────────┐
    │   axios HTTP Client           │
    │   (JavaScript Library)        │
    └──────────┬────────────────────┘
               │
               │ 3. Makes HTTP GET request
               │    URL: http://localhost:8000/api/products/
               │    Headers: {
               │      'Authorization': 'Bearer TOKEN',
               │      'Content-Type': 'application/json'
               │    }
               │
               ▼ (NETWORK)
    ┌──────────────────────────────┐
    │   Django Backend             │
    │   (Python Server)            │
    └──────────┬────────────────────┘
               │
               │ 4. Django receives request
               │    Routes to: ProductViewSet
               │
               ▼
    ┌──────────────────────────────┐
    │   ProductViewSet             │
    │   (API Endpoint Handler)      │
    └──────────┬────────────────────┘
               │
               │ 5. Queries database
               │    SELECT * FROM products;
               │
               ▼
    ┌──────────────────────────────┐
    │   SQLite Database            │
    │   (db.sqlite3)               │
    └──────────┬────────────────────┘
               │
               │ 6. Returns product data
               │    [
               │      {
               │        id: 1,
               │        name: "Laptop",
               │        price: 999.99,
               │        ...
               │      },
               │      {
               │        id: 2,
               │        name: "Phone",
               │        price: 599.99,
               │        ...
               │      }
               │    ]
               │
               ▼
    ┌──────────────────────────────┐
    │   ProductSerializer           │
    │   (Convert to JSON)           │
    └──────────┬────────────────────┘
               │
               │ 7. Send HTTP response
               │    Status: 200 OK
               │    Body: [JSON array of products]
               │
               ▼ (NETWORK)
    ┌──────────────────────────────┐
    │   axios Receives Response     │
    │   (JavaScript Client)         │
    └──────────┬────────────────────┘
               │
               │ 8. Parse JSON response
               │    response.data = array of products
               │
               ▼
    ┌──────────────────────────────┐
    │   setProducts(response.data)  │
    │   (Update React State)        │
    └──────────┬────────────────────┘
               │
               │ 9. React re-renders component
               │    with products
               │
               ▼
    ┌──────────────────────────────┐
    │   User Browser               │
    │   (Shows product list)        │
    └──────────────────────────────┘
```

---

## 🔍 Line-by-Line Code Explanation

### Example 1: Loading Products

**Frontend Code (React):**
```javascript
// 1. Import statements - bring in libraries we need
import React, { useState, useEffect } from 'react';  // React hooks
import axios from 'axios';                           // HTTP client
import API_CONFIG from '../config/api';              // API URLs

// 2. Component function - this is what renders
function ProductList() {
    // 3. State variables
    const [products, setProducts] = useState([]);
    // products = current value (empty array initially)
    // setProducts = function to update products
    
    const [loading, setLoading] = useState(true);
    // Shows "Loading..." while fetching data
    
    const [error, setError] = useState(null);
    // Error message if something goes wrong

    // 4. useEffect hook - runs when component loads
    useEffect(() => {
        fetchProducts();  // Call function to get products
    }, []);  // Empty array = run once on component load

    // 5. Function to fetch products from backend
    const fetchProducts = async () => {  // async = handles network delay
        try {
            setLoading(true);  // Show "Loading..."
            
            // Make HTTP GET request
            const response = await axios.get(
                API_CONFIG.ENDPOINTS.PRODUCTS
                // This is: http://localhost:8000/api/products
            );
            
            // response.data = array of products from backend
            // Example: [
            //   { id: 1, name: "Laptop", price: 999.99 },
            //   { id: 2, name: "Phone", price: 599.99 }
            // ]
            
            setProducts(response.data);  // Update React state
            // Now React will re-render with this data
        } catch (error) {
            // If API call fails
            setError('Failed to load products');
            console.error(error);
        } finally {
            // This runs regardless of success/failure
            setLoading(false);  // Hide "Loading..."
        }
    };

    // 6. Show loading message
    if (loading) return <div>Loading...</div>;
    
    // 7. Show error message
    if (error) return <div>{error}</div>;

    // 8. Show products (this runs if loading=false and no error)
    return (
        <div className="product-list">
            {products.map((product) => (
                // For each product, create a card
                <div key={product.id} className="product-card">
                    <h3>{product.name}</h3>
                    <p>${product.price}</p>
                    <p>{product.description}</p>
                </div>
            ))}
        </div>
    );
}

export default ProductList;
```

**Backend Code (Django) - What Processes This Request:**

```python
# File: backend/products/views.py

from rest_framework import viewsets
from .models import Product
from .serializers import ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    """
    This class automatically handles all product API requests:
    - GET /api/products/ → list()
    - POST /api/products/ → create()
    - GET /api/products/1/ → retrieve()
    - PUT /api/products/1/ → update()
    - DELETE /api/products/1/ → destroy()
    """
    
    # Get all products from database
    queryset = Product.objects.all()
    # queryset = SELECT * FROM products;
    
    # Use ProductSerializer to convert Product objects to JSON
    serializer_class = ProductSerializer
```

**What happens when you visit /products page:**

```
1. Component mounts (loads)
   └─> useEffect hook runs
       └─> fetchProducts() called

2. axios.get() sends HTTP request
   └─> GET http://localhost:8000/api/products
   └─> Headers: Authorization: Bearer TOKEN

3. Django receives request
   └─> config/urls.py routes to products.urls
       └─> ProductViewSet
           └─> list() method (from ModelViewSet)

4. list() method:
   └─> queryset = Product.objects.all()  (query database)
       └─> ProductSerializer converts to JSON
           └─> HTTP 200 response with JSON array

5. Frontend axios receives response
   └─> response.data = [product1, product2, ...]
       └─> setProducts() updates React state
           └─> Component re-renders with products
               └─> User sees product list in browser
```

---

### Example 2: Login User

**Frontend Code (React):**
```javascript
// File: frontend/src/pages/Login.js

import { useAuth } from '../hooks/useAuth';

function Login() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        rememberMe: false
    });
    
    const { login } = useAuth();  // Get login function from auth hook

    const handleSubmit = async (e) => {
        e.preventDefault();  // Prevent page refresh

        // Call login function from useAuth hook
        const result = await login(
            formData.username,
            formData.password,
            formData.rememberMe
        );

        if (result.success) {
            // Login successful
            // User data is stored in global context
            // Can now access user info anywhere with useAuth hook
            navigate('/dashboard');
        } else {
            // Login failed
            setError(result.error);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Username or Email"
            />
            <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
            />
            <button type="submit">Sign In</button>
        </form>
    );
}
```

**Backend Code (Django):**
```python
# File: backend/users/views.py

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken

class UserViewSet(viewsets.ModelViewSet):
    
    @action(detail=False, methods=['post'])
    def login(self, request):
        """
        Handle POST /api/users/login/
        """
        username = request.data.get('username')
        password = request.data.get('password')

        if not username or not password:
            return Response({
                'error': 'Both username and password are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Try to authenticate user
        user = authenticate(username=username, password=password)

        # If username authentication fails, try email
        if not user:
            try:
                user_obj = User.objects.get(email=username)
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                pass

        # If user found
        if user:
            # Create JWT tokens
            refresh = RefreshToken.for_user(user)
            
            # Send tokens back
            return Response({
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                },
                'refresh': str(refresh),
                'access': str(refresh.access_token),  # Token for API calls
            })
        
        # Login failed
        return Response({
            'error': 'Invalid credentials'
        }, status=status.HTTP_401_UNAUTHORIZED)
```

**What happens during login:**

```
1. User enters username and password, clicks "Sign In"
   └─> handleSubmit() runs

2. Frontend calls login(username, password, rememberMe)
   └─> axios.post('http://localhost:8000/api/users/login/', {
           username: "user@example.com",
           password: "password123"
       })

3. Django backend receives POST request
   └─> UserViewSet.login() method runs
       └─> authenticate(username, password)
           └─> Check if user exists in database
               └─> Check if password is correct

4. If valid:
   └─> Generate JWT token
       └─> Create refresh token
           └─> Return JSON response:
               {
                   "user": {...},
                   "access": "eyJhbGc...",  // Token
                   "refresh": "eyJhbGc..."
               }

5. Frontend receives response
   └─> response.data = { user, access, refresh }
       └─> if (rememberMe)
           └─> localStorage.setItem('token', access)
       └─> axios.defaults.headers.common['Authorization'] = 'Bearer access'
           └─> setUser(response.data.user)
               └─> navigate('/dashboard')

6. Now every API call includes the token:
   └─> GET /api/products/
       └─> Headers: Authorization: Bearer eyJhbGc...
           └─> Backend recognizes user is logged in
```

---

## 🔗 How to Call API from Frontend

### Method 1: Using axios directly

```javascript
import axios from 'axios';
import API_CONFIG from '../config/api';

// GET request
const getProducts = async () => {
    try {
        const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);
        console.log(response.data);  // Array of products
    } catch (error) {
        console.error('Error:', error);
    }
};

// POST request (create)
const createProduct = async (productData) => {
    try {
        const response = await axios.post(
            API_CONFIG.ENDPOINTS.PRODUCTS,
            productData  // { name: "New Product", price: 99.99, ... }
        );
        console.log('Created:', response.data);
    } catch (error) {
        console.error('Error:', error);
    }
};

// PUT request (update)
const updateProduct = async (productId, productData) => {
    try {
        const response = await axios.put(
            `${API_CONFIG.ENDPOINTS.PRODUCTS}${productId}/`,
            productData
        );
        console.log('Updated:', response.data);
    } catch (error) {
        console.error('Error:', error);
    }
};

// DELETE request
const deleteProduct = async (productId) => {
    try {
        await axios.delete(
            `${API_CONFIG.ENDPOINTS.PRODUCTS}${productId}/`
        );
        console.log('Deleted');
    } catch (error) {
        console.error('Error:', error);
    }
};
```

### Method 2: Using useAuth hook for authenticated requests

```javascript
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import API_CONFIG from '../config/api';

function MyComponent() {
    const { user, isAuthenticated } = useAuth();

    const getUserData = async () => {
        if (!isAuthenticated) {
            alert('Please login first');
            return;
        }

        try {
            // Axios automatically includes Authorization header
            const response = await axios.get(
                `${API_CONFIG.ENDPOINTS.USERS}me/`
            );
            console.log('User:', response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <button onClick={getUserData}>
            Get My Data
        </button>
    );
}
```

### Method 3: Custom hook for API calls

```javascript
// File: frontend/src/hooks/useApi.js

import { useState, useCallback } from 'react';
import axios from 'axios';

export const useApi = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const request = useCallback(async (config) => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios(config);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.error || 'API Error');
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { request, loading, error };
};

// Usage in component:
import { useApi } from '../hooks/useApi';

function MyComponent() {
    const { request, loading, error } = useApi();

    const fetchProducts = async () => {
        const products = await request({
            method: 'GET',
            url: 'http://localhost:8000/api/products/'
        });
        console.log(products);
    };

    return (
        <>
            <button onClick={fetchProducts} disabled={loading}>
                {loading ? 'Loading...' : 'Get Products'}
            </button>
            {error && <p>{error}</p>}
        </>
    );
}
```

---

## 🔄 Complete Request-Response Cycle

### Full Example: Adding Product to Cart

```
STEP 1: USER INTERACTION (Frontend)
═══════════════════════════════════

User clicks "Add to Cart" button on product page

    ┌─────────────────────────────────────┐
    │ ProductDetail.js Component          │
    │                                     │
    │ <button onClick={addToCart}>        │
    │   Add to Cart                       │
    │ </button>                           │
    └────────┬────────────────────────────┘
             │
             ▼
    Function addToCart() runs:
    
    const addToCart = async (productId) => {
        try {
            // Get user's cart from localStorage
            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            
            // Find product in cart
            const item = cart.find(item => item.id === productId);
            
            if (item) {
                // Already in cart, increase quantity
                item.quantity += 1;
            } else {
                // New item, add to cart
                cart.push({
                    id: productId,
                    quantity: 1
                });
            }
            
            // Save updated cart to localStorage
            localStorage.setItem('cart', JSON.stringify(cart));
            
            // Show success message
            alert('Added to cart!');
        } catch (error) {
            console.error('Error:', error);
        }
    };


STEP 2: CHECKOUT (Frontend → Backend)
══════════════════════════════════════

User clicks "Checkout" button

    ┌─────────────────────────────────────┐
    │ Checkout.js Component               │
    │                                     │
    │ Reads cart from localStorage        │
    │ Sends to backend                    │
    └────────┬────────────────────────────┘
             │
             ▼
    const handleCheckout = async () => {
        const cart = JSON.parse(localStorage.getItem('cart'));
        
        // Make API call to create order
        const response = await axios.post(
            'http://localhost:8000/api/orders/',
            {
                items: cart,
                total_amount: calculateTotal(cart),
                shipping_address: "123 Main St",
                payment_method: "card"
            },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        // Success! Order created
        console.log('Order ID:', response.data.id);
        localStorage.removeItem('cart');  // Clear cart
        navigate('/orders');  // Go to orders page
    };


STEP 3: HTTP REQUEST (Network)
═══════════════════════════════

HTTP POST request sent:

    ┌─────────────────────────────────────┐
    │ HTTP POST REQUEST                   │
    │ ─────────────────────────────────── │
    │                                     │
    │ URL: http://localhost:8000/api/     │
    │      orders/                        │
    │                                     │
    │ Headers:                            │
    │ - Content-Type: application/json    │
    │ - Authorization: Bearer TOKEN       │
    │                                     │
    │ Body (JSON):                        │
    │ {                                   │
    │   "items": [                        │
    │     { "id": 1, "quantity": 2 },    │
    │     { "id": 5, "quantity": 1 }     │
    │   ],                                │
    │   "total_amount": 199.98,           │
    │   "shipping_address": "123 Main",   │
    │   "payment_method": "card"          │
    │ }                                   │
    │                                     │
    └────────┬────────────────────────────┘
             │
             │ (Network transmission)
             │
             ▼


STEP 4: BACKEND PROCESSING (Django)
════════════════════════════════════

Django receives request and processes it:

    ┌──────────────────────────────────────┐
    │ 1. config/urls.py                    │
    │    Routes to: orders.urls            │
    │    Pattern: /api/orders/             │
    └────────┬─────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ 2. OrderViewSet.create()             │
    │    (DRF automatically calls this)     │
    │                                      │
    │    def create(self, request):        │
    │        serializer =                  │
    │          OrderSerializer(            │
    │            data=request.data         │
    │          )                           │
    │        if serializer.is_valid():     │
    │            serializer.save()         │
    │            return Response(          │
    │              serializer.data,        │
    │              status=201              │
    │            )                         │
    │        return Response(              │
    │          serializer.errors,          │
    │          status=400                  │
    │        )                             │
    └────────┬─────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ 3. OrderSerializer validates data    │
    │    Checks:                           │
    │    - All required fields present     │
    │    - Data types correct              │
    │    - Field values valid              │
    └────────┬─────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ 4. Save to database                  │
    │    INSERT INTO orders (              │
    │      user_id,                        │
    │      total_amount,                   │
    │      status,                         │
    │      created_at                      │
    │    ) VALUES (                        │
    │      3,                              │
    │      199.98,                         │
    │      'pending',                      │
    │      2026-01-11 10:30:45             │
    │    )                                 │
    │                                      │
    │    For each item in cart:            │
    │    INSERT INTO order_items (         │
    │      order_id,                       │
    │      product_id,                     │
    │      quantity,                       │
    │      price                           │
    │    ) VALUES (...)                    │
    └────────┬─────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ 5. Database returns created order    │
    │    Order ID: 42                      │
    │    Status: Created (201)             │
    └────────┬─────────────────────────────┘
             │


STEP 5: HTTP RESPONSE (Network)
════════════════════════════════

Backend sends response back:

    ┌─────────────────────────────────────┐
    │ HTTP 201 RESPONSE (Created)         │
    │ ─────────────────────────────────── │
    │                                     │
    │ Headers:                            │
    │ - Content-Type: application/json    │
    │ - Status: 201 Created               │
    │                                     │
    │ Body (JSON):                        │
    │ {                                   │
    │   "id": 42,                         │
    │   "user": 3,                        │
    │   "items": [                        │
    │     {                               │
    │       "id": 101,                    │
    │       "product": 1,                 │
    │       "quantity": 2,                │
    │       "price": "99.99"              │
    │     },                              │
    │     {                               │
    │       "id": 102,                    │
    │       "product": 5,                 │
    │       "quantity": 1,                │
    │       "price": "99.99"              │
    │     }                               │
    │   ],                                │
    │   "total_amount": "199.98",         │
    │   "status": "pending",              │
    │   "created_at": "2026-01-11T10..."  │
    │ }                                   │
    │                                     │
    └────────┬────────────────────────────┘
             │
             │ (Network transmission)
             │
             ▼


STEP 6: FRONTEND HANDLES RESPONSE
══════════════════════════════════

Frontend receives response and updates UI:

    ┌──────────────────────────────────────┐
    │ const handleCheckout = async () => { │
    │     const response = await axios...  │
    │     // Response received here!       │
    │     if (response.status === 201) {   │
    │         // Order created successfully│
    │         const orderId = response     │
    │           .data.id;                  │
    │                                      │
    │         // Clear cart                │
    │         localStorage.removeItem(     │
    │           'cart'                     │
    │         );                           │
    │                                      │
    │         // Navigate to order page    │
    │         navigate('/orders/' +        │
    │           orderId);                  │
    │                                      │
    │         // Show confirmation        │
    │         alert('Order created! #' +   │
    │           orderId);                  │
    │     }                                │
    │ }                                    │
    └────────┬──────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────────────┐
    │ USER SEES:                           │
    │                                      │
    │ ✓ "Order created! #42"               │
    │                                      │
    │ Navigated to /orders/42              │
    │ Shows order details:                 │
    │ - Order ID: 42                       │
    │ - Total: $199.98                     │
    │ - Status: Pending                    │
    │ - Items: 2 items                     │
    │                                      │
    └──────────────────────────────────────┘
```

---

## 📊 Summary

### How Everything Connects

```
USER ← → BROWSER (React)
          ↓
     FRONTEND CODE
     ├─ components/ (UI)
     ├─ pages/ (Page components)
     ├─ hooks/ (useAuth, useDashboard, etc)
     ├─ config/ (api.js - API URLs)
     └─ App.js (Main app)
          ↓
     AXIOS HTTP CLIENT
     (Makes HTTP requests with token)
          ↓ (HTTP JSON)
     DJANGO BACKEND
     ├─ config/urls.py (Routes)
     ├─ products/ (Products API)
     ├─ orders/ (Orders API)
     ├─ users/ (Authentication)
     ├─ views.py (Handle requests)
     ├─ serializers.py (JSON conversion)
     └─ models.py (Database schema)
          ↓
     DATABASE (SQLite)
     ├─ products table
     ├─ orders table
     ├─ users table
     └─ order_items table
```

### Key Concepts Recap

1. **Frontend (React)**: What user sees and interacts with
2. **Backend (Django)**: Processes requests and manages data
3. **Database (SQLite)**: Stores all data persistently
4. **API (REST)**: Communication protocol between frontend and backend
5. **Authentication (JWT)**: Tokens to verify user identity
6. **Serialization**: Converting Python objects ↔ JSON

### Common API Calls Pattern

```javascript
// 1. Import
import axios from 'axios';
import API_CONFIG from '../config/api';

// 2. Make request
const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);
//                        ^^^^^^ HTTP method (GET, POST, PUT, DELETE)
//                                         ^^^^^^^^^^ endpoint URL
//                                         Backend responds with JSON

// 3. Use response
const products = response.data;  // Array from database
setProducts(products);           // Update React state
// React re-renders with new data
```

---

**Congratulations! You now understand the complete e-commerce application flow! 🎉**

The core cycle is:
1. **User clicks button** → React component
2. **Component calls API** → axios HTTP request
3. **Django receives request** → processes it
4. **Database queries** → returns data
5. **Response sent back** → JSON format
6. **Frontend updates** → React state changes
7. **UI re-renders** → user sees changes

Everything is connected through HTTP JSON API communication!
