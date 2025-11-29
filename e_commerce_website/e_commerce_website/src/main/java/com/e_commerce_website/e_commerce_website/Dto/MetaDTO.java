package com.e_commerce_website.e_commerce_website.Dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * MetaDTO
 * DTO for product metadata.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MetaDTO {
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String barcode;
    private String qrCode;
}

