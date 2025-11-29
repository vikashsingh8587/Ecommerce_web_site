import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api';
import './MyOrdersPage.css';

const MyOrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllOrders();
      setOrders(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders. Please try again.');
      if (err.response?.status === 401) {
        navigate('/login');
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
      <div className="my-orders-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-orders-page">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchOrders} className="btn-retry">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="orders-container">
        <h1 className="page-title">My Orders</h1>
        
        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-icon">📦</div>
            <h2>No orders yet</h2>
            <p>Start shopping to see your orders here!</p>
            <button onClick={() => navigate('/products')} className="btn-shop-now">
              Shop Now
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.orderNumber}</h3>
                    <p className="order-date">Placed on {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="order-status">
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(order.status) }}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="order-items-preview">
                  {order.orderItems?.slice(0, 3).map(item => (
                    <div key={item.id} className="preview-item">
                      <img 
                        src={item.product?.images?.[0] || item.product?.thumbnail || 'https://via.placeholder.com/60'} 
                        alt={item.product?.title}
                      />
                      <div className="preview-details">
                        <p className="preview-title">{item.product?.title}</p>
                        <p className="preview-quantity">Qty: {item.quantity}</p>
                      </div>
                      <p className="preview-price">${item.subtotal?.toFixed(2)}</p>
                    </div>
                  ))}
                  {order.orderItems?.length > 3 && (
                    <p className="more-items">+{order.orderItems.length - 3} more item(s)</p>
                  )}
                </div>

                {order.shippingAddress && (
                  <div className="order-shipping">
                    <strong>Shipping to:</strong> {order.shippingAddress.city}, {order.shippingAddress.state}
                  </div>
                )}

                {order.payment && (
                  <div className="order-payment">
                    <strong>Payment:</strong> {order.payment.paymentMethod?.replace('_', ' ') || 'Pending'} - 
                    <span className={`payment-status ${order.payment.status?.toLowerCase()}`}>
                      {order.payment.status}
                    </span>
                  </div>
                )}

                <div className="order-footer">
                  <div className="order-total">
                    <span>Total:</span>
                    <span className="total-amount">${order.totalAmount?.toFixed(2)}</span>
                  </div>
                  <button 
                    className="btn-view-details"
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    View Details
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

export default MyOrdersPage;



