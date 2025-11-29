import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchCart, updateCartItem, removeFromCart, clearCart } from '../../store/slices/cartSlice';
import './CartPage.css';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading, error } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    // Only fetch cart if user is authenticated
    if (isAuthenticated) {
      console.log('User is authenticated, fetching cart...');
      dispatch(fetchCart()).catch((err) => {
        console.error('Cart fetch error:', err);
      });
    } else {
      console.log('User not authenticated, skipping cart fetch');
    }
  }, [dispatch, isAuthenticated]);

  const handleQuantityChange = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) {
      // If quantity becomes 0, remove item instead
      await dispatch(removeFromCart({ cartItemId }));
      return;
    }
    try {
      const result = await dispatch(updateCartItem({ cartItemId, quantity: newQuantity }));
      if (updateCartItem.fulfilled.match(result)) {
        // Success - cart is automatically updated in state
        dispatch(fetchCart()); // Refresh cart to ensure sync
      } else {
        console.error('Failed to update quantity:', result.payload);
        alert('Failed to update quantity. Please try again.');
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Failed to update quantity. Please try again.');
    }
  };

  const handleRemoveItem = async (cartItemId) => {
    try {
      const result = await dispatch(removeFromCart({ cartItemId }));
      if (removeFromCart.fulfilled.match(result)) {
        // Success - refresh cart
        dispatch(fetchCart());
      } else {
        console.error('Failed to remove item:', result.payload);
        alert('Failed to remove item. Please try again.');
      }
    } catch (error) {
      console.error('Error removing item:', error);
      alert('Failed to remove item. Please try again.');
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart? This action cannot be undone.')) {
      try {
        const result = await dispatch(clearCart());
        if (clearCart.fulfilled.match(result)) {
          // Success - refresh cart to show empty state
          dispatch(fetchCart());
        } else {
          console.error('Failed to clear cart:', result.payload);
          alert('Failed to clear cart. Please try again.');
        }
      } catch (error) {
        console.error('Error clearing cart:', error);
        alert('Failed to clear cart. Please try again.');
      }
    }
  };

  const handleBuyNow = () => {
    // Navigate to checkout page
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading cart...</p>
        </div>
      </div>
    );
  }

  // Check authentication FIRST - if not authenticated, show login prompt
  if (!isAuthenticated) {
    return (
      <div className="cart-page">
        <div className="error-container">
          <h2>Authentication Required</h2>
          <p>Please login to access your cart.</p>
          <button onClick={() => navigate('/login')} className="login-redirect-btn">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // If authenticated but there's an error, show error with retry option
  if (error) {
    const errorMessage = typeof error === 'string' 
      ? error 
      : (error?.message || error?.error || 'An error occurred while loading the cart');
    
    return (
      <div className="cart-page">
        <div className="error-container">
          <h2>Error Loading Cart</h2>
          <p>{errorMessage}</p>
          <button onClick={() => dispatch(fetchCart())} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const cartItems = cart?.cartItems || [];
  const totalItems = cart?.totalItems || 0;
  const totalPrice = cart?.totalPrice || 0;

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="cart-title">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some products to get started!</p>
            <button className="btn-shop-now" onClick={() => navigate('/products')}>
              Shop Now
            </button>
          </div>
        ) : (
          <>
            <div className="cart-content">
              <div className="cart-items-section">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-image" onClick={() => navigate(`/products/${item.productId}`)}>
                      <img 
                        src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/150'} 
                        alt={item.product?.title}
                      />
                    </div>
                    <div className="cart-item-details">
                      <h3 onClick={() => navigate(`/products/${item.productId}`)}>{item.product?.title}</h3>
                      <p className="cart-item-brand">{item.product?.brand}</p>
                      <p className="cart-item-price">${item.priceAtTime?.toFixed(2)} each</p>
                    </div>
                    <div className="cart-item-quantity">
                      <button 
                        className="quantity-btn minus-btn"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        title="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="quantity-value">{item.quantity}</span>
                      <button 
                        className="quantity-btn plus-btn"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        disabled={item.quantity >= (item.product?.stock || 0)}
                        title="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-item-subtotal">
                      <p className="subtotal">${item.subtotal?.toFixed(2)}</p>
                    </div>
                    <button 
                      className="remove-item-btn"
                      onClick={() => handleRemoveItem(item.id)}
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="summary-card">
                  <h2>Order Summary</h2>
                  <div className="summary-row">
                    <span>Total Items:</span>
                    <span>{totalItems}</span>
                  </div>
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping:</span>
                    <span>Free</span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <button className="btn-buy-now-cart" onClick={handleBuyNow}>
                    Buy Now
                  </button>
                  <button className="btn-clear-cart" onClick={handleClearCart}>
                    Clear Cart
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartPage;

