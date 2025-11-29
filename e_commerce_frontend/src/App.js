import  { useState,useEffect, useRef } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DarkModeProvider } from './contexts/DarkModeContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import './App.css';
import './styles/animations.css';
import HomePage from './pages/HomePage/HomePage';
import ProductsPage from './pages/ProductsPage/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage/ProductDetailPage';
import AllCategories from './pages/AllCategories/AllCategories';
import AllBrands from './pages/AllBrands/AllBrands';
import CartPage from './pages/CartPage/CartPage';
import WishlistPage from './pages/WishlistPage/WishlistPage';
import LoginPage from './pages/LoginPage/LoginPage';
import RegisterPage from './pages/RegisterPage/RegisterPage';
import CheckoutPage from './pages/CheckoutPage/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage/OrderDetailPage';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import ReviewsPage from './pages/ReviewsPage/ReviewsPage';
import { getCurrentUser, clearAuthError } from './store/slices/authSlice';
import { fetchCart } from './store/slices/cartSlice';
import { fetchWishlist } from './store/slices/wishlistSlice';

import IntroAnimation from './components/IntroAnimation/IntroAnimation';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Admin Protected Route Component
const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const showSearch = location.pathname === '/products';
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const hasCheckedAuth = useRef(false);
  const hasFetchedCart = useRef(false);
  const [showIntro, setShowIntro] = useState(() => {
   
    try {
      const seen = sessionStorage.getItem('introSeen');
      return !seen;
    } catch (e) {
      return true;
    }
  });

  // Check if user is authenticated on app load - retry if needed
  useEffect(() => {
    if (!hasCheckedAuth.current) {
      hasCheckedAuth.current = true;
      // Clear any errors first
      dispatch(clearAuthError());
      
      // Function to check auth with retry
      const checkAuth = (retryCount = 0) => {
        dispatch(getCurrentUser())
          .then((result) => {
            if (getCurrentUser.fulfilled.match(result)) {
              console.log('✅ User authenticated:', result.payload?.username);
            }
          })
          .catch((err) => {
            // If failed and we haven't retried, try again after a delay
            if (retryCount < 2) {
              console.log(`Retrying auth check (attempt ${retryCount + 1})...`);
              setTimeout(() => checkAuth(retryCount + 1), 1000);
            } else {
              console.log('User not authenticated (after retries)');
            }
          });
      };
      
      // Start checking auth - first try immediately, then retry if backend is slow
      setTimeout(() => {
        checkAuth(0);
      }, 500); // Reduced delay - check sooner
      
      // Also try again after backend should be ready
      setTimeout(() => {
        if (!isAuthenticated) {
          console.log('Re-checking auth after backend startup delay...');
          checkAuth(0);
        }
      }, 3000);
    }
  }, [dispatch, isAuthenticated]);

  // Fetch cart and wishlist when authenticated - only once
  useEffect(() => {
    if (isAuthenticated && user && !hasFetchedCart.current) {
      hasFetchedCart.current = true;
      // Small delay to ensure session is established
      setTimeout(() => {
        dispatch(fetchCart()).catch((err) => {
          console.error('Error fetching cart:', err);
        });
        dispatch(fetchWishlist()).catch((err) => {
          console.error('Error fetching wishlist:', err);
        });
      }, 100);
    }
    if (!isAuthenticated) {
      hasFetchedCart.current = false;
    }
  }, [dispatch, isAuthenticated, user]);

  // Hide intro after 5s (or when user clicks Skip)
  useEffect(() => {
    if (!showIntro) return;
    const t = setTimeout(() => {
      try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
      setShowIntro(false);
    }, 5000);
    return () => clearTimeout(t);
  }, [showIntro]);

  return (
    <DarkModeProvider>
      <div className="App">
        {showIntro && (
          <IntroAnimation
            siteName="Croissant Ecommerce & Donation Website"
            onFinish={() => {
              try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
              setShowIntro(false);
            }}
          />
        )}
        <Navbar showSearch={showSearch} />
        <div className="page-content">
          <div className="page-transition-wrapper" key={location.pathname}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route path="/categories" element={<AllCategories />} />
              <Route path="/brands" element={<AllBrands />} />
              <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
              <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />
              <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><MyOrdersPage /></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
            </Routes>
          </div>
        </div>
        <Footer />
      </div>
    </DarkModeProvider>
  );
}

export default App;
export { ProtectedRoute };

