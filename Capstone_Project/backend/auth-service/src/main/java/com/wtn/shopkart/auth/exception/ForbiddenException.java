package com.wtn.shopkart.auth.exception;

/** Thrown for 403 cases, e.g. unverified email or a deactivated account. */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
