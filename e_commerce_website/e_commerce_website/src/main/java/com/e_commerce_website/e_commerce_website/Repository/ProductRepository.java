package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Product;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * ProductRepository
 * Repository interface for Product entity with Criteria API support.
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySku(String sku);
    boolean existsBySku(String sku);
    
    @EntityGraph(attributePaths = {"images", "reviews", "category", "brand"})
    Optional<Product> findById(Long id);
    
    /**
     * Fast search method using native query for better performance
     */
    @Query("SELECT DISTINCT p FROM Product p " +
           "LEFT JOIN FETCH p.category c " +
           "LEFT JOIN FETCH p.brand b " +
           "WHERE LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(b.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :query, '%'))")
    @EntityGraph(attributePaths = {"images", "reviews", "category", "brand"})
    List<Product> searchProducts(@Param("query") String query);
    
    /**
     * Fast method to get products from the same category, excluding a specific product
     * Optimized for recommendation system - fetches all needed data in one query
     */
    @Query("SELECT p FROM Product p " +
           "LEFT JOIN FETCH p.category c " +
           "LEFT JOIN FETCH p.brand b " +
           "LEFT JOIN FETCH p.images " +
           "WHERE LOWER(c.name) = LOWER(:categoryName) " +
           "AND p.id != :excludeProductId " +
           "ORDER BY p.id DESC")
    @EntityGraph(attributePaths = {"images", "category", "brand"})
    List<Product> findProductsByCategoryExcluding(@Param("categoryName") String categoryName, 
                                                   @Param("excludeProductId") Long excludeProductId);
    
    /**
     * Get products by category ID (more reliable than name matching)
     * Used for STRICT category-based recommendations
     * CRITICAL: Excludes the current product (p.id != :excludeProductId)
     * Never returns the product being viewed in recommendations
     */
    @Query("SELECT p FROM Product p " +
           "WHERE p.category.id = :categoryId " +
           "AND p.id != :excludeProductId " +  // CRITICAL: Exclude current product
           "ORDER BY p.rating DESC NULLS LAST, p.id DESC")
    @EntityGraph(attributePaths = {"images", "category", "brand"})
    List<Product> findProductsByCategoryIdExcluding(@Param("categoryId") Long categoryId, 
                                                    @Param("excludeProductId") Long excludeProductId);
}

