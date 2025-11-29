package com.e_commerce_website.e_commerce_website.Dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ProductFilterDTO
 * DTO for filtering products using Criteria API.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductFilterDTO {
    private String title;
    private String category;
    private String brand;
    private Double minPrice;
    private Double maxPrice;
    private Double minRating;
    private Double maxRating;
    private Integer minStock;
    private Integer maxStock;
    private String sku;
    private String tag;
    private String availabilityStatus;
}

