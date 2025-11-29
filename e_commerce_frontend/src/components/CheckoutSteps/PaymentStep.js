import React, { useState, useEffect, useRef } from 'react';
import apiService from '../../services/api';
import './PaymentStep.css';

const PaymentStep = ({ order, onPaymentComplete, onBack }) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentData, setPaymentData] = useState({
    cardLastFourDigits: '',
    cardHolderName: '',
    upiId: '',
    paymentDetails: ''
  });
  const [processing, setProcessing] = useState(false);
  const [stripe, setStripe] = useState(null);
  const [stripePublishableKey, setStripePublishableKey] = useState(null);
  const [showStripeButton, setShowStripeButton] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const stripeElementsRef = useRef(null);
  const stripePaymentElementRef = useRef(null);

  // Initialize Stripe when component mounts
  useEffect(() => {
    if (window.Stripe && order?.id) {
      initializeStripe();
    }
  }, [order?.id]);

  // Initialize Stripe Elements when payment method changes to card
  useEffect(() => {
    if (showStripeButton && stripe && clientSecret && !stripeElementsRef.current) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        initializeStripeElements();
      }, 100);
    }
  }, [showStripeButton, stripe, clientSecret]);

  const initializeStripe = async () => {
    try {
      const response = await apiService.createStripePaymentIntent(order.id);
      setStripePublishableKey(response.data.publishableKey);
      setClientSecret(response.data.clientSecret);
      
      if (window.Stripe && response.data.publishableKey) {
        const stripeInstance = window.Stripe(response.data.publishableKey);
        setStripe(stripeInstance);
      }
    } catch (error) {
      console.error('Error initializing Stripe:', error);
    }
  };

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method);
    setPaymentData({
      cardLastFourDigits: '',
      cardHolderName: '',
      upiId: '',
      paymentDetails: ''
    });
    
    // Show Stripe button for credit/debit card
    if (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') {
      setShowStripeButton(true);
    } else {
      setShowStripeButton(false);
      // Clean up Stripe Elements
      if (stripePaymentElementRef.current) {
        stripePaymentElementRef.current.unmount();
        stripePaymentElementRef.current = null;
        stripeElementsRef.current = null;
      }
    }
  };

  const initializeStripeElements = async () => {
    if (!stripe || !clientSecret) return;

    try {
      // Clean up existing elements if any
      if (stripePaymentElementRef.current) {
        stripePaymentElementRef.current.unmount();
      }

      const elements = stripe.elements({ clientSecret });
      const paymentElement = elements.create('payment');
      
      // Wait for DOM element to be ready
      const elementContainer = document.getElementById('stripe-payment-element');
      if (elementContainer) {
        paymentElement.mount('#stripe-payment-element');
        stripeElementsRef.current = elements;
        stripePaymentElementRef.current = paymentElement;
      }
    } catch (error) {
      console.error('Error initializing Stripe Elements:', error);
    }
  };

  const handleStripePayment = async () => {
    if (!stripe || !clientSecret || !stripeElementsRef.current) {
      alert('Stripe is not initialized. Please wait a moment and try again.');
      return;
    }

    setProcessing(true);
    try {
      // Confirm payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements: stripeElementsRef.current,
        confirmParams: {
          return_url: `${window.location.origin}/orders`,
        },
        redirect: 'if_required'
      });

      if (error) {
        alert(`Payment failed: ${error.message}`);
        setProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Confirm payment with backend
        try {
          await apiService.confirmStripePayment(order.id, paymentIntent.id);
          
          // Call onPaymentComplete with Stripe payment data
          await onPaymentComplete({
            paymentMethod: paymentMethod,
            transactionId: paymentIntent.id,
            paymentDetails: `Stripe Payment: ${paymentIntent.id}`
          });
        } catch (backendError) {
          console.error('Backend payment confirmation error:', backendError);
          alert('Payment succeeded but order update failed. Please contact support.');
          setProcessing(false);
        }
      } else {
        setProcessing(false);
      }
    } catch (error) {
      console.error('Error processing Stripe payment:', error);
      alert('Payment processing failed. Please try again.');
      setProcessing(false);
    }
  };

  const handleProcessPayment = async () => {
    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    if ((paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') && !paymentData.cardLastFourDigits) {
      alert('Please enter card details');
      return;
    }

    if (paymentMethod === 'UPI' && !paymentData.upiId) {
      alert('Please enter UPI ID');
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

      await onPaymentComplete(paymentPayload);
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment processing failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment-step">
      <h2>Payment</h2>
      <div className="total-amount-display">
        <p>Total Amount: <strong>${order.totalAmount?.toFixed(2)}</strong></p>
      </div>

      <div className="payment-methods">
        <h3>Select Payment Method</h3>
        
        <div className="payment-method-option">
          <input
            type="radio"
            id="credit-card"
            name="payment"
            value="CREDIT_CARD"
            checked={paymentMethod === 'CREDIT_CARD'}
            onChange={(e) => handlePaymentMethodChange(e.target.value)}
          />
          <label htmlFor="credit-card">
            <span className="payment-icon">💳</span>
            Credit Card
          </label>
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
          <label htmlFor="debit-card">
            <span className="payment-icon">💳</span>
            Debit Card
          </label>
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
          <label htmlFor="upi">
            <span className="payment-icon">📱</span>
            UPI (Google Pay, PhonePe, Paytm)
          </label>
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
          <label htmlFor="cod">
            <span className="payment-icon">💰</span>
            Cash on Delivery
          </label>
        </div>
      </div>

      {paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD' ? (
        <div className="card-details">
          <h3>Card Details</h3>
          {showStripeButton ? (
            <>
              <div id="stripe-payment-element" className="stripe-payment-element"></div>
              <button 
                className="btn-stripe-payment"
                onClick={handleStripePayment}
                disabled={processing || !stripe}
              >
                {processing ? 'Processing...' : 'Do Payment'}
              </button>
            </>
          ) : (
            <p className="stripe-loading">Loading secure payment form...</p>
          )}
        </div>
      ) : paymentMethod === 'UPI' ? (
        <div className="upi-details">
          <h3>UPI Details</h3>
          <input
            type="text"
            placeholder="UPI ID (e.g., yourname@paytm) *"
            value={paymentData.upiId}
            onChange={(e) => setPaymentData({...paymentData, upiId: e.target.value})}
          />
        </div>
      ) : null}

      <div className="step-actions">
        <button className="btn-back" onClick={onBack} disabled={processing}>
          Back
        </button>
        {!(paymentMethod === 'CREDIT_CARD' || paymentMethod === 'DEBIT_CARD') && (
          <button 
            className="btn-pay-now" 
            onClick={handleProcessPayment}
            disabled={processing || !paymentMethod}
          >
            {processing ? 'Processing...' : 'Pay Now'}
          </button>
        )}
      </div>
    </div>
  );
};

export default PaymentStep;
