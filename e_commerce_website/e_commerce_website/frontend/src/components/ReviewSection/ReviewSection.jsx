import React, { useState, useEffect } from 'react';
import { reviewAPI } from '../../services/api';
import './ReviewSection.css';

const ReviewSection = ({ productId, product }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    rating: 5,
    comment: '',
    reviewerName: '',
    reviewerEmail: '',
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await reviewAPI.getReviewsByProductId(productId);
      setReviews(data || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleRatingClick = (rating) => {
    setFormData((prev) => ({
      ...prev,
      rating,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (!formData.reviewerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!formData.reviewerEmail.trim()) {
      setError('Please enter your email');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.reviewerEmail)) {
      setError('Please enter a valid email address');
      return;
    }
    if (formData.rating < 1 || formData.rating > 5) {
      setError('Please select a rating');
      return;
    }

    try {
      setSubmitting(true);
      await reviewAPI.addReview(productId, {
        rating: parseInt(formData.rating),
        comment: formData.comment.trim(),
        reviewerName: formData.reviewerName.trim(),
        reviewerEmail: formData.reviewerEmail.trim(),
      });

      setSuccess(true);
      setFormData({
        rating: 5,
        comment: '',
        reviewerName: '',
        reviewerEmail: '',
      });
      
      // Refresh reviews
      await fetchReviews();
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((r) => r.rating === rating).length,
    percentage: reviews.length > 0
      ? (reviews.filter((r) => r.rating === rating).length / reviews.length) * 100
      : 0,
  }));

  return (
    <div className="review-section">
      <div className="review-section-header">
        <h2>Customer Reviews</h2>
        <div className="review-summary">
          <div className="review-average">
            <span className="average-rating">{averageRating.toFixed(1)}</span>
            <div className="average-stars">
              {'★'.repeat(Math.floor(averageRating))}
              {'☆'.repeat(5 - Math.floor(averageRating))}
            </div>
            <span className="review-count">Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
      </div>

      {/* Rating Distribution */}
      {reviews.length > 0 && (
        <div className="rating-distribution">
          {ratingDistribution.map(({ rating, count, percentage }) => (
            <div key={rating} className="rating-bar-item">
              <span className="rating-label">{rating}★</span>
              <div className="rating-bar-container">
                <div
                  className="rating-bar-fill"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <span className="rating-count">{count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Review Form - Always Visible */}
      <form className="review-form" onSubmit={handleSubmit}>
          <h3>Write Your Review</h3>
          
          {error && <div className="review-error">{error}</div>}
          {success && (
            <div className="review-success">
              ✓ Review submitted successfully! Thank you for your feedback.
            </div>
          )}

          <div className="form-group">
            <label>Your Rating *</label>
            <div className="rating-input">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  className={`rating-star-btn ${formData.rating >= rating ? 'active' : ''}`}
                  onClick={() => handleRatingClick(rating)}
                >
                  ★
                </button>
              ))}
              <span className="rating-text">
                {formData.rating === 5 && 'Excellent'}
                {formData.rating === 4 && 'Very Good'}
                {formData.rating === 3 && 'Good'}
                {formData.rating === 2 && 'Fair'}
                {formData.rating === 1 && 'Poor'}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reviewerName">Your Name *</label>
            <input
              type="text"
              id="reviewerName"
              name="reviewerName"
              value={formData.reviewerName}
              onChange={handleInputChange}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reviewerEmail">Your Email *</label>
            <input
              type="email"
              id="reviewerEmail"
              name="reviewerEmail"
              value={formData.reviewerEmail}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="comment">Your Review</label>
            <textarea
              id="comment"
              name="comment"
              value={formData.comment}
              onChange={handleInputChange}
              placeholder="Share your experience with this product..."
              rows="5"
            />
          </div>

          <button
            type="submit"
            className="submit-review-btn"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>

      {/* Reviews List */}
      <div className="reviews-list">
        {loading ? (
          <div className="reviews-loading">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to review this product!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {review.reviewerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="reviewer-name">{review.reviewerName}</div>
                    <div className="review-date">
                      {new Date(review.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
                <div className="review-rating">
                  {'★'.repeat(review.rating)}
                  {'☆'.repeat(5 - review.rating)}
                </div>
              </div>
              {review.comment && (
                <div className="review-comment">{review.comment}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewSection;

