package com.e_commerce_website.e_commerce_website.Service.Recommendation;

import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;

import java.util.List;

/**
 * IRecommendationService
 * Interface for ML-based product recommendation service.
 */
public interface IRecommendationService {
    
    /**
     * Get product recommendations based on ML algorithms
     * Uses content-based filtering and collaborative filtering
     * 
     * @param productId The product ID to get recommendations for
     * @param limit Maximum number of recommendations
     * @return List of recommended products
     */
    List<ProductResponse> getRecommendations(Long productId, int limit);
    
    /**
     * Get recommendations based on user's viewing history
     * Uses collaborative filtering
     * 
     * @param userId The user ID
     * @param limit Maximum number of recommendations
     * @return List of recommended products
     */
    List<ProductResponse> getUserRecommendations(Long userId, int limit);
    
    /**
     * Record product view association for association rule mining
     * Tracks which products are viewed together to build recommendation rules
     * 
     * @param currentProductId The product currently being viewed
     * @param previousProductId The product viewed before (if any)
     */
    void recordProductView(Long currentProductId, Long previousProductId);
}



