package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Service.Recommendation.IRecommendationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * RecommendationController
 * REST controller for ML-based product recommendations.
 */
@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class RecommendationController {

    private final IRecommendationService recommendationService;


    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductResponse>> getProductRecommendations(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "4") int limit) {
        log.info("Getting recommendations for product ID: {} (limit: {})", productId, limit);
        // Enforce maximum limit of 4
        int maxLimit = Math.min(limit, 4);
        List<ProductResponse> recommendations = recommendationService.getRecommendations(productId, maxLimit);
        return ResponseEntity.ok(recommendations);
    }

    /**
     * Record product view association (for association rule mining / data mining)
     * POST /api/recommendations/record-view
     * 
     * This builds the recommendation model by tracking which products are viewed together.
     * Uses association rules to learn product relationships.
     * 
     * @param currentProductId The product currently being viewed
     * @param previousProductId The product viewed before (if any)
     */
    @PostMapping("/record-view")
    public ResponseEntity<Void> recordProductView(
            @RequestParam Long currentProductId,
            @RequestParam(required = false) Long previousProductId) {
        log.info("Recording product view: {} (previous: {})", currentProductId, previousProductId);
        recommendationService.recordProductView(currentProductId, previousProductId);
        return ResponseEntity.ok().build();
    }
}

