package com.e_commerce_website.e_commerce_website.Exception;

/**
 * CartItemAlreadyExistsException
 * Exception thrown when a cart item already exists.
 */
public class CartItemAlreadyExistsException extends RuntimeException {
    public CartItemAlreadyExistsException(String message) {
        super(message);
    }
}



