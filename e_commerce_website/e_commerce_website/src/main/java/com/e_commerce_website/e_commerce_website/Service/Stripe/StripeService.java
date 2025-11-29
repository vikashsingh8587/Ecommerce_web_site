package com.e_commerce_website.e_commerce_website.Service.Stripe;

import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;

@Service
@Slf4j
public class StripeService {

    @Value("${stripe.secret.key}")
    private String stripeSecretKey;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
        log.info("Stripe API initialized");
    }

    /**
     * Create a PaymentIntent for Stripe checkout
     * @param amount Amount in dollars (will be converted to cents)
     * @param currency Currency code (default: USD)
     * @return PaymentIntent client secret
     */
    public String createPaymentIntent(Double amount, String currency) throws StripeException {
        log.info("Creating Stripe PaymentIntent for amount: {} {}", amount, currency);
        
        // Convert dollars to cents (Stripe uses smallest currency unit)
        long amountInCents = Math.round(amount * 100);
        
        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amountInCents)
                .setCurrency(currency != null ? currency.toLowerCase() : "usd")
                .setAutomaticPaymentMethods(
                    PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                        .setEnabled(true)
                        .build()
                )
                .build();

        PaymentIntent paymentIntent = PaymentIntent.create(params);
        log.info("PaymentIntent created with ID: {}", paymentIntent.getId());
        
        return paymentIntent.getClientSecret();
    }

    /**
     * Verify payment intent status
     * @param paymentIntentId Stripe PaymentIntent ID
     * @return PaymentIntent status
     */
    public String verifyPaymentIntent(String paymentIntentId) throws StripeException {
        log.info("Verifying PaymentIntent: {}", paymentIntentId);
        PaymentIntent paymentIntent = PaymentIntent.retrieve(paymentIntentId);
        return paymentIntent.getStatus();
    }

    /**
     * Get PaymentIntent by ID
     * @param paymentIntentId Stripe PaymentIntent ID
     * @return PaymentIntent object
     */
    public PaymentIntent getPaymentIntent(String paymentIntentId) throws StripeException {
        return PaymentIntent.retrieve(paymentIntentId);
    }
}



