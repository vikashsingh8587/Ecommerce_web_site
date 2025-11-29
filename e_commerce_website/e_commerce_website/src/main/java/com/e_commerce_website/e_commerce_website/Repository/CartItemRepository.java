package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.CartItem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * CartItemRepository
 * Repository interface for CartItem entity.
 */
@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    @EntityGraph(attributePaths = {"cart", "product", "product.images", "product.brand", "product.category"})
    List<CartItem> findByCartId(Long cartId);
    
    @EntityGraph(attributePaths = {"cart", "product", "product.images", "product.brand", "product.category"})
    Optional<CartItem> findByCartIdAndProductId(Long cartId, Long productId);
    
    void deleteByCartId(Long cartId);
    
    @EntityGraph(attributePaths = {"cart", "product", "product.images", "product.brand", "product.category"})
    Optional<CartItem> findById(Long id);
}



