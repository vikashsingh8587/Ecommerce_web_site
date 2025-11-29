package com.e_commerce_website.e_commerce_website.Service.Order;

import com.e_commerce_website.e_commerce_website.Dto.CreateOrderDTO;
import com.e_commerce_website.e_commerce_website.Dto.CreatePaymentDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.AddressResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.CartResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.CheckoutSummaryResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.OrderResponse;
import com.e_commerce_website.e_commerce_website.Exception.AddressNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.CartNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.OrderNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.*;
import com.e_commerce_website.e_commerce_website.Repository.*;
import com.e_commerce_website.e_commerce_website.Security.SecurityUtils;
import com.e_commerce_website.e_commerce_website.Service.Address.IAddressService;
import com.e_commerce_website.e_commerce_website.Service.Cart.ICartService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * OrderService
 * Service implementation for Order operations.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class OrderService implements IOrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ShippingRepository shippingRepository;
    private final PaymentRepository paymentRepository;
    private final AddressRepository addressRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final ICartService cartService;
    private final IAddressService addressService;

    private static final Double SHIPPING_COST = 50.0; // Fixed shipping cost
    private static final Double TAX_RATE = 0.18; // 18% tax

    private User getCurrentUser() {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User must be authenticated to access orders");
        }
        return currentUser;
    }

    @Override
    public CheckoutSummaryResponse getCheckoutSummary() {
        User currentUser = getCurrentUser();
        log.info("Getting checkout summary for user ID: {}", currentUser.getId());

        CartResponse cart = cartService.getCurrentUserCart();
        List<AddressResponse> addresses = addressService.getAllAddresses();

        Double subtotal = cart.getTotalPrice();
        Double shippingCost = subtotal > 0 ? SHIPPING_COST : 0.0;
        Double tax = subtotal * TAX_RATE;
        Double totalAmount = subtotal + shippingCost + tax;

        CheckoutSummaryResponse response = new CheckoutSummaryResponse();
        response.setCart(cart);
        response.setSubtotal(subtotal);
        response.setShippingCost(shippingCost);
        response.setTax(tax);
        response.setTotalAmount(totalAmount);
        response.setAddresses(addresses);

        return response;
    }

    @Override
    public OrderResponse createOrder(CreateOrderDTO createOrderDTO) {
        User currentUser = getCurrentUser();
        log.info("Creating order for user ID: {}", currentUser.getId());

        // Get cart
        Cart cart = cartRepository.findByUserId(currentUser.getId())
            .orElseThrow(() -> new CartNotFoundException("Cart not found for user"));

        if (cart.getCartItems().isEmpty()) {
            throw new IllegalArgumentException("Cannot create order with empty cart");
        }

        // Get addresses
        Address shippingAddress = addressRepository.findByIdAndUserId(
            createOrderDTO.getShippingAddressId(), currentUser.getId())
            .orElseThrow(() -> new AddressNotFoundException("Shipping address not found"));

        Address billingAddress = createOrderDTO.getBillingAddressId() != null ?
            addressRepository.findByIdAndUserId(createOrderDTO.getBillingAddressId(), currentUser.getId())
                .orElseThrow(() -> new AddressNotFoundException("Billing address not found")) :
            shippingAddress;

        // Calculate totals
        Double subtotal = cart.getCartItems().stream()
            .mapToDouble(item -> item.getPriceAtTime() * item.getQuantity())
            .sum();
        Double shippingCost = SHIPPING_COST;
        Double tax = subtotal * TAX_RATE;
        Double totalAmount = subtotal + shippingCost + tax;

        // Create order
        Order order = new Order();
        order.setUser(currentUser);
        order.setShippingAddress(shippingAddress);
        order.setBillingAddress(billingAddress);
        order.setSubtotal(subtotal);
        order.setShippingCost(shippingCost);
        order.setTax(tax);
        order.setTotalAmount(totalAmount);
        order.setStatus(Order.OrderStatus.DONE); // Order is booked/placed - status is DONE
        order.setNotes(createOrderDTO.getNotes());

        Order savedOrder = orderRepository.save(order);
        final Order finalOrder = savedOrder;

        // Create order items and add to order's collection
        cart.getCartItems().forEach(cartItem -> {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(finalOrder);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtTime(cartItem.getPriceAtTime());
            orderItem.setSubtotal(cartItem.getPriceAtTime() * cartItem.getQuantity());
            OrderItem savedOrderItem = orderItemRepository.save(orderItem);
            
            // Add to order's collection
            finalOrder.getOrderItems().add(savedOrderItem);

            // Update product stock
            Product product = cartItem.getProduct();
            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);
        });

        // Flush to ensure order items are persisted
        orderItemRepository.flush();
        orderRepository.flush();

        // Create shipping
        Shipping shipping = new Shipping();
        shipping.setOrder(finalOrder);
        shipping.setCarrier("Standard Shipping");
        shipping.setStatus(Shipping.ShippingStatus.PENDING);
        shipping.setEstimatedDeliveryDate(LocalDateTime.now().plusDays(5));
        shipping = shippingRepository.save(shipping);

        // Payment will be created when user processes payment
        // Don't create payment here to avoid null paymentMethod error

        // Refresh order from database with EntityGraph to load orderItems and product details
        // Do this BEFORE clearing cart to ensure everything is loaded
        Order refreshedOrder = orderRepository.findById(finalOrder.getId())
            .orElseThrow(() -> new OrderNotFoundException("Order not found after creation"));
        
        // Force load orderItems collection and product details
        int orderItemsCount = refreshedOrder.getOrderItems() != null ? refreshedOrder.getOrderItems().size() : 0;
        log.info("Order items count from order entity: {}", orderItemsCount);
        
        // If orderItems are not loaded, fetch them directly
        if (orderItemsCount == 0) {
            List<OrderItem> fetchedOrderItems = orderItemRepository.findByOrderId(refreshedOrder.getId());
            log.info("Fetched {} order items directly from repository", fetchedOrderItems.size());
            if (!fetchedOrderItems.isEmpty()) {
                // Add to order's collection
                refreshedOrder.getOrderItems().addAll(fetchedOrderItems);
                orderItemsCount = fetchedOrderItems.size();
            }
        }
        
        if (refreshedOrder.getOrderItems() != null && !refreshedOrder.getOrderItems().isEmpty()) {
            refreshedOrder.getOrderItems().forEach(item -> {
                // Load product details
                if (item.getProduct() != null) {
                    item.getProduct().getId();
                    item.getProduct().getTitle();
                    item.getProduct().getPrice();
                    if (item.getProduct().getImages() != null) {
                        item.getProduct().getImages().size(); // Load images
                    }
                    if (item.getProduct().getBrand() != null) {
                        item.getProduct().getBrand().getName();
                    }
                    if (item.getProduct().getCategory() != null) {
                        item.getProduct().getCategory().getName();
                    }
                }
            });
            log.info("Loaded {} order items with product details", refreshedOrder.getOrderItems().size());
        } else {
            log.warn("Order items collection is still empty for order ID: {}", refreshedOrder.getId());
        }

        // Clear cart AFTER loading order items
        cartService.clearCart();

        log.info("Order created successfully with ID: {}, Final order items count: {}", 
            refreshedOrder.getId(), 
            refreshedOrder.getOrderItems() != null ? refreshedOrder.getOrderItems().size() : 0);
        return OrderResponse.fromEntity(refreshedOrder);
    }

    @Override
    public OrderResponse processPayment(Long orderId, CreatePaymentDTO createPaymentDTO) {
        User currentUser = getCurrentUser();
        log.info("Processing payment for order ID: {} by user ID: {}", orderId, currentUser.getId());

        Order order = orderRepository.findByIdAndUserId(orderId, currentUser.getId())
            .orElseThrow(() -> new OrderNotFoundException("Order not found"));

        if (order.getStatus() != Order.OrderStatus.DONE && order.getStatus() != Order.OrderStatus.PENDING) {
            throw new IllegalArgumentException("Order is not in DONE or PENDING status");
        }

        // Create payment if it doesn't exist, or get existing one
        Payment payment = paymentRepository.findByOrderId(orderId).orElse(null);
        if (payment == null) {
            payment = new Payment();
            payment.setOrder(order);
            payment.setAmount(order.getTotalAmount());
            payment.setStatus(Payment.PaymentStatus.PENDING);
        }

        // Update payment
        payment.setPaymentMethod(createPaymentDTO.getPaymentMethod());
        payment.setCardLastFourDigits(createPaymentDTO.getCardLastFourDigits());
        payment.setCardHolderName(createPaymentDTO.getCardHolderName());
        payment.setUpiId(createPaymentDTO.getUpiId());
        payment.setPaymentDetails(createPaymentDTO.getPaymentDetails());

        // Process payment based on method
        if (createPaymentDTO.getPaymentMethod() == Payment.PaymentMethod.CASH_ON_DELIVERY) {
            payment.setStatus(Payment.PaymentStatus.PENDING);
            order.setStatus(Order.OrderStatus.CONFIRMED);
        } else {
            // Simulate payment processing
            payment.setStatus(Payment.PaymentStatus.COMPLETED);
            payment.setPaidAt(LocalDateTime.now());
            order.setStatus(Order.OrderStatus.CONFIRMED);
        }

        payment = paymentRepository.save(payment);
        order = orderRepository.save(order);

        log.info("Payment processed successfully for order ID: {}", orderId);
        return OrderResponse.fromEntity(order);
    }

    @Override
    public OrderResponse getOrderById(Long orderId) {
        User currentUser = getCurrentUser();
        log.info("Fetching order ID: {} for user ID: {}", orderId, currentUser.getId());

        Order order = orderRepository.findByIdAndUserId(orderId, currentUser.getId())
            .orElseThrow(() -> new OrderNotFoundException("Order not found"));

        return OrderResponse.fromEntity(order);
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        User currentUser = getCurrentUser();
        log.info("Fetching all orders for user ID: {}", currentUser.getId());

        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(currentUser.getId());
        return orders.stream()
            .map(OrderResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    public OrderResponse cancelOrder(Long orderId) {
        User currentUser = getCurrentUser();
        log.info("Cancelling order ID: {} for user ID: {}", orderId, currentUser.getId());

        Order order = orderRepository.findByIdAndUserId(orderId, currentUser.getId())
            .orElseThrow(() -> new OrderNotFoundException("Order not found"));

        if (order.getStatus() == Order.OrderStatus.DELIVERED || 
            order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new IllegalArgumentException("Cannot cancel order in current status");
        }

        order.setStatus(Order.OrderStatus.CANCELLED);

        // Restore product stock
        order.getOrderItems().forEach(orderItem -> {
            Product product = orderItem.getProduct();
            product.setStock(product.getStock() + orderItem.getQuantity());
            productRepository.save(product);
        });

        // Cancel payment if not completed
        Payment payment = paymentRepository.findByOrderId(orderId).orElse(null);
        if (payment != null && payment.getStatus() == Payment.PaymentStatus.COMPLETED) {
            payment.setStatus(Payment.PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }

        order = orderRepository.save(order);
        log.info("Order cancelled successfully");
        return OrderResponse.fromEntity(order);
    }
}

