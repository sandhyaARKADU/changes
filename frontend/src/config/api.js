const API_BASE = 'http://localhost:8000/api';

export const API_CONFIG = {
  BASE_URL: API_BASE,
  ENDPOINTS: {
    PRODUCTS: 'products/',
    PRODUCT_DETAIL: (id) => `products/${id}/`,
    PRODUCT_CATEGORIES: 'products/categories/',
    ORDERS: 'orders/',
    CART: 'orders/cart/',
    CART_ADD: 'orders/cart/add_item/',
    CART_UPDATE: 'orders/cart/update_item/',
    CART_REMOVE: 'orders/cart/remove_item/',
    CART_CLEAR: 'orders/cart/clear/',
    WISHLIST: 'orders/wishlist/',
    WISHLIST_ADD: 'orders/wishlist/add_product/',
    WISHLIST_REMOVE: 'orders/wishlist/remove_product/',
    USERS: 'users/',
    USER_REGISTER: 'users/register/',
    USER_LOGIN: 'users/login/',
    USER_ME: 'users/me/',
  }
};

export default API_CONFIG;