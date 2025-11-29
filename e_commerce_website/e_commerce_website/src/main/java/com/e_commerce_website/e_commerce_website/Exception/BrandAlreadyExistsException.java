package com.e_commerce_website.e_commerce_website.Exception;

/**
 * BrandAlreadyExistsException
 * Exception thrown when a brand already exists.
 */
public class BrandAlreadyExistsException extends RuntimeException {
    public BrandAlreadyExistsException(String message) {
        super(message);
    }
}

