package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.WishlistItem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * WishlistItemRepository
 * Repository interface for WishlistItem entity.
 */
@Repository
public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    @EntityGraph(attributePaths = {"wishlist", "product", "product.images", "product.brand", "product.category"})
    List<WishlistItem> findByWishlistId(Long wishlistId);
    
    @EntityGraph(attributePaths = {"wishlist", "product", "product.images", "product.brand", "product.category"})
    Optional<WishlistItem> findByWishlistIdAndProductId(Long wishlistId, Long productId);
    
    void deleteByWishlistId(Long wishlistId);
    
    @EntityGraph(attributePaths = {"wishlist", "product", "product.images", "product.brand", "product.category"})
    Optional<WishlistItem> findById(Long id);
}



