package com.e_commerce_website.e_commerce_website.Exception;

/**
 * CategoryNotFoundException
 * Exception thrown when a category is not found.
 */
public class CategoryNotFoundException extends RuntimeException {
    public CategoryNotFoundException(String message) {
        super(message);
    }
}

