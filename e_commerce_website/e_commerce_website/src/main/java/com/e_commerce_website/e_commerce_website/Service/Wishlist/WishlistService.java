package com.e_commerce_website.e_commerce_website.Service.Wishlist;

import com.e_commerce_website.e_commerce_website.Dto.AddWishlistItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.WishlistItemResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.WishlistResponse;
import com.e_commerce_website.e_commerce_website.Exception.ProductNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.WishlistItemAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Exception.WishlistItemNotFoundException;
import com.e_commerce_website.e_commerce_website.Exception.WishlistNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Model.User;
import com.e_commerce_website.e_commerce_website.Model.Wishlist;
import com.e_commerce_website.e_commerce_website.Model.WishlistItem;
import com.e_commerce_website.e_commerce_website.Repository.ProductRepository;
import com.e_commerce_website.e_commerce_website.Repository.WishlistItemRepository;
import com.e_commerce_website.e_commerce_website.Repository.WishlistRepository;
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
 * WishlistService
 * Service implementation for Wishlist operations with caching.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class WishlistService implements IWishlistService {

    private static final Logger log = LoggerFactory.getLogger(WishlistService.class);
    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;

    private User getCurrentUser() {
        User currentUser = SecurityUtils.getCurrentUser();
        if (currentUser == null) {
            throw new AccessDeniedException("User must be authenticated to access wishlist");
        }
        return currentUser;
    }

    @Override
    @Cacheable(value = "wishlists", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public WishlistResponse getCurrentUserWishlist() {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Fetching wishlist for user ID: {}", userId);
        
        Wishlist wishlist = wishlistRepository.findByUserId(userId)
            .orElseGet(() -> {
                log.info("Wishlist not found for user {}, creating new wishlist", userId);
                Wishlist newWishlist = new Wishlist();
                newWishlist.setUser(currentUser);
                return wishlistRepository.save(newWishlist);
            });
        
        return mapToWishlistResponse(wishlist);
    }

    @Override
    @CacheEvict(value = "wishlists", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public WishlistResponse addItemToWishlist(AddWishlistItemDTO addWishlistItemDTO) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Adding item to wishlist for user ID: {}, product ID: {}", 
            userId, addWishlistItemDTO.getProductId());
        
        Product product = productRepository.findById(addWishlistItemDTO.getProductId())
            .orElseThrow(() -> new ProductNotFoundException("Product with ID " + addWishlistItemDTO.getProductId() + " not found"));
        
        Wishlist wishlist = wishlistRepository.findByUserId(userId)
            .orElseGet(() -> {
                Wishlist newWishlist = new Wishlist();
                newWishlist.setUser(currentUser);
                return wishlistRepository.save(newWishlist);
            });
        
        // Check if item already exists in wishlist
        if (wishlistItemRepository.findByWishlistIdAndProductId(wishlist.getId(), product.getId()).isPresent()) {
            throw new WishlistItemAlreadyExistsException("Product already exists in wishlist");
        }
        
        WishlistItem wishlistItem = new WishlistItem();
        wishlistItem.setWishlist(wishlist);
        wishlistItem.setProduct(product);
        wishlistItemRepository.save(wishlistItem);
        
        log.info("Added product to wishlist");
        
        wishlist = wishlistRepository.findById(wishlist.getId())
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist not found"));
        
        return mapToWishlistResponse(wishlist);
    }

    @Override
    @CacheEvict(value = "wishlists", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public WishlistResponse removeItemFromWishlist(Long wishlistItemId) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Removing wishlist item ID: {} from user ID: {}", wishlistItemId, userId);
        
        Wishlist wishlist = wishlistRepository.findByUserId(userId)
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist not found for user ID: " + userId));
        
        WishlistItem wishlistItem = wishlistItemRepository.findById(wishlistItemId)
            .orElseThrow(() -> new WishlistItemNotFoundException("Wishlist item with ID " + wishlistItemId + " not found"));
        
        if (!wishlistItem.getWishlist().getId().equals(wishlist.getId())) {
            throw new IllegalArgumentException("Wishlist item does not belong to user's wishlist");
        }
        
        wishlistItemRepository.delete(wishlistItem);
        
        wishlist = wishlistRepository.findById(wishlist.getId())
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist not found"));
        
        return mapToWishlistResponse(wishlist);
    }

    @Override
    @CacheEvict(value = "wishlists", key = "'user:' + T(com.e_commerce_website.e_commerce_website.Security.SecurityUtils).getCurrentUserId()")
    public WishlistResponse clearWishlist() {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Clearing wishlist for user ID: {}", userId);
        
        Wishlist wishlist = wishlistRepository.findByUserId(userId)
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist not found for user ID: " + userId));
        
        wishlistItemRepository.deleteByWishlistId(wishlist.getId());
        
        wishlist = wishlistRepository.findById(wishlist.getId())
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist not found"));
        
        return mapToWishlistResponse(wishlist);
    }

    @Override
    @Cacheable(value = "wishlists", key = "'id:' + #wishlistId")
    public WishlistResponse getWishlistById(Long wishlistId) {
        log.info("Fetching wishlist by ID: {}", wishlistId);
        
        Wishlist wishlist = wishlistRepository.findById(wishlistId)
            .orElseThrow(() -> new WishlistNotFoundException("Wishlist with ID " + wishlistId + " not found"));
        
        return mapToWishlistResponse(wishlist);
    }

    @Override
    public boolean isProductInWishlist(Long productId) {
        User currentUser = getCurrentUser();
        Long userId = currentUser.getId();
        log.info("Checking if product ID: {} is in wishlist for user ID: {}", productId, userId);
        
        Wishlist wishlist = wishlistRepository.findByUserId(userId).orElse(null);
        if (wishlist == null) {
            return false;
        }
        
        return wishlistItemRepository.findByWishlistIdAndProductId(wishlist.getId(), productId).isPresent();
    }

    private WishlistResponse mapToWishlistResponse(Wishlist wishlist) {
        WishlistResponse response = new WishlistResponse();
        response.setId(wishlist.getId());
        response.setUserId(wishlist.getUser().getId());
        
        // Trigger lazy loading
        wishlist.getWishlistItems().size();
        
        List<WishlistItemResponse> wishlistItemResponses = wishlist.getWishlistItems().stream()
            .map(item -> {
                WishlistItemResponse itemResponse = new WishlistItemResponse();
                itemResponse.setId(item.getId());
                itemResponse.setProductId(item.getProduct().getId());
                
                // Trigger lazy loading for product
                item.getProduct().getImages().size();
                item.getProduct().getBrand();
                item.getProduct().getCategory();
                
                itemResponse.setProduct(ProductResponse.fromEntity(item.getProduct()));
                itemResponse.setAddedAt(item.getAddedAt());
                
                return itemResponse;
            })
            .collect(Collectors.toList());
        
        response.setWishlistItems(wishlistItemResponses);
        response.setTotalItems(wishlistItemResponses.size());
        response.setCreatedAt(wishlist.getCreatedAt());
        response.setUpdatedAt(wishlist.getUpdatedAt());
        
        return response;
    }
}
