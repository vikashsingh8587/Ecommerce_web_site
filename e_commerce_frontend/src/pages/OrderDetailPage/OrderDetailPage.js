import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../services/api';
import './OrderDetailPage.css';

const OrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOrderById(id);
      setOrder(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to load order details. Please try again.');
      if (err.response?.status === 401) {
        navigate('/login');
      } else if (err.response?.status === 404) {
        setError('Order not found.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      PENDING: '#ffc107',
      CONFIRMED: '#28a745',
      PROCESSING: '#17a2b8',
      SHIPPED: '#007bff',
      DELIVERED: '#28a745',
      CANCELLED: '#dc3545',
      REFUNDED: '#6c757d'
    };
    return statusColors[status] || '#6c757d';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="order-detail-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="order-detail-page">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/orders')} className="btn-back">
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-detail-page">
        <div className="error-container">
          <h2>Order Not Found</h2>
          <p>The order you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/orders')} className="btn-back">
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <div className="order-detail-container">
        <button onClick={() => navigate('/orders')} className="btn-back-to-orders">
          ← Back to Orders
        </button>
        
        <h1 className="page-title">Order Details</h1>

        <div className="order-detail-card">
          <div className="order-header-section">
            <div className="order-header-info">
              <h2>Order #{order.orderNumber}</h2>
              <p className="order-date">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="order-status-badge-large">
              <span 
                className="status-badge-large"
                style={{ backgroundColor: getStatusColor(order.status) }}
              >
                {order.status}
              </span>
            </div>
          </div>

          <div className="order-items-section">
            <h3 className="section-title">Order Items</h3>
            <div className="order-items-list">
              {order.orderItems?.map(item => (
                <div key={item.id} className="order-item-detail">
                  <img 
                    src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/100'} 
                    alt={item.product?.title}
                    className="item-image"
                  />
                  <div className="item-details">
                    <h4 className="item-title">{item.product?.title}</h4>
                    <p className="item-sku">SKU: {item.product?.sku || 'N/A'}</p>
                    <p className="item-quantity">Quantity: {item.quantity}</p>
                    <p className="item-price">${item.price?.toFixed(2)} each</p>
                  </div>
                  <div className="item-subtotal">
                    <p className="subtotal-label">Subtotal</p>
                    <p className="subtotal-amount">${item.subtotal?.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.shippingAddress && (
            <div className="shipping-section">
              <h3 className="section-title">Shipping Address</h3>
              <div className="address-card">
                <p><strong>{order.shippingAddress.fullName}</strong></p>
                <p>{order.shippingAddress.phoneNumber}</p>
                <p>{order.shippingAddress.addressLine1}</p>
                {order.shippingAddress.addressLine2 && (
                  <p>{order.shippingAddress.addressLine2}</p>
                )}
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                </p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>
          )}

          {order.payment && (
            <div className="payment-section">
              <h3 className="section-title">Payment Information</h3>
              <div className="payment-card">
                <p><strong>Payment Method:</strong> {order.payment.paymentMethod?.replace('_', ' ') || 'N/A'}</p>
                <p><strong>Payment Status:</strong> 
                  <span className={`payment-status ${order.payment.status?.toLowerCase()}`}>
                    {order.payment.status}
                  </span>
                </p>
                {order.payment.transactionId && (
                  <p><strong>Transaction ID:</strong> {order.payment.transactionId}</p>
                )}
              </div>
            </div>
          )}

          <div className="order-summary-section">
            <h3 className="section-title">Order Summary</h3>
            <div className="summary-card">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${order.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Free</span>
              </div>
              <div className="summary-row total-row">
                <span>Total:</span>
                <span className="total-amount-large">${order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;

