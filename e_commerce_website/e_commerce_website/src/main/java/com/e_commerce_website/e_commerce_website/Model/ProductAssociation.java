package com.e_commerce_website.e_commerce_website.Model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * ProductAssociation
 * Entity to track product co-occurrence for association rule mining.
 * Tracks which products are frequently viewed together by users.
 */
@Entity
@Table(name = "product_associations", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "associated_product_id"}),
       indexes = {
           @Index(name = "idx_product_id", columnList = "product_id"),
           @Index(name = "idx_associated_product_id", columnList = "associated_product_id"),
           @Index(name = "idx_frequency", columnList = "frequency")
       })
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductAssociation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "associated_product_id", nullable = false)
    private Product associatedProduct;

    @Column(nullable = false)
    private Integer frequency = 1; // How many times these products were viewed together

    @Column(nullable = false)
    private LocalDateTime lastUpdated = LocalDateTime.now();

    // Constructor for creating new associations
    public ProductAssociation(Product product, Product associatedProduct) {
        this.product = product;
        this.associatedProduct = associatedProduct;
        this.frequency = 1;
        this.lastUpdated = LocalDateTime.now();
    }

    // Increment frequency when products are viewed together again
    public void incrementFrequency() {
        this.frequency++;
        this.lastUpdated = LocalDateTime.now();
    }
}

