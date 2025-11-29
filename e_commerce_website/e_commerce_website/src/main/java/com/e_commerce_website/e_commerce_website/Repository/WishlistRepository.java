package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Wishlist;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * WishlistRepository
 * Repository interface for Wishlist entity.
 */
@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    @EntityGraph(attributePaths = {"user", "wishlistItems", "wishlistItems.product", "wishlistItems.product.images", "wishlistItems.product.brand", "wishlistItems.product.category"})
    Optional<Wishlist> findByUserId(Long userId);
    
    @EntityGraph(attributePaths = {"user", "wishlistItems", "wishlistItems.product", "wishlistItems.product.images", "wishlistItems.product.brand", "wishlistItems.product.category"})
    Optional<Wishlist> findById(Long id);
    
    boolean existsByUserId(Long userId);
}



