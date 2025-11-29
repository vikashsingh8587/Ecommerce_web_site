package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AddCartItemDTO
 * DTO for adding an item to cart.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddCartItemDTO {
    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;
}



