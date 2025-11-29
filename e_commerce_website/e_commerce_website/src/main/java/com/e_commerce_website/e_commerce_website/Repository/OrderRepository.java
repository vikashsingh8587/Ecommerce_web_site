package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * OrderRepository
 * Repository interface for Order entity.
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"user", "shippingAddress", "billingAddress", "orderItems", "orderItems.product", "shipping", "payment"})
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    @EntityGraph(attributePaths = {"user", "shippingAddress", "billingAddress", "orderItems", "orderItems.product", "shipping", "payment"})
    Optional<Order> findById(Long id);
    
    @EntityGraph(attributePaths = {"user", "shippingAddress", "billingAddress", "orderItems", "orderItems.product", "shipping", "payment"})
    Optional<Order> findByOrderNumber(String orderNumber);
    
    @EntityGraph(attributePaths = {"user", "shippingAddress", "billingAddress", "orderItems", "orderItems.product", "shipping", "payment"})
    Optional<Order> findByIdAndUserId(Long id, Long userId);
}



