# Authentication Implementation Guide

## Overview

This document describes the complete authentication system implementation for the e-commerce application with three user roles: **Buyer**, **Seller**, and **Delivery Partner**.

## User Roles

1. **Buyer** - Customers who browse and purchase products
2. **Seller** - Users who manage products and orders
3. **Delivery Partner** - Users who handle order deliveries

## Authentication Flow

### 1. Login Process

**Location:** `frontend/src/pages/Login.js`

**Steps:**
1. User enters username/email and password
2. Form validation checks credentials
3. `login()` function from `useAuth` hook is called
4. API request sent to `/api/users/login/`
5. On success:
   - JWT tokens stored (localStorage or sessionStorage)
   - User data and role stored
   - Role is normalized (delivery_boy → delivery)
   - Redirect to role-specific homepage

**Role-based Redirects:**
```javascript
const roleHomePages = {
    'buyer': '/',              // BuyerHome page
    'seller': '/seller',       // SellerHome page
    'delivery': '/delivery',   // DeliveryHome page
    'admin': '/dashboard'      // AdminDashboard
};
```

### 2. Registration Process

**Location:** `frontend/src/pages/RoleRegister.js`

**Steps:**
1. User selects role (Buyer/Seller/Delivery)
2. Fills registration form
3. `register()` function from `useAuth` hook is called
4. API request sent to `/api/users/register/`
5. On success:
   - User account created
   - JWT tokens received and stored
   - Role stored and normalized
   - Auto-login and redirect to role-specific page

### 3. Logout Process

**Location:** `frontend/src/hooks/useAuth.js` and `frontend/src/components/RoleSidebar.js`

**Steps:**
1. User clicks logout button in sidebar
2. Confirmation dialog shown
3. `logout()` function called
4. API request to invalidate refresh token (optional)
5. All auth data cleared:
   - localStorage cleared
   - sessionStorage cleared
   - Authorization header removed
   - State reset
6. Redirect to `/login` page

### 4. Authentication State Management

**Location:** `frontend/src/hooks/useAuth.js`

**Features:**
- JWT token storage (localStorage/sessionStorage)
- Automatic token refresh on 401 errors
- Role normalization (delivery_boy → delivery)
- Persistent authentication across page refreshes
- Protected route handling

## Role-Based Routing

### Homepage Routing

**Location:** `frontend/src/App.js` - `HomePageRouter` component

```javascript
switch(role) {
    case 'admin':
        return <AdminDashboard />;
    case 'seller':
        return <SellerHome />;
    case 'delivery':
        return <DeliveryHome />;
    case 'buyer':
    default:
        return <BuyerHome />;
}
```

### Protected Routes

**Location:** `frontend/src/components/PrivateRoute.js`

- Checks authentication status
- Redirects to login if not authenticated
- Preserves intended destination for redirect after login

### Role-Specific Routes

**Location:** `frontend/src/App.js` - `RoleSpecificHome` component

- Verifies user has required role
- Redirects to home if role doesn't match
- Used for routes like `/seller` and `/delivery`

## Role Normalization

The application normalizes role names to ensure consistency:

```javascript
// delivery_boy → delivery
if (role === 'delivery_boy') {
    role = 'delivery';
}
```

**Applied in:**
- Login process
- Registration process
- Auth status check
- Role-based routing
- Sidebar display

## Sidebar Navigation

**Location:** `frontend/src/components/RoleSidebar.js`

**Features:**
- Role-based menu items
- Different navigation for each role
- Logout button
- User info display
- Active route highlighting

**Menu Items by Role:**

**Buyer:**
- Dashboard
- Shop
- My Orders
- Wishlist
- Cart

**Seller:**
- Dashboard
- My Products
- My Orders
- Inventory
- Analytics

**Delivery:**
- Dashboard
- Deliveries
- Route Map
- Earnings

## API Endpoints

### Authentication Endpoints

**Base URL:** `http://localhost:8000/api`

1. **Login**
   - `POST /api/users/login/`
   - Body: `{ username, password }`
   - Returns: `{ user, role, access, refresh }`

2. **Register**
   - `POST /api/users/register/`
   - Body: `{ username, email, password, role, ... }`
   - Returns: `{ user, role, access, refresh }`

3. **Get Current User**
   - `GET /api/users/me/`
   - Headers: `Authorization: Bearer <token>`
   - Returns: `{ user data with role }`

4. **Logout**
   - `POST /api/users/logout/`
   - Body: `{ refresh_token }`

5. **Refresh Token**
   - `POST /api/token/refresh/`
   - Body: `{ refresh }`
   - Returns: `{ access }`

## Storage Strategy

### Remember Me Option

- **Checked:** Uses `localStorage` (persists across browser sessions)
- **Unchecked:** Uses `sessionStorage` (cleared on browser close)

### Stored Data

```javascript
localStorage/sessionStorage:
- token (JWT access token)
- refresh_token (JWT refresh token)
- user (JSON stringified user object)
- role (user role: buyer/seller/delivery/admin)
```

## Security Features

1. **JWT Tokens**
   - Access token (60 minutes expiry)
   - Refresh token (7 days expiry)
   - Automatic refresh on 401 errors

2. **Token Storage**
   - Secure storage in localStorage/sessionStorage
   - Not accessible via JavaScript from other domains

3. **Protected Routes**
   - All authenticated routes require valid token
   - Automatic redirect to login on token expiry

4. **Role-Based Access**
   - Routes protected by role requirements
   - Unauthorized access redirected to home

## Testing Authentication

### Test Buyer Login

1. Navigate to `/register`
2. Select "Buyer" role
3. Fill registration form
4. Submit → Should redirect to `/` (BuyerHome)
5. Verify sidebar shows buyer menu items

### Test Seller Login

1. Navigate to `/register`
2. Select "Seller" role
3. Fill registration form
4. Submit → Should redirect to `/seller` (SellerHome)
5. Verify sidebar shows seller menu items

### Test Delivery Login

1. Navigate to `/register`
2. Select "Delivery" role
3. Fill registration form
4. Submit → Should redirect to `/delivery` (DeliveryHome)
5. Verify sidebar shows delivery menu items

### Test Logout

1. While logged in, click logout button in sidebar
2. Confirm logout
3. Should redirect to `/login`
4. Verify all auth data cleared

## Troubleshooting

### Issue: Wrong role after login

**Solution:**
1. Check browser console for errors
2. Verify API response includes correct role
3. Clear browser storage: `localStorage.clear()`
4. Re-login

### Issue: Not redirecting after login

**Solution:**
1. Check `Login.js` redirect logic
2. Verify role normalization
3. Check browser console for navigation errors

### Issue: Logout not working

**Solution:**
1. Check `logout()` function in `useAuth.js`
2. Verify API endpoint exists
3. Check browser console for errors

### Issue: Token expired errors

**Solution:**
1. Check token refresh logic
2. Verify refresh token is valid
3. Re-login if refresh fails

## Files Modified

1. `frontend/src/pages/Login.js` - Login form and redirect logic
2. `frontend/src/hooks/useAuth.js` - Authentication state management
3. `frontend/src/components/RoleSidebar.js` - Logout button and role display
4. `frontend/src/App.js` - Role-based routing
5. `frontend/src/components/RoleSidebar.css` - Logout button styling

## Next Steps

1. ✅ Login redirects to role-specific pages
2. ✅ Logout clears authentication and redirects
3. ✅ Role normalization implemented
4. ✅ Sidebar shows logout button
5. ✅ Protected routes working
6. ✅ Role-based menu items displayed

## Summary

The authentication system is now fully implemented with:
- ✅ Proper login/logout functionality
- ✅ Role-based routing (Buyer/Seller/Delivery)
- ✅ Role-specific homepages
- ✅ Protected routes
- ✅ Token management
- ✅ Logout button in sidebar
- ✅ Role normalization

Each user type now sees their appropriate homepage and modules after login!
