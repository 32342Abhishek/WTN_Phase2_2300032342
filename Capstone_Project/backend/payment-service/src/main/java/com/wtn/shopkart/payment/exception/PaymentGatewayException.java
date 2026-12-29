package com.wtn.shopkart.payment.exception;

import org.springframework.http.HttpStatus;

/**
 * Razorpay gateway problems. status is 503 when the keys are not configured
 * at all, and 502 when Razorpay is configured but the API call failed.
 */
public class PaymentGatewayException extends RuntimeException {

    private final HttpStatus status;

    public PaymentGatewayException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
