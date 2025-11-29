package com.e_commerce_website.e_commerce_website.Service.Recommendation;

import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Model.ProductAssociation;
import com.e_commerce_website.e_commerce_website.Repository.ProductAssociationRepository;
import com.e_commerce_website.e_commerce_website.Repository.ProductRepository;
import com.e_commerce_website.e_commerce_website.Service.Product.IProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * RecommendationService
 * 
 * INTELLIGENT CATEGORY-BASED RECOMMENDATION SYSTEM
 * 
 * This service provides smart recommendations with the following rules:
 * 1. STRICT CATEGORY-BASED FILTERING (Primary)
 *    - Only recommends products from the SAME category
 *    - If viewing electronics, only shows electronics
 * 
 * 2. PRODUCT TYPE EXCLUSION (Critical)
 *    - Excludes products of the SAME TYPE as the viewed product
 *    - If viewing a "Laptop", will NOT recommend other laptops
 *    - If viewing a "Shirt", will NOT recommend other shirts
 *    - Extracts product type from title and tags to identify similar products
 * 
 * 3. LIMIT TO 4 RECOMMENDATIONS
 *    - Returns maximum 4 recommendations (or fewer if not enough products exist)
 * 
 * Example:
 * - Viewing "Apple MacBook Pro" (Laptop, Electronics) → Shows other electronics 
 *   (phones, tablets, headphones) but NOT other laptops
 * - Viewing "Nike Air Max" (Shoes, Fashion) → Shows other fashion items 
 *   (shirts, watches) but NOT other shoes
 * - Viewing "Red Lipstick" (Beauty) → Shows other beauty products 
 *   (nail polish, mascara) but NOT other lipsticks
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationService implements IRecommendationService {

    private final IProductService productService;
    private final ProductRepository productRepository;
    private final ProductAssociationRepository associationRepository;

    /**
     * Get intelligent recommendations with category-based filtering and product type exclusion
     * 
     * Algorithm:
     * 1. Get the product's category ID (strict matching)
     * 2. Extract product type keywords from title and tags
     * 3. Find products from SAME category (category-based filtering)
     * 4. Exclude products of the SAME TYPE (e.g., exclude other laptops when viewing a laptop)
     * 5. Limit to maximum 4 recommendations
     * 6. Return recommendations sorted by rating
     */
    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getRecommendations(Long productId, int limit) {
        // Enforce maximum limit of 4
        int maxLimit = Math.min(limit, 4);
        log.info("Getting recommendations for product ID: {} (max limit: {})", productId, maxLimit);
        
        try {
            // Step 1: Get the product with category
            Product targetProduct = productRepository.findById(productId)
                .orElse(null);
            
            if (targetProduct == null) {
                log.error("Product not found: {}", productId);
                return Collections.emptyList();
            }

            // Step 2: Get category ID (strict matching)
            if (targetProduct.getCategory() == null) {
                log.error("Product {} has no category assigned!", productId);
                return Collections.emptyList();
            }
            
            Long categoryId = targetProduct.getCategory().getId();
            String categoryName = targetProduct.getCategory().getName();
            
            log.info("=== RECOMMENDATION REQUEST ===");
            log.info("Product ID: {}", productId);
            log.info("Product Title: {}", targetProduct.getTitle());
            log.info("Category: '{}' (ID: {})", categoryName, categoryId);

            // Step 3: Extract product type keywords from title and tags
            Set<String> productTypeKeywords = extractProductTypeKeywords(targetProduct);
            log.info("Extracted product type keywords: {}", productTypeKeywords);

            // Step 4: Get products from SAME category, excluding current product
            List<Product> categoryProducts = productRepository.findProductsByCategoryIdExcluding(
                categoryId, 
                productId
            );
            
            if (categoryProducts == null || categoryProducts.isEmpty()) {
                log.warn("No other products found in category '{}' (ID: {}) for product {}", 
                        categoryName, categoryId, productId);
                return Collections.emptyList();
            }

            log.info("Found {} products in same category '{}' (ID: {})", 
                    categoryProducts.size(), categoryName, categoryId);

            // Step 5: Filter out products of the same type
            List<Product> filteredProducts = categoryProducts.stream()
                .filter(p -> {
                    // Exclude current product (should already be excluded by query, but double-check)
                    if (p.getId().equals(productId)) {
                        return false;
                    }
                    
                    // Exclude products of the same type
                    if (isSameProductType(p, productTypeKeywords)) {
                        log.debug("Excluding product {} (title: '{}') - same type as target product", 
                                p.getId(), p.getTitle());
                        return false;
                    }
                    
                    // Ensure category matches
                    return p.getCategory() != null && p.getCategory().getId().equals(categoryId);
                })
                .collect(Collectors.toList());
            
            if (filteredProducts.isEmpty()) {
                log.warn("After filtering by product type, no products remain in category '{}' (ID: {})", 
                        categoryName, categoryId);
                return Collections.emptyList();
            }

            log.info("After filtering, {} products remain (excluded {} products of same type)", 
                    filteredProducts.size(), categoryProducts.size() - filteredProducts.size());

            // Step 6: Convert to response DTOs and limit to maxLimit
            List<ProductResponse> recommendations = filteredProducts.stream()
                .limit(maxLimit)
                .map(ProductResponse::fromEntity)
                .collect(Collectors.toList());
            
            log.info("=== RETURNING {} recommendations for product {} from category '{}' ===", 
                     recommendations.size(), productId, categoryName);
            
            return recommendations;

        } catch (Exception e) {
            log.error("ERROR getting recommendations for product {}: {}", productId, e.getMessage(), e);
            return Collections.emptyList();
        }
    }

    /**
     * Extract product type keywords from title and tags
     * These keywords are used to identify products of the same type
     * 
     * @param product The product to extract keywords from
     * @return Set of lowercase keywords representing the product type
     */
    private Set<String> extractProductTypeKeywords(Product product) {
        Set<String> keywords = new HashSet<>();
        
        if (product.getTitle() != null) {
            String title = product.getTitle().toLowerCase();
            
            // Common product type keywords to extract
            String[] productTypes = {
                "laptop", "notebook", "macbook", "chromebook",
                "phone", "smartphone", "iphone", "android",
                "tablet", "ipad",
                "watch", "smartwatch",
                "headphone", "earphone", "earbud", "airpod",
                "shirt", "tshirt", "t-shirt", "top",
                "pant", "trouser", "jean",
                "shoe", "sneaker", "boot", "sandal",
                "lipstick", "mascara", "foundation", "eyeshadow",
                "bed", "sofa", "chair", "table", "desk",
                "refrigerator", "washing machine", "microwave", "oven",
                "book", "novel", "magazine"
            };
            
            // Check if title contains any product type keywords
            for (String type : productTypes) {
                if (title.contains(type)) {
                    keywords.add(type);
                    // Also add related keywords
                    if (type.equals("laptop") || type.equals("notebook") || type.equals("macbook") || type.equals("chromebook")) {
                        keywords.add("laptop");
                        keywords.add("notebook");
                    }
                    if (type.equals("phone") || type.equals("smartphone") || type.equals("iphone")) {
                        keywords.add("phone");
                        keywords.add("smartphone");
                    }
                    if (type.equals("shoe") || type.equals("sneaker") || type.equals("boot") || type.equals("sandal")) {
                        keywords.add("shoe");
                        keywords.add("sneaker");
                    }
                    if (type.equals("shirt") || type.equals("tshirt") || type.equals("t-shirt")) {
                        keywords.add("shirt");
                        keywords.add("tshirt");
                    }
                }
            }
        }
        
        // Also add tags as keywords
        if (product.getTags() != null) {
            for (String tag : product.getTags()) {
                if (tag != null && !tag.trim().isEmpty()) {
                    keywords.add(tag.toLowerCase().trim());
                }
            }
        }
        
        return keywords;
    }

    /**
     * Check if a product is of the same type as the target product
     * 
     * @param product The product to check
     * @param targetKeywords The keywords extracted from the target product
     * @return true if the product is of the same type, false otherwise
     */
    private boolean isSameProductType(Product product, Set<String> targetKeywords) {
        if (targetKeywords.isEmpty()) {
            return false; // If no keywords extracted, don't exclude
        }
        
        // Check title
        if (product.getTitle() != null) {
            String title = product.getTitle().toLowerCase();
            for (String keyword : targetKeywords) {
                if (title.contains(keyword)) {
                    log.debug("Product '{}' matches keyword '{}' from target product", product.getTitle(), keyword);
                    return true;
                }
            }
        }
        
        // Check tags
        if (product.getTags() != null) {
            for (String tag : product.getTags()) {
                if (tag != null && targetKeywords.contains(tag.toLowerCase().trim())) {
                    log.debug("Product '{}' matches tag '{}' from target product", product.getTitle(), tag);
                    return true;
                }
            }
        }
        
        return false;
    }

    /**
     * Record product view association for association rule mining
     * This builds the data mining model by tracking which products are viewed together
     */
    @Override
    @Transactional
    @CacheEvict(value = "recommendations", allEntries = true)
    public void recordProductView(Long currentProductId, Long previousProductId) {
        if (currentProductId == null) {
            return;
        }
        
        // If there's a previous product, record the association
        if (previousProductId != null && !previousProductId.equals(currentProductId)) {
            try {
                Product currentProduct = productRepository.findById(currentProductId).orElse(null);
                Product previousProduct = productRepository.findById(previousProductId).orElse(null);
                
                if (currentProduct == null || previousProduct == null) {
                    log.warn("Cannot record association: one or both products not found");
                    return;
                }
                
                // Check if products are in the same category (only record same-category associations)
                if (currentProduct.getCategory() != null && 
                    previousProduct.getCategory() != null &&
                    currentProduct.getCategory().getId().equals(previousProduct.getCategory().getId())) {
                    
                    // Find or create association
                    Optional<ProductAssociation> associationOpt = associationRepository
                        .findByProductIdAndAssociatedProductId(previousProductId, currentProductId);
                    
                    if (associationOpt.isPresent()) {
                        // Increment frequency
                        ProductAssociation association = associationOpt.get();
                        association.incrementFrequency();
                        associationRepository.save(association);
                        log.debug("Updated association: {} -> {} (frequency: {})", 
                                 previousProductId, currentProductId, association.getFrequency());
                    } else {
                        // Create new association
                        ProductAssociation newAssociation = new ProductAssociation(previousProduct, currentProduct);
                        associationRepository.save(newAssociation);
                        log.debug("Created new association: {} -> {} (frequency: 1)", 
                                 previousProductId, currentProductId);
                    }
                } else {
                    log.debug("Skipping association: products {} and {} are in different categories", 
                             previousProductId, currentProductId);
                }
            } catch (Exception e) {
                log.error("Error recording product view association: {}", e.getMessage(), e);
            }
        }
    }

    @Override
    public List<ProductResponse> getUserRecommendations(Long userId, int limit) {
        // For now, return general recommendations
        // Can be enhanced with user-specific collaborative filtering
        return getFallbackRecommendations(limit);
    }

    private List<ProductResponse> getFallbackRecommendations(int limit) {
        try {
            var pageResponse = productService.getAllProducts(0, limit);
            if (pageResponse != null && pageResponse.getContent() != null) {
                return pageResponse.getContent().stream()
                        .limit(limit)
                        .collect(Collectors.toList());
            }
            return Collections.emptyList();
        } catch (Exception e) {
            log.error("Error getting fallback recommendations: {}", e.getMessage());
            return Collections.emptyList();
        }
    }
}
