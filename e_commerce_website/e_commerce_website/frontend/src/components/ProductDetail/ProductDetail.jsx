import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, recommendationAPI, cartAPI, wishlistAPI } from '../../services/api';
import ReviewSection from '../ReviewSection/ReviewSection';
import RecommendationSection from '../RecommendationSection/RecommendationSection';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
    
    fetchProduct();
    // Record product view for recommendations
    if (id) {
      recommendationAPI.recordView(parseInt(id)).catch(console.error);
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const data = await productAPI.getProductById(id);
      setProduct(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load product');
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (delta) => {
    setQuantity((prev) => Math.max(1, Math.min(prev + delta, product?.stock || 1)));
  };

  const handleAddToCart = async () => {
    if (!user || !user.id) {
      alert('Please log in to add items to cart');
      return;
    }

    try {
      await cartAPI.addItemToCart(user.id, {
        productId: parseInt(id),
        quantity: quantity,
      });
      alert('Item added to cart successfully!');
    } catch (err) {
      console.error('Error adding to cart:', err);
      alert('Failed to add item to cart');
    }
  };

  const handleBuyNow = async () => {
    if (!user || !user.id) {
      alert('Please log in to buy products');
      return;
    }

    try {
      // Add item to cart first
      await cartAPI.addItemToCart(user.id, {
        productId: parseInt(id),
        quantity: quantity,
      });
      // Redirect to checkout (or show checkout page)
      alert('Item added to cart! Redirecting to checkout...');
      // If you have a checkout route, use: navigate('/checkout');
      // For now, we'll just show an alert
    } catch (err) {
      console.error('Error in buy now:', err);
      alert('Failed to process. Please try again.');
    }
  };

  const handleAddToWishlist = async () => {
    if (!user || !user.id) {
      alert('Please log in to add items to wishlist');
      return;
    }

    try {
      await wishlistAPI.addItemToWishlist(user.id, parseInt(id));
      alert('Item added to wishlist successfully!');
    } catch (err) {
      console.error('Error adding to wishlist:', err);
      alert('Failed to add item to wishlist');
    }
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-error">
        <h2>Product Not Found</h2>
        <p>{error || 'The product you are looking for does not exist.'}</p>
      </div>
    );
  }

  const images = product.images || [];
  const currentImage = images[selectedImage] || product.thumbnail || '';
  const discountPrice = product.discountPercentage
    ? product.price * (1 - product.discountPercentage / 100)
    : product.price;

  return (
    <div className="product-detail-container">
      <div className="product-detail-main">
        {/* Product Images */}
        <div className="product-images-section">
          <div className="product-main-image">
            <img src={currentImage} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className="product-thumbnails">
              {images.map((img, index) => (
                <div
                  key={index}
                  className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                  onClick={() => setSelectedImage(index)}
                >
                  <img src={img} alt={`${product.title} ${index + 1}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="product-info-section">
          <h1 className="product-title">{product.title}</h1>
          
          <div className="product-rating-section">
            <div className="product-rating">
              <span className="rating-stars">
                {'★'.repeat(Math.floor(product.rating || 0))}
                {'☆'.repeat(5 - Math.floor(product.rating || 0))}
              </span>
              <span className="rating-value">{product.rating?.toFixed(1) || '0.0'}</span>
              <span className="rating-count">
                ({product.reviews?.length || 0} reviews)
              </span>
            </div>
          </div>

          <div className="product-price-section">
            <span className="product-price-current">${discountPrice.toFixed(2)}</span>
            {product.discountPercentage && (
              <>
                <span className="product-price-original">${product.price.toFixed(2)}</span>
                <span className="product-discount-badge">
                  -{product.discountPercentage.toFixed(0)}%
                </span>
              </>
            )}
          </div>

          <div className="product-description">
            <h3>Description</h3>
            <p>{product.description || 'No description available.'}</p>
          </div>

          <div className="product-details-grid">
            <div className="product-detail-item">
              <span className="detail-label">Brand:</span>
              <span className="detail-value">{product.brand || 'N/A'}</span>
            </div>
            <div className="product-detail-item">
              <span className="detail-label">Category:</span>
              <span className="detail-value">{product.category || 'N/A'}</span>
            </div>
            <div className="product-detail-item">
              <span className="detail-label">SKU:</span>
              <span className="detail-value">{product.sku || 'N/A'}</span>
            </div>
            <div className="product-detail-item">
              <span className="detail-label">Stock:</span>
              <span className={`detail-value ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
              </span>
            </div>
          </div>

          {/* Quantity and Add to Cart */}
          <div className="product-actions">
            <div className="quantity-selector">
              <button
                className="quantity-btn"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
              >
                −
              </button>
              <input
                type="number"
                className="quantity-input"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(parseInt(e.target.value) || 1, product.stock)))}
                min="1"
                max={product.stock}
              />
              <button
                className="quantity-btn"
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button
              className="buy-now-btn"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              {product.stock > 0 ? 'Buy Now' : 'Out of Stock'}
            </button>
            {user && user.id && (
              <button
                className="add-to-wishlist-btn"
                onClick={handleAddToWishlist}
              >
                Add to Wishlist
              </button>
            )}
          </div>

          {/* Additional Info */}
          {product.warrantyInformation && (
            <div className="product-warranty">
              <h4>Warranty</h4>
              <p>{product.warrantyInformation}</p>
            </div>
          )}

          {product.shippingInformation && (
            <div className="product-shipping">
              <h4>Shipping</h4>
              <p>{product.shippingInformation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <ReviewSection productId={id} product={product} />

      {/* Recommendations Section */}
      <RecommendationSection productId={id} />
    </div>
  );
};

export default ProductDetail;

