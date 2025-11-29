package com.e_commerce_website.e_commerce_website.Dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DimensionsDTO
 * DTO for product dimensions.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DimensionsDTO {
    private Double width;
    private Double height;
    private Double depth;
}

