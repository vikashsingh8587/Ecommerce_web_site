package com.e_commerce_website.e_commerce_website.Exception;

/**
 * CartNotFoundException
 * Exception thrown when a cart is not found.
 */
public class CartNotFoundException extends RuntimeException {
    public CartNotFoundException(String message) {
        super(message);
    }
}



