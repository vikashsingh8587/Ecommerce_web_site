/**
 * API Service
 * Centralized API calls for the e-commerce application
 */

const API_BASE_URL = 'http://localhost:8080/api';

/**
 * Fetch wrapper with error handling
 */
const fetchAPI = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Product API
export const productAPI = {
  getProductById: (id) => fetchAPI(`/products/${id}`),
  getAllProducts: (page = 0, size = 20) => fetchAPI(`/products/paged?page=${page}&size=${size}`),
  searchProducts: (query, page = 0, size = 20) => 
    fetchAPI(`/products/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`),
  filterProducts: (filterDTO, page = 0, size = 20) => 
    fetchAPI(`/products/filter?page=${page}&size=${size}`, {
      method: 'POST',
      body: JSON.stringify(filterDTO),
    }),
};

// Review API
export const reviewAPI = {
  getReviewsByProductId: (productId) => fetchAPI(`/reviews/product/${productId}`),
  addReview: (productId, reviewData) => 
    fetchAPI(`/reviews/product/${productId}`, {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),
  getAllReviews: () => fetchAPI('/reviews'),
  getReviewById: (reviewId) => fetchAPI(`/reviews/${reviewId}`),
  deleteReview: (reviewId) => 
    fetchAPI(`/reviews/${reviewId}`, { method: 'DELETE' }),
};

// Recommendation API
export const recommendationAPI = {
  getRecommendations: (productId, limit = 8) => 
    fetchAPI(`/recommendations/product/${productId}?limit=${limit}`),
  recordView: (currentProductId, previousProductId = null) => 
    fetchAPI('/recommendations/record-view', {
      method: 'POST',
      body: JSON.stringify({ currentProductId, previousProductId }),
    }),
};

// Cart API
export const cartAPI = {
  getCartByUserId: (userId) => fetchAPI(`/carts/user/${userId}`),
  addItemToCart: (userId, item) => 
    fetchAPI(`/carts/user/${userId}/items`, {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateCartItem: (userId, cartItemId, quantity) => 
    fetchAPI(`/carts/user/${userId}/items/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  removeItemFromCart: (userId, cartItemId) => 
    fetchAPI(`/carts/user/${userId}/items/${cartItemId}`, { method: 'DELETE' }),
  clearCart: (userId) => 
    fetchAPI(`/carts/user/${userId}`, { method: 'DELETE' }),
};

// Wishlist API
export const wishlistAPI = {
  getWishlistByUserId: (userId) => fetchAPI(`/wishlists/user/${userId}`),
  addItemToWishlist: (userId, productId) => 
    fetchAPI(`/wishlists/user/${userId}/items`, {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),
  removeItemFromWishlist: (userId, wishlistItemId) => 
    fetchAPI(`/wishlists/user/${userId}/items/${wishlistItemId}`, { method: 'DELETE' }),
  checkProductInWishlist: (userId, productId) => 
    fetchAPI(`/wishlists/user/${userId}/check/${productId}`),
};

export default {
  productAPI,
  reviewAPI,
  recommendationAPI,
  cartAPI,
  wishlistAPI,
};



