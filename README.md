# E-Commerce Application

A full-stack e-commerce application built with Python/Django backend and React frontend.

## Project Structure

```
ecommerce application/
├── backend/          # Django REST API
│   ├── products/     # Product management
│   ├── orders/       # Order management
│   ├── users/        # User management
│   ├── config/       # Django configuration
│   └── manage.py     # Django CLI
└── frontend/         # React app
    ├── src/
    ├── public/
    └── package.json
```

## Backend Setup

### Prerequisites
- Python 3.8+
- pip

### Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file from example:
```bash
cp .env.example .env
```

5. Run migrations:
```bash
python manage.py migrate
```

6. Create superuser (admin):
```bash
python manage.py createsuperuser
```

7. Start development server:
```bash
python manage.py runserver
```

Backend API will be available at: `http://localhost:8000`
Admin panel: `http://localhost:8000/admin`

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

## API Endpoints

- `GET /api/products/` - List all products
- `POST /api/products/` - Create product (admin)
- `GET /api/products/{id}/` - Get product details
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product
- `GET /api/orders/` - List orders
- `POST /api/orders/` - Create order
- `GET /api/users/register` - Register new user
- `GET /api/users/me/` - Get current user info

## Features

### Backend
- RESTful API with Django REST Framework
- User authentication
- Product management
- Order management
- Admin panel
- CORS enabled for frontend

### Frontend
- Product listing and browsing
- Shopping cart functionality
- Checkout process
- Responsive design
- React Router navigation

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
