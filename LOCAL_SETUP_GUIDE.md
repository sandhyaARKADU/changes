# 🚀 Local Setup Guide - E-Commerce Application

This guide will help you set up and run the e-commerce application on your local machine.

## 📋 Prerequisites

Before starting, ensure you have the following installed:

- **Python 3.8+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 14+** - [Download Node.js](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** (optional, for version control)

### Verify Installation

```bash
python3 --version  # Should show Python 3.8 or higher
node --version     # Should show v14 or higher
npm --version     # Should show version number
```

---

## 🏗️ Project Structure

```
ecommerce-application/
├── backend/              # Django REST API
│   ├── config/           # Django settings
│   ├── products/         # Product management
│   ├── orders/           # Order management
│   ├── users/            # User management
│   ├── payments/         # Payment processing
│   ├── analytics/        # Analytics
│   └── manage.py         # Django CLI
│
├── frontend/             # React Application
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   │   └── dashboards/  # Role dashboards
│   │   ├── hooks/        # Custom hooks
│   │   └── config/       # Configuration
│   └── package.json
│
├── database/             # Database files
│   └── db.sqlite3        # SQLite database
│
└── docs/                 # Documentation
    ├── USER_FLOWS.md
    ├── API_ENDPOINTS.md
    └── PROJECT_STRUCTURE.md
```

---

## ⚡ Quick Setup (Automated)

### Option 1: Automated Setup Script

Run the setup script to automatically configure everything:

```bash
chmod +x setup_local.sh
./setup_local.sh
```

The script will:
- ✅ Check prerequisites
- ✅ Create virtual environment
- ✅ Install backend dependencies
- ✅ Install frontend dependencies
- ✅ Set up database
- ✅ Create environment files
- ✅ Create startup scripts

---

## 🔧 Manual Setup

### Step 1: Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python3 -m venv venv
   ```

3. **Activate virtual environment:**
   ```bash
   # On macOS/Linux:
   source venv/bin/activate
   
   # On Windows:
   venv\Scripts\activate
   ```

4. **Install dependencies:**
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

5. **Create environment file:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update:
   ```env
   SECRET_KEY=your-secret-key-here
   DEBUG=True
   ALLOWED_HOSTS=localhost,127.0.0.1
   ```

6. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

7. **Create superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```

8. **Load sample data (optional):**
   ```bash
   python manage.py setup_users
   python manage.py add_sample_products
   ```

### Step 2: Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and ensure:
   ```env
   REACT_APP_API_URL=http://localhost:8000/api
   REACT_APP_BACKEND_URL=http://localhost:8000
   ```

### Step 3: Create Database Directory

```bash
cd ..
mkdir -p database
```

---

## 🚀 Running the Application

### Option 1: Run Separately (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python manage.py runserver 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Option 2: Use Startup Scripts

**Backend only:**
```bash
./start_backend.sh
```

**Frontend only:**
```bash
./start_frontend.sh
```

**Both servers:**
```bash
./start_all.sh
```

---

## 🌐 Access Points

Once both servers are running:

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin
- **API Root**: http://localhost:8000/api/

---

## 👤 User Roles & Testing

### Create Test Users

You can create users through:
1. **Registration page**: http://localhost:3000/register
2. **Admin panel**: http://localhost:8000/admin
3. **Django shell**: `python manage.py shell`

### User Roles

1. **Buyer**
   - Register with role: "buyer"
   - Can browse products, add to cart, place orders
   - Access: BuyerHome, ProductList, Cart, Checkout

2. **Seller**
   - Register with role: "seller"
   - Can manage products, view orders, track sales
   - Access: SellerHome, Product Management, Order Management

3. **Delivery Partner**
   - Register with role: "delivery"
   - Can view assigned deliveries, update status
   - Access: DeliveryHome, Delivery Dashboard

4. **Admin**
   - Create via: `python manage.py createsuperuser`
   - Full access to all features
   - Access: Admin Dashboard

---

## 🧪 Testing the Application

### Test Buyer Flow

1. Register as buyer at `/register`
2. Browse products at `/products`
3. Add items to cart
4. Proceed to checkout at `/checkout`
5. Place order
6. View order details at `/orders/{orderId}`

### Test Seller Flow

1. Register as seller at `/register`
2. Login and access seller dashboard
3. Add products (via admin or API)
4. View orders from buyers
5. Update order status

### Test Delivery Flow

1. Register as delivery partner at `/register`
2. Login and access delivery dashboard
3. View assigned deliveries
4. Update delivery status

---

## 🔍 Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Find and kill process on port 8000
lsof -ti:8000 | xargs kill -9
```

**Migration errors:**
```bash
python manage.py migrate --run-syncdb
```

**Import errors:**
```bash
pip install -r requirements.txt --force-reinstall
```

**Database locked:**
```bash
# Make sure no other process is using the database
# Check if migrations are complete
python manage.py showmigrations
```

### Frontend Issues

**Port already in use:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Module not found:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build errors:**
```bash
npm cache clean --force
npm install
```

### CORS Issues

If you see CORS errors, ensure:
1. Backend CORS settings allow `http://localhost:3000`
2. Frontend `.env` has correct `REACT_APP_API_URL`
3. Both servers are running

### Database Issues

**Reset database (⚠️ Deletes all data):**
```bash
cd backend
rm database/db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

---

## 📚 Additional Documentation

- **User Flows**: See `USER_FLOWS.md` for detailed user journey documentation
- **API Endpoints**: See `API_ENDPOINTS.md` for complete API documentation
- **Project Structure**: See `PROJECT_STRUCTURE.md` for folder organization

---

## 🔐 Environment Variables

### Backend (.env)

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (SQLite for development)
DATABASE_URL=sqlite:///database/db.sqlite3

# Email (Console backend for development)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_BACKEND_URL=http://localhost:8000
```

---

## 📦 Dependencies

### Backend (requirements.txt)
- Django 4.2.7
- Django REST Framework 3.15.1
- Django CORS Headers
- JWT Authentication
- And more...

### Frontend (package.json)
- React 18.2.0
- React Router DOM
- Axios
- Chart.js
- And more...

---

## 🎯 Next Steps

1. ✅ Complete setup
2. ✅ Test all three user roles
3. ✅ Explore the application features
4. ✅ Review API endpoints
5. ✅ Customize for your needs

---

## 💡 Tips

- **Development**: Use SQLite for easy setup
- **Production**: Switch to PostgreSQL or MySQL
- **Email**: Configure SMTP for production
- **Security**: Change SECRET_KEY in production
- **Performance**: Enable caching in production

---

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review error messages carefully
3. Check Django/React console logs
4. Verify environment variables
5. Ensure all dependencies are installed

---

**Happy Coding! 🎉**
