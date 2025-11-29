import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';

// Track ongoing requests to prevent race conditions
const ongoingRequests = new Map();

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { page = 0, size = 100, filters = {} } = params;
      const requestKey = `fetch_${page}_${size}_${JSON.stringify(filters)}`;
      
      // Cancel previous request if same request is in progress
      if (ongoingRequests.has(requestKey)) {
        const previousRequest = ongoingRequests.get(requestKey);
        if (previousRequest.abortController) {
          previousRequest.abortController.abort();
        }
      }
      
      const abortController = new AbortController();
      ongoingRequests.set(requestKey, { abortController, timestamp: Date.now() });
      
      try {
        const response = await apiService.getProducts(page, size, filters);
        ongoingRequests.delete(requestKey);
        return response.data;
      } catch (error) {
        ongoingRequests.delete(requestKey);
        if (error.name === 'AbortError') {
          return rejectWithValue('Request cancelled');
        }
        throw error;
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await apiService.getProductById(id);
      return response.data;
    } catch (error) {
      console.error('Error fetching product by ID:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchProducts = createAsyncThunk(
  'products/searchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { query, page = 0, size = 100 } = params;
      
      if (!query || !query.trim()) {
        // Return empty results for empty query
        return {
          content: [],
          pageNumber: 0,
          pageSize: size,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true
        };
      }
      
      const trimmedQuery = query.trim();
      const requestKey = `search_${trimmedQuery}_${page}_${size}`;
      
      // Cancel previous search request if same search is in progress
      if (ongoingRequests.has(requestKey)) {
        const previousRequest = ongoingRequests.get(requestKey);
        if (previousRequest.abortController) {
          previousRequest.abortController.abort();
        }
      }
      
      const abortController = new AbortController();
      ongoingRequests.set(requestKey, { abortController, timestamp: Date.now() });
      
      try {
        const response = await apiService.searchProducts(trimmedQuery, page, size);
        ongoingRequests.delete(requestKey);
        return response.data;
      } catch (error) {
        ongoingRequests.delete(requestKey);
        if (error.name === 'AbortError') {
          return rejectWithValue('Search cancelled');
        }
        throw error;
      }
    } catch (error) {
      console.error('Error searching products:', error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    currentProduct: null,
    loading: false,
    error: null,
    isInitialLoad: true,
    searchQuery: '',
    pagination: {
      pageNumber: 0,
      pageSize: 100,
      totalElements: 0,
      totalPages: 0,
    },
  },
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    clearSearch: (state) => {
      state.items = [];
      state.searchQuery = '';
      state.pagination = {
        pageNumber: 0,
        pageSize: 100,
        totalElements: 0,
        totalPages: 0,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        // Only show loading spinner if items are empty (initial load)
        if (state.items.length === 0 || state.isInitialLoad) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.isInitialLoad = false;
        state.searchQuery = ''; // Clear search query when fetching all products
        state.error = null; // Clear any previous errors
        
        const payload = action.payload || {};
        const content = payload.content || payload.items || [];
        console.log('Products fetched successfully:', content.length, 'items');
        state.items = Array.isArray(content) ? content : [];
        
        if (payload.pageNumber !== undefined) {
          state.pagination = {
            pageNumber: payload.pageNumber || 0,
            pageSize: payload.pageSize || 100,
            totalElements: payload.totalElements || content.length,
            totalPages: payload.totalPages || 1,
          };
        } else if (Array.isArray(content) && content.length > 0) {
          // If no pagination info, set defaults
          state.pagination = {
            pageNumber: 0,
            pageSize: 100,
            totalElements: content.length,
            totalPages: 1,
          };
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Failed to fetch products';
        state.items = [];
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Failed to fetch product';
      })
      .addCase(searchProducts.pending, (state, action) => {
        // Set search query immediately
        state.searchQuery = action.meta.arg?.query || '';
        // Only show loading if no items or initial load
        if (state.items.length === 0 || state.isInitialLoad) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.isInitialLoad = false;
        
        const payload = action.payload || {};
        const content = payload.content;
        state.items = Array.isArray(content) ? content : [];
        
        if (payload.pageNumber !== undefined) {
          state.pagination = {
            pageNumber: payload.pageNumber,
            pageSize: payload.pageSize,
            totalElements: payload.totalElements,
            totalPages: payload.totalPages,
          };
        }
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Search failed';
        // Don't clear items on error, keep previous results
      });
  },
});

export const { clearCurrentProduct, clearSearch } = productSlice.actions;
export default productSlice.reducer;
