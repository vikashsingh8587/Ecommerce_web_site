package com.e_commerce_website.e_commerce_website.Exception;

/**
 * CategoryAlreadyExistsException
 * Exception thrown when a category already exists.
 */
public class CategoryAlreadyExistsException extends RuntimeException {
    public CategoryAlreadyExistsException(String message) {
        super(message);
    }
}

