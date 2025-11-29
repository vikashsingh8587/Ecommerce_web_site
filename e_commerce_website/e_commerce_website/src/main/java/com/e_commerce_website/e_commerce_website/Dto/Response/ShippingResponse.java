package com.e_commerce_website.e_commerce_website.Dto.Response;

import com.e_commerce_website.e_commerce_website.Model.Shipping;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * ShippingResponse
 * Response DTO for Shipping entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShippingResponse {
    private Long id;
    private Long orderId;
    private String carrier;
    private String trackingNumber;
    private Shipping.ShippingStatus status;
    private LocalDateTime shippedDate;
    private LocalDateTime estimatedDeliveryDate;
    private LocalDateTime deliveredDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static ShippingResponse fromEntity(Shipping shipping) {
        ShippingResponse response = new ShippingResponse();
        response.setId(shipping.getId());
        response.setOrderId(shipping.getOrder().getId());
        response.setCarrier(shipping.getCarrier());
        response.setTrackingNumber(shipping.getTrackingNumber());
        response.setStatus(shipping.getStatus());
        response.setShippedDate(shipping.getShippedDate());
        response.setEstimatedDeliveryDate(shipping.getEstimatedDeliveryDate());
        response.setDeliveredDate(shipping.getDeliveredDate());
        response.setCreatedAt(shipping.getCreatedAt());
        response.setUpdatedAt(shipping.getUpdatedAt());
        return response;
    }
}



