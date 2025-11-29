package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * UpdateCartItemDTO
 * DTO for updating a cart item.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCartItemDTO {
    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;
}

