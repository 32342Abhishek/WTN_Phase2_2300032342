package com.wtn.shopkart.payment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public final class PaymentDtos {

    private PaymentDtos() {
    }

    public record PaymentRequest(
            @NotNull(message = "orderId is required") Long orderId,
            @NotNull(message = "userId is required") Long userId,
            @Positive(message = "amount must be positive") double amount,
            String method,
            String upiId,
            String cardNumber) {
    }
}
