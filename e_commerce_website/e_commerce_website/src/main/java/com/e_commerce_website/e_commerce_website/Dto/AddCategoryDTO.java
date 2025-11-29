package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AddCategoryDTO
 * DTO for adding a category.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddCategoryDTO {
    @NotBlank(message = "Category name is required")
    private String name;
}

