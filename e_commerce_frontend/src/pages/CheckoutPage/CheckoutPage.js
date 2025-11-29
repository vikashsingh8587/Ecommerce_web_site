import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api';
import CheckoutSummary from '../../components/CheckoutSummary/CheckoutSummary';
import AddressStep from '../../components/CheckoutSteps/AddressStep';
import OrderSummaryStep from '../../components/CheckoutSteps/OrderSummaryStep';
import PaymentStep from '../../components/CheckoutSteps/PaymentStep';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('address'); // 'address', 'summary', 'payment', 'complete'
  const [checkoutData, setCheckoutData] = useState(null);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [order, setOrder] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCheckoutSummary();
  }, []);

  const fetchCheckoutSummary = async () => {
    try {
      const response = await apiService.getCheckoutSummary();
      setCheckoutData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching checkout summary:', error);
      setLoading(false);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    }
  };

  const handleAddressSelect = (addressId) => {
    setSelectedAddressId(addressId);
  };

  const handleCreateOrder = async () => {
    if (!selectedAddressId) {
      alert('Please select an address');
      return;
    }

    try {
      setLoading(true);
      const response = await apiService.createOrder({
        shippingAddressId: selectedAddressId,
        billingAddressId: selectedAddressId
      });
      console.log('Order created:', response.data);
      console.log('Order items:', response.data.orderItems);
      console.log('Order items count:', response.data.orderItems?.length);
      setOrder(response.data);
      setStep('summary');
      setLoading(false);
    } catch (error) {
      console.error('Error creating order:', error);
      console.error('Error details:', error.response?.data);
      alert(error.response?.data?.message || 'Failed to create order. Please try again.');
      setLoading(false);
    }
  };

  const handlePaymentComplete = async (paymentData) => {
    try {
      setLoading(true);
      const response = await apiService.processPayment(order.id, paymentData);
      setCompletedOrder(response.data);
      setStep('complete');
      setLoading(false);
    } catch (error) {
      console.error('Error processing payment:', error);
      alert(error.response?.data?.message || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  if (loading && !checkoutData) {
    return (
      <div className="checkout-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (!checkoutData || !checkoutData.cart || checkoutData.cart.cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="empty-checkout">
          <h2>Your cart is empty</h2>
          <p>Add some products to checkout</p>
          <button onClick={() => navigate('/products')} className="btn-shop-now">
            Shop Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-main">
          <div className="checkout-header">
            <h1>Checkout</h1>
            <div className="checkout-steps">
              <div className={`step ${step === 'address' ? 'active' : step !== 'address' ? 'completed' : ''}`}>
                <span className="step-number">1</span>
                <span className="step-label">Address</span>
              </div>
              <div className={`step ${step === 'summary' ? 'active' : step === 'payment' || step === 'complete' ? 'completed' : ''}`}>
                <span className="step-number">2</span>
                <span className="step-label">Order Summary</span>
              </div>
              <div className={`step ${step === 'payment' ? 'active' : step === 'complete' ? 'completed' : ''}`}>
                <span className="step-number">3</span>
                <span className="step-label">Payment</span>
              </div>
            </div>
          </div>

          {step === 'address' && (
            <AddressStep
              addresses={checkoutData.addresses || []}
              selectedAddressId={selectedAddressId}
              onAddressSelect={handleAddressSelect}
              onNext={handleCreateOrder}
              onAddressAdded={fetchCheckoutSummary}
            />
          )}

          {step === 'summary' && order && (
            <OrderSummaryStep
              order={order}
              onNext={() => setStep('payment')}
              onBack={() => setStep('address')}
            />
          )}

          {step === 'payment' && order && (
            <PaymentStep
              order={order}
              onPaymentComplete={handlePaymentComplete}
              onBack={() => setStep('summary')}
            />
          )}

          {step === 'complete' && completedOrder && (
            <div className="order-complete">
              <div className="success-icon">✓</div>
              <h2>Order Placed Successfully!</h2>
              <div className="order-details">
                <p><strong>Order Number:</strong> {completedOrder.orderNumber}</p>
                <p><strong>Total Amount:</strong> ${completedOrder.totalAmount?.toFixed(2)}</p>
                <p><strong>Status:</strong> {completedOrder.status}</p>
                {completedOrder.payment && (
                  <p><strong>Payment Method:</strong> {completedOrder.payment.paymentMethod?.replace('_', ' ')}</p>
                )}
              </div>
              <div className="order-actions">
                <button onClick={() => navigate('/')} className="btn-continue-shopping">
                  Continue Shopping
                </button>
                <button onClick={() => navigate('/orders')} className="btn-view-orders">
                  View Orders
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="checkout-sidebar">
          <CheckoutSummary summary={checkoutData} />
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;

