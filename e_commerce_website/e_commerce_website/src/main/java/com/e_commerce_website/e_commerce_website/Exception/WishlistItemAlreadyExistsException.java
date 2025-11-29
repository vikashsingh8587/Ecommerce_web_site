package com.e_commerce_website.e_commerce_website.Exception;

/**
 * WishlistItemAlreadyExistsException
 * Exception thrown when a wishlist item already exists.
 */
public class WishlistItemAlreadyExistsException extends RuntimeException {
    public WishlistItemAlreadyExistsException(String message) {
        super(message);
    }
}



