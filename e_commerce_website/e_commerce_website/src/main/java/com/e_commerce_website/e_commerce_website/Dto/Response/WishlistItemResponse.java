package com.e_commerce_website.e_commerce_website.Dto.Response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * WishlistItemResponse
 * Response DTO for WishlistItem entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WishlistItemResponse {
    private Long id;
    private Long productId;
    private ProductResponse product;
    private LocalDateTime addedAt;
}



