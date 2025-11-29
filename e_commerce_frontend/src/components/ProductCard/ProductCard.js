import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToWishlist } from '../../store/slices/wishlistSlice';
import './ProductCard.css';

// Generate unique Unsplash image based on product name/SKU
const getProductImage = (product) => {
  if (product.imageUrls && product.imageUrls.length > 0) {
    return product.imageUrls[0];
  }
  
  // Generate unique image based on product name
  const imageIds = [
    '1441986300917-64674bd600d8', '1556742049-0cfed4f6a45d', '1556742502-ec7c0e9f34b1',
    '1556742111-a301076d9d18', '1556742504-16d4df0c57ca', '1601972602237-8c79241f8d32',
    '1592750475338-74b7b21085ab', '1511707171634-5f897ff02aa9', '1601784551446-20c9e07cdbdb',
    '1592899677977-9c10ca588bbd', '1496181133206-80ce9b88a853', '1525547719571-a2d4ac8945e2',
    '1541807084-5c52b6b3adef', '1517336714731-489689fd1ca8', '1527864550417-7fd91fc51a46',
    '1505740420928-5e560c06d30e', '1484704849700-f032a568e944', '1545127398-14699f92334b',
    '1572569511254-d8f925fe2cbb', '1546435770-a3e426bf472b', '1606983340126-99ab4feaa64a',
    '1502920917128-1aa500764cbd', '1516035069371-29a1b244cc32', '1606144042614-b2417e99c4e3',
    '1607853202273-797f1c22a38e', '1542291026-7eec264c27ff', '1460353581641-37baddab0fa2',
    '1606107557195-0e29a4b5b4aa', '1595950653106-6c9ebd614d3a', '1608231387042-66d1773070a5'
  ];
  
  // Use product ID or name hash to get consistent image
  const hash = (product.id || product.name || '').toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const imageId = imageIds[hash % imageIds.length];
  return `https://images.unsplash.com/photo-${imageId}?w=600&h=600&fit=crop`;
};

const ProductCard = ({ product, onClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  // Use product images if available, otherwise generate
  const mainImage = (product.images && product.images.length > 0) 
    ? product.images[0] 
    : (product.thumbnail || getProductImage(product));

  const handleWishlistClick = (e) => {
    e.stopPropagation(); // Prevent card click
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (addingToWishlist) return;
    setAddingToWishlist(true);
    dispatch(addToWishlist({ productId: product.id }))
      .finally(() => {
        setTimeout(() => setAddingToWishlist(false), 1000);
      });
  };

  return (
    <div className="product-card" onClick={onClick}>
      <div className="product-image">
        <img src={mainImage} alt={product.title || product.name} loading="lazy" />
        {product.stock === 0 && (
          <div className="out-of-stock-badge">Out of Stock</div>
        )}
        {product.discountPercentage > 0 && (
          <div className="discount-badge">-{product.discountPercentage}%</div>
        )}
        {isAuthenticated && (
          <button 
            className="wishlist-button-small"
            onClick={handleWishlistClick}
            disabled={addingToWishlist}
            title="Add to Wishlist"
          >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={addingToWishlist ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.title || product.name}</h3>
        {product.brand && (
          <p className="product-brand">{typeof product.brand === 'string' ? product.brand : product.brand.name}</p>
        )}
        <div className="product-rating">
          {product.rating && (
            <span className="rating">
              {'★'.repeat(Math.floor(product.rating))}
              {'☆'.repeat(5 - Math.floor(product.rating))}
              <span className="rating-value">({product.rating})</span>
            </span>
          )}
        </div>
        <div className="product-price-section">
          <span className="product-price">${product.price?.toFixed(2)}</span>
          {product.discountPercentage > 0 && (
            <span className="original-price">
              ${(product.price / (1 - product.discountPercentage / 100)).toFixed(2)}
            </span>
          )}
        </div>
        {product.stock !== undefined && (
          <div className="product-stock">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;

