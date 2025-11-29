package com.e_commerce_website.e_commerce_website.Exception;

/**
 * ReviewNotFoundException
 * Exception thrown when a review is not found.
 */
public class ReviewNotFoundException extends RuntimeException {
    public ReviewNotFoundException(String message) {
        super(message);
    }
}

