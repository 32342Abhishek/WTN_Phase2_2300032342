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
     */
    public record RegisterRequest(
            @NotBlank(message = "name is required") String name,
            @NotBlank(message = "email is required") @Email(message = "email must be valid") String email,
            String phone,
            @NotBlank(message = "password is required") @Size(min = 6, message = "password must be at least 6 characters") String password,
            String role,
            String adminCode) {
    }

    public record LoginRequest(
            @NotBlank(message = "email is required") String email,
            @NotBlank(message = "password is required") String password) {
    }

    /** purpose is "REGISTER" (email verification) or "LOGIN" (OTP login). */
    public record VerifyOtpRequest(
            @NotBlank(message = "email is required") String email,
            @NotBlank(message = "otp is required") String otp,
            String purpose) {
    }

    public record ResendOtpRequest(
            @NotBlank(message = "email is required") String email,
            String purpose) {
    }

    public record LoginOtpRequest(
            @NotBlank(message = "email is required") String email) {
    }

    public record RoleUpdateRequest(
            @NotBlank(message = "role is required") String role) {
    }

    public record ActiveUpdateRequest(
            @NotNull(message = "active is required") Boolean active) {
    }

    public record UserDto(Long id, String name, String email, String role, String phone,
                          boolean emailVerified, boolean active, LocalDateTime createdAt) {
    }

    public record AuthResponse(String token, UserDto user) {
    }

    /**
     * demoOtp is present ONLY when no SMTP server is configured (or sending
     * failed), so the demo can still be completed without a real mailbox.
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record RegisterResponse(String message, String email, String role,
                                   boolean otpRequired, int expiresInMinutes, String demoOtp) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record OtpResponse(String message, String demoOtp, int expiresInMinutes) {
    }
}
