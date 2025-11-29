package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.CreateOrderDTO;
import com.e_commerce_website.e_commerce_website.Dto.CreatePaymentDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CheckoutSummaryResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.OrderResponse;
import com.e_commerce_website.e_commerce_website.Service.Order.IOrderService;
import com.e_commerce_website.e_commerce_website.Service.Stripe.StripeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * OrderController
 * REST controller for Order operations and checkout flow.
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class OrderController {

    private static final Logger log = LoggerFactory.getLogger(OrderController.class);
    private final IOrderService orderService;
    private final StripeService stripeService;
    
    @Value("${stripe.publishable.key}")
    private String stripePublishableKey;

    /**
     * Get checkout summary (cart total, addresses, etc.)
     * GET /api/orders/checkout/summary
     */
    @GetMapping("/checkout/summary")
    public ResponseEntity<CheckoutSummaryResponse> getCheckoutSummary() {
        log.info("Getting checkout summary");
        CheckoutSummaryResponse response = orderService.getCheckoutSummary();
        return ResponseEntity.ok(response);
    }

    /**
     * Create order from cart
     * POST /api/orders
     */
    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(@Valid @RequestBody CreateOrderDTO createOrderDTO) {
        log.info("Creating order");
        OrderResponse response = orderService.createOrder(createOrderDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Process payment for an order
     * POST /api/orders/{orderId}/payment
     */
    @PostMapping("/{orderId}/payment")
    public ResponseEntity<OrderResponse> processPayment(
            @PathVariable Long orderId,
            @Valid @RequestBody CreatePaymentDTO createPaymentDTO) {
        log.info("Processing payment for order ID: {}", orderId);
        OrderResponse response = orderService.processPayment(orderId, createPaymentDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Get order by ID
     * GET /api/orders/{orderId}
     */
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrderById(@PathVariable Long orderId) {
        log.info("Fetching order ID: {}", orderId);
        OrderResponse response = orderService.getOrderById(orderId);
        return ResponseEntity.ok(response);
    }

    /**
     * Get all orders for current user
     * GET /api/orders
     */
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        log.info("Fetching all orders");
        List<OrderResponse> responses = orderService.getAllOrders();
        return ResponseEntity.ok(responses);
    }

    /**
     * Cancel order
     * PUT /api/orders/{orderId}/cancel
     */
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long orderId) {
        log.info("Cancelling order ID: {}", orderId);
        OrderResponse response = orderService.cancelOrder(orderId);
        return ResponseEntity.ok(response);
    }

    /**
     * Create Stripe PaymentIntent for checkout
     * POST /api/orders/{orderId}/stripe/create-payment-intent
     */
    @PostMapping("/{orderId}/stripe/create-payment-intent")
    public ResponseEntity<Map<String, String>> createStripePaymentIntent(@PathVariable Long orderId) {
        log.info("Creating Stripe PaymentIntent for order ID: {}", orderId);
        try {
            OrderResponse order = orderService.getOrderById(orderId);
            String clientSecret = stripeService.createPaymentIntent(order.getTotalAmount(), "usd");
            
            Map<String, String> response = new HashMap<>();
            response.put("clientSecret", clientSecret);
            response.put("publishableKey", stripePublishableKey);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error creating Stripe PaymentIntent: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Confirm Stripe payment and update order
     * POST /api/orders/{orderId}/stripe/confirm-payment
     */
    @PostMapping("/{orderId}/stripe/confirm-payment")
    public ResponseEntity<OrderResponse> confirmStripePayment(
            @PathVariable Long orderId,
            @RequestBody Map<String, String> request) {
        log.info("Confirming Stripe payment for order ID: {}", orderId);
        try {
            String paymentIntentId = request.get("paymentIntentId");
            String status = stripeService.verifyPaymentIntent(paymentIntentId);
            
            if ("succeeded".equals(status)) {
                // Create payment DTO for Stripe
                CreatePaymentDTO paymentDTO = new CreatePaymentDTO();
                paymentDTO.setPaymentMethod(com.e_commerce_website.e_commerce_website.Model.Payment.PaymentMethod.CREDIT_CARD);
                paymentDTO.setTransactionId(paymentIntentId);
                paymentDTO.setPaymentDetails("Stripe Payment: " + paymentIntentId);
                
                OrderResponse order = orderService.processPayment(orderId, paymentDTO);
                return ResponseEntity.ok(order);
            } else {
                log.warn("Payment not succeeded. Status: {}", status);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
            }
        } catch (Exception e) {
            log.error("Error confirming Stripe payment: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}

