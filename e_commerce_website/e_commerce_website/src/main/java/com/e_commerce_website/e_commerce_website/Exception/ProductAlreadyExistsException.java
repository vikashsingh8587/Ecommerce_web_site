package com.e_commerce_website.e_commerce_website.Exception;

/**
 * ProductAlreadyExistsException
 * Exception thrown when a product already exists (e.g., duplicate SKU).
 */
public class ProductAlreadyExistsException extends RuntimeException {
    public ProductAlreadyExistsException(String message) {
        super(message);
    }
}

