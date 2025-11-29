import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await apiService.getCart();
      return response.data;
    } catch (error) {
      // If cart doesn't exist, return empty cart structure
      if (error.response?.status === 404) {
        return {
          id: null,
          userId: null,
          cartItems: [],
          totalItems: 0,
          totalPrice: 0,
        };
      }
      // Handle 403/401 - but don't show login prompt if user is authenticated in state
      // This might be a session issue, not an auth issue
      if (error.response?.status === 403 || error.response?.status === 401) {
        const state = getState();
        const isAuthenticated = state.auth?.isAuthenticated;
        if (isAuthenticated) {
          // User is authenticated but session might have expired - return empty cart
          console.warn('Cart access denied but user is authenticated - session might have expired');
          return {
            id: null,
            userId: null,
            cartItems: [],
            totalItems: 0,
            totalPrice: 0,
          };
        } else {
          // User is not authenticated - show login prompt
          return rejectWithValue('Please login to access your cart');
        }
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const response = await apiService.addToCart(productId, quantity);
      return response.data;
    } catch (error) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        return rejectWithValue('Please login to add items to cart');
      }
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to add to cart';
      return rejectWithValue(errorMsg);
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ cartItemId, quantity }, { rejectWithValue }) => {
    try {
      const response = await apiService.updateCartItem(cartItemId, quantity);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async ({ cartItemId }, { rejectWithValue }) => {
    try {
      const response = await apiService.removeFromCart(cartItemId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.clearCart();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to fetch cart');
      })
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to add to cart');
      })
      .addCase(updateCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to update cart item');
      })
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to remove from cart');
      })
      .addCase(clearCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.error = null;
        // Ensure cart is properly cleared
        if (action.payload && (!action.payload.cartItems || action.payload.cartItems.length === 0)) {
          state.cart = {
            ...action.payload,
            cartItems: [],
            totalItems: 0,
            totalPrice: 0,
          };
        }
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to clear cart');
      });
  },
});

export const { clearCartError } = cartSlice.actions;
export default cartSlice.reducer;

