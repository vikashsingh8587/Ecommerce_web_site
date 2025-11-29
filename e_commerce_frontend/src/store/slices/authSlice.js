import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiService from '../../services/api';

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await apiService.register(userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await apiService.login(credentials);
      return response.data;
    } catch (error) {
      // Handle network errors
      if (error.message === 'Network Error' || error.code === 'ERR_NETWORK' || !error.response) {
        return rejectWithValue('Cannot connect to server. Please make sure the backend is running on http://localhost:8080');
      }
      // Handle HTTP errors
      if (error.response?.status === 401) {
        return rejectWithValue('Invalid username or password. Please check your credentials.');
      }
      // Handle other errors
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.response?.data ||
                          error.message || 
                          'Login failed. Please try again.';
      return rejectWithValue(errorMessage);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await apiService.logout();
      return null;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.getCurrentUser();
      return response.data;
    } catch (error) {
      // NEVER set error for getCurrentUser - it's normal if user is not logged in
      // This is called on every page load, so errors here would be annoying
      // Return null to indicate "not logged in" without error
      return rejectWithValue(null);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null, // Error should NEVER persist - always starts as null
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAuth: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.payload?.error || 'Registration failed';
        state.isAuthenticated = false;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
        console.log('✅ Login successful, user authenticated:', action.payload?.username);
        // Session is automatically created by backend - no need to store anything
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        const errorPayload = action.payload;
        state.error = typeof errorPayload === 'string' 
          ? errorPayload 
          : (errorPayload?.message || errorPayload?.error || 'Login failed. Please check your credentials.');
        state.isAuthenticated = false;
      })
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload?.message || 'Logout failed';
      })
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null; // Clear any previous errors when user successfully loads
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.loading = false;
        // Silently fail - user is just not logged in
        // IMPORTANT: Only set isAuthenticated to false if user was never set
        // If user was already authenticated, keep them authenticated (session might just be slow)
        if (!state.user && !state.isAuthenticated) {
          state.isAuthenticated = false;
        }
        // NEVER set error for getCurrentUser - it's normal if user is not logged in
        // Always clear error when getCurrentUser fails (it's not a real error)
        state.error = null;
      });
  },
});

export const { clearAuthError, clearAuth } = authSlice.actions;
export default authSlice.reducer;

