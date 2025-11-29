package com.e_commerce_website.e_commerce_website.Service.Review;

import com.e_commerce_website.e_commerce_website.Dto.AddReviewDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.ReviewResponse;
import com.e_commerce_website.e_commerce_website.Exception.ProductNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.ReviewNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Model.Review;
import com.e_commerce_website.e_commerce_website.Repository.ProductRepository;
import com.e_commerce_website.e_commerce_website.Repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService implements IReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional
    public ReviewResponse addReview(Long productId, AddReviewDTO addReviewDTO) {
        log.info("Adding review for product ID: {}", productId);
        
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ProductNotFoundException("Product not found with ID: " + productId));

        Review review = new Review();
        review.setProduct(product);
        review.setRating(addReviewDTO.getRating());
        review.setComment(addReviewDTO.getComment());
        review.setReviewerName(addReviewDTO.getReviewerName());
        review.setReviewerEmail(addReviewDTO.getReviewerEmail());
        review.setDate(addReviewDTO.getDate() != null ? addReviewDTO.getDate() : LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);
        
        // Update product rating (average of all reviews)
        updateProductRating(productId);
        
        log.info("Review added successfully with ID: {}", savedReview.getId());
        return ReviewResponse.fromEntity(savedReview);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getReviewsByProductId(Long productId) {
        log.info("Fetching reviews for product ID: {}", productId);
        List<Review> reviews = reviewRepository.findByProductId(productId);
        return reviews.stream()
            .map(ReviewResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getAllReviews() {
        log.info("Fetching all reviews");
        List<Review> reviews = reviewRepository.findAll();
        return reviews.stream()
            .map(ReviewResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewResponse getReviewById(Long reviewId) {
        log.info("Fetching review with ID: {}", reviewId);
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ReviewNotFoundException("Review not found with ID: " + reviewId));
        return ReviewResponse.fromEntity(review);
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId) {
        log.info("Deleting review with ID: {}", reviewId);
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ReviewNotFoundException("Review not found with ID: " + reviewId));
        
        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);
        
        // Update product rating after deletion
        updateProductRating(productId);
        
        log.info("Review deleted successfully");
    }

    private void updateProductRating(Long productId) {
        List<Review> reviews = reviewRepository.findByProductId(productId);
        if (!reviews.isEmpty()) {
            double averageRating = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
            
            Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ProductNotFoundException("Product not found"));
            product.setRating(Math.round(averageRating * 10.0) / 10.0);
            productRepository.save(product);
        }
    }
}



