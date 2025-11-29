package com.e_commerce_website.e_commerce_website.Exception;

/**
 * BrandNotFoundException
 * Exception thrown when a brand is not found.
 */
public class BrandNotFoundException extends RuntimeException {
    public BrandNotFoundException(String message) {
        super(message);
    }
}

