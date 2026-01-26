# E-Commerce Application

A full-stack e-commerce application built with Python/Django backend and React frontend, supporting three distinct user roles: **Buyer**, **Seller**, and **Delivery Partner**.

## 🎯 Features

- **Multi-Role System**: Separate modules and webpages for Buyers, Sellers, and Delivery Partners
- **Product Management**: Complete CRUD operations for products
- **Order Management**: Full order lifecycle from placement to delivery
- **Shopping Cart & Wishlist**: Enhanced shopping experience
- **Payment Processing**: Multiple payment methods support
- **Order Tracking**: Real-time delivery status updates
- **Analytics Dashboard**: Role-specific analytics and insights
- **User Authentication**: JWT-based secure authentication

## 📁 Project Structure

```
ecommerce-application/
├── backend/              # Django REST API
│   ├── config/           # Django configuration
│   ├── products/         # Product management
│   ├── orders/           # Order management
│   ├── users/            # User management & authentication
│   ├── payments/         # Payment processing
│   ├── analytics/        # Analytics & reporting
│   └── manage.py         # Django CLI
│
├── frontend/             # React Application
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   │   └── dashboards/  # Role-specific dashboards
│   │   ├── hooks/        # Custom React hooks
│   │   └── config/       # Configuration files
│   └── package.json
│
├── database/             # Database files
│   └── db.sqlite3        # SQLite database (development)
│
└── docs/                 # Documentation
    ├── USER_FLOWS.md     # User flow documentation
    ├── API_ENDPOINTS.md  # API endpoint reference
    └── LOCAL_SETUP_GUIDE.md  # Setup instructions
```

## 🚀 Quick Start

### Automated Setup (Recommended)

Run the automated setup script:

```bash
chmod +x setup_local.sh
./setup_local.sh
```

This will set up everything automatically!

### Manual Setup

For detailed manual setup instructions, see **[LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)**

### Quick Manual Setup

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

**Access Points:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api
- Admin Panel: http://localhost:8000/admin

## Frontend Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm start
```

Frontend app will be available at: `http://localhost:3000`

## 🔌 API Endpoints

For complete API documentation, see **[API_ENDPOINTS.md](API_ENDPOINTS.md)**

### Main Endpoints

**Authentication:**
- `POST /api/users/register/` - Register new user
- `POST /api/users/login/` - User login
- `GET /api/users/me/` - Get current user

**Products:**
- `GET /api/products/` - List all products
- `GET /api/products/{id}/` - Get product details
- `POST /api/products/` - Create product (seller/admin)
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product

**Orders:**
- `GET /api/orders/` - List orders
- `POST /api/orders/` - Create order
- `GET /api/orders/{id}/` - Get order details
- `PATCH /api/orders/{id}/` - Update order status

**Cart & Wishlist:**
- `GET /api/orders/cart/` - Get cart
- `POST /api/orders/cart/` - Add to cart
- `GET /api/orders/wishlist/` - Get wishlist
- `POST /api/orders/wishlist/` - Add to wishlist

**Delivery:**
- `GET /api/orders/delivery/dashboard/` - Delivery dashboard
- `GET /api/orders/delivery/assigned/` - Assigned deliveries
- `PATCH /api/orders/delivery/{id}/` - Update delivery status

## 📚 Documentation

- **[USER_FLOWS.md](USER_FLOWS.md)** - Complete user flow documentation for all three roles
- **[API_ENDPOINTS.md](API_ENDPOINTS.md)** - Comprehensive API endpoint reference
- **[LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md)** - Detailed setup instructions
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Project organization guide

## 👥 User Roles

### 🔵 Buyer
- Browse and search products
- Add to cart and wishlist
- Place orders
- Track deliveries
- Manage addresses
- View order history

### 🟢 Seller
- Manage product inventory
- Process orders
- Track sales and revenue
- View analytics dashboard
- Handle customer orders

### 🟡 Delivery Partner
- View assigned deliveries
- Update delivery status
- Track routes
- View earnings
- Performance metrics

## 🔑 Key Features

### Backend
- RESTful API with Django REST Framework
- JWT-based authentication
- Role-based access control
- Product management (CRUD)
- Order management with status tracking
- Shopping cart and wishlist
- Payment processing
- Analytics and reporting
- Admin panel
- CORS enabled for frontend

### Frontend
- Role-based routing and navigation
- Product listing and browsing
- Shopping cart functionality
- Checkout process
- Order tracking
- Role-specific dashboards
- Responsive design
- React Router navigation
- Real-time updates

## Development

### Backend
- Add new products via admin panel
- View/manage orders in admin panel
- Create new API endpoints in app-specific `urls.py` files

### Frontend
- Modify pages in `src/pages/`
- Add new components in `src/components/`
- Update styles in `.css` files
- API calls use axios with base URL: `http://localhost:8000/api`

## Building for Production

### Backend
```bash
# Collect static files
python manage.py collectstatic

# Use gunicorn for production
pip install gunicorn
gunicorn config.wsgi
```

### Frontend
```bash
npm run build
# Outputs to build/ directory
```

## License

MIT
Frontend Languages & Technologies
JavaScript (Primary programming language for React application)
JSX (JavaScript XML syntax for React components)
CSS (Styling language)
HTML (Markup language, handled by React)
Total: 4 languages/technologies
Backend Languages & Technologies
Python (Primary programming language for Django framework)
SQL (Database query language for SQLite)
Total: 2 languages

Database
mysql(Database system using SQL)
Technology Stack Summary
Frontend Framework: React 18.2.0
Backend Framework: Django 4.2.7 with Django REST Framework 3.15.1
Database: SQLite 3
Authentication: JWT (JSON Web Tokens)
API Communication: Axios for HTTP requests
Routing: React Router DOM
Charts: Chart.js with react-chartjs-2
Styling: CSS modules
Overall: 3 main programming languages (JavaScript, Python, SQL) plus supporting technologies


Start New Task

backend/
├── config/
│   ├── urls.py          # Main URL configuration (/api/* routes)
│   └── settings.py      # Django settings
├── products/
│   ├── views.py         # ProductViewSet API logic
│   ├── models.py        # Product database models
│   ├── serializers.py   # Product data serialization
│   └── urls.py          # Product endpoints (/api/products/)
├── orders/
│   ├── views.py         # OrderViewSet API logic
│   ├── models.py        # Order database models
│   ├── serializers.py   # Order data serialization
│   └── urls.py          # Order endpoints (/api/orders/)
├── users/
│   ├── views.py         # UserViewSet API logic (login/register)
│   ├── serializers.py   # User data serialization
│   └── urls.py          # User endpoints (/api/users/)
└── manage.py            # Django CLI

frontend/
├── src/
│   ├── components/
│   │   ├── Navigation.js       # Main navigation bar
│   │   └── PrivateRoute.js     # Route protection component
│   ├── config/
│   │   ├── api.js              # API base URL configuration
│   │   └── axiosConfig.js      # Axios interceptors for auth
│   ├── hooks/
│   │   ├── useAuth.js          # Authentication hook (login/logout/register)
│   │   └── useDashboard.js     # Dashboard data hook
│   ├── pages/
│   │   ├── Home.js             # Landing page
│   │   ├── ProductList.js      # Product catalog
│   │   ├── ProductDetail.js    # Individual product view
│   │   ├── Cart.js             # Shopping cart
│   │   ├── Checkout.js         # Order checkout
│   │   ├── Wishlist.js         # User wishlist
│   │   ├── Login.js            # Login form
│   │   ├── Register.js         # Registration form
│   │   └── Dashboard.js        # User dashboard
│   ├── App.js                  # Main app component with routing
│   ├── App.css                 # Global styles
│   ├── index.js                # React app entry point
│   └── index.css               # Base styles
├── public/
│   └── index.html              # HTML template
├── package.json                # Dependencies and scripts
├── .env                        # Environment variables
└── .env.example                # Environment template





database Connection
The database connection is configured in backend/config/settings.py. This is backend configuration where Django connects to the database.

Lines 76-81: Defines the DATABASES dictionary with the default database using SQLite3 engine, pointing to db.sqlite3 file in the base directory. This is where the backend interacts with the database for all models (users, products, orders).
Endpoints
Endpoints are defined in URL configuration files, routing requests to backend views. These are backend entry points.

backend/users/urls.py
Line 1: Imports necessary modules for URL routing.
Line 2: Imports DefaultRouter from Django REST framework for automatic URL generation.
Line 3: Imports UserViewSet from views (backend logic).
Line 5-6: Creates a router and registers the 'users' endpoint with UserViewSet. This generates URLs like /users/, /users/register/, /users/login/, etc.
Lines 8-10: Includes the router URLs in the urlpatterns. This is where the backend exposes API endpoints for user-related operations.
Backend Logic
Backend logic is implemented in views, handling requests, business logic, and database interactions.

backend/users/views.py
Lines 1-9: Imports for REST framework, authentication, JWT tokens, and serializers.
Line 11: Defines UserViewSet class inheriting from ModelViewSet, providing CRUD operations for User model.
Line 12: Sets queryset to all User objects (database query).
Line 13: Uses UserSerializer for data serialization.
Lines 15-18: get_permissions method sets permissions: allows anyone for register/login/dashboard_stats, requires authentication otherwise.
Lines 20-37: register action (endpoint: /users/register/): Validates data with UserRegistrationSerializer, creates user, generates JWT tokens, returns user data and tokens.
Lines 39-76: login action (endpoint: /users/login/): Authenticates user with username/password (tries username then email), generates tokens if successful.
Lines 78-83: me action (endpoint: /users/me/): Returns current authenticated user's data using serializer.
Lines 85-92: dashboard_stats action (endpoint: /users/dashboard_stats/): Returns user statistics (total users count from database).
Frontend Logic
Frontend logic handles UI state, API calls, and user interactions in React components/hooks.

frontend/src/config/api.js
Lines 1-4: Comments explaining centralized API config.
Line 7: Sets API_BASE from environment variable or defaults to http://localhost:8000/api.
Lines 10-18: Exports API_CONFIG object with base URL and endpoint paths for products, orders, users, token. This centralizes API endpoint definitions for frontend use.
frontend/src/hooks/useAuth.js
Lines 1-3: Imports React hooks, axios for HTTP requests, and API config.
Line 5: Sets API_BASE from config.
Line 7: Creates AuthContext for sharing auth state.
Lines 9-15: useAuth hook to access context.
Lines 17-24: AuthProvider component manages auth state (user, loading, authenticated).
Lines 22-24: useEffect calls checkAuthStatus on mount.
Lines 26-53: checkAuthStatus function: Retrieves token from storage, sets axios auth header, calls /users/me/ endpoint to verify auth, updates state or clears tokens on failure.
Lines 56-90: login function: Posts to /users/login/ with credentials, stores tokens/user in storage, sets axios header, updates state.
Lines 92-: register function (partial): Posts to /users/register/, stores tokens, updates state (similar to login).

Start New Task



Database Schema
The database schema is defined in Django model files, which Django uses to create database tables via migrations.

backend/products/models.py
Lines 1-2: Imports Django models.
Lines 3-13: Defines Product model with fields: name (CharField), description (TextField), price (DecimalField), stock (IntegerField), image (URLField), category (CharField), average_rating/total_ratings (DecimalField/IntegerField), created_at/updated_at (DateTimeField). This creates the products table schema.
Lines 21-44: Defines Review model with fields: product (ForeignKey to Product), user_name/email (CharField/EmailField), rating (IntegerField with choices), comment (TextField), created_at/updated_at (DateTimeField), approved (BooleanField). Includes unique constraint on product+user_email. This creates the reviews table schema.
backend/orders/models.py
Lines 1-3: Imports models and references to User and Product models.
Lines 5-25: Defines Order model with fields: user (ForeignKey to User), status (CharField with choices), total_price (DecimalField), tracking_number (CharField), created_at/updated_at (DateTimeField). This creates the orders table schema.
Lines 27-34: Defines OrderItem model with fields: order (ForeignKey to Order), product (ForeignKey to Product), quantity (IntegerField), price (DecimalField). This creates the order items table schema.
backend/users/serializers.py
Lines 1-2: Imports serializers and User model.
Lines 4-7: UserSerializer uses Django's built-in User model (no custom schema here, uses Django auth tables).
Lines 9-21: UserRegistrationSerializer also uses the built-in User model, with custom create method to hash passwords.
Backend to Database Connection
The backend connects to the database via the configuration in backend/config/settings.py, as previously explained. Django's ORM (Object-Relational Mapping) handles the actual connections in views and models - for example, in backend/users/views.py, User.objects.all() queries the database, and in backend/users/views.py, User.objects.get(email=username) retrieves user data.
# fullstackecommerce
# fullstackecommerce
