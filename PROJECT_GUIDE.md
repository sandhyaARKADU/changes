# E-Commerce Application - Complete Guide

## 📊 Project Overview

This is a **full-stack e-commerce application** with:
- **Backend**: Django REST API (Python)
- **Frontend**: React SPA (JavaScript)
- **Database**: SQLite
- **Features**: Product browsing, shopping cart, orders, user management

---

## 🏗️ Project Structure

```
ecommerce application/
├── backend/                    # Django REST Backend
│   ├── config/
│   │   ├── settings.py        # Django configuration
│   │   ├── urls.py            # Main URL routing
│   │   └── wsgi.py            # WSGI application
│   ├── products/              # Products app
│   │   ├── models.py          # Product model
│   │   ├── views.py           # Product views
│   │   ├── serializers.py     # DRF serializers
│   │   ├── urls.py            # Product URLs
│   │   └── admin.py           # Admin configuration
│   ├── orders/                # Orders app
│   │   ├── models.py          # Order & OrderItem models
│   │   ├── views.py           # Order views
│   │   ├── serializers.py     # Order serializers
│   │   └── urls.py            # Order URLs
│   ├── users/                 # Users app
│   │   ├── views.py           # User views (register, profile)
│   │   ├── serializers.py     # User serializers
│   │   └── urls.py            # User URLs
│   ├── manage.py              # Django management CLI
│   ├── requirements.txt        # Python dependencies
│   ├── db.sqlite3             # SQLite database
│   └── venv/                  # Python virtual environment
│
└── frontend/                   # React Frontend
    ├── src/
    │   ├── components/        # Reusable React components
    │   │   └── Navigation.js  # Top navigation bar
    │   ├── pages/            # Page components
    │   │   ├── Home.js       # Home page
    │   │   ├── ProductList.js # Products page
    │   │   ├── ProductDetail.js # Product details
    │   │   ├── Cart.js       # Shopping cart
    │   │   └── Checkout.js   # Checkout form
    │   ├── App.js            # Main app component
    │   ├── index.js          # Entry point
    │   └── index.css         # Global styles
    ├── public/
    │   └── index.html        # HTML template
    ├── package.json          # NPM dependencies
    └── node_modules/         # NPM packages
```

---

## 🔧 Backend Architecture (Django)

### Apps & Models

**1. Products App** (`products/`)
- **Model**: `Product`
  - name (CharField)
  - description (TextField)
  - price (DecimalField)
  - stock (IntegerField)
  - image (ImageField)
  - category (CharField)
  - created_at, updated_at (DateTimeField)

- **Serializer**: `ProductSerializer` - Converts Product to/from JSON
- **ViewSet**: `ProductViewSet` - Provides CRUD API endpoints
- **Admin**: Can add/edit products at `/admin`

**2. Orders App** (`orders/`)
- **Models**:
  - `Order` - User orders with status (pending, processing, shipped, etc.)
  - `OrderItem` - Individual items in an order

- **Serializer**: `OrderSerializer` - Nested with OrderItems
- **ViewSet**: `OrderViewSet` - Order management endpoints

**3. Users App** (`users/`)
- **Built-in Django User model**
- **Serializers**:
  - `UserSerializer` - User profile data
  - `UserRegistrationSerializer` - Registration endpoint
- **ViewSet**: `UserViewSet` - Register, get profile, etc.

### API Endpoints

```
Backend runs at: http://localhost:8000

Products:
  GET    /api/products/         → List all products (paginated)
  POST   /api/products/         → Create product (admin only)
  GET    /api/products/{id}/    → Get product details
  PUT    /api/products/{id}/    → Update product
  DELETE /api/products/{id}/    → Delete product

Orders:
  GET    /api/orders/           → List user's orders
  POST   /api/orders/           → Create new order
  GET    /api/orders/{id}/      → Get order details
  PUT    /api/orders/{id}/      → Update order status

Users:
  POST   /api/users/register/   → Register new user
  GET    /api/users/me/         → Get current user profile
  GET    /api/users/            → List all users (admin)

Admin:
  GET    /admin/                → Django admin panel
           Username: admin
           Password: admin123
```

---

## 🎨 Frontend Architecture (React)

### Pages

**1. Home** (`pages/Home.js`)
- Hero banner with "Shop Now" CTA
- Gradient background
- Link to products page

**2. ProductList** (`pages/ProductList.js`)
- Fetches products from `/api/products/`
- Grid layout (responsive)
- "Add to Cart" button for each product
- Loading & error states
- Pagination support

**3. ProductDetail** (`pages/ProductDetail.js`)
- Placeholder for individual product view
- Can be extended with full product info

**4. Cart** (`pages/Cart.js`)
- Shows all items in shopping cart
- Remove item functionality
- Cart total calculation
- Link to checkout

**5. Checkout** (`pages/Checkout.js`)
- Shipping form (first name, email, address, etc.)
- Order summary with total
- Place order button
- Two-column layout

### Components

**Navigation** (`components/Navigation.js`)
- Top navbar with logo
- Links to Home, Products, Cart
- Cart item counter
- Sticky positioning

### State Management

Currently using **React hooks** (useState):
```javascript
const [cart, setCart] = useState([])        // Cart items
const [products, setProducts] = useState([]) // Fetched products
const [loading, setLoading] = useState(true) // Loading states
```

### API Communication

Uses **axios** with base URL: `http://localhost:8000/api`
```javascript
const response = await axios.get('http://localhost:8000/api/products/')
```

---

## 🚀 Running the Application

### Step 1: Start Backend (Django)

```bash
cd backend
source venv/bin/activate        # Activate virtual environment
python manage.py runserver 8000 # Start Django on port 8000
```

✅ Django will run at: http://localhost:8000

### Step 2: Start Frontend (React)

Open **new terminal window** and run:

```bash
cd frontend
npm start                        # Start React on port 3000
```

✅ React will open at: http://localhost:3000 automatically

### Step 3: Access Admin Panel

Go to: http://localhost:8000/admin
- **Username**: `admin`
- **Password**: `admin123`

Add sample products here before testing the frontend.

---

## 📝 Database Schema

### Products Table
```sql
id | name | description | price | stock | category | image | created_at | updated_at
```

### Orders Table
```sql
id | user_id | status | total_price | created_at | updated_at
```

### OrderItems Table
```sql
id | order_id | product_id | quantity | price
```

### Users Table
```sql
(Django built-in auth_user table)
id | username | email | password | first_name | last_name | is_staff | is_superuser
```

---

## 🔑 Key Features

### ✅ Implemented
- Product listing with grid layout
- Add to cart functionality
- Shopping cart display
- Checkout form with shipping info
- Django admin panel for product management
- REST API for all features
- CORS enabled for frontend-backend communication
- Responsive design

### 🎯 TODO (Extensions)
- User authentication (login/register on frontend)
- Payment integration (Stripe, PayPal)
- Order confirmation emails
- Product search & filtering
- Product reviews & ratings
- Wishlist functionality
- Admin dashboard for sales analytics
- Inventory management

---

## 🛠️ Customization Guide

### Add New API Endpoint

**1. Create model in app/models.py**
```python
class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    rating = models.IntegerField()
    comment = models.TextField()
```

**2. Create serializer in app/serializers.py**
```python
class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'product', 'rating', 'comment']
```

**3. Create viewset in app/views.py**
```python
class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
```

**4. Register in urls.py**
```python
router.register(r'', ReviewViewSet)
```

**5. Call from React**
```javascript
const response = await axios.get('http://localhost:8000/api/reviews/')
```

---

## 🧪 Testing the Flow

1. **Go to Frontend**: http://localhost:3000
2. **Click "Shop Now"** → See products (if you added them in admin)
3. **Click "Add to Cart"** → Item added to cart
4. **Go to Cart** → See your items
5. **Click "Checkout"** → Fill shipping form
6. **Place Order** → Order created (check Django admin)

---

## 📦 Dependencies

### Backend (Python)
- Django 4.2.7 - Web framework
- djangorestframework 3.14.0 - REST API
- django-cors-headers 4.3.1 - Cross-origin requests
- python-dotenv 1.0.0 - Environment variables
- Pillow - Image handling

### Frontend (Node.js)
- react 18.2.0 - UI library
- react-router-dom 6.16.0 - Routing
- axios 1.6.0 - HTTP client
- react-scripts 5.0.1 - Build tools

---

## 🐛 Troubleshooting

**Port 8000 already in use?**
```bash
python manage.py runserver 8001
```

**Port 3000 already in use?**
```bash
PORT=3001 npm start
```

**Products not showing?**
1. Go to http://localhost:8000/admin
2. Log in (admin/admin123)
3. Add a product in the Products section
4. Refresh http://localhost:3000

**CORS Error?**
- Make sure Django is running on port 8000
- Check CORS_ALLOWED_ORIGINS in settings.py

**Database reset?**
```bash
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

---

## 📚 Next Steps

1. **Add authentication** - User login/signup
2. **Add payment** - Stripe integration
3. **Add product search** - Filter & search
4. **Add reviews** - Product ratings
5. **Deploy** - Use Heroku, Railway, or AWS

---

## 📞 Summary

Your app is a **modern full-stack e-commerce platform** with:
- ✅ Django REST backend
- ✅ React frontend
- ✅ Product management
- ✅ Shopping cart
- ✅ Order processing
- ✅ Admin panel

Both servers running locally, ready to develop and extend!
