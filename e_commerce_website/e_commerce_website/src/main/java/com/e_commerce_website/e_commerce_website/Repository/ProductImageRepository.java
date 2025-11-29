package com.e_commerce_website.e_commerce_website.Repository;

import com.e_commerce_website.e_commerce_website.Model.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * ProductImageRepository
 * Repository interface for ProductImage entity.
 */
@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    List<ProductImage> findByProductId(Long productId);
}

