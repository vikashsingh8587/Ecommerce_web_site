import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { useDarkMode } from '../../contexts/DarkModeContext';
import SearchSuggestions from '../SearchSuggestions/SearchSuggestions';
import './Navbar.css';

const Navbar = ({ showSearch = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const [showAboutUs, setShowAboutUs] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  
  // Get search query from URL params
  const urlQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchInputRef = useRef(null);
  const suggestionsRef = useRef(null);
  const aboutRef = useRef(null);

  // Don't fetch cart/wishlist here - already fetched in App.js
  // This prevents duplicate API calls

  const cartItemCount = cart?.totalItems || 0;
  const wishlistItemCount = wishlist?.totalItems || 0;

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  // Sync search input with URL params when URL changes
  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  // Handle search submit - NO auto-search while typing
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    
    if (trimmedQuery) {
      // Save search to history (ML learning)
      const searchData = {
        query: trimmedQuery,
        timestamp: Date.now()
      };

      // Update recent searches (FIFO - keep last 10)
      const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
      const updatedRecent = [trimmedQuery, ...recent.filter(s => s !== trimmedQuery)].slice(0, 10);
      localStorage.setItem('recentSearches', JSON.stringify(updatedRecent));

      // Update search history (for trending calculation)
      const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
      history.unshift(searchData);
      // Keep last 100 searches for analysis
      const updatedHistory = history.slice(0, 100);
      localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));

      navigate(`/products?q=${encodeURIComponent(trimmedQuery)}`);
      setShowSuggestions(false);
    } else {
      navigate('/products');
      setShowSuggestions(false);
    }
  };

  // Only update local state on input change - NO navigation
  const handleInputChange = (e) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
  };

  // Handle input focus
  const handleInputFocus = () => {
    setShowSuggestions(true);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (query) => {
    setSearchQuery(query);
    setShowSuggestions(false);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
      // close About Us when clicking outside
      if (aboutRef.current && !aboutRef.current.contains(event.target)) {
        setShowAboutUs(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" aria-label="Home">
          <div className="logo-wrap">
            <svg className="logo-mark" width="44" height="44" viewBox="0 0 64 64" role="img" aria-hidden="false" focusable="false">
              <defs>
                <linearGradient id="g-earth" x1="0" x2="1">
                  <stop offset="0%" stopColor="var(--primary-green)" />
                  <stop offset="100%" stopColor="var(--accent-green)" />
                </linearGradient>
              </defs>
              {/* simple globe with meridians */}
              <circle cx="32" cy="32" r="20" fill="url(#g-earth)" opacity="0.14" />
              <circle cx="32" cy="32" r="14" fill="none" stroke="var(--primary-green)" strokeWidth="2" />
              <path d="M32 18 C38 18 42 26 32 26 C22 26 26 18 32 18 Z" fill="var(--primary-green)" opacity="0.95" />
              <path d="M20 34 C26 34 30 42 32 42" fill="none" stroke="rgba(6,95,70,0.9)" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <span className="logo-text">Circle Connected Donation</span>
          </div>
        </Link>

        <div className="navbar-menu">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>

          <Link to="/reviews" className={`nav-link ${location.pathname === '/reviews' ? 'active' : ''}`}>
            Reviews
          </Link>

          <div className="nav-link-about" ref={aboutRef}>
            <button
              className={`nav-link about-toggle ${showAboutUs ? 'active' : ''}`}
              onClick={() => setShowAboutUs((s) => !s)}
              aria-expanded={showAboutUs}
            >
              About Us
            </button>
            {showAboutUs && (
              <div className="about-card" role="dialog" aria-label="About Circle Connected Donation">
                <h3>Save. Support. Sustain.</h3>
                <p>
                  Circle Connected Donation is a simple platform to help people and causes
                  get what they need. Make a meaningful impact by donating items, funds, or
                  time — every small action adds up.
                </p>
                <p className="about-authors">Built with ❤️ by <strong>Vikas</strong> &amp; <strong>Raj</strong></p>
              </div>
            )}
          </div>

          {/* All interactive buttons removed per earlier request. Keep heading/logo and nav links only. */}

          {/* Inline auth links (plain text, no box). Positioned to the right by .navbar-actions */}
          <div className="navbar-actions">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="auth-link">Login</Link>
                <Link to="/register" className="auth-link register-link">Register</Link>
              </>
            ) : (
              <button className="auth-link" onClick={handleLogout}>Logout</button>
            )}
          </div>

          {/* Dark Mode Toggle remains - pinned via CSS */}
          <div className="navbar-auth">
            <button 
              className="dark-mode-toggle" 
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"></circle>
                  <line x1="12" y1="1" x2="12" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="23"></line>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                  <line x1="1" y1="12" x2="3" y2="12"></line>
                  <line x1="21" y1="12" x2="23" y2="12"></line>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
