import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById, clearCurrentProduct } from '../../store/slices/productSlice';
import { addToCart, fetchCart } from '../../store/slices/cartSlice';
import { addToWishlist } from '../../store/slices/wishlistSlice';
import apiService from '../../services/api';
import YouMayAlsoLike from '../../components/YouMayAlsoLike/YouMayAlsoLike';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentProduct, loading, error } = useSelector((state) => state.products);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [message, setMessage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
    reviewerName: '',
    reviewerEmail: ''
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
      // Fetch reviews for this product
      fetchProductReviews(id);
    }
    return () => {
      dispatch(clearCurrentProduct());
      setReviews([]);
    };
  }, [dispatch, id]);

  // Set default form values from user if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setReviewForm(prev => ({
        ...prev,
        reviewerName: user.username || '',
        reviewerEmail: user.email || ''
      }));
    }
  }, [isAuthenticated, user]);

  const fetchProductReviews = async (productId) => {
    try {
      setLoadingReviews(true);
      const response = await apiService.getReviewsByProductId(productId);
      setReviews(response.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!currentProduct?.id) return;

    if (!reviewForm.reviewerName || !reviewForm.reviewerEmail) {
      setMessage('✗ Please fill in your name and email');
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setSubmittingReview(true);
    try {
      await apiService.addReview(currentProduct.id, {
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        reviewerName: reviewForm.reviewerName,
        reviewerEmail: reviewForm.reviewerEmail
      });

      setMessage('✓ Review added successfully!');
      setTimeout(() => setMessage(null), 3000);
      
      // Reset form
      setReviewForm({
        rating: 5,
        comment: '',
        reviewerName: user?.username || '',
        reviewerEmail: user?.email || ''
      });
      setShowReviewForm(false);
      
      // Refresh reviews
      await fetchProductReviews(currentProduct.id);
      
      // Refresh product to update rating
      dispatch(fetchProductById(currentProduct.id));
    } catch (error) {
      console.error('Error adding review:', error);
      setMessage(`✗ ${error.response?.data?.message || 'Failed to add review'}`);
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSubmittingReview(false);
    }
  };

  // Don't fetch cart here - already fetched in App.js when authenticated
  // This prevents duplicate API calls

  const handleBuyNow = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    console.log('Buy Now clicked', { isAuthenticated, currentProduct: currentProduct?.id, stock: currentProduct?.stock });
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!currentProduct || currentProduct.stock === 0) {
      setMessage('✗ Product is out of stock');
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    if (addingToCart) {
      console.log('Already adding to cart, ignoring click');
      return; // Prevent multiple clicks
    }
    
    setAddingToCart(true);
    setMessage(null);
    
    try {
      console.log('Dispatching addToCart for Buy Now');
      const result = await dispatch(addToCart({ productId: currentProduct.id, quantity: 1 }));
      console.log('Buy Now result:', result);
      if (addToCart.fulfilled.match(result)) {
        console.log('Successfully added to cart, navigating to checkout');
        // Navigate directly to checkout, not cart
        navigate('/checkout');
      } else {
        const errorMsg = result.payload?.message || result.payload?.error || 'Failed to add to cart';
        console.error('Buy Now failed:', errorMsg);
        setMessage(`✗ ${errorMsg}`);
        setTimeout(() => setMessage(null), 3000);
        setAddingToCart(false);
      }
    } catch (err) {
      console.error('Buy Now error:', err);
      const errorMsg = err?.message || err || 'Failed to add to cart';
      setMessage(`✗ ${errorMsg}`);
      setTimeout(() => setMessage(null), 3000);
      setAddingToCart(false);
    }
  };

  const handleAddToCart = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    console.log('Add to Cart clicked', { isAuthenticated, currentProduct: currentProduct?.id, stock: currentProduct?.stock });
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!currentProduct) {
      setMessage('✗ Product not available');
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    if (currentProduct.stock === 0) {
      setMessage('✗ Product is out of stock');
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    if (addingToCart) {
      console.log('Already adding to cart, ignoring click');
      return; // Prevent multiple clicks
    }
    
    setAddingToCart(true);
    setMessage(null); // Clear any previous message
    
    try {
      const result = await dispatch(addToCart({ productId: currentProduct.id, quantity: 1 }));
      if (addToCart.fulfilled.match(result)) {
        setMessage('✓ Added to cart!');
        setTimeout(() => setMessage(null), 3000);
        // Refresh cart count
        dispatch(fetchCart()).catch(() => {});
      } else {
        const errorPayload = result.payload;
        let errorText = 'Failed to add to cart';
        
        if (typeof errorPayload === 'string') {
          errorText = errorPayload;
        } else if (errorPayload?.message) {
          errorText = errorPayload.message;
        } else if (errorPayload?.error) {
          errorText = errorPayload.error;
        }
        
        if (errorText.toLowerCase().includes('login') || errorText.toLowerCase().includes('authentication') || errorText.toLowerCase().includes('unauthorized')) {
          navigate('/login');
        } else {
          setMessage(`✗ ${errorText}`);
          setTimeout(() => setMessage(null), 3000);
        }
      }
    } catch (err) {
      console.error('Add to cart error:', err);
      const errorMsg = err?.response?.data?.message || err?.message || err || 'Failed to add to cart';
      if (typeof errorMsg === 'string' && (errorMsg.toLowerCase().includes('login') || errorMsg.toLowerCase().includes('authentication'))) {
        navigate('/login');
      } else {
        setMessage(`✗ ${typeof errorMsg === 'string' ? errorMsg : 'Failed to add to cart'}`);
        setTimeout(() => setMessage(null), 3000);
      }
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAddToWishlist = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    console.log('Add to Wishlist clicked', { isAuthenticated, currentProduct: currentProduct?.id });
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!currentProduct) {
      setMessage('✗ Product not available');
      setTimeout(() => setMessage(null), 3000);
      return;
    }
    if (addingToWishlist) {
      console.log('Already adding to wishlist, ignoring click');
      return; // Prevent multiple clicks
    }
    
    setAddingToWishlist(true);
    setMessage(null); // Clear any previous message
    
    try {
      const result = await dispatch(addToWishlist({ productId: currentProduct.id }));
      if (addToWishlist.fulfilled.match(result)) {
        setMessage('✓ Added to wishlist!');
        setTimeout(() => setMessage(null), 3000);
      } else {
        const errorPayload = result.payload;
        let errorText = 'Failed to add to wishlist';
        
        if (typeof errorPayload === 'string') {
          errorText = errorPayload;
        } else if (errorPayload?.message) {
          errorText = errorPayload.message;
        } else if (errorPayload?.error) {
          errorText = errorPayload.error;
        }
        
        // Check if product already in wishlist
        if (errorText.toLowerCase().includes('already exists') || errorText.toLowerCase().includes('already in')) {
          setMessage('✓ Already in wishlist!');
        } else if (errorText.toLowerCase().includes('login') || errorText.toLowerCase().includes('authentication')) {
          navigate('/login');
        } else {
          setMessage(`✗ ${errorText}`);
        }
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (err) {
      console.error('Add to wishlist error:', err);
      const errorMsg = err?.response?.data?.message || err?.message || err || 'Failed to add to wishlist';
      if (typeof errorMsg === 'string' && (errorMsg.toLowerCase().includes('login') || errorMsg.toLowerCase().includes('authentication'))) {
        navigate('/login');
      } else {
        setMessage(`✗ ${typeof errorMsg === 'string' ? errorMsg : 'Failed to add to wishlist'}`);
        setTimeout(() => setMessage(null), 3000);
      }
    } finally {
      setAddingToWishlist(false);
    }
  };

  // Auto-rotate images every 5 seconds
  useEffect(() => {
    if (!currentProduct || !currentProduct.images || currentProduct.images.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % currentProduct.images.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [currentProduct]);

  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading product...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = typeof error === 'string' 
      ? error 
      : (error?.message || error?.error || 'An error occurred while loading the product');
    return (
      <div className="product-detail-page">
        <div className="error-container">
          <h2>Error Loading Product</h2>
          <p>{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (!currentProduct || !currentProduct.id) {
    return (
      <div className="product-detail-page">
        <div className="error-container">
          <h2>Product Not Found</h2>
          <p>Please try again or go back to products page.</p>
        </div>
      </div>
    );
  }

  const images = currentProduct.images && currentProduct.images.length > 0 
    ? currentProduct.images 
    : (currentProduct.thumbnail ? [currentProduct.thumbnail] : ['https://via.placeholder.com/800']);
  
  const productTitle = currentProduct.title || 'Product';
  const originalPrice = currentProduct.discountPercentage > 0 
    ? (currentProduct.price / (1 - currentProduct.discountPercentage / 100)).toFixed(2)
    : null;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
    setImageLoaded(false);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    setImageLoaded(false);
  };

  return (
    <div className="product-detail-page">
      <div className="product-detail-container">
        {/* Left Side - Image Carousel */}
        <div className="product-images-section">
          {/* Left Side Actions - Cute Small Buttons */}
          <div className="product-actions-left">
            <button 
              className="btn-buy-now-small" 
              disabled={!currentProduct.stock || currentProduct.stock === 0 || addingToCart}
              onClick={handleBuyNow}
              title="Buy Now"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
              </svg>
              <span>{addingToCart ? '...' : 'Buy Now'}</span>
            </button>
            <button 
              className="btn-add-cart-small" 
              disabled={!currentProduct.stock || currentProduct.stock === 0 || addingToCart}
              onClick={handleAddToCart}
              title="Add to Cart"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <span>{addingToCart ? '...' : 'Cart'}</span>
            </button>
            <button 
              className="btn-wishlist-small"
              disabled={addingToWishlist}
              onClick={handleAddToWishlist}
              title="Add to Wishlist"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
              <span>{addingToWishlist ? '...' : 'Wishlist'}</span>
            </button>
          </div>

          <div className="main-image-container">
            <div className="main-image-wrapper">
              {images.length > 1 && (
                <button className="image-nav-btn prev-btn" onClick={prevImage} aria-label="Previous image">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M15 18l-6-6 6-6"/>
                  </svg>
                </button>
              )}
              <div className="image-container-inner">
                <img 
                  src={images[currentImageIndex]} 
                  alt={`${productTitle} ${currentImageIndex + 1}`}
                  className={`main-product-image ${imageLoaded ? 'loaded' : ''}`}
                  onLoad={() => setImageLoaded(true)}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Available';
                  }}
                />
                {!imageLoaded && <div className="image-skeleton"></div>}
              </div>
              {images.length > 1 && (
                <button className="image-nav-btn next-btn" onClick={nextImage} aria-label="Next image">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </button>
              )}
            </div>
            {images.length > 1 && (
              <div className="image-indicators">
                {images.map((_, index) => (
                  <button
                    key={index}
                    className={`indicator ${index === currentImageIndex ? 'active' : ''}`}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setImageLoaded(false);
                    }}
                    aria-label={`Go to image ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail Images */}
          {images && images.length > 1 && (
            <div className="thumbnail-images-container">
              <div className="thumbnail-grid">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className={`thumbnail-wrapper ${index === currentImageIndex ? 'active' : ''}`}
                    onClick={() => {
                      setCurrentImageIndex(index);
                      setImageLoaded(false);
                    }}
                  >
                    <img 
                      src={image} 
                      alt={`Thumbnail ${index + 1}`}
                      className="thumbnail-image"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/150x150?text=No+Image';
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side - Product Information */}
        <div className="product-info-section">
          <div className="product-header">
            <div className="product-title-row">
              <h1 className="product-title">{productTitle}</h1>
              {currentProduct.stock !== undefined && (
                <div className={`stock-badge-header ${currentProduct.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                  <span className="stock-icon">{currentProduct.stock > 0 ? '✓' : '✗'}</span>
                  <span className="stock-text">{currentProduct.stock > 0 ? `${currentProduct.stock} in stock` : 'Out of stock'}</span>
                </div>
              )}
            </div>
            
            {currentProduct.brand && (
              <p className="product-brand">
                <span className="brand-icon">🏷️</span>
                <span className="brand-name">{typeof currentProduct.brand === 'string' ? currentProduct.brand : currentProduct.brand.name}</span>
              </p>
            )}
          </div>

          {currentProduct.rating && (
            <div className="product-rating-section">
              <div className="rating-display">
                <span className="rating-stars">
                  {'★'.repeat(Math.floor(currentProduct.rating))}
                  {'☆'.repeat(5 - Math.floor(currentProduct.rating))}
                </span>
                <span className="rating-value">{currentProduct.rating.toFixed(1)}</span>
                <span className="rating-count">({reviews.length || 0} reviews)</span>
              </div>
            </div>
          )}

          <div className="product-price-section">
            <div className="price-row">
              <div className="price-container">
                <span className="current-price">${currentProduct.price?.toFixed(2) || '0.00'}</span>
                {originalPrice && (
                  <span className="original-price">${originalPrice}</span>
                )}
              </div>
              {originalPrice && (
                <span className="discount-badge">-{currentProduct.discountPercentage}%</span>
              )}
            </div>
          </div>

          {currentProduct.description && (
            <div className="product-description-section">
              <h3 className="section-title">
                <span className="title-icon">📝</span>
                About this product
              </h3>
              <p className="description-text">{currentProduct.description}</p>
            </div>
          )}

          <div className="product-specs">
            {currentProduct.sku && (
              <div className="spec-item">
                <span className="spec-icon">🔖</span>
                <span className="spec-label">SKU</span>
                <span className="spec-value">{currentProduct.sku}</span>
              </div>
            )}
            {currentProduct.category && (
              <div className="spec-item">
                <span className="spec-icon">📦</span>
                <span className="spec-label">Category</span>
                <span className="spec-value">{currentProduct.category}</span>
              </div>
            )}
            {currentProduct.weight && (
              <div className="spec-item">
                <span className="spec-icon">⚖️</span>
                <span className="spec-label">Weight</span>
                <span className="spec-value">{currentProduct.weight} kg</span>
              </div>
            )}
          </div>

          {message && (
            <div className="action-message">
              {message}
            </div>
          )}


          <div className="product-reviews-section">
            <div className="reviews-section-header">
              <h3 className="section-title">
                <span className="title-icon">💬</span>
                Customer Reviews ({reviews.length || 0})
              </h3>
              <button 
                className="btn-write-review"
                onClick={() => setShowReviewForm(!showReviewForm)}
                title="Write a Review"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                {showReviewForm ? 'Cancel' : 'Write Review'}
              </button>
            </div>

            {showReviewForm && (
              <div className="review-form-container">
                <h4 className="review-form-title">Write Your Review</h4>
                <form onSubmit={handleReviewSubmit} className="review-form">
                  <div className="form-group">
                    <label>Your Name *</label>
                    <input
                      type="text"
                      value={reviewForm.reviewerName}
                      onChange={(e) => setReviewForm({...reviewForm, reviewerName: e.target.value})}
                      required
                      className="form-input"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Your Email *</label>
                    <input
                      type="email"
                      value={reviewForm.reviewerEmail}
                      onChange={(e) => setReviewForm({...reviewForm, reviewerEmail: e.target.value})}
                      required
                      className="form-input"
                      placeholder="Enter your email"
                    />
                  </div>
                  <div className="form-group">
                    <label>Rating *</label>
                    <div className="rating-input">
                      {[1, 2, 3, 4, 5].map(rating => (
                        <button
                          key={rating}
                          type="button"
                          className={`rating-btn ${reviewForm.rating >= rating ? 'active' : ''}`}
                          onClick={() => setReviewForm({...reviewForm, rating})}
                        >
                          ⭐
                        </button>
                      ))}
                      <span className="rating-value">{reviewForm.rating} / 5</span>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Your Review</label>
                    <textarea
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                      className="form-textarea"
                      rows="4"
                      placeholder="Share your experience..."
                    />
                  </div>
                  <button type="submit" className="btn-submit-review" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}

            {loadingReviews ? (
              <div className="reviews-loading">
                <div className="loading-spinner-small"></div>
                <p>Loading reviews...</p>
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="reviews-list">
                {reviews.map((review, index) => (
                  <div key={review.id || index} className="review-item">
                    <div className="review-header">
                      <span className="reviewer-name">{review.reviewerName}</span>
                      <span className="review-rating">
                        {'★'.repeat(review.rating || 0)}{'☆'.repeat(5 - (review.rating || 0))}
                      </span>
                    </div>
                    {review.comment && <p className="review-comment">{review.comment}</p>}
                    <span className="review-date">
                      {review.date ? new Date(review.date).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-reviews-message">
                <p>No reviews yet. Be the first to review this product!</p>
                <button 
                  className="btn-write-review-inline"
                  onClick={() => navigate('/reviews')}
                >
                  Write the First Review
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ML-Powered Recommendations */}
      {currentProduct && currentProduct.id && (
        <YouMayAlsoLike productId={currentProduct.id} />
      )}
    </div>
  );
};

export default ProductDetailPage;
