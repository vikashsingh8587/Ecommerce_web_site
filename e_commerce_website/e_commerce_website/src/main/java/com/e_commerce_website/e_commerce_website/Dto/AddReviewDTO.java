package com.e_commerce_website.e_commerce_website.Dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * AddReviewDTO
 * DTO for adding a review.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddReviewDTO {
    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must be at most 5")
    private Integer rating;

    private String comment;

    private LocalDateTime date;

    @NotBlank(message = "Reviewer name is required")
    private String reviewerName;

    @NotBlank(message = "Reviewer email is required")
    @Email(message = "Invalid email format")
    private String reviewerEmail;
}

