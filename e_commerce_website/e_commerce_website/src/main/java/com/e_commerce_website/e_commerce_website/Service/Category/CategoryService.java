package com.e_commerce_website.e_commerce_website.Service.Category;

import com.e_commerce_website.e_commerce_website.Dto.AddCategoryDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CategoryResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateCategoryDTO;
import com.e_commerce_website.e_commerce_website.Exception.CategoryAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Exception.CategoryNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Category;
import com.e_commerce_website.e_commerce_website.Repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * CategoryService
 * Service implementation for Category operations with Redis caching.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService implements ICategoryService {

    private static final Logger log = LoggerFactory.getLogger(CategoryService.class);
    private final CategoryRepository categoryRepository;

    @Override
    @CacheEvict(value = "categories", allEntries = true)
    public CategoryResponse createCategory(AddCategoryDTO addCategoryDTO) {
        log.info("Creating category: {}", addCategoryDTO.getName());
        if (categoryRepository.existsByName(addCategoryDTO.getName())) {
            throw new CategoryAlreadyExistsException("Category with name " + addCategoryDTO.getName() + " already exists");
        }
        Category category = new Category();
        category.setName(addCategoryDTO.getName());
        Category savedCategory = categoryRepository.save(category);
        log.info("Category created successfully with ID: {}", savedCategory.getId());
        return CategoryResponse.fromEntity(savedCategory);
    }

    @Override
    @Cacheable(value = "categories", key = "#id")
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long id) {
        log.info("Fetching category with ID: {}", id);
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new CategoryNotFoundException("Category with ID " + id + " not found"));
        return CategoryResponse.fromEntity(category);
    }

    @Override
    @Cacheable(value = "categories", key = "'all'")
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        log.info("Fetching all categories");
        return categoryRepository.findAll().stream()
            .map(CategoryResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = "categories", allEntries = true)
    public CategoryResponse updateCategory(Long id, UpdateCategoryDTO updateCategoryDTO) {
        log.info("Updating category with ID: {}", id);
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new CategoryNotFoundException("Category with ID " + id + " not found"));
        if (updateCategoryDTO.getName() != null) {
            category.setName(updateCategoryDTO.getName());
        }
        Category updatedCategory = categoryRepository.save(category);
        log.info("Category updated successfully with ID: {}", updatedCategory.getId());
        return CategoryResponse.fromEntity(updatedCategory);
    }

    @Override
    @CacheEvict(value = "categories", allEntries = true)
    public void deleteCategory(Long id) {
        log.info("Deleting category with ID: {}", id);
        if (!categoryRepository.existsById(id)) {
            throw new CategoryNotFoundException("Category with ID " + id + " not found");
        }
        categoryRepository.deleteById(id);
        log.info("Category deleted successfully with ID: {}", id);
    }
}

