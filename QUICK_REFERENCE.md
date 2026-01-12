# 📱 Quick Reference - Frontend to Backend Flow

## 🔗 The Complete Communication Chain

### 1️⃣ USER INTERACTION (Frontend)
```
User clicks button
    ↓
React component event handler
    ↓
Function executes (onClick, onChange, etc)
```

### 2️⃣ API REQUEST (Frontend)
```javascript
import axios from 'axios';
import API_CONFIG from './config/api';

// Make HTTP request
const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);
//    ^^^^^^              ^^^
//    HTTP method         URL
```

### 3️⃣ NETWORK TRANSMISSION
```
Frontend → HTTP Request → Backend
(JSON)    (GET/POST)     (Django)
```

### 4️⃣ DJANGO ROUTING (Backend)
```python
# backend/config/urls.py
urlpatterns = [
    path('api/products/', include('products.urls')),
]

# backend/products/urls.py
router.register(r'', ProductViewSet)

# URL matched, ProductViewSet.list() called
```

### 5️⃣ DATABASE QUERY (Backend)
```python
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()  # SELECT * FROM products
    serializer_class = ProductSerializer
```

### 6️⃣ SERIALIZATION (Backend)
```python
class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'price', ...]

# Python objects → JSON
```

### 7️⃣ HTTP RESPONSE (Backend)
```
Backend → HTTP 200 OK → Frontend
JSON Array

[
  { id: 1, name: "Product", price: 99.99 },
  { id: 2, name: "Product", price: 29.99 }
]
```

### 8️⃣ STATE UPDATE (Frontend)
```javascript
const response = await axios.get(...);
setProducts(response.data);  // Update React state
// Component re-renders with new data
```

### 9️⃣ UI RENDER (Frontend)
```
React renders component with new data
User sees updated content in browser
```

---

## 📊 Common API Endpoints

### Products
```
GET    /api/products/              → List all products
POST   /api/products/              → Create product (admin)
GET    /api/products/1/            → Get product #1
PUT    /api/products/1/            → Update product #1
DELETE /api/products/1/            → Delete product #1
GET    /api/products/dashboard_stats/ → Get product stats
```

### Orders
```
GET    /api/orders/                → List all orders
POST   /api/orders/                → Create new order
GET    /api/orders/1/              → Get order #1
PUT    /api/orders/1/              → Update order #1
GET    /api/orders/dashboard_stats/  → Get order stats
GET    /api/orders/recent_orders/  → Get recent orders
```

### Users
```
POST   /api/users/login/           → Login user
POST   /api/users/register/        → Register new user
GET    /api/users/me/              → Get current user (needs token)
GET    /api/users/dashboard_stats/ → Get user stats
```

---

## 🔐 Authentication Flow

### Step 1: Login
```javascript
// Frontend
const response = await axios.post('/api/users/login/', {
  username: 'user@example.com',
  password: 'password123'
});
// Response: { user, access, refresh }
```

### Step 2: Store Token
```javascript
// Frontend
localStorage.setItem('token', response.data.access);
// OR
sessionStorage.setItem('token', response.data.access);
```

### Step 3: Include Token in Requests
```javascript
// Frontend - All future requests include token
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Or manually:
await axios.get('/api/products/', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

### Step 4: Backend Validates Token
```python
# Backend
from rest_framework.permissions import IsAuthenticated

class MyViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    
    # Backend checks: Authorization header has valid JWT?
    # If yes → allow access
    # If no → return 401 Unauthorized
```

---

## 📝 Form Submission Flow

### Step 1: User fills form
```
User types in input fields
```

### Step 2: Capture form data
```javascript
const [formData, setFormData] = useState({
  name: '',
  email: ''
});

const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};

// In HTML:
<input name="name" onChange={handleChange} />
<input name="email" onChange={handleChange} />
```

### Step 3: Validate form
```javascript
const validateForm = () => {
  const errors = {};
  if (!formData.name) errors.name = 'Required';
  if (!formData.email) errors.email = 'Required';
  return errors;
};
```

### Step 4: Submit data
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;
  
  try {
    const response = await axios.post('/api/endpoint/', formData);
    alert('Success!');
  } catch (error) {
    alert(error.response.data.error);
  }
};
```

### Step 5: Show feedback
```javascript
if (loading) return <p>Submitting...</p>;
if (error) return <p className="error">{error}</p>;
return <p className="success">Success!</p>;
```

---

## 💾 Data Flow Patterns

### Pattern 1: Load Data on Component Mount
```javascript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await axios.get('/api/endpoint/');
      setData(response.data);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);  // Empty array = run once on mount

return loading ? <p>Loading...</p> : <div>{data}</div>;
```

### Pattern 2: Handle Form Submission
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    const response = await axios.post('/api/endpoint/', formData);
    setSuccess(true);
    // Maybe redirect or clear form
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};
```

### Pattern 3: Update Data After Creation
```javascript
const handleCreate = async () => {
  const response = await axios.post('/api/items/', newItem);
  setItems([...items, response.data]);  // Add new item to list
};
```

### Pattern 4: Refresh Data
```javascript
const handleRefresh = async () => {
  const response = await axios.get('/api/items/');
  setItems(response.data);
};

return (
  <>
    <button onClick={handleRefresh}>Refresh</button>
    <div>{items}</div>
  </>
);
```

---

## 🚨 Common HTTP Status Codes

```
200 OK                    → Success
201 Created              → Created successfully
400 Bad Request          → Invalid data sent
401 Unauthorized         → Need to login
403 Forbidden            → Don't have permission
404 Not Found            → Resource doesn't exist
500 Internal Server Error → Server problem
```

---

## 🔧 Debugging Tips

### Check Network Requests
```javascript
// In browser DevTools → Network tab
// See all API calls, responses, headers
```

### Log API Responses
```javascript
const response = await axios.get(url);
console.log('Response:', response);
console.log('Data:', response.data);
console.log('Status:', response.status);
```

### Check Authorization Header
```javascript
// In browser DevTools → Network tab
// Click any API request
// Look for Authorization header
// Should be: "Bearer TOKEN"
```

### Test API in Terminal
```bash
# Test API without frontend
curl -X GET http://localhost:8000/api/products/

# Test with authentication
curl -X GET http://localhost:8000/api/products/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test POST
curl -X POST http://localhost:8000/api/orders/ \
  -H "Content-Type: application/json" \
  -d '{"item_id": 1}'
```

---

## 📋 File Organization

### Configuration Files
```
frontend/src/config/
├── api.js              # 🔑 API endpoint URLs
└── axiosConfig.js      # 🔑 Axios configuration
```

### Components & Pages
```
frontend/src/
├── components/
│   ├── Navigation.js      # Top navbar
│   └── PrivateRoute.js    # Protected routes
└── pages/
    ├── Home.js            # Home page
    ├── ProductList.js     # All products
    ├── ProductDetail.js   # Single product
    ├── Login.js           # Login page
    ├── Register.js        # Register page
    ├── Cart.js            # Shopping cart
    ├── Checkout.js        # Order checkout
    ├── Dashboard.js       # Admin dashboard
    └── Wishlist.js        # Favorite items
```

### Hooks
```
frontend/src/hooks/
├── useAuth.js        # 🔑 Authentication logic
└── useDashboard.js   # 🔑 Dashboard data fetching
```

### Backend
```
backend/
├── config/
│   ├── urls.py       # 🔑 Main routing
│   └── settings.py   # 🔑 Configuration
├── products/
│   ├── models.py     # Product model
│   ├── views.py      # API endpoints
│   ├── serializers.py # JSON conversion
│   └── urls.py       # Routes
├── orders/
│   ├── models.py
│   ├── views.py
│   ├── serializers.py
│   └── urls.py
├── users/
│   ├── views.py
│   ├── serializers.py
│   └── urls.py
└── db.sqlite3        # 🔑 Database
```

---

## 🎯 Key Concepts Summary

| Concept | What It Does | Example |
|---------|-------------|---------|
| **State** | Stores component data | `const [products, setProducts] = useState([])` |
| **useEffect** | Runs code on component mount | `useEffect(() => { fetch... }, [])` |
| **axios** | Makes HTTP requests | `axios.get('/api/products/')` |
| **Token** | Proves user is logged in | `Bearer eyJhbGc...` |
| **Serializer** | Converts Python ↔ JSON | `ProductSerializer` |
| **ViewSet** | Provides CRUD API endpoints | `ProductViewSet` |
| **Model** | Database table structure | `class Product(models.Model)` |

---

## 🚀 Development Workflow

### When Adding a New Feature

1. **Backend First**
   ```
   Create model → Create serializer → Create viewset → Create routes
   ```

2. **Frontend Next**
   ```
   Create component → Create hook → Add state → Make API call
   ```

3. **Test Everything**
   ```
   Test API in curl → Test in React → Test in browser
   ```

### Example: Adding Product Reviews

**Backend:**
```python
# 1. Create model
class Review(models.Model):
    product = ForeignKey(Product)
    rating = IntegerField()
    comment = TextField()

# 2. Create serializer
class ReviewSerializer(ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'product', 'rating', 'comment']

# 3. Create viewset
class ReviewViewSet(ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

# 4. Register routes
router.register(r'reviews', ReviewViewSet)
```

**Frontend:**
```javascript
// 1. Create component
function ReviewForm({ productId }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // 2. Create submit handler
  const handleSubmit = async () => {
    const response = await axios.post('/api/reviews/', {
      product: productId,
      rating,
      comment
    });
    alert('Review posted!');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="number" value={rating} onChange={e => setRating(e.target.value)} />
      <textarea value={comment} onChange={e => setComment(e.target.value)} />
      <button type="submit">Post Review</button>
    </form>
  );
}
```

---

## 💡 Pro Tips

1. **Use environment variables for API URL**
   ```javascript
   const API = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
   ```

2. **Centralize API calls in hooks**
   ```javascript
   // Don't: Make API calls in every component
   // Do: Create custom hooks like useProducts(), useDashboard()
   ```

3. **Always include error handling**
   ```javascript
   try { ... } catch (error) { setError(error.message); }
   ```

4. **Show loading states**
   ```javascript
   if (loading) return <Spinner />;
   ```

5. **Use tokens for authentication**
   ```javascript
   Authorization: `Bearer ${token}`
   ```

6. **Test API endpoints with curl first**
   ```bash
   curl http://localhost:8000/api/products/
   ```

7. **Check browser DevTools Network tab**
   - See all API calls
   - Check request headers
   - Check response data

---

## 📞 How to Get Help

When debugging:
1. Check browser console for errors
2. Check Network tab for API responses
3. Check Django terminal for backend errors
4. Use `console.log()` to print variables
5. Test API with curl in terminal

---

**Now you have everything you need to understand and work with the e-commerce application! 🎉**

The key takeaway: **Frontend (React) calls Backend (Django) via HTTP API calls, Backend processes requests and returns JSON, Frontend updates UI with response data.**

That's the entire flow! Everything else is just details and best practices.
