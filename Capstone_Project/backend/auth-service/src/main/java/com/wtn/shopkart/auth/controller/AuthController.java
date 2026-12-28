package com.wtn.shopkart.auth.controller;

import com.wtn.shopkart.auth.dto.AuthDtos.ActiveUpdateRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.AuthResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginOtpRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.OtpResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.RequestOtpRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.ResendOtpRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RoleUpdateRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.UserDto;
import com.wtn.shopkart.auth.dto.AuthDtos.VerifyOtpRequest;
import com.wtn.shopkart.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    /** Generic OTP request: {channel, identifier, purpose}. */
    @PostMapping("/request-otp")
    public OtpResponse requestOtp(@Valid @RequestBody RequestOtpRequest request) {
        return authService.requestOtp(request);
    }

    @PostMapping("/verify-otp")
    public AuthResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        return authService.verifyOtp(request);
    }

    @PostMapping("/resend-otp")
    public OtpResponse resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        return authService.resendOtp(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/login-otp/request")
    public OtpResponse requestLoginOtp(@Valid @RequestBody LoginOtpRequest request) {
        return authService.requestLoginOtp(request);
    }

    @PostMapping("/login-otp/verify")
    public AuthResponse verifyLoginOtp(@Valid @RequestBody VerifyOtpRequest request) {
        return authService.verifyLoginOtp(request);
    }

    @GetMapping("/users")
    public List<UserDto> users() {
        return authService.getAllUsers();
    }

    @PutMapping("/users/{id}/role")
    public UserDto updateUserRole(@PathVariable Long id,
                                  @Valid @RequestBody RoleUpdateRequest request) {
        return authService.updateUserRole(id, request);
    }

    @PutMapping("/users/{id}/active")
    public UserDto updateUserActive(@PathVariable Long id,
                                    @Valid @RequestBody ActiveUpdateRequest request) {
        return authService.updateUserActive(id, request);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        authService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/health-info")
    public Map<String, String> healthInfo() {
        return Map.of("service", "auth-service", "status", "UP");
    }
}
