package com.wtn.shopkart.auth.service;

import com.wtn.shopkart.auth.dto.AuthDtos.AuthResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.UserDto;
import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.repository.UserRepository;
import com.wtn.shopkart.auth.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered: " + email);
        }
        User user = new User(request.name(), email,
                passwordEncoder.encode(request.password()), request.phone(), "CUSTOMER");
        user = userRepository.save(user);
        return new AuthResponse(jwtUtil.generateToken(user), toDto(user));
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        // Allow short demo usernames as a convenience.
        if (email.equals("admin")) {
            email = "admin@shopkart.in";
        } else if (email.equals("customer")) {
            email = "customer@shopkart.in";
        }
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return new AuthResponse(jwtUtil.generateToken(user), toDto(user));
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getPhone());
    }
}
