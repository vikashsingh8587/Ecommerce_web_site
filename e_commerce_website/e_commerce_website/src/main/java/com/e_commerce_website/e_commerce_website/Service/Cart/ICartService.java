package com.e_commerce_website.e_commerce_website.Service.Cart;

import com.e_commerce_website.e_commerce_website.Dto.AddCartItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.UpdateCartItemDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.CartResponse;

/**
 * ICartService
 * Service interface for Cart operations.
 */
public interface ICartService {
    CartResponse getCurrentUserCart();
    CartResponse addItemToCart(AddCartItemDTO addCartItemDTO);
    CartResponse updateCartItem(Long cartItemId, UpdateCartItemDTO updateCartItemDTO);
    CartResponse removeItemFromCart(Long cartItemId);
    CartResponse clearCart();
    CartResponse getCartById(Long cartId);
}

