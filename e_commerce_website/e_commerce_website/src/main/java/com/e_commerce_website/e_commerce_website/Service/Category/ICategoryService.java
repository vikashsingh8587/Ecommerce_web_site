package com.e_commerce_website.e_commerce_website.Service.Category;

import com.e_commerce_website.e_commerce_website.Dto.AddCategoryDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CategoryResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateCategoryDTO;

import java.util.List;

/**
 * ICategoryService
 * Service interface for Category operations.
 */
public interface ICategoryService {
    CategoryResponse createCategory(AddCategoryDTO addCategoryDTO);
    CategoryResponse getCategoryById(Long id);
    List<CategoryResponse> getAllCategories();
    CategoryResponse updateCategory(Long id, UpdateCategoryDTO updateCategoryDTO);
    void deleteCategory(Long id);
}

