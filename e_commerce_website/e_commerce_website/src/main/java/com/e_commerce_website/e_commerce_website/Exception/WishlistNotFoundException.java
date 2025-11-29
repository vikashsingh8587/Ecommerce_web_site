package com.e_commerce_website.e_commerce_website.Exception;

/**
 * WishlistNotFoundException
 * Exception thrown when a wishlist is not found.
 */
public class WishlistNotFoundException extends RuntimeException {
    public WishlistNotFoundException(String message) {
        super(message);
    }
}



