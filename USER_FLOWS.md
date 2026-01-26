# User Flows Documentation

## Overview
This e-commerce application supports three distinct user roles, each with their own modules and webpages:
- **Buyer**: Browse, purchase products, manage orders
- **Seller**: Manage products, handle orders, track sales
- **Delivery Partner**: Manage deliveries, track routes, update delivery status

---

## 🔵 BUYER USER FLOW

### Registration & Login
1. **Landing Page** (`/`)
   - View featured products
   - Browse categories
   - Access login/register

2. **Registration** (`/register`)
   - Select role: "Buyer"
   - Enter: username, email, password
   - Create account → Auto-login

3. **Login** (`/login`)
   - Enter credentials
   - Redirected to Buyer Home

### Buyer Homepage (`/` - when logged in as buyer)
- **Quick Actions**:
  - Browse Products
  - View Cart
  - View Orders
  - View Wishlist
- **Featured Products**: Display popular items
- **Categories**: Shop by category
- **Recently Viewed**: Quick access to recent products

### Product Browsing
1. **Product List** (`/products`)
   - View all products
   - Filter by category, price, rating
   - Search functionality
   - Add to cart/wishlist

2. **Product Detail** (`/products/:id`)
   - View product details
   - See reviews and ratings
   - Select quantity
   - Add to cart or wishlist
   - View seller information

### Shopping Cart
- **Cart Page** (`/cart`)
  - View all cart items
  - Update quantities
  - Remove items
  - View total price
  - Proceed to checkout

### Checkout Process
1. **Checkout** (`/checkout`)
   - Review cart items
   - Select/Add shipping address
   - Choose payment method (COD/Online)
   - Apply coupon codes
   - Place order

2. **Order Confirmation**
   - Order ID generated
   - Tracking number assigned
   - Redirect to order details

### Order Management
1. **Order Details** (`/orders/:orderId`)
   - View order information
   - Track delivery status
   - View order history
   - Cancel order (if pending)

2. **Order Tracking**
   - Real-time status updates
   - Delivery timeline
   - Delivery partner information

### Additional Features
- **Wishlist** (`/wishlist`): Save favorite products
- **User Profile** (`/profile`): Manage personal information
- **Address Management** (`/addresses`): Add/edit shipping addresses
- **Password Reset** (`/forgot-password`): Reset forgotten password

---

## 🟢 SELLER USER FLOW

### Registration & Login
1. **Registration** (`/register`)
   - Select role: "Seller"
   - Enter business details:
     - Business name
     - Business type
     - Tax ID
     - Business address
   - Account approval (admin approval may be required)

2. **Login** (`/login`)
   - Enter credentials
   - Redirected to Seller Home

### Seller Homepage (`/seller` or `/` when logged in as seller)
- **Dashboard Overview**:
  - Total Products
  - Total Orders
  - Total Revenue
  - Pending Orders
- **Quick Actions**:
  - Full Dashboard
  - My Products
  - My Orders
  - Analytics

### Product Management
1. **Add Products**
   - Product name, description
   - Price, stock quantity
   - Images
   - Category selection
   - Variants (size, color, etc.)

2. **Manage Products**
   - View all products
   - Edit product details
   - Update inventory
   - Activate/deactivate products
   - View product performance

### Order Management
1. **View Orders**
   - All orders from buyers
   - Filter by status (pending, confirmed, shipped, etc.)
   - Order details and customer information

2. **Process Orders**
   - Accept/Reject orders
   - Update order status:
     - Confirmed
     - Packed
     - Ready for pickup
     - Shipped
   - Assign delivery partner
   - Generate shipping labels

### Seller Dashboard (`/dashboard` - Seller view)
- **Sales Analytics**:
  - Revenue charts
  - Order trends
  - Top-selling products
  - Customer insights
- **Inventory Management**:
  - Low stock alerts
  - Stock levels
  - Product performance
- **Earnings**:
  - Commission calculations
  - Payout schedule
  - Transaction history

### Additional Features
- **Product Reviews**: View and respond to customer reviews
- **Customer Support**: Handle customer inquiries
- **Reports**: Generate sales and performance reports

---

## 🟡 DELIVERY PARTNER USER FLOW

### Registration & Login
1. **Registration** (`/register`)
   - Select role: "Delivery"
   - Enter delivery partner details:
     - Vehicle type
     - Service area
     - Contact information
   - Verification process (background check)

2. **Login** (`/login`)
   - Enter credentials
   - Redirected to Delivery Home

### Delivery Homepage (`/delivery` or `/` when logged in as delivery)
- **Today's Stats**:
  - Today's Deliveries
  - Pending Deliveries
  - Completed Today
  - Earnings Today
- **Quick Actions**:
  - Full Dashboard
  - My Deliveries
  - Route Map
  - Earnings

### Delivery Management
1. **View Assigned Deliveries**
   - List of assigned orders
   - Pickup locations
   - Delivery addresses
   - Customer contact information
   - Estimated delivery time

2. **Update Delivery Status**
   - **Assigned**: Order assigned to delivery partner
   - **Picked Up**: Package collected from seller
   - **In Transit**: On the way to customer
   - **Delivered**: Successfully delivered
   - **Failed**: Delivery attempt failed (with reason)

3. **Route Optimization**
   - View delivery route map
   - Optimized delivery sequence
   - GPS navigation integration
   - Real-time location tracking

### Delivery Dashboard (`/dashboard` - Delivery view)
- **Performance Metrics**:
  - Delivery success rate
  - Average delivery time
  - Customer ratings
  - On-time delivery percentage
- **Earnings Tracking**:
  - Daily earnings
  - Weekly/monthly totals
  - Incentives and bonuses
  - Payment history
- **Delivery History**:
  - Completed deliveries
  - Failed deliveries
  - Customer feedback

### Additional Features
- **Customer Communication**: Contact customers for delivery updates
- **Proof of Delivery**: Upload delivery confirmation (photo/signature)
- **Emergency Contacts**: Access support and emergency services
- **Performance Tips**: Best practices for efficient delivery

---

## 🔐 AUTHENTICATION FLOW

### Common for All Roles
1. **JWT Token Authentication**
   - Access token (60 minutes)
   - Refresh token (7 days)
   - Token stored in localStorage

2. **Role-Based Access Control**
   - Each user has a role (buyer, seller, delivery)
   - Routes protected based on role
   - API endpoints secured by role permissions

3. **Password Reset**
   - Request reset link via email
   - Verify reset token
   - Set new password

---

## 📱 NAVIGATION STRUCTURE

### Buyer Navigation
- Home → Products → Cart → Checkout → Orders
- Wishlist, Profile, Addresses

### Seller Navigation
- Dashboard → Products → Orders → Analytics
- Profile, Settings

### Delivery Navigation
- Dashboard → Deliveries → Route Map → Earnings
- Profile, Performance

---

## 🔄 ORDER STATUS FLOW

1. **Order Placed** (by buyer)
2. **Order Confirmed** (by seller)
3. **Packed** (seller prepares package)
4. **Ready for Pickup** (seller notifies delivery)
5. **Assigned** (delivery partner assigned)
6. **Picked Up** (delivery partner collects)
7. **In Transit** (on the way)
8. **Out for Delivery** (near customer)
9. **Delivered** (successful delivery)
10. **Failed** (if delivery fails, can retry)

---

## 🎯 KEY FEATURES BY ROLE

### Buyer Features
- ✅ Product browsing and search
- ✅ Shopping cart
- ✅ Wishlist
- ✅ Order placement
- ✅ Order tracking
- ✅ Product reviews
- ✅ Address management
- ✅ Payment processing

### Seller Features
- ✅ Product management (CRUD)
- ✅ Inventory management
- ✅ Order processing
- ✅ Sales analytics
- ✅ Revenue tracking
- ✅ Customer management
- ✅ Commission tracking

### Delivery Features
- ✅ Delivery assignment
- ✅ Route optimization
- ✅ Status updates
- ✅ Customer communication
- ✅ Proof of delivery
- ✅ Earnings tracking
- ✅ Performance metrics

---

## 📊 DASHBOARD OVERVIEWS

### Buyer Dashboard
- Order history
- Wishlist items
- Recently viewed
- Account settings

### Seller Dashboard
- Sales charts
- Order statistics
- Product performance
- Revenue analytics

### Delivery Dashboard
- Delivery statistics
- Route information
- Earnings breakdown
- Performance metrics

---

This documentation provides a comprehensive overview of all user flows in the application. Each role has distinct features and workflows tailored to their specific needs.
