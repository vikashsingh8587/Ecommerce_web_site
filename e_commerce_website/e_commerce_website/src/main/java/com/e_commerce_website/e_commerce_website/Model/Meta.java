package com.e_commerce_website.e_commerce_website.Model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Meta
 * Embeddable class representing product metadata (createdAt, updatedAt, barcode, qrCode).
 */
@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Meta {
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String barcode;
    private String qrCode;
}

