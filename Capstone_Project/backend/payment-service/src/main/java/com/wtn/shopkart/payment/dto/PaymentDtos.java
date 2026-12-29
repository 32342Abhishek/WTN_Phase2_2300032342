package com.wtn.shopkart.payment.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public final class PaymentDtos {

    private PaymentDtos() {
    }

    /**
     * otpVerificationId is optional: the frontend sends it for CARD/UPI after
     * the payment-OTP step. When present it must be verified, unused and
     * match userId + amount, otherwise the payment is rejected (400).
     * COD and Razorpay payments do not need it. customerEmail is optional
     * and only used for the payment-success email.
     */
    public record PaymentRequest(
            @NotNull(message = "orderId is required") Long orderId,
            @NotNull(message = "userId is required") Long userId,
            @Positive(message = "amount must be positive") double amount,
            String method,
            String upiId,
            String cardNumber,
            Long otpVerificationId,
            String customerEmail) {
    }

    public record PaymentOtpRequest(
            @NotNull(message = "userId is required") Long userId,
            @NotBlank(message = "channel is required (EMAIL or PHONE)") String channel,
            @NotBlank(message = "destination is required") String destination,
            @Positive(message = "amount must be positive") double amount,
            String method) {
    }

    /** demoOtp is present ONLY in demo mode (no provider configured). */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record PaymentOtpResponse(
            Long verificationId,
            String message,
            String otpMode,
            String maskedDestination,
            int expiresInMinutes,
            String demoOtp) {
    }

    public record PaymentOtpVerifyRequest(
            @NotNull(message = "verificationId is required") Long verificationId,
            @NotBlank(message = "otp is required") String otp) {
    }

    public record PaymentOtpVerifyResponse(boolean verified, String message) {
    }

    /** keyId is Razorpay's public key id - safe to return (null when disabled).
     *  The secret never leaves the server. */
    public record GatewayConfigResponse(boolean razorpayEnabled, String keyId, String mode) {
    }

    public record RazorpayOrderRequest(
            @Positive(message = "amount must be positive") double amount,
            Long userId,
            String receipt) {
    }

    public record RazorpayOrderResponse(
            String razorpayOrderId,
            long amountPaise,
            String currency,
            String keyId) {
    }

    public record RazorpayVerifyRequest(
            @NotNull(message = "orderId is required") Long orderId,
            @NotNull(message = "userId is required") Long userId,
            @Positive(message = "amount must be positive") double amount,
            String method,
            @NotBlank(message = "razorpayOrderId is required") String razorpayOrderId,
            @NotBlank(message = "razorpayPaymentId is required") String razorpayPaymentId,
            @NotBlank(message = "razorpaySignature is required") String razorpaySignature,
            String customerEmail) {
    }
}
