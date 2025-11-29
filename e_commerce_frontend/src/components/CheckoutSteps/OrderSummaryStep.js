import React, { useEffect } from 'react';
import './OrderSummaryStep.css';

const OrderSummaryStep = ({ order, onNext, onBack }) => {
  // Debug logging - must be before any conditional returns
  useEffect(() => {
    if (order) {
      console.log('OrderSummaryStep - Order:', order);
      console.log('OrderSummaryStep - Order Items:', order.orderItems);
      console.log('OrderSummaryStep - Order Items Length:', order.orderItems?.length);
    }
  }, [order]);

  if (!order) return <div>Loading order...</div>;

  return (
    <div className="order-summary-step">
      <h2>Order Summary</h2>
      
      <div className="order-info-section">
        <div className="info-card">
          <h3>Order Information</h3>
          <p><strong>Order Number:</strong> {order.orderNumber}</p>
          <p><strong>Status:</strong> <span className={`status-badge status-${order.status?.toLowerCase()}`}>{order.status}</span></p>
        </div>

        <div className="info-card">
          <h3>Shipping Address</h3>
          {order.shippingAddress && (
            <>
              <p><strong>{order.shippingAddress.fullName}</strong></p>
              <p>{order.shippingAddress.phoneNumber}</p>
              <p>{order.shippingAddress.addressLine1}</p>
              {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
            </>
          )}
        </div>

        <div className="info-card">
          <h3>Order Items</h3>
          <div className="order-items-list">
            {order.orderItems && Array.isArray(order.orderItems) && order.orderItems.length > 0 ? (
              order.orderItems.map((item, index) => {
                console.log(`Rendering order item ${index}:`, item);
                return (
                  <div key={item.id || index} className="order-item">
                    <img 
                      src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/80'} 
                      alt={item.product?.title || 'Product'}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80';
                      }}
                    />
                    <div className="item-info">
                      <p className="item-title">{item.product?.title || 'Product'}</p>
                      <p className="item-details">Quantity: {item.quantity} × ${item.priceAtTime?.toFixed(2)}</p>
                    </div>
                    <p className="item-subtotal">${item.subtotal?.toFixed(2)}</p>
                  </div>
                );
              })
            ) : (
              <div className="no-items">
                <p>No items found in this order</p>
                <p style={{fontSize: '12px', color: '#999', marginTop: '10px'}}>
                  Debug: orderItems = {order.orderItems ? JSON.stringify(order.orderItems) : 'null'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="info-card">
          <h3>Order Totals</h3>
          <div className="order-totals">
            <div className="total-row">
              <span>Subtotal:</span>
              <span>${order.subtotal?.toFixed(2)}</span>
            </div>
            <div className="total-row">
              <span>Shipping:</span>
              <span>${order.shippingCost?.toFixed(2)}</span>
            </div>
            <div className="total-row">
              <span>Tax:</span>
              <span>${order.tax?.toFixed(2)}</span>
            </div>
            <div className="total-row total-amount">
              <span>Total Amount:</span>
              <span>${order.totalAmount?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="step-actions">
        <button className="btn-back" onClick={onBack}>
          Back to Address
        </button>
        <button className="btn-continue" onClick={onNext}>
          Proceed to Payment
        </button>
      </div>
    </div>
  );
};

export default OrderSummaryStep;

