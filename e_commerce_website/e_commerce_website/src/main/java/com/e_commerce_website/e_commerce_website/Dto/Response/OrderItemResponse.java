package com.e_commerce_website.e_commerce_website.Dto.Response;

import com.e_commerce_website.e_commerce_website.Model.OrderItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * OrderItemResponse
 * Response DTO for OrderItem entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemResponse {
    private Long id;
    private Long productId;
    private ProductResponse product;
    private Integer quantity;
    private Double priceAtTime;
    private Double subtotal;

    public static OrderItemResponse fromEntity(OrderItem orderItem) {
        OrderItemResponse response = new OrderItemResponse();
        response.setId(orderItem.getId());
        response.setProductId(orderItem.getProduct().getId());
        response.setProduct(ProductResponse.fromEntity(orderItem.getProduct()));
        response.setQuantity(orderItem.getQuantity());
        response.setPriceAtTime(orderItem.getPriceAtTime());
        response.setSubtotal(orderItem.getSubtotal());
        return response;
    }
}



