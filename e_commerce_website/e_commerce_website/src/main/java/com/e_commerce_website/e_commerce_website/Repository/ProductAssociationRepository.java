package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Model.ProductAssociation;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * ProductAssociationRepository
 * Repository for product association rules (data mining).
 */
@Repository
public interface ProductAssociationRepository extends JpaRepository<ProductAssociation, Long> {
    
    /**
     * Find association between two products
     */
    Optional<ProductAssociation> findByProductIdAndAssociatedProductId(Long productId, Long associatedProductId);
    
    /**
     * Get all products associated with a given product, ordered by frequency (association rule mining)
     * Returns products that are frequently viewed together with the given product
     * Uses JOIN FETCH to ensure category is loaded
     */
    @Query("SELECT DISTINCT pa.associatedProduct FROM ProductAssociation pa " +
           "JOIN FETCH pa.associatedProduct.category " +
           "JOIN FETCH pa.associatedProduct.brand " +
           "WHERE pa.product.id = :productId " +
           "ORDER BY pa.frequency DESC, pa.lastUpdated DESC")
    List<Product> findAssociatedProductsByProductId(@Param("productId") Long productId, Pageable pageable);
    
    /**
     * Get all associated products (no limit)
     */
    @Query("SELECT pa.associatedProduct FROM ProductAssociation pa " +
           "WHERE pa.product.id = :productId " +
           "ORDER BY pa.frequency DESC, pa.lastUpdated DESC")
    List<Product> findAssociatedProductsByProductId(@Param("productId") Long productId);
    
    /**
     * Check if association exists
     */
    boolean existsByProductIdAndAssociatedProductId(Long productId, Long associatedProductId);
}

