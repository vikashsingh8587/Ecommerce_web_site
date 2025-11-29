import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.getWishlist();
      return response.data;
    } catch (error) {
      if (error.response?.status === 404 || error.response?.status === 401) {
        return {
          id: null,
          userId: null,
          wishlistItems: [],
          totalItems: 0,
        };
      }
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const addToWishlist = createAsyncThunk(
  'wishlist/addToWishlist',
  async ({ productId }, { rejectWithValue }) => {
    try {
      const response = await apiService.addToWishlist(productId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const removeFromWishlist = createAsyncThunk(
  'wishlist/removeFromWishlist',
  async ({ wishlistItemId }, { rejectWithValue }) => {
    try {
      const response = await apiService.removeFromWishlist(wishlistItemId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const checkProductInWishlist = createAsyncThunk(
  'wishlist/checkProductInWishlist',
  async ({ productId }, { rejectWithValue }) => {
    try {
      const response = await apiService.checkProductInWishlist(productId);
      return { productId, inWishlist: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const clearWishlist = createAsyncThunk(
  'wishlist/clearWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.clearWishlist();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    wishlist: null,
    loading: false,
    error: null,
    productInWishlist: {}, // Track which products are in wishlist
  },
  reducers: {
    clearWishlistError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
        // Update productInWishlist map
        state.productInWishlist = {};
        if (action.payload?.wishlistItems) {
          action.payload.wishlistItems.forEach(item => {
            state.productInWishlist[item.productId] = true;
          });
        }
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Failed to fetch wishlist';
      })
      .addCase(addToWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
        // Update productInWishlist map
        if (action.payload?.wishlistItems) {
          action.payload.wishlistItems.forEach(item => {
            state.productInWishlist[item.productId] = true;
          });
        }
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || action.error?.message || 'Failed to add to wishlist');
      })
      .addCase(removeFromWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
        // Update productInWishlist map
        if (action.payload?.wishlistItems) {
          const productIds = new Set(action.payload.wishlistItems.map(item => item.productId));
          Object.keys(state.productInWishlist).forEach(productId => {
            if (!productIds.has(Number(productId))) {
              delete state.productInWishlist[productId];
            }
          });
        }
      })
      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Failed to remove from wishlist';
      })
      .addCase(checkProductInWishlist.fulfilled, (state, action) => {
        state.productInWishlist[action.payload.productId] = action.payload.inWishlist;
      })
      .addCase(clearWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
        state.productInWishlist = {};
      })
      .addCase(clearWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Failed to clear wishlist';
      });
  },
});

export const { clearWishlistError } = wishlistSlice.actions;
export default wishlistSlice.reducer;
