package com.e_commerce_website.e_commerce_website.Exception;

/**
 * CartItemNotFoundException
 * Exception thrown when a cart item is not found.
 */
public class CartItemNotFoundException extends RuntimeException {
    public CartItemNotFoundException(String message) {
        super(message);
    }
}



