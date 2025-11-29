package com.e_commerce_website.e_commerce_website.Dto.Response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * CheckoutSummaryResponse
 * Response DTO for checkout summary (cart total, items, etc.).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutSummaryResponse {
    private CartResponse cart;
    private Double subtotal;
    private Double shippingCost;
    private Double tax;
    private Double totalAmount;
    private List<AddressResponse> addresses;
}



