package com.e_commerce_website.e_commerce_website.Service.Cart;

import com.e_commerce_website.e_commerce_website.Dto.AddCartItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CartItemResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.CartResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateCartItemDTO;
import com.e_commerce_website.e_commerce_website.Exception.CartItemNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.CartNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.ProductNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Cart;
import com.e_commerce_website.e_commerce_website.Model.CartItem;
import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Repository.CartItemRepository;
import com.e_commerce_website.e_commerce_website.Repository.CartRepository;
import com.e_commerce_website.e_commerce_website.Repository.ProductRepository;
import com.e_commerce_website.e_commerce_website.Security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * CartService
 * Service implementation for Cart operations with caching.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class CartService implements ICartService {

    private static final Logger log = LoggerFactory.getLogger(CartService.class);
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    private User getCurrentUser() {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User must be authenticated to access cart");
        }
        return currentUser;
    }

    @Override
    @Cacheable(value = "carts", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public CartResponse getCurrentUserCart() {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Fetching cart for user ID: {}", userId);
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseGet(() -> {
                log.info("Cart not found for user {}, creating new cart", userId);
                Cart newCart = new Cart();
                newCart.setUser(currentUser);
                return cartRepository.save(newCart);
            });
        
        return mapToCartResponse(cart);
    }

    @Override
    @CacheEvict(value = "carts", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public CartResponse addItemToCart(AddCartItemDTO addCartItemDTO) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Adding item to cart for user ID: {}, product ID: {}, quantity: {}", 
            userId, addCartItemDTO.getProductId(), addCartItemDTO.getQuantity());
        
        Product product = productRepository.findById(addCartItemDTO.getProductId())
            .orElseThrow(() -> new ProductNotFoundException("Product with ID " + addCartItemDTO.getProductId() + " not found"));
        
        if (product.getStock() < addCartItemDTO.getQuantity()) {
            throw new IllegalArgumentException("Insufficient stock. Available: " + product.getStock());
        }
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseGet(() -> {
                Cart newCart = new Cart();
                newCart.setUser(currentUser);
                return cartRepository.save(newCart);
            });
        
        // Check if item already exists in cart
        CartItem existingItem = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
            .orElse(null);
        
        if (existingItem != null) {
            // Update quantity
            existingItem.setQuantity(existingItem.getQuantity() + addCartItemDTO.getQuantity());
            if (existingItem.getQuantity() > product.getStock()) {
                throw new IllegalArgumentException("Insufficient stock. Available: " + product.getStock());
            }
            cartItemRepository.save(existingItem);
            log.info("Updated existing cart item quantity to: {}", existingItem.getQuantity());
        } else {
            // Create new cart item
            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(addCartItemDTO.getQuantity());
            cartItem.setPriceAtTime(product.getPrice());
            cartItemRepository.save(cartItem);
            log.info("Created new cart item");
        }
        
        // Refresh cart to get updated items
        cart = cartRepository.findById(cart.getId())
            .orElseThrow(() -> new CartNotFoundException("Cart not found"));
        
        return mapToCartResponse(cart);
    }

    @Override
    @CacheEvict(value = "carts", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public CartResponse updateCartItem(Long cartItemId, UpdateCartItemDTO updateCartItemDTO) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Updating cart item ID: {} for user ID: {}", cartItemId, userId);
        
        // Validate quantity
        if (updateCartItemDTO.getQuantity() == null || updateCartItemDTO.getQuantity() < 1) {
            throw new IllegalArgumentException("Quantity must be at least 1");
        }
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new CartNotFoundException("Cart not found for user ID: " + userId));
        
        CartItem cartItem = cartItemRepository.findById(cartItemId)
            .orElseThrow(() -> new CartItemNotFoundException("Cart item with ID " + cartItemId + " not found"));
        
        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Cart item does not belong to user's cart");
        }
        
        if (updateCartItemDTO.getQuantity() > cartItem.getProduct().getStock()) {
            throw new IllegalArgumentException("Insufficient stock. Available: " + cartItem.getProduct().getStock());
        }
        
        cartItem.setQuantity(updateCartItemDTO.getQuantity());
        cartItemRepository.save(cartItem);
        
        cart = cartRepository.findById(cart.getId())
            .orElseThrow(() -> new CartNotFoundException("Cart not found"));
        
        return mapToCartResponse(cart);
    }

    @Override
    @CacheEvict(value = "carts", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public CartResponse removeItemFromCart(Long cartItemId) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Removing cart item ID: {} from user ID: {}", cartItemId, userId);
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new CartNotFoundException("Cart not found for user ID: " + userId));
        
        CartItem cartItem = cartItemRepository.findById(cartItemId)
            .orElseThrow(() -> new CartItemNotFoundException("Cart item with ID " + cartItemId + " not found"));
        
        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new IllegalArgumentException("Cart item does not belong to user's cart");
        }
        
        cartItemRepository.delete(cartItem);
        
        cart = cartRepository.findById(cart.getId())
            .orElseThrow(() -> new CartNotFoundException("Cart not found"));
        
        return mapToCartResponse(cart);
    }

    @Override
    @CacheEvict(value = "carts", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public CartResponse clearCart() {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Clearing cart for user ID: {}", userId);
        
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new CartNotFoundException("Cart not found for user ID: " + userId));
        
        // Delete all cart items using repository method
        cartItemRepository.deleteByCartId(cart.getId());
        
        // Force flush to ensure deletion is persisted
        cartItemRepository.flush();
        
        // Refresh cart from database to ensure clean state
        cart = cartRepository.findById(cart.getId())
            .orElseThrow(() -> new CartNotFoundException("Cart not found"));
        
        // Ensure cart items collection is empty (in case of lazy loading issues)
        cart.getCartItems().clear();
        
        return mapToCartResponse(cart);
    }

    @Override
    @Cacheable(value = "carts", key = "'id:' + #cartId")
    public CartResponse getCartById(Long cartId) {
        log.info("Fetching cart by ID: {}", cartId);
        
        Cart cart = cartRepository.findById(cartId)
            .orElseThrow(() -> new CartNotFoundException("Cart with ID " + cartId + " not found"));
        
        return mapToCartResponse(cart);
    }

    private CartResponse mapToCartResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setId(cart.getId());
        response.setUserId(cart.getUser().getId());
        
        // Trigger lazy loading
        cart.getCartItems().size();
        
        List<CartItemResponse> cartItemResponses = cart.getCartItems().stream()
            .map(item -> {
                CartItemResponse itemResponse = new CartItemResponse();
                itemResponse.setId(item.getId());
                itemResponse.setProductId(item.getProduct().getId());
                
                // Trigger lazy loading for product
                item.getProduct().getImages().size();
                item.getProduct().getBrand();
                item.getProduct().getCategory();
                
                itemResponse.setProduct(ProductResponse.fromEntity(item.getProduct()));
                itemResponse.setQuantity(item.getQuantity());
                itemResponse.setPriceAtTime(item.getPriceAtTime());
                itemResponse.setSubtotal(item.getPriceAtTime() * item.getQuantity());
                
                return itemResponse;
            })
            .collect(Collectors.toList());
        
        response.setCartItems(cartItemResponses);
        response.setTotalItems(cartItemResponses.stream()
            .mapToInt(CartItemResponse::getQuantity)
            .sum());
        response.setTotalPrice(cartItemResponses.stream()
            .mapToDouble(CartItemResponse::getSubtotal)
            .sum());
        response.setCreatedAt(cart.getCreatedAt());
        response.setUpdatedAt(cart.getUpdatedAt());
        
        return response;
    }
}
