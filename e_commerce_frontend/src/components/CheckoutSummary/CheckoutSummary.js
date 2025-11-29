import React from 'react';
import './CheckoutSummary.css';

const CheckoutSummary = ({ summary }) => {
  if (!summary || !summary.cart) {
    return null;
  }

  const cartItems = summary.cart.cartItems || [];
  const subtotal = summary.subtotal || 0;
  const shippingCost = summary.shippingCost || 0;
  const tax = summary.tax || 0;
  const totalAmount = summary.totalAmount || 0;

  return (
    <div className="checkout-summary">
      <h3>Order Summary</h3>
      <div className="summary-items">
        {cartItems.map(item => (
          <div key={item.id} className="summary-item">
            <img 
              src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/60'} 
              alt={item.product?.title}
            />
            <div className="item-details">
              <p className="item-title">{item.product?.title}</p>
              <p className="item-quantity">Qty: {item.quantity} × ${item.priceAtTime?.toFixed(2)}</p>
            </div>
            <p className="item-subtotal">${item.subtotal?.toFixed(2)}</p>
          </div>
        ))}
      </div>
      <div className="summary-totals">
        <div className="total-row">
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>Shipping:</span>
          <span>${shippingCost.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>Tax:</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="total-row total-amount">
          <span>Total:</span>
          <span>${totalAmount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSummary;

