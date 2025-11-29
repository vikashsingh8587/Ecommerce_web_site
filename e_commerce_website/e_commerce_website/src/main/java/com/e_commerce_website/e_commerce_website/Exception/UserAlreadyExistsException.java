package com.e_commerce_website.e_commerce_website.Exception;

/**
 * UserAlreadyExistsException
 * Exception thrown when a user already exists.
 */
public class UserAlreadyExistsException extends RuntimeException {
    public UserAlreadyExistsException(String message) {
        super(message);
    }
}



