package com.e_commerce_website.e_commerce_website.Dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * AuthResponse
 * Response DTO for authentication operations.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String message;
    private Long userId;
    private String username;
    private String email;
    private String role;
    private String firstName;
    private String lastName;
    
    // Constructor for backward compatibility
    public AuthResponse(String message, Long userId, String username, String email, String role) {
        this.message = message;
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
    }
}

