package com.wtn.shopkart.auth.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class AuthDtos {

    private AuthDtos() {
    }

    /**
     * role is "CUSTOMER" (default when omitted) or "ADMIN".
     * Registering as ADMIN additionally requires the correct adminCode.
     * verificationChannel is "EMAIL" (default) or "PHONE"; PHONE requires a
     * valid Indian mobile in phone. Email is always required (account id).
     */
    public record RegisterRequest(
            @NotBlank(message = "name is required") String name,
            @NotBlank(message = "email is required") @Email(message = "email must be valid") String email,
            String phone,
            @NotBlank(message = "password is required") @Size(min = 6, message = "password must be at least 6 characters") String password,
            String role,
            String adminCode,
            String verificationChannel,
            String channel) {
    }

    /**
     * Password login. The email field accepts an email address OR an Indian
     * mobile number (10 digits, optionally prefixed with +91 / 91 / 0).
     */
    public record LoginRequest(
            @NotBlank(message = "email or phone is required") String email,
            @NotBlank(message = "password is required") String password) {
    }

    /**
     * OTP verification. Send either the legacy {email, otp, purpose} shape or
     * {channel: "EMAIL"|"PHONE", identifier: email-or-phone, otp, purpose}.
     * purpose is "REGISTER" (account verification) or "LOGIN" (OTP login).
     */
    public record VerifyOtpRequest(
            String email,
            @NotBlank(message = "otp is required") String otp,
            String purpose,
            String channel,
            String identifier,
            String phone) {
    }

    /** Resend an OTP. Legacy {email, purpose} or {channel, identifier, purpose}. */
    public record ResendOtpRequest(
            String email,
            String purpose,
            String channel,
            String identifier,
            String phone) {
    }

    /**
     * Request a login OTP. Legacy {email} or
     * {channel: "EMAIL"|"PHONE", identifier: email-or-phone}.
     */
    public record LoginOtpRequest(
            String email,
            String channel,
            String identifier,
            String phone) {
    }

    /**
     * Generic OTP request (POST /api/auth/request-otp):
     * {channel: "EMAIL"|"PHONE", identifier: email-or-phone,
     *  purpose: "REGISTER"|"LOGIN"}.
     * email/phone may be sent instead of identifier for convenience.
     */
    public record RequestOtpRequest(
            String channel,
            String identifier,
            String purpose,
            String email,
            String phone) {
    }

    public record RoleUpdateRequest(
            @NotBlank(message = "role is required") String role) {
    }

    public record ActiveUpdateRequest(
            @NotNull(message = "active is required") Boolean active) {
    }

    public record UserDto(Long id, String name, String email, String role, String phone,
                          boolean emailVerified, boolean active, LocalDateTime createdAt,
                          boolean phoneVerified) {
    }

    public record AuthResponse(String token, UserDto user) {
    }

    /**
     * otpMode is "real" when an email/SMS provider is configured and the OTP
     * was actually sent (demoOtp is then absent), or "demo" when no provider
     * is configured (demoOtp is included and no real message was sent).
     * maskedDestination is e.g. "ab***@gmail.com" or "+91******3210".
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record RegisterResponse(String message, String email, String phone, String role,
                                   boolean otpRequired, int expiresInMinutes, String demoOtp,
                                   String otpMode, String channel, String maskedDestination,
                                   int resendAfterSeconds) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OtpResponse(String message, String demoOtp, int expiresInMinutes,
                              String otpMode, String channel, String maskedDestination,
                              int resendAfterSeconds, String purpose) {
    }
}
