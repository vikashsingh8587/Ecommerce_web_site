import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, clearAuthError, getCurrentUser } from '../../store/slices/authSlice';
import './LoginPage.css';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // IMMEDIATELY clear any previous errors when component mounts
    dispatch(clearAuthError());
    
    // Also clear error after a short delay to catch any lingering errors
    const timer1 = setTimeout(() => {
      dispatch(clearAuthError());
    }, 100);
    
    const timer2 = setTimeout(() => {
      dispatch(clearAuthError());
    }, 2000);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [dispatch]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Login attempt with:', { username: formData.username });
    
    // Clear any previous errors before attempting login
    dispatch(clearAuthError());
    
    try {
      const result = await dispatch(login(formData));
      console.log('Login result:', result);
      
      if (login.fulfilled.match(result)) {
        // Login successful - verify session by calling getCurrentUser
        console.log('Login successful, verifying session...');
        try {
          // Small delay to ensure session is established
          setTimeout(async () => {
            const verifyResult = await dispatch(getCurrentUser());
            if (getCurrentUser.fulfilled.match(verifyResult)) {
              console.log('✅ Session verified, user authenticated:', verifyResult.payload?.username);
              navigate('/', { replace: true });
            } else {
              console.warn('Session verification failed, but login succeeded - navigating anyway');
              navigate('/', { replace: true });
            }
          }, 200);
        } catch (err) {
          console.error('Error verifying session:', err);
          // Navigate anyway - login was successful
          navigate('/', { replace: true });
        }
      } else if (login.rejected.match(result)) {
        // Login failed - error is already in Redux state
        console.error('Login rejected:', result.error);
      }
    } catch (error) {
      // Error is handled by Redux state
      console.error('Login error:', error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <h1 className="login-title">Welcome Back</h1>
            <p className="login-subtitle">Login to your account</p>
          </div>

          {error && (
            <div className="error-message">
              {typeof error === 'string' ? error : (error?.message || error?.error || 'Login failed')}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Enter your username"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                  className="form-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="login-footer">
            <p>
              Don't have an account? <Link to="/register" className="link">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

