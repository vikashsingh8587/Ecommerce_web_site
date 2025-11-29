package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddWishlistItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.WishlistResponse;
import com.e_commerce_website.e_commerce_website.Service.Wishlist.IWishlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * WishlistController
 * REST controller for Wishlist operations.
 * All endpoints require authentication.
 */
@RestController
@RequestMapping("/api/wishlists")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class WishlistController {

    private static final Logger log = LoggerFactory.getLogger(WishlistController.class);
    private final IWishlistService wishlistService;

    /**
     * Get current user's wishlist
     * GET /api/wishlists
     */
    @GetMapping
    public ResponseEntity<WishlistResponse> getCurrentUserWishlist() {
        log.info("Fetching wishlist for current user");
        WishlistResponse response = wishlistService.getCurrentUserWishlist();
        return ResponseEntity.ok(response);
    }

    /**
     * Get wishlist by wishlist ID
     * GET /api/wishlists/{wishlistId}
     */
    @GetMapping("/{wishlistId}")
    public ResponseEntity<WishlistResponse> getWishlistById(@PathVariable Long wishlistId) {
        log.info("Fetching wishlist with ID: {}", wishlistId);
        WishlistResponse response = wishlistService.getWishlistById(wishlistId);
        return ResponseEntity.ok(response);
    }

    /**
     * Add item to wishlist
     * POST /api/wishlists/items
     */
    @PostMapping("/items")
    public ResponseEntity<WishlistResponse> addItemToWishlist(
            @Valid @RequestBody AddWishlistItemDTO addWishlistItemDTO) {
        log.info("Adding item to wishlist - product ID: {}", addWishlistItemDTO.getProductId());
        WishlistResponse response = wishlistService.addItemToWishlist(addWishlistItemDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Remove item from wishlist
     * DELETE /api/wishlists/items/{wishlistItemId}
     */
    @DeleteMapping("/items/{wishlistItemId}")
    public ResponseEntity<WishlistResponse> removeItemFromWishlist(
            @PathVariable Long wishlistItemId) {
        log.info("Removing wishlist item ID: {}", wishlistItemId);
        WishlistResponse response = wishlistService.removeItemFromWishlist(wishlistItemId);
        return ResponseEntity.ok(response);
    }

    /**
     * Clear wishlist
     * DELETE /api/wishlists
     */
    @DeleteMapping
    public ResponseEntity<WishlistResponse> clearWishlist() {
        log.info("Clearing wishlist for current user");
        WishlistResponse response = wishlistService.clearWishlist();
        return ResponseEntity.ok(response);
    }

    /**
     * Check if product is in wishlist
     * GET /api/wishlists/check/{productId}
     */
    @GetMapping("/check/{productId}")
    public ResponseEntity<Boolean> isProductInWishlist(@PathVariable Long productId) {
        log.info("Checking if product ID: {} is in wishlist", productId);
        boolean exists = wishlistService.isProductInWishlist(productId);
        return ResponseEntity.ok(exists);
    }
}
