package com.e_commerce_website.e_commerce_website.Dto;

import com.e_commerce_website.e_commerce_website.Model.Payment;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * CreatePaymentDTO
 * DTO for processing payment.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePaymentDTO {
    @NotNull(message = "Payment method is required")
    private Payment.PaymentMethod paymentMethod;

    private String cardLastFourDigits;
    private String cardHolderName;
    private String upiId;
    private String paymentDetails;
    private String transactionId;
}

