package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Cart;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * CartRepository
 * Repository interface for Cart entity.
 */
@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    @EntityGraph(attributePaths = {"user", "cartItems", "cartItems.product", "cartItems.product.images", "cartItems.product.brand", "cartItems.product.category"})
    Optional<Cart> findByUserId(Long userId);
    
    @EntityGraph(attributePaths = {"user", "cartItems", "cartItems.product", "cartItems.product.images", "cartItems.product.brand", "cartItems.product.category"})
    Optional<Cart> findById(Long id);
    
    boolean existsByUserId(Long userId);
}



