package com.e_commerce_website.e_commerce_website.Model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dimensions
 * Embeddable class representing product dimensions (width, height, depth).
 */
@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Dimensions {
    private Double width;
    private Double height;
    private Double depth;
}

