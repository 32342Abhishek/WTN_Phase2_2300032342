package com.wtn.shopkart.payment.exception;

/**
 * Thrown (HTTP 502) when an email/SMS provider is configured but the payment
 * OTP could not actually be sent, or the provider config is incomplete.
 * The API never silently falls back to demoOtp in that case.
 */
public class OtpDeliveryException extends RuntimeException {
    public OtpDeliveryException(String message) {
        super(message);
    }
}
