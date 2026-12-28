package com.wtn.capstone.student.service;
import com.wtn.capstone.student.dto.AuthDtos;
import com.wtn.capstone.student.exception.DuplicateResourceException;
import com.wtn.capstone.student.exception.ResourceNotFoundException;
import com.wtn.capstone.student.model.AppUser;
import com.wtn.capstone.student.model.Role;
import com.wtn.capstone.student.repository.AppUserRepository;
import com.wtn.capstone.student.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
@Service
public class AuthService {
    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    public AuthService(AppUserRepository users, PasswordEncoder encoder, JwtService jwtService) {
        this.users = users; this.encoder = encoder; this.jwtService = jwtService;
    }
    /** Self-registration always creates a STUDENT account; ADMIN/FACULTY are seeded/managed. */
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (users.existsByUsername(request.username())) {
            throw new DuplicateResourceException("Username already taken: " + request.username());
        }
        AppUser user = users.save(new AppUser(request.username(),
                encoder.encode(request.password()), request.email(), Role.STUDENT));
        return toResponse(user);
    }
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        AppUser user = users.findByUsername(request.username())
                .filter(u -> encoder.matches(request.password(), u.getPassword()))
                .orElseThrow(() -> new ResourceNotFoundException("Invalid username or password"));
        return toResponse(user);
    }
    public AuthDtos.UserResponse me(String username) {
        AppUser user = users.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        return new AuthDtos.UserResponse(user.getUsername(), user.getEmail(), user.getRole().name());
    }
    private AuthDtos.AuthResponse toResponse(AppUser user) {
        return new AuthDtos.AuthResponse(jwtService.generateToken(user), "Bearer",
                user.getUsername(), user.getRole().name());
    }
}
