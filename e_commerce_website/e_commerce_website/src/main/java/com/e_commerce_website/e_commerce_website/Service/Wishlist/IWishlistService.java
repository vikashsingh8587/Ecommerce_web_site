package com.e_commerce_website.e_commerce_website.Service.Wishlist;

import com.e_commerce_website.e_commerce_website.Dto.AddWishlistItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.WishlistResponse;

/**
 * IWishlistService
 * Service interface for Wishlist operations.
 */
public interface IWishlistService {
    WishlistResponse getCurrentUserWishlist();
    WishlistResponse addItemToWishlist(AddWishlistItemDTO addWishlistItemDTO);
    WishlistResponse removeItemFromWishlist(Long wishlistItemId);
    WishlistResponse clearWishlist();
    WishlistResponse getWishlistById(Long wishlistId);
    boolean isProductInWishlist(Long productId);
}

