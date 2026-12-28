package com.wtn.shopkart.auth.service;

import com.wtn.shopkart.auth.dto.AuthDtos.ActiveUpdateRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.AuthResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginOtpRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.LoginRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.OtpResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RegisterResponse;
import com.wtn.shopkart.auth.dto.AuthDtos.ResendOtpRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.RoleUpdateRequest;
import com.wtn.shopkart.auth.dto.AuthDtos.UserDto;
import com.wtn.shopkart.auth.dto.AuthDtos.VerifyOtpRequest;
import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.exception.ForbiddenException;
import com.wtn.shopkart.auth.exception.ResourceNotFoundException;
import com.wtn.shopkart.auth.repository.UserRepository;
import com.wtn.shopkart.auth.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    static final String PURPOSE_REGISTER = "REGISTER";
    static final String PURPOSE_LOGIN = "LOGIN";
    static final int OTP_EXPIRY_MINUTES = 5;
    static final int OTP_MAX_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String adminRegistrationCode;
    private final String mailHost;
    private final String mailFrom;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       ObjectProvider<JavaMailSender> mailSenderProvider,
                       @Value("${app.admin-registration-code:${ADMIN_REGISTRATION_CODE:SHOPKART-ADMIN-2026}}")
                       String adminRegistrationCode,
                       @Value("${spring.mail.host:}") String mailHost,
                       @Value("${app.mail.from:${MAIL_FROM:}}") String mailFrom,
                       @Value("${spring.mail.username:}") String mailUsername) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.mailSenderProvider = mailSenderProvider;
        this.adminRegistrationCode = adminRegistrationCode;
        this.mailHost = mailHost;
        this.mailFrom = (mailFrom != null && !mailFrom.isBlank()) ? mailFrom : mailUsername;
    }

    // ---------------------------------------------------------------- register

    public RegisterResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        String role = normalizeRole(request.role());
        if ("ADMIN".equals(role)
                && (request.adminCode() == null
                || !adminRegistrationCode.equals(request.adminCode().trim()))) {
            throw new IllegalArgumentException(
                    "Invalid admin registration code. Admin registration requires the correct admin code.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered: " + email);
        }
        User user = new User(request.name(), email,
                passwordEncoder.encode(request.password()), request.phone(), role);
        user.setEmailVerified(false);
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        user = userRepository.save(user);

        String demoOtp = generateAndSendOtp(user, PURPOSE_REGISTER);
        return new RegisterResponse(
                "Registration successful. Please verify your email with the OTP sent to " + email + ".",
                email, role, true, OTP_EXPIRY_MINUTES, demoOtp);
    }

    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        String purpose = normalizePurpose(request.purpose(), PURPOSE_REGISTER);
        User user = findByEmailOrThrow(normalizeEmail(request.email()));
        ensureActive(user);
        verifyOtpCode(user, request.otp(), purpose);
        if (PURPOSE_REGISTER.equals(purpose)) {
            user.setEmailVerified(true);
            userRepository.save(user);
        }
        return toAuthResponse(user);
    }

    public OtpResponse resendOtp(ResendOtpRequest request) {
        String purpose = normalizePurpose(request.purpose(), PURPOSE_REGISTER);
        User user = findByEmailOrThrow(normalizeEmail(request.email()));
        ensureActive(user);
        if (PURPOSE_REGISTER.equals(purpose) && user.isEmailVerified()) {
            throw new IllegalArgumentException("Email is already verified. Please log in.");
        }
        if (PURPOSE_LOGIN.equals(purpose)) {
            ensureVerified(user);
        }
        String demoOtp = generateAndSendOtp(user, purpose);
        return new OtpResponse(
                "A new OTP has been sent to " + user.getEmail() + ".",
                demoOtp, OTP_EXPIRY_MINUTES);
    }

    // ------------------------------------------------------------------- login

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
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
        ensureActive(user);
        ensureVerified(user);
        return toAuthResponse(user);
    }

    public OtpResponse requestLoginOtp(LoginOtpRequest request) {
        User user = findByEmailOrThrow(normalizeEmail(request.email()));
        ensureActive(user);
        ensureVerified(user);
        String demoOtp = generateAndSendOtp(user, PURPOSE_LOGIN);
        return new OtpResponse(
                "Login OTP has been sent to " + user.getEmail() + ".",
                demoOtp, OTP_EXPIRY_MINUTES);
    }

    public AuthResponse verifyLoginOtp(VerifyOtpRequest request) {
        User user = findByEmailOrThrow(normalizeEmail(request.email()));
        ensureActive(user);
        ensureVerified(user);
        verifyOtpCode(user, request.otp(), PURPOSE_LOGIN);
        return toAuthResponse(user);
    }

    // ------------------------------------------------------------ admin: users

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(this::toDto).toList();
    }

    public UserDto updateUserRole(Long id, RoleUpdateRequest request) {
        User user = findByIdOrThrow(id);
        user.setRole(normalizeRole(request.role()));
        return toDto(userRepository.save(user));
    }

    public UserDto updateUserActive(Long id, ActiveUpdateRequest request) {
        User user = findByIdOrThrow(id);
        user.setActive(Boolean.TRUE.equals(request.active()));
        return toDto(userRepository.save(user));
    }

    public void deleteUser(Long id) {
        userRepository.delete(findByIdOrThrow(id));
    }

    // -------------------------------------------------------------------- OTP

    /**
     * Generates a fresh 6-digit OTP, stores only its BCrypt hash and tries to
     * email it. Returns the plain OTP as "demoOtp" when SMTP is not configured
     * or sending fails (so the demo still works); returns null when the email
     * was actually sent.
     */
    private String generateAndSendOtp(User user, String purpose) {
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        user.setOtpHash(passwordEncoder.encode(otp));
        user.setOtpPurpose(purpose);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES));
        user.setOtpAttempts(0);
        userRepository.save(user);

        if (mailHost == null || mailHost.isBlank()) {
            logOtpToConsole(user, purpose, otp, "SMTP is not configured (MAIL_HOST is empty)");
            return otp;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            logOtpToConsole(user, purpose, otp, "no JavaMailSender bean is available");
            return otp;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (mailFrom != null && !mailFrom.isBlank()) {
                message.setFrom(mailFrom);
            }
            message.setTo(user.getEmail());
            message.setSubject("Your ShopKart OTP: " + otp);
            message.setText("Hello " + user.getName() + ",\n\n"
                    + "Your ShopKart one-time password (OTP) is: " + otp + "\n"
                    + "It is valid for " + OTP_EXPIRY_MINUTES + " minutes.\n\n"
                    + "If you did not request this, please ignore this email.\n\n"
                    + "Team ShopKart");
            mailSender.send(message);
            log.info("OTP email sent to {} for purpose {}", user.getEmail(), purpose);
            return null;
        } catch (Exception ex) {
            log.warn("Could not send OTP email to {}: {}", user.getEmail(), ex.getMessage());
            logOtpToConsole(user, purpose, otp, "sending the OTP email failed");
            return otp;
        }
    }

    private void logOtpToConsole(User user, String purpose, String otp, String reason) {
        log.warn("============================================================");
        log.warn("ShopKart DEMO OTP for {} (purpose {}): {}  [{}]",
                user.getEmail(), purpose, otp, reason);
        log.warn("============================================================");
    }

    private void verifyOtpCode(User user, String otp, String purpose) {
        if (user.getOtpHash() == null || !purpose.equals(user.getOtpPurpose())) {
            throw new IllegalArgumentException(
                    "No OTP was requested for this email. Please request a new OTP.");
        }
        if (user.getOtpExpiry() == null || LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            clearOtp(user);
            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP.");
        }
        if (user.getOtpAttempts() >= OTP_MAX_ATTEMPTS) {
            clearOtp(user);
            throw new IllegalArgumentException(
                    "Too many wrong OTP attempts. Please request a new OTP.");
        }
        if (otp == null || !passwordEncoder.matches(otp.trim(), user.getOtpHash())) {
            int attempts = user.getOtpAttempts() + 1;
            user.setOtpAttempts(attempts);
            if (attempts >= OTP_MAX_ATTEMPTS) {
                user.setOtpHash(null);
                user.setOtpPurpose(null);
                user.setOtpExpiry(null);
                userRepository.save(user);
                throw new IllegalArgumentException(
                        "Invalid OTP. Too many wrong attempts, please request a new OTP.");
            }
            userRepository.save(user);
            throw new IllegalArgumentException(
                    "Invalid OTP. " + (OTP_MAX_ATTEMPTS - attempts) + " attempt(s) left.");
        }
        clearOtp(user);
    }

    private void clearOtp(User user) {
        user.setOtpHash(null);
        user.setOtpPurpose(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
        userRepository.save(user);
    }

    // ----------------------------------------------------------------- helpers

    private void ensureActive(User user) {
        if (!user.isActive()) {
            throw new ForbiddenException(
                    "Your account has been deactivated. Please contact the admin.");
        }
    }

    private void ensureVerified(User user) {
        if (!user.isEmailVerified()) {
            throw new ForbiddenException(
                    "Please verify your email with OTP before logging in.");
        }
    }

    private User findByEmailOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "No account found with email: " + email));
    }

    private User findByIdOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return "CUSTOMER";
        }
        String normalized = role.trim().toUpperCase();
        if (!normalized.equals("CUSTOMER") && !normalized.equals("ADMIN")) {
            throw new IllegalArgumentException(
                    "Invalid role: " + role + ". Role must be CUSTOMER or ADMIN.");
        }
        return normalized;
    }

    private String normalizePurpose(String purpose, String defaultPurpose) {
        if (purpose == null || purpose.isBlank()) {
            return defaultPurpose;
        }
        String normalized = purpose.trim().toUpperCase();
        if (!normalized.equals(PURPOSE_REGISTER) && !normalized.equals(PURPOSE_LOGIN)) {
            throw new IllegalArgumentException(
                    "Invalid OTP purpose: " + purpose + ". Purpose must be REGISTER or LOGIN.");
        }
        return normalized;
    }

    private AuthResponse toAuthResponse(User user) {
        return new AuthResponse(jwtUtil.generateToken(user), toDto(user));
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getName(), user.getEmail(), user.getRole(),
                user.getPhone(), user.isEmailVerified(), user.isActive(), user.getCreatedAt());
    }
}
