# API Endpoints Documentation

## Base URL
- **Development**: `http://localhost:8000/api`
- **Production**: Configure in environment variables

---

## 🔐 Authentication Endpoints

### User Registration
```
POST /api/users/register/
```
**Request Body:**
```json
{
  "username": "buyer123",
  "email": "buyer@example.com",
  "password": "password123",
  "role": "buyer"  // Options: "buyer", "seller", "delivery"
}
```

**Response:**
```json
{
  "user": {...},
  "role": "buyer",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "message": "Registration successful"
}
```

### User Login
```
POST /api/users/login/
```
**Request Body:**
```json
{
  "username": "buyer123",  // or email
  "password": "password123"
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {...},
  "role": "buyer"
}
```

### Get Current User
```
GET /api/users/me/
```
**Headers:** `Authorization: Bearer <access_token>`

### Refresh Token
```
POST /api/token/refresh/
```
**Request Body:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Password Reset Request
```
POST /api/users/request-password-reset/
```
**Request Body:**
```json
{
  "email": "user@example.com"
}
```

### Password Reset
```
POST /api/users/reset-password/
```
**Request Body:**
```json
{
  "token": "reset-token",
  "new_password": "newpassword123"
}
```

---

## 📦 Product Endpoints

### List Products
```
GET /api/products/
```
**Query Parameters:**
- `category`: Filter by category
- `search`: Search products
- `min_price`: Minimum price
- `max_price`: Maximum price
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/products/?page=2",
  "previous": null,
  "results": [...]
}
```

### Get Product Details
```
GET /api/products/{id}/
```

### Create Product (Seller/Admin only)
```
POST /api/products/
```
**Headers:** `Authorization: Bearer <access_token>`
**Request Body:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": "99.99",
  "stock": 100,
  "image": "https://example.com/image.jpg",
  "category": "Electronics",
  "seller": 1
}
```

### Update Product (Seller/Admin only)
```
PUT /api/products/{id}/
PATCH /api/products/{id}/
```

### Delete Product (Seller/Admin only)
```
DELETE /api/products/{id}/
```

### Get Product Categories
```
GET /api/products/categories/
```

---

## 🛒 Order Endpoints

### List Orders
```
GET /api/orders/
```
**Headers:** `Authorization: Bearer <access_token>`
**Query Parameters:**
- `status`: Filter by status
- `seller`: Filter by seller (for sellers)
- `buyer`: Filter by buyer (for buyers)

### Get Order Details
```
GET /api/orders/{id}/
```

### Create Order
```
POST /api/orders/
```
**Headers:** `Authorization: Bearer <access_token>`
**Request Body:**
```json
{
  "items": [
    {
      "product": 1,
      "quantity": 2,
      "price": "99.99"
    }
  ],
  "shipping_address": "123 Main St",
  "shipping_city": "City",
  "shipping_state": "State",
  "shipping_postal_code": "12345",
  "payment_method": "COD"
}
```

### Update Order Status (Seller/Admin only)
```
PATCH /api/orders/{id}/
```
**Request Body:**
```json
{
  "status": "confirmed"  // Options: pending, confirmed, packed, shipped, delivered, cancelled
}
```

### Cancel Order
```
POST /api/orders/{id}/cancel/
```

---

## 🛍️ Cart Endpoints

### Get Cart
```
GET /api/orders/cart/
```
**Headers:** `Authorization: Bearer <access_token>`

### Add to Cart
```
POST /api/orders/cart/
```
**Request Body:**
```json
{
  "product": 1,
  "quantity": 2
}
```

### Update Cart Item
```
PATCH /api/orders/cart/{id}/
```
**Request Body:**
```json
{
  "quantity": 3
}
```

### Remove from Cart
```
DELETE /api/orders/cart/{id}/
```

### Clear Cart
```
DELETE /api/orders/cart/clear/
```

---

## ❤️ Wishlist Endpoints

### Get Wishlist
```
GET /api/orders/wishlist/
```

### Add to Wishlist
```
POST /api/orders/wishlist/
```
**Request Body:**
```json
{
  "product": 1
}
```

### Remove from Wishlist
```
DELETE /api/orders/wishlist/{id}/
```

---

## 📍 Address Endpoints

### List Addresses
```
GET /api/orders/addresses/
```

### Create Address
```
POST /api/orders/addresses/
```
**Request Body:**
```json
{
  "address_line_1": "123 Main St",
  "address_line_2": "Apt 4B",
  "city": "City",
  "state": "State",
  "postal_code": "12345",
  "country": "Country",
  "is_default": true
}
```

### Update Address
```
PATCH /api/orders/addresses/{id}/
```

### Delete Address
```
DELETE /api/orders/addresses/{id}/
```

---

## 📦 Order Tracking Endpoints

### Get Order Tracking
```
GET /api/orders/tracking/{order_id}/
```

### Create Tracking Update
```
POST /api/orders/tracking/
```
**Request Body:**
```json
{
  "order": 1,
  "status": "in_transit",
  "location": "Warehouse",
  "notes": "Package picked up"
}
```

---

## 🎫 Coupon Endpoints

### List Coupons
```
GET /api/orders/coupons/
```

### Get Coupon Details
```
GET /api/orders/coupons/{id}/
```

### Apply Coupon
```
POST /api/orders/coupons/apply/
```
**Request Body:**
```json
{
  "code": "SAVE10",
  "order": 1
}
```

### Create Coupon (Admin only)
```
POST /api/orders/coupons/
```

---

## 🚚 Delivery Endpoints

### Get Delivery Dashboard Stats
```
GET /api/orders/delivery/dashboard/
```
**Headers:** `Authorization: Bearer <access_token>` (Delivery role required)

### Get Assigned Deliveries
```
GET /api/orders/delivery/assigned/
```

### Update Delivery Status
```
PATCH /api/orders/delivery/{id}/
```
**Request Body:**
```json
{
  "status": "picked_up",  // Options: assigned, picked_up, in_transit, delivered, failed
  "notes": "Package collected from seller"
}
```

### Get Delivery History
```
GET /api/orders/delivery/history/
```

---

## 💳 Payment Endpoints

### Create Payment
```
POST /api/payments/
```
**Request Body:**
```json
{
  "order": 1,
  "payment_method": "COD",  // Options: COD, online, card, upi
  "amount": "199.99"
}
```

### Get Payment Details
```
GET /api/payments/{id}/
```

### List Payments
```
GET /api/payments/
```

---

## 📊 Analytics Endpoints

### Get Dashboard Stats
```
GET /api/analytics/dashboard-stats/
```
**Headers:** `Authorization: Bearer <access_token>`
**Response varies by role:**
- **Buyer**: Order history, wishlist count
- **Seller**: Sales, products, revenue
- **Delivery**: Deliveries, earnings
- **Admin**: All statistics

### Get Sales Analytics (Seller/Admin)
```
GET /api/analytics/sales/
```

### Get Product Analytics
```
GET /api/analytics/products/
```

---

## 👤 User Profile Endpoints

### Get User Profile
```
GET /api/users/{id}/
```

### Update User Profile
```
PATCH /api/users/{id}/
```
**Request Body:**
```json
{
  "profile": {
    "phone": "+1234567890",
    "address_line_1": "123 Main St",
    "city": "City",
    "state": "State"
  }
}
```

### Get Seller Profile
```
GET /api/users/seller/{id}/
```

---

## 🔍 Search & Filter

### Search Products
```
GET /api/products/?search=keyword
```

### Filter Products
```
GET /api/products/?category=Electronics&min_price=10&max_price=100
```

### Sort Products
```
GET /api/products/?ordering=price  // or -price for descending
```

---

## 📝 Response Format

### Success Response
```json
{
  "data": {...},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": {...}
}
```

### Pagination Response
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/endpoint/?page=2",
  "previous": null,
  "results": [...]
}
```

---

## 🔒 Authentication

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

Tokens are obtained via `/api/users/login/` or `/api/users/register/`

---

## 📋 Status Codes

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## 🎯 Role-Based Access

### Buyer
- Can access: Products, Cart, Wishlist, Orders (own), Profile
- Cannot access: Seller/Admin endpoints

### Seller
- Can access: Products (own), Orders (own), Analytics (own), Profile
- Can create/update/delete own products
- Can update order status for own orders

### Delivery
- Can access: Delivery assignments, Delivery updates, Earnings, Profile
- Can update delivery status
- Cannot access: Product management, Order creation

### Admin
- Full access to all endpoints
- Can manage users, products, orders
- Can view all analytics

---

This documentation covers all major API endpoints in the application. For detailed request/response schemas, refer to the Django REST Framework browsable API at `/api/` when the server is running.
