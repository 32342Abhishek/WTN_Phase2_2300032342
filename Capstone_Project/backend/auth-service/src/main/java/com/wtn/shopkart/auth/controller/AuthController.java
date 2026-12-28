package com.wtn.shopkart.auth.controller;

import com.wtn.shopkart.auth.dto.AuthDtos.AuthResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.UserDto;
import com.wtn.shopkart.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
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
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/users")
    public List<UserDto> users() {
        return authService.getAllUsers();
    }

    @GetMapping("/health-info")
    public Map<String, String> healthInfo() {
        return Map.of("service", "auth-service", "status", "UP");
    }
}
