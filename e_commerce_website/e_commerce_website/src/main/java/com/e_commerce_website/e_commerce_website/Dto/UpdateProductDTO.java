package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * UpdateProductDTO
 * DTO for updating a product.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProductDTO {
    private String title;
    private String description;
    private String category;
    
    @Positive(message = "Price must be positive")
    private Double price;
    
    private Double discountPercentage;
    private Double rating;
    
    @Min(value = 0, message = "Stock cannot be negative")
    private Integer stock;
    
    private List<String> tags;
    private String brand;
    private String sku;
    private Double weight;
    private DimensionsDTO dimensions;
    private String warrantyInformation;
    private String shippingInformation;
    private String availabilityStatus;
    private String returnPolicy;
    private Integer minimumOrderQuantity;
    private MetaDTO meta;
    private List<String> images;
    private String thumbnail;
}

