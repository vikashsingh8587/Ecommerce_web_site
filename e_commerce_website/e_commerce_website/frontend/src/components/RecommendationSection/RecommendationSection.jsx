import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recommendationAPI } from '../../services/api';
import './RecommendationSection.css';

const RecommendationSection = ({ productId }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendations();
  }, [productId]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const data = await recommendationAPI.getRecommendations(productId, 8);
      setRecommendations(data || []);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    navigate(`/products/${productId}`);
    window.scrollTo(0, 0);
  };

  if (loading) {
    return (
      <div className="recommendation-section">
        <h2>You May Also Like</h2>
        <div className="recommendations-loading">
          <div className="loading-spinner-small"></div>
          <p>Loading recommendations...</p>
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div className="recommendation-section">
      <div className="recommendation-header">
        <h2>You May Also Like</h2>
        <p className="recommendation-subtitle">Similar products from the same category</p>
      </div>
      
      <div className="recommendations-grid">
        {recommendations.map((product) => {
          const discountPrice = product.discountPercentage
            ? product.price * (1 - product.discountPercentage / 100)
            : product.price;

          return (
            <div
              key={product.id}
              className="recommendation-card"
              onClick={() => handleProductClick(product.id)}
            >
              <div className="recommendation-image-container">
                <img
                  src={product.thumbnail || product.images?.[0] || '/placeholder.jpg'}
                  alt={product.title}
                  className="recommendation-image"
                />
                {product.discountPercentage && (
                  <span className="recommendation-discount-badge">
                    -{product.discountPercentage.toFixed(0)}%
                  </span>
                )}
                {product.stock === 0 && (
                  <div className="recommendation-out-of-stock">Out of Stock</div>
                )}
              </div>
              
              <div className="recommendation-info">
                <h3 className="recommendation-title">{product.title}</h3>
                
                <div className="recommendation-rating">
                  <span className="recommendation-stars">
                    {'★'.repeat(Math.floor(product.rating || 0))}
                    {'☆'.repeat(5 - Math.floor(product.rating || 0))}
                  </span>
                  <span className="recommendation-rating-value">
                    {product.rating?.toFixed(1) || '0.0'}
                  </span>
                </div>

                <div className="recommendation-price">
                  <span className="recommendation-price-current">${discountPrice.toFixed(2)}</span>
                  {product.discountPercentage && (
                    <span className="recommendation-price-original">
                      ${product.price.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="recommendation-category">
                  <span className="category-tag">{product.category}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecommendationSection;



