package com.e_commerce_website.e_commerce_website.Dto.Response;

import com.e_commerce_website.e_commerce_website.Model.Payment;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * PaymentResponse
 * Response DTO for Payment entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Long id;
    private Long orderId;
    private Double amount;
    private Payment.PaymentMethod paymentMethod;
    private Payment.PaymentStatus status;
    private String transactionId;
    private String cardLastFourDigits;
    private String cardHolderName;
    private String upiId;
    private String paymentDetails;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime paidAt;

    public static PaymentResponse fromEntity(Payment payment) {
        PaymentResponse response = new PaymentResponse();
        response.setId(payment.getId());
        response.setOrderId(payment.getOrder().getId());
        response.setAmount(payment.getAmount());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setStatus(payment.getStatus());
        response.setTransactionId(payment.getTransactionId());
        response.setCardLastFourDigits(payment.getCardLastFourDigits());
        response.setCardHolderName(payment.getCardHolderName());
        response.setUpiId(payment.getUpiId());
        response.setPaymentDetails(payment.getPaymentDetails());
        response.setCreatedAt(payment.getCreatedAt());
        response.setUpdatedAt(payment.getUpdatedAt());
        response.setPaidAt(payment.getPaidAt());
        return response;
    }
}



