package com.wtn.shopkart.auth.exception;

/** Thrown (HTTP 429) for OTP resend cooldown / rate-limit violations. */
public class TooManyRequestsException extends RuntimeException {
    public TooManyRequestsException(String message) {
        super(message);
    }
}
