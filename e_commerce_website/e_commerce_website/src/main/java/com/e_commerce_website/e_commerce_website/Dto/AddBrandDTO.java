package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AddBrandDTO
 * DTO for adding a brand.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddBrandDTO {
    @NotBlank(message = "Brand name is required")
    private String name;
}

