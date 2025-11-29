package com.e_commerce_website.e_commerce_website.Exception;

/**
 * WishlistItemNotFoundException
 * Exception thrown when a wishlist item is not found.
 */
public class WishlistItemNotFoundException extends RuntimeException {
    public WishlistItemNotFoundException(String message) {
        super(message);
    }
}



