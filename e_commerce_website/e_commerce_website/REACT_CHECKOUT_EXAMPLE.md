# React Checkout Flow Integration Example

This document provides React component examples for integrating the checkout flow with the backend API.

## API Base URL
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

## Checkout Flow Components

### 1. CheckoutSummary Component (Sidebar with Total)

```jsx
import React, { useState, useEffect } from 'react';
import './CheckoutSummary.css';

const CheckoutSummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCheckoutSummary();
  }, []);

  const fetchCheckoutSummary = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/checkout/summary`, {
        credentials: 'include' // Important for session cookies
      });
      const data = await response.json();
      setSummary(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching checkout summary:', error);
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!summary) return <div>No items in cart</div>;

  return (
    <div className="checkout-summary">
      <h3>Order Summary</h3>
      <div className="summary-items">
        {summary.cart.cartItems.map(item => (
          <div key={item.id} className="summary-item">
            <img src={item.product.thumbnail} alt={item.product.title} />
            <div>
              <p>{item.product.title}</p>
              <p>Qty: {item.quantity} × ₹{item.priceAtTime}</p>
            </div>
            <p className="item-subtotal">₹{item.subtotal.toFixed(2)}</p>
          </div>
        ))}
      </div>
      <div className="summary-totals">
        <div className="total-row">
          <span>Subtotal:</span>
          <span>₹{summary.subtotal.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>Shipping:</span>
          <span>₹{summary.shippingCost.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>Tax:</span>
          <span>₹{summary.tax.toFixed(2)}</span>
        </div>
        <div className="total-row total-amount">
          <span>Total:</span>
          <span>₹{summary.totalAmount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSummary;
```

### 2. AddressPage Component

```jsx
import React, { useState, useEffect } from 'react';
import './AddressPage.css';

const AddressPage = ({ onAddressSelect, onNext }) => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
    addressType: 'SHIPPING'
  });

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/addresses`, {
        credentials: 'include'
      });
      const data = await response.json();
      setAddresses(data);
      const defaultAddr = data.find(addr => addr.isDefault);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr.id);
        onAddressSelect(defaultAddr.id);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE_URL}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        await fetchAddresses();
        setShowAddForm(false);
        setFormData({
          fullName: '',
          phoneNumber: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'India',
          isDefault: false,
          addressType: 'SHIPPING'
        });
      }
    } catch (error) {
      console.error('Error adding address:', error);
    }
  };

  const handleSelectAddress = (addressId) => {
    setSelectedAddress(addressId);
    onAddressSelect(addressId);
  };

  return (
    <div className="address-page">
      <h2>Select Delivery Address</h2>
      
      <div className="addresses-list">
        {addresses.map(address => (
          <div
            key={address.id}
            className={`address-card ${selectedAddress === address.id ? 'selected' : ''}`}
            onClick={() => handleSelectAddress(address.id)}
          >
            <input
              type="radio"
              checked={selectedAddress === address.id}
              onChange={() => handleSelectAddress(address.id)}
            />
            <div className="address-details">
              <h4>{address.fullName}</h4>
              <p>{address.phoneNumber}</p>
              <p>{address.addressLine1}</p>
              {address.addressLine2 && <p>{address.addressLine2}</p>}
              <p>{address.city}, {address.state} {address.postalCode}</p>
              <p>{address.country}</p>
              {address.isDefault && <span className="default-badge">Default</span>}
            </div>
          </div>
        ))}
      </div>

      <button
        className="add-address-btn"
        onClick={() => setShowAddForm(!showAddForm)}
      >
        {showAddForm ? 'Cancel' : '+ Add New Address'}
      </button>

      {showAddForm && (
        <form className="add-address-form" onSubmit={handleAddAddress}>
          <input
            type="text"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            required
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Address Line 1"
            value={formData.addressLine1}
            onChange={(e) => setFormData({...formData, addressLine1: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Address Line 2 (Optional)"
            value={formData.addressLine2}
            onChange={(e) => setFormData({...formData, addressLine2: e.target.value})}
          />
          <input
            type="text"
            placeholder="City"
            value={formData.city}
            onChange={(e) => setFormData({...formData, city: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="State"
            value={formData.state}
            onChange={(e) => setFormData({...formData, state: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Postal Code"
            value={formData.postalCode}
            onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
            required
          />
          <label>
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
            />
            Set as default address
          </label>
          <button type="submit">Save Address</button>
        </form>
      )}

      {selectedAddress && (
        <button className="continue-btn" onClick={onNext}>
          Continue to Order Summary
        </button>
      )}
    </div>
  );
};

export default AddressPage;
```

### 3. OrderSummary Component

```jsx
import React from 'react';
import './OrderSummary.css';

const OrderSummary = ({ order, onNext }) => {
  if (!order) return <div>Loading order...</div>;

  return (
    <div className="order-summary">
      <h2>Order Summary</h2>
      
      <div className="order-details">
        <div className="order-info">
          <p><strong>Order Number:</strong> {order.orderNumber}</p>
          <p><strong>Status:</strong> {order.status}</p>
        </div>

        <div className="shipping-address">
          <h3>Shipping Address</h3>
          <p>{order.shippingAddress.fullName}</p>
          <p>{order.shippingAddress.addressLine1}</p>
          {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
          <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
          <p>{order.shippingAddress.country}</p>
        </div>

        <div className="order-items">
          <h3>Order Items</h3>
          {order.orderItems.map(item => (
            <div key={item.id} className="order-item">
              <img src={item.product.thumbnail} alt={item.product.title} />
              <div>
                <p>{item.product.title}</p>
                <p>Quantity: {item.quantity}</p>
                <p>Price: ₹{item.priceAtTime}</p>
              </div>
              <p className="item-subtotal">₹{item.subtotal.toFixed(2)}</p>
            </div>
          ))}
        </div>

        <div className="order-totals">
          <div className="total-row">
            <span>Subtotal:</span>
            <span>₹{order.subtotal.toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Shipping:</span>
            <span>₹{order.shippingCost.toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Tax:</span>
            <span>₹{order.tax.toFixed(2)}</span>
          </div>
          <div className="total-row total-amount">
            <span>Total Amount:</span>
            <span>₹{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <button className="continue-btn" onClick={onNext}>
        Proceed to Payment
      </button>
    </div>
  );
};

export default OrderSummary;
```

### 4. PaymentPage Component

```jsx
import React, { useState } from 'react';
import './PaymentPage.css';

const PaymentPage = ({ order, onPaymentComplete }) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentData, setPaymentData] = useState({
    cardLastFourDigits: '',
    cardHolderName: '',
    upiId: '',
    paymentDetails: ''
  });
  const [processing, setProcessing] = useState(false);

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setPaymentData({
      cardLastFourDigits: '',
      cardHolderName: '',
      upiId: '',
      paymentDetails: ''
    });
  };

  const handleProcessPayment = async () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    setProcessing(true);
    try {
      const paymentPayload = {
        paymentMethod: paymentMethod
      };

      if (paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') {
        paymentPayload.cardLastFourDigits = paymentData.cardLastFourDigits;
        paymentPayload.cardHolderName = paymentData.cardHolderName;
        paymentPayload.paymentDetails = `Card ending in ${paymentData.cardLastFourDigits}`;
      } else if (paymentMethod === 'UPI') {
        paymentPayload.upiId = paymentData.upiId;
        paymentPayload.paymentDetails = `UPI: ${paymentData.upiId}`;
      }

      const response = await fetch(`${API_BASE_URL}/orders/${order.id}/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(paymentPayload)
      });

      if (response.ok) {
        const updatedOrder = await response.json();
        onPaymentComplete(updatedOrder);
      } else {
        const error = await response.json();
        alert(`Payment failed: ${error.message}`);
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment processing failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment-page">
      <h2>Payment</h2>
      <p className="total-amount-display">Total Amount: ₹{order.totalAmount.toFixed(2)}</p>

      <div className="payment-methods">
        <div className="payment-method-option">
          <input
            type="radio"
            id="credit-card"
            name="payment"
            value="CREDIT_CARD"
            checked={paymentMethod === 'CREDIT_CARD'}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
          />
          <label htmlFor="credit-card">Credit Card</label>
        </div>

        <div className="payment-method-option">
          <input
            type="radio"
            id="debit-card"
            name="payment"
            value="DEBIT_CARD"
            checked={paymentMethod === 'DEBIT_CARD'}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
          />
          <label htmlFor="debit-card">Debit Card</label>
        </div>

        <div className="payment-method-option">
          <input
            type="radio"
            id="upi"
            name="payment"
            value="UPI"
            checked={paymentMethod === 'UPI'}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
          />
          <label htmlFor="upi">UPI (Google Pay, PhonePe, Paytm)</label>
        </div>

        <div className="payment-method-option">
          <input
            type="radio"
            id="cod"
            name="payment"
            value="CASH_ON_DELIVERY"
            checked={paymentMethod === 'CASH_ON_DELIVERY'}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
          />
          <label htmlFor="cod">Cash on Delivery</label>
        </div>
      </div>

      {paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? (
        <div className="card-details">
          <input
            type="text"
            placeholder="Card Number (Last 4 digits)"
            value={paymentData.cardLastFourDigits}
            onChange={(e) => setPaymentData({...paymentData, cardLastFourDigits: e.target.value})}
            maxLength="4"
          />
          <input
            type="text"
            placeholder="Card Holder Name"
            value={paymentData.cardHolderName}
            onChange={(e) => setPaymentData({...paymentData, cardHolderName: e.target.value})}
          />
        </div>
      ) : paymentMethod === 'UPI' ? (
        <div className="upi-details">
          <input
            type="text"
            placeholder="UPI ID (e.g., yourname@paytm)"
            value={paymentData.upiId}
            onChange={(e) => setPaymentData({...paymentData, upiId: e.target.value})}
          />
        </div>
      ) : null}

      <button
        className="pay-now-btn"
        onClick={handleProcessPayment}
        disabled={processing || !paymentMethod}
      >
        {processing ? 'Processing...' : 'Pay Now'}
      </button>
    </div>
  );
};

export default PaymentPage;
```

### 5. Main Checkout Component

```jsx
import React, { useState } from 'react';
import CheckoutSummary from './CheckoutSummary';
import AddressPage from './AddressPage';
import OrderSummary from './OrderSummary';
import PaymentPage from './PaymentPage';
import './Checkout.css';

const Checkout = () => {
  const [step, setStep] = useState('address'); // 'address', 'summary', 'payment', 'complete'
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [order, setOrder] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);

  const handleAddressSelect = (addressId) => {
    setSelectedAddressId(addressId);
  };

  const handleCreateOrder = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          shippingAddressId: selectedAddressId,
          billingAddressId: selectedAddressId
        })
      });

      if (response.ok) {
        const orderData = await response.json();
        setOrder(orderData);
        setStep('summary');
      } else {
        const error = await response.json();
        alert(`Failed to create order: ${error.message}`);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order. Please try again.');
    }
  };

  const handlePaymentComplete = (updatedOrder) => {
    setCompletedOrder(updatedOrder);
    setStep('complete');
  };

  return (
    <div className="checkout-container">
      <div className="checkout-main">
        {step === 'address' && (
          <AddressPage
            onAddressSelect={handleAddressSelect}
            onNext={handleCreateOrder}
          />
        )}
        {step === 'summary' && order && (
          <OrderSummary
            order={order}
            onNext={() => setStep('payment')}
          />
        )}
        {step === 'payment' && order && (
          <PaymentPage
            order={order}
            onPaymentComplete={handlePaymentComplete}
          />
        )}
        {step === 'complete' && completedOrder && (
          <div className="order-complete">
            <h2>Order Placed Successfully!</h2>
            <p>Order Number: {completedOrder.orderNumber}</p>
            <p>Total Amount: ₹{completedOrder.totalAmount.toFixed(2)}</p>
            <p>Status: {completedOrder.status}</p>
            <button onClick={() => window.location.href = '/orders'}>
              View Orders
            </button>
          </div>
        )}
      </div>
      
      <div className="checkout-sidebar">
        <CheckoutSummary />
      </div>
    </div>
  );
};

export default Checkout;
```

### 6. CSS Example (Checkout.css)

```css
.checkout-container {
  display: flex;
  gap: 20px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.checkout-main {
  flex: 2;
}

.checkout-sidebar {
  flex: 1;
  position: sticky;
  top: 20px;
  height: fit-content;
}

.checkout-summary {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.summary-item {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ddd;
}

.summary-item img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.summary-totals {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid #333;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.total-amount {
  font-size: 1.2em;
  font-weight: bold;
  margin-top: 10px;
}

.address-card {
  border: 2px solid #ddd;
  padding: 15px;
  margin-bottom: 15px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.address-card:hover {
  border-color: #007bff;
}

.address-card.selected {
  border-color: #007bff;
  background-color: #e7f3ff;
}

.continue-btn, .pay-now-btn {
  background: #007bff;
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  margin-top: 20px;
}

.continue-btn:hover, .pay-now-btn:hover {
  background: #0056b3;
}

.payment-methods {
  margin: 20px 0;
}

.payment-method-option {
  margin-bottom: 15px;
  padding: 15px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
}

.payment-method-option:hover {
  border-color: #007bff;
}

.payment-method-option input[type="radio"] {
  margin-right: 10px;
}
```

## Usage

1. **Buy Now Button** - When user clicks "Buy Now", redirect to `/checkout`
2. **Checkout Flow** - The Checkout component handles the entire flow
3. **Sidebar Summary** - Shows cart total on the left side throughout checkout
4. **Address Selection** - User selects or adds address
5. **Order Creation** - Order is created from cart
6. **Payment Processing** - User selects payment method and completes payment

## API Integration Notes

- Always use `credentials: 'include'` for session-based authentication
- Handle errors appropriately
- Show loading states during API calls
- Update UI after successful operations



