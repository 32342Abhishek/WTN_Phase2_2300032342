package com.wtn.shopkart.auth.exception;

/**
 * Thrown (HTTP 502) when an email/SMS provider is configured but the OTP
 * could not actually be sent, or the provider config is incomplete.
 * The API never silently falls back to demoOtp in that case, so a wrong
 * configuration is visible instead of looking like a sent OTP.
 */
public class OtpDeliveryException extends RuntimeException {
    public OtpDeliveryException(String message) {
        super(message);
    }
}
