package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddCartItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CartResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateCartItemDTO;
import com.e_commerce_website.e_commerce_website.Service.Cart.ICartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * CartController
 * REST controller for Cart operations.
 * All endpoints require authentication.
 */
@RestController
@RequestMapping("/api/carts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CartController {

    private static final Logger log = LoggerFactory.getLogger(CartController.class);
    private final ICartService cartService;

    /**
     * Get current user's cart
     * GET /api/carts
     */
    @GetMapping
    public ResponseEntity<CartResponse> getCurrentUserCart() {
        log.info("Fetching cart for current user");
        CartResponse response = cartService.getCurrentUserCart();
        return ResponseEntity.ok(response);
    }

    /**
     * Get cart by cart ID
     * GET /api/carts/{cartId}
     */
    @GetMapping("/{cartId}")
    public ResponseEntity<CartResponse> getCartById(@PathVariable Long cartId) {
        log.info("Fetching cart with ID: {}", cartId);
        CartResponse response = cartService.getCartById(cartId);
        return ResponseEntity.ok(response);
    }

    /**
     * Add item to cart
     * POST /api/carts/items
     */
    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItemToCart(
            @Valid @RequestBody AddCartItemDTO addCartItemDTO) {
        log.info("Adding item to cart - product ID: {}", addCartItemDTO.getProductId());
        CartResponse response = cartService.addItemToCart(addCartItemDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Update cart item quantity
     * PUT /api/carts/items/{cartItemId}
     */
    @PutMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> updateCartItem(
            @PathVariable Long cartItemId,
            @Valid @RequestBody UpdateCartItemDTO updateCartItemDTO) {
        log.info("Updating cart item ID: {}", cartItemId);
        CartResponse response = cartService.updateCartItem(cartItemId, updateCartItemDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Remove item from cart
     * DELETE /api/carts/items/{cartItemId}
     */
    @DeleteMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> removeItemFromCart(
            @PathVariable Long cartItemId) {
        log.info("Removing cart item ID: {}", cartItemId);
        CartResponse response = cartService.removeItemFromCart(cartItemId);
        return ResponseEntity.ok(response);
    }

    /**
     * Clear cart
     * DELETE /api/carts
     */
    @DeleteMapping
    public ResponseEntity<CartResponse> clearCart() {
        log.info("Clearing cart for current user");
        CartResponse response = cartService.clearCart();
        return ResponseEntity.ok(response);
    }
}
