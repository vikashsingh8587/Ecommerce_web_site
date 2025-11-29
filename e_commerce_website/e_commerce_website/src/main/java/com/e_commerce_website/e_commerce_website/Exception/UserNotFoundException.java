package com.e_commerce_website.e_commerce_website.Exception;

/**
 * UserNotFoundException
 * Exception thrown when a user is not found.
 */
public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String message) {
        super(message);
    }
}



