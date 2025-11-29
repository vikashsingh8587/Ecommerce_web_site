package com.e_commerce_website.e_commerce_website.Service.Review;

import com.e_commerce_website.e_commerce_website.Dto.AddReviewDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.ReviewResponse;

import java.util.List;

public interface IReviewService {
    ReviewResponse addReview(Long productId, AddReviewDTO addReviewDTO);
    List<ReviewResponse> getReviewsByProductId(Long productId);
    List<ReviewResponse> getAllReviews();
    ReviewResponse getReviewById(Long reviewId);
    void deleteReview(Long reviewId);
}



