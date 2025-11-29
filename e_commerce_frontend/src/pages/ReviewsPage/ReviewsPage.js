import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import apiService from '../../services/api';
import { useDarkMode } from '../../contexts/DarkModeContext';
import './ReviewsPage.css';

const ReviewsPage = () => {
  const { isDarkMode } = useDarkMode();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    reviewerName: '',
    reviewerEmail: '',
    productId: ''
  });
  const [products, setProducts] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchReviews();
    fetchProducts();
    if (isAuthenticated && user) {
      setFormData(prev => ({
        ...prev,
        reviewerName: user.username || '',
        reviewerEmail: user.email || ''
      }));
    }
  }, [isAuthenticated, user]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllReviews();
      setReviews(response.data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setMessage({ type: 'error', text: 'Failed to load reviews' });
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await apiService.getProducts(0, 100);
      if (response.data?.content) {
        setProducts(response.data.content);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productId) {
      setMessage({ type: 'error', text: 'Please select a product' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await apiService.addReview(formData.productId, {
        rating: formData.rating,
        comment: formData.comment,
        reviewerName: formData.reviewerName,
        reviewerEmail: formData.reviewerEmail
      });

      setMessage({ type: 'success', text: 'Review added successfully!' });
      setFormData({
        rating: 5,
        comment: '',
        reviewerName: user?.username || '',
        reviewerEmail: user?.email || '',
        productId: ''
      });
      setShowForm(false);
      fetchReviews();
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to add review' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'star filled' : 'star'}>
        ⭐
      </span>
    ));
  };

  return (
    <div className={`reviews-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="reviews-container">
        <div className="reviews-header">
          <h1 className="reviews-title">Public Reviews</h1>
          <p className="reviews-subtitle">See what customers are saying about our products</p>
          <button 
            className="add-review-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Your Review'}
          </button>
        </div>

        {message && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {showForm && (
          <div className="review-form-container">
            <h2>Write a Review</h2>
            <form onSubmit={handleSubmit} className="review-form">
              <div className="form-group">
                <label>Select Product *</label>
                <select
                  name="productId"
                  value={formData.productId}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  <option value="">Choose a product...</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Your Name *</label>
                <input
                  type="text"
                  name="reviewerName"
                  value={formData.reviewerName}
                  onChange={handleChange}
                  required
                  className="form-input"
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label>Your Email *</label>
                <input
                  type="email"
                  name="reviewerEmail"
                  value={formData.reviewerEmail}
                  onChange={handleChange}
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
                      className={`rating-btn ${formData.rating >= rating ? 'active' : ''}`}
                      onClick={() => setFormData({ ...formData, rating })}
                    >
                      ⭐
                    </button>
                  ))}
                  <span className="rating-value">{formData.rating} / 5</span>
                </div>
              </div>

              <div className="form-group">
                <label>Your Review</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="5"
                  placeholder="Share your experience..."
                />
              </div>

              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="reviewer-info">
                    <h3 className="reviewer-name">{review.reviewerName}</h3>
                    <p className="reviewer-email">{review.reviewerEmail}</p>
                  </div>
                  <div className="review-rating">
                    {renderStars(review.rating)}
                  </div>
                </div>
                {review.comment && (
                  <p className="review-comment">{review.comment}</p>
                )}
                <div className="review-footer">
                  <span className="review-date">{formatDate(review.date)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsPage;



