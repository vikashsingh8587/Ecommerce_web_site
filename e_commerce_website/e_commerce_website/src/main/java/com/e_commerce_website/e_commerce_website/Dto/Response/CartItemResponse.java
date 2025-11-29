package com.e_commerce_website.e_commerce_website.Dto.Response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * CartItemResponse
 * Response DTO for CartItem entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long id;
    private Long productId;
    private ProductResponse product;
    private Integer quantity;
    private Double priceAtTime;
    private Double subtotal;
}



