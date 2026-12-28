package com.wtn.capstone.student.controller;
import com.wtn.capstone.student.dto.AuthDtos;
import com.wtn.capstone.student.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentication", description = "Register, login and current-user endpoints")
public class AuthController {
    private final AuthService authService;
    public AuthController(AuthService authService) { this.authService = authService; }
    @PostMapping("/register")
    @Operation(summary = "Register a new STUDENT account and receive a JWT")
    public ResponseEntity<AuthDtos.AuthResponse> register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }
    @PostMapping("/login")
    @Operation(summary = "Login with username/password and receive a JWT")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request);
    }
    @GetMapping("/me")
    @Operation(summary = "Get the currently authenticated user")
    public AuthDtos.UserResponse me(Authentication authentication) {
        return authService.me(authentication.getName());
    }
}
