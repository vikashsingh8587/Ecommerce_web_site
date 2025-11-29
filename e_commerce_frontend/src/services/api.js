import axios from 'axios';

// Use a relative base URL so the Create React App dev server proxy (package.json `proxy`) is applied.
// This keeps dev requests routed through the frontend server and avoids CORS during development.
const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies for session-based auth
});

// Add request interceptor to include auth token if available
api.interceptors.request.use(
  (config) => {
    // Session-based auth - cookies are automatically included with withCredentials: true
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect automatically - let components handle 401 errors
    // This prevents infinite redirect loops
    return Promise.reject(error);
  }
);

const apiService = {
  // Products
  getProducts: (page = 0, size = 100, filters = {}) => {
    const filterKeys = Object.keys(filters);
    console.log('getProducts called with:', { page, size, filters, filterKeys });
    if (filterKeys.length > 0) {
      console.log('Using POST /products/filter');
      return api.post(`/products/filter?page=${page}&size=${size}`, filters);
    }
    console.log('Using GET /products/paged');
    return api.get(`/products/paged?page=${page}&size=${size}`);
  },
  
  searchProducts: (query, page = 0, size = 100) => 
    api.get(`/products/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`),
  
  getProductById: (id) => api.get(`/products/${id}`),
  
  // Categories
  getCategories: () => api.get('/categories'),
  
  getCategoryById: (id) => api.get(`/categories/${id}`),
  
  // Brands
  getBrands: () => api.get('/brands'),
  
  getBrandById: (id) => api.get(`/brands/${id}`),

  // Cart
  getCart: (userId) => api.get(`/carts/user/${userId}`),
  addToCart: (userId, productId, quantity = 1) => 
    api.post(`/carts/user/${userId}/items`, { productId, quantity }),
  updateCartItem: (userId, cartItemId, quantity) =>
    api.put(`/carts/user/${userId}/items/${cartItemId}`, { quantity }),
  removeFromCart: (userId, cartItemId) =>
    api.delete(`/carts/user/${userId}/items/${cartItemId}`),
  clearCart: (userId) => api.delete(`/carts/user/${userId}`),

  // Auth
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),

  // Cart (now uses authenticated user automatically)
  getCart: () => api.get('/carts'),
  addToCart: (productId, quantity = 1) => 
    api.post('/carts/items', { productId, quantity }),
  updateCartItem: (cartItemId, quantity) =>
    api.put(`/carts/items/${cartItemId}`, { quantity }),
  removeFromCart: (cartItemId) =>
    api.delete(`/carts/items/${cartItemId}`),
  clearCart: () => api.delete('/carts'),

  // Wishlist (now uses authenticated user automatically)
  getWishlist: () => api.get('/wishlists'),
  addToWishlist: (productId) =>
    api.post('/wishlists/items', { productId }),
  removeFromWishlist: (wishlistItemId) =>
    api.delete(`/wishlists/items/${wishlistItemId}`),
  checkProductInWishlist: (productId) =>
    api.get(`/wishlists/check/${productId}`),
  clearWishlist: () => api.delete('/wishlists'),

  // Address
  getAddresses: () => api.get('/addresses'),
  addAddress: (addressData) => api.post('/addresses', addressData),
  updateAddress: (addressId, addressData) => api.put(`/addresses/${addressId}`, addressData),
  deleteAddress: (addressId) => api.delete(`/addresses/${addressId}`),
  getAddressById: (addressId) => api.get(`/addresses/${addressId}`),
  setDefaultAddress: (addressId) => api.put(`/addresses/${addressId}/default`),

  // Checkout & Orders
  getCheckoutSummary: () => api.get('/orders/checkout/summary'),
  createOrder: (orderData) => api.post('/orders', orderData),
  processPayment: (orderId, paymentData) => api.post(`/orders/${orderId}/payment`, paymentData),
  getOrderById: (orderId) => api.get(`/orders/${orderId}`),
  getAllOrders: () => api.get('/orders'),
  cancelOrder: (orderId) => api.put(`/orders/${orderId}/cancel`),
  
  // Admin - Products
  createProduct: (productData) => api.post('/products', productData),
  updateProduct: (productId, productData) => api.put(`/products/${productId}`, productData),
  deleteProduct: (productId) => api.delete(`/products/${productId}`),
  
  // Admin - Categories
  createCategory: (categoryData) => api.post('/categories', categoryData),
  updateCategory: (categoryId, categoryData) => api.put(`/categories/${categoryId}`, categoryData),
  deleteCategory: (categoryId) => api.delete(`/categories/${categoryId}`),
  
  // Admin - Brands
  createBrand: (brandData) => api.post('/brands', brandData),
  updateBrand: (brandId, brandData) => api.put(`/brands/${brandId}`, brandData),
  deleteBrand: (brandId) => api.delete(`/brands/${brandId}`),
  
  // ML Recommendations
  getProductRecommendations: (productId, limit = 8) => 
    api.get(`/recommendations/product/${productId}?limit=${limit}`),
  recordProductView: (currentProductId, previousProductId) =>
    api.post('/recommendations/record-view', null, {
      params: { 
        currentProductId: currentProductId.toString(), 
        previousProductId: previousProductId ? previousProductId.toString() : null 
      }
    }),

  // Reviews
  getAllReviews: () => api.get('/reviews'),
  getReviewsByProductId: (productId) => api.get(`/reviews/product/${productId}`),
  addReview: (productId, reviewData) => api.post(`/reviews/product/${productId}`, reviewData),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),

  // Stripe Payment
  createStripePaymentIntent: (orderId) => api.post(`/orders/${orderId}/stripe/create-payment-intent`),
  confirmStripePayment: (orderId, paymentIntentId) => 
    api.post(`/orders/${orderId}/stripe/confirm-payment`, { paymentIntentId }),
};

export default apiService;


