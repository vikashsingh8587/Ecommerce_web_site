package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AddWishlistItemDTO
 * DTO for adding an item to wishlist.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddWishlistItemDTO {
    @NotNull(message = "Product ID is required")
    private Long productId;
}



