import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './config/axiosConfig';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import MeeshoHome from './pages/MeeshoHome';
import BuyerHome from './pages/BuyerHome';
import SellerHome from './pages/SellerHome';
import DeliveryHome from './pages/DeliveryHome';
import Login from './pages/Login';
import RoleRegister from './pages/RoleRegister';
import RoleDashboard from './pages/RoleDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import SellerDashboard from './pages/dashboards/SellerDashboard';
import BuyerDashboard from './pages/dashboards/BuyerDashboard';
import DeliveryDashboard from './pages/dashboards/DeliveryDashboard';
import Wishlist from './pages/Wishlist';
import UserProfile from './pages/UserProfile';
import OrderDetails from './pages/OrderDetails';
import OrdersList from './pages/OrdersList';
import ForgotPassword from './pages/ForgotPassword';
import AddressManagement from './pages/AddressManagement';
import Navigation from './components/Navigation';
import MeeshoHeader from './components/MeeshoHeader';
import RoleSidebar from './components/RoleSidebar';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { CartProvider, useCart } from './hooks/useCart';
import { DashboardProvider } from './contexts/DashboardContext';
import './styles/variables.css';
import './App.css';

// Role-based Home Page Router
function HomePageRouter() {
  const { role } = useAuth();
  
  // Normalize role name (delivery_boy -> delivery)
  let normalizedRole = role;
  if (normalizedRole === 'delivery_boy') {
    normalizedRole = 'delivery';
  }

  switch(normalizedRole) {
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
}

// Role-specific route components
function RoleSpecificHome({ requiredRole, children }) {
  const { role, isAuthenticated } = useAuth();
  
  // Normalize role name (delivery_boy -> delivery)
  let normalizedRole = role;
  if (normalizedRole === 'delivery_boy') {
    normalizedRole = 'delivery';
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (normalizedRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppContent() {
  const { isAuthenticated, role } = useAuth();
  const { cart, wishlist, addToCart, updateCartQuantity, removeFromCart, clearCart, addToWishlist, removeFromWishlist, getCartTotal, getCartCount } = useCart();
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  const addToRecentlyViewed = (product) => {
    setRecentlyViewed(prev => {
      const filtered = prev.filter(item => item.id !== product.id);
      return [product, ...filtered].slice(0, 10);
    });
  };

  const cartItems = cart;
  const cartCount = getCartCount();
  const cartTotal = getCartTotal();

  return (
    <div className="app-layout">
      {isAuthenticated && <RoleSidebar />}
      <div className={`main-content ${isAuthenticated ? 'with-sidebar' : ''}`}>
        {!isAuthenticated && <MeeshoHeader />}
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <HomePageRouter />
              ) : (
                <MeeshoHome
                  addToCart={addToCart}
                  addToWishlist={addToWishlist}
                  recentlyViewed={recentlyViewed}
                />
              )
            }
          />
          <Route 
            path="/products" 
            element={
              <ProductList 
                addToCart={addToCart}
                addToWishlist={addToWishlist}
                removeFromWishlist={removeFromWishlist}
                wishlist={wishlist}
                addToRecentlyViewed={addToRecentlyViewed}
              />
            } 
          />
          <Route 
            path="/products/:id" 
            element={
              <ProductDetail 
                addToCart={addToCart}
                addToWishlist={addToWishlist}
                removeFromWishlist={removeFromWishlist}
                wishlist={wishlist}
                addToRecentlyViewed={addToRecentlyViewed}
              />
            } 
          />
          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                updateCartQuantity={updateCartQuantity}
                removeFromCart={removeFromCart}
                getCartTotal={cartTotal}
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <Wishlist
                wishlist={wishlist}
                removeFromWishlist={removeFromWishlist}
                addToCart={addToCart}
              />
            }
          />
          <Route 
            path="/checkout" 
            element={
              <PrivateRoute>
                <Checkout 
                  cart={cart}
                  getCartTotal={cartTotal}
                  clearCart={clearCart}
                />
              </PrivateRoute>
            } 
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <RoleDashboard />
              </PrivateRoute>
            }
          />
          <Route 
            path="/login" 
            element={
              <PrivateRoute requireAuth={false}>
                <Login />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PrivateRoute requireAuth={false}>
                <RoleRegister />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/forgot-password" 
            element={<ForgotPassword />} 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute>
                <UserProfile />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/orders/:orderId" 
            element={
              <PrivateRoute>
                <OrderDetails />
              </PrivateRoute>
            } 
          />
          <Route
            path="/addresses"
            element={
              <PrivateRoute>
                <AddressManagement />
              </PrivateRoute>
            }
          />
          {/* Buyer Routes */}
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <OrdersList />
              </PrivateRoute>
            }
          />
          {/* Seller Routes */}
          <Route
            path="/my-products"
            element={
              <PrivateRoute>
                <SellerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <PrivateRoute>
                <SellerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/inventory"
            element={
              <PrivateRoute>
                <SellerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <PrivateRoute>
                <SellerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/seller"
            element={
              <RoleSpecificHome requiredRole="seller">
                <SellerHome />
              </RoleSpecificHome>
            }
          />
          {/* Delivery Routes */}
          <Route
            path="/deliveries"
            element={
              <PrivateRoute>
                <DeliveryDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/route-map"
            element={
              <PrivateRoute>
                <DeliveryDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/earnings"
            element={
              <PrivateRoute>
                <DeliveryDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/delivery"
            element={
              <RoleSpecificHome requiredRole="delivery">
                <DeliveryHome />
              </RoleSpecificHome>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <DashboardProvider>
          <Router>
            <AppContent />
          </Router>
        </DashboardProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;