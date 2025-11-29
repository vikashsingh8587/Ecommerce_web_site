package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * CreateOrderDTO
 * DTO for creating an order from cart items.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrderDTO {
    @NotNull(message = "Shipping address ID is required")
    private Long shippingAddressId;

    private Long billingAddressId; // Optional, if null, uses shipping address

    private String notes;
}

