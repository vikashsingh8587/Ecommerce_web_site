import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchWishlist, removeFromWishlist } from '../../store/slices/wishlistSlice';
import { addToCart } from '../../store/slices/cartSlice';
import './WishlistPage.css';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { wishlist, loading, error } = useSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemoveFromWishlist = (wishlistItemId) => {
    dispatch(removeFromWishlist({ wishlistItemId }));
  };

  const handleAddToCart = (productId) => {
    dispatch(addToCart({ productId, quantity: 1 }))
      .then(() => {
        alert('Added to cart!');
      })
      .catch(() => {
        alert('Failed to add to cart');
      });
  };

  if (loading) {
    return (
      <div className="wishlist-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading wishlist...</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = typeof error === 'string' 
      ? error 
      : (error?.message || error?.error || 'An error occurred while loading the wishlist');
    return (
      <div className="wishlist-page">
        <div className="error-container">
          <h2>Error Loading Wishlist</h2>
          <p>{errorMessage}</p>
        </div>
      </div>
    );
  }

  const wishlistItems = wishlist?.wishlistItems || [];

  return (
    <div className="wishlist-page">
      <div className="wishlist-container">
        <h1 className="wishlist-title">My Wishlist</h1>

        {wishlistItems.length === 0 ? (
          <div className="empty-wishlist">
            <div className="empty-wishlist-icon">❤️</div>
            <h2>Your wishlist is empty</h2>
            <p>Start adding products you love!</p>
            <button className="btn-shop-now" onClick={() => navigate('/products')}>
              Shop Now
            </button>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map((item) => (
              <div key={item.id} className="wishlist-item">
                <div 
                  className="wishlist-item-image" 
                  onClick={() => navigate(`/products/${item.productId}`)}
                >
                  <img 
                    src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/300'} 
                    alt={item.product?.title}
                  />
                  <button 
                    className="remove-wishlist-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromWishlist(item.id);
                    }}
                    title="Remove from wishlist"
                  >
                    ✕
                  </button>
                </div>
                <div className="wishlist-item-info">
                  <h3 onClick={() => navigate(`/products/${item.productId}`)}>{item.product?.title}</h3>
                  <p className="wishlist-item-brand">{item.product?.brand}</p>
                  <div className="wishlist-item-price">
                    <span className="price">${item.product?.price?.toFixed(2)}</span>
                    {item.product?.discountPercentage > 0 && (
                      <span className="original-price">
                        ${(item.product.price / (1 - item.product.discountPercentage / 100)).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <button 
                    className="btn-add-to-cart"
                    onClick={() => handleAddToCart(item.productId)}
                    disabled={!item.product?.stock || item.product.stock === 0}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;

