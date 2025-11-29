package com.e_commerce_website.e_commerce_website.Dto.Response;

import com.e_commerce_website.e_commerce_website.Model.Order;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * OrderResponse
 * Response DTO for Order entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private Long userId;
    private AddressResponse shippingAddress;
    private AddressResponse billingAddress;
    private List<OrderItemResponse> orderItems;
    private ShippingResponse shipping;
    private PaymentResponse payment;
    private Double subtotal;
    private Double shippingCost;
    private Double tax;
    private Double totalAmount;
    private Order.OrderStatus status;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static OrderResponse fromEntity(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setOrderNumber(order.getOrderNumber());
        response.setUserId(order.getUser().getId());
        
        if (order.getShippingAddress() != null) {
            response.setShippingAddress(AddressResponse.fromEntity(order.getShippingAddress()));
        }
        
        if (order.getBillingAddress() != null) {
            response.setBillingAddress(AddressResponse.fromEntity(order.getBillingAddress()));
        }
        
        if (order.getOrderItems() != null && !order.getOrderItems().isEmpty()) {
            response.setOrderItems(order.getOrderItems().stream()
                .map(OrderItemResponse::fromEntity)
                .collect(Collectors.toList()));
        } else {
            response.setOrderItems(new java.util.ArrayList<>());
        }
        
        if (order.getShipping() != null) {
            response.setShipping(ShippingResponse.fromEntity(order.getShipping()));
        }
        
        if (order.getPayment() != null) {
            response.setPayment(PaymentResponse.fromEntity(order.getPayment()));
        }
        
        response.setSubtotal(order.getSubtotal());
        response.setShippingCost(order.getShippingCost());
        response.setTax(order.getTax());
        response.setTotalAmount(order.getTotalAmount());
        response.setStatus(order.getStatus());
        response.setNotes(order.getNotes());
        response.setCreatedAt(order.getCreatedAt());
        response.setUpdatedAt(order.getUpdatedAt());
        
        return response;
    }
}

