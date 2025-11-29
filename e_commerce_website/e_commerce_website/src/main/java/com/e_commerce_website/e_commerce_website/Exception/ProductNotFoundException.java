package com.e_commerce_website.e_commerce_website.Exception;

/**
 * ProductNotFoundException
 * Exception thrown when a product is not found.
 */
public class ProductNotFoundException extends RuntimeException {
    public ProductNotFoundException(String message) {
        super(message);
    }
}

