package com.wtn.shopkart.auth.service;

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
import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.exception.ForbiddenException;
import com.wtn.shopkart.auth.exception.OtpDeliveryException;
import com.wtn.shopkart.auth.exception.ResourceNotFoundException;
import com.wtn.shopkart.auth.exception.TooManyRequestsException;
import com.wtn.shopkart.auth.repository.UserRepository;
import com.wtn.shopkart.auth.security.JwtUtil;
import com.wtn.shopkart.auth.service.OtpDeliveryService.Channel;
import com.wtn.shopkart.auth.service.OtpDeliveryService.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AuthService {

    static final String PURPOSE_REGISTER = "REGISTER";
    static final String PURPOSE_LOGIN = "LOGIN";
    static final int OTP_EXPIRY_MINUTES = 5;
    static final int OTP_MAX_ATTEMPTS = 5;
    static final int OTP_RESEND_COOLDOWN_SECONDS = 60;
    static final int OTP_MAX_REQUESTS_PER_WINDOW = 5;
    static final int OTP_REQUEST_WINDOW_MINUTES = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final OtpDeliveryService otpDeliveryService;
    private final String adminRegistrationCode;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       OtpDeliveryService otpDeliveryService,
                       @Value("${app.admin-registration-code:${ADMIN_REGISTRATION_CODE:SHOPKART-ADMIN-2026}}")
                       String adminRegistrationCode) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.otpDeliveryService = otpDeliveryService;
        this.adminRegistrationCode = adminRegistrationCode;
    }

    /** A resolved OTP target: channel + normalised destination + account. */
    private record Target(Channel channel, String destination, User user) {
    }

    // ---------------------------------------------------------------- register

    public RegisterResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        String role = normalizeRole(request.role());
        Channel channel = parseChannel(
                firstNonBlank(request.verificationChannel(), request.channel()), Channel.EMAIL);
        if ("ADMIN".equals(role)
                && (request.adminCode() == null
                || !adminRegistrationCode.equals(request.adminCode().trim()))) {
            throw new IllegalArgumentException(
                    "Invalid admin registration code. Admin registration requires the correct admin code.");
        }
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered: " + email);
        }
        String phone = null;
        if (request.phone() != null && !request.phone().isBlank()) {
            phone = normalizePhone(request.phone());
            if (userRepository.existsByPhoneIn(phoneVariants(phone))) {
                throw new IllegalArgumentException(
                        "Phone number already registered: " + OtpDeliveryService.maskPhone(phone));
            }
        } else if (channel == Channel.PHONE) {
            throw new IllegalArgumentException(
                    "phone is required when verificationChannel is PHONE");
        }
        User user = new User(request.name(), email,
                passwordEncoder.encode(request.password()), phone, role);
        user.setEmailVerified(false);
        user.setPhoneVerified(false);
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        user = userRepository.save(user);

        String destination = channel == Channel.PHONE ? phone : email;
        Result result;
        try {
            result = issueOtp(user, channel, destination, PURPOSE_REGISTER);
        } catch (OtpDeliveryException ex) {
            throw new OtpDeliveryException(
                    "Account created, but the verification OTP could not be sent. "
                            + ex.getMessage()
                            + " After fixing the configuration and restarting auth-service, "
                            + "use Resend OTP (do not register again).");
        }
        return new RegisterResponse(
                "Registration successful. " + otpMessage(result, channel),
                email, phone, role, true, OTP_EXPIRY_MINUTES, result.demoOtp(),
                result.otpMode(), result.channel(), result.maskedDestination(),
                OTP_RESEND_COOLDOWN_SECONDS);
    }

    // ------------------------------------------------------------- OTP request

    /** Generic endpoint: POST /api/auth/request-otp (purpose defaults to LOGIN). */
    public OtpResponse requestOtp(RequestOtpRequest request) {
        String purpose = normalizePurpose(request.purpose(), PURPOSE_LOGIN);
        return requestOtpInternal(request.channel(), request.identifier(),
                request.email(), request.phone(), purpose);
    }

    public OtpResponse resendOtp(ResendOtpRequest request) {
        String purpose = normalizePurpose(request.purpose(), PURPOSE_REGISTER);
        return requestOtpInternal(request.channel(), request.identifier(),
                request.email(), request.phone(), purpose);
    }

    public OtpResponse requestLoginOtp(LoginOtpRequest request) {
        return requestOtpInternal(request.channel(), request.identifier(),
                request.email(), request.phone(), PURPOSE_LOGIN);
    }

    private OtpResponse requestOtpInternal(String channelRaw, String identifier,
                                           String email, String phone, String purpose) {
        Target target = resolveTarget(channelRaw, identifier, email, phone);
        User user = target.user();
        ensureActive(user);
        if (PURPOSE_REGISTER.equals(purpose) && isChannelVerified(user, target.channel())) {
            throw new IllegalArgumentException(
                    (target.channel() == Channel.PHONE ? "Phone number" : "Email")
                            + " is already verified. Please log in.");
        }
        if (PURPOSE_LOGIN.equals(purpose)) {
            ensureVerified(user);
        }
        Result result = issueOtp(user, target.channel(), target.destination(), purpose);
        return new OtpResponse(
                otpMessage(result, target.channel()), result.demoOtp(), OTP_EXPIRY_MINUTES,
                result.otpMode(), result.channel(), result.maskedDestination(),
                OTP_RESEND_COOLDOWN_SECONDS, purpose);
    }

    // -------------------------------------------------------------- OTP verify

    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        String purpose = normalizePurpose(request.purpose(), PURPOSE_REGISTER);
        return verifyOtpInternal(request, purpose);
    }

    public AuthResponse verifyLoginOtp(VerifyOtpRequest request) {
        return verifyOtpInternal(request, PURPOSE_LOGIN);
    }

    private AuthResponse verifyOtpInternal(VerifyOtpRequest request, String purpose) {
        Target target = resolveTarget(request.channel(), request.identifier(),
                request.email(), request.phone());
        User user = target.user();
        ensureActive(user);
        if (PURPOSE_LOGIN.equals(purpose)) {
            ensureVerified(user);
        }
        verifyOtpCode(user, request.otp(), purpose, target.channel());
        // Proving ownership of this channel verifies it (registration), and
        // also marks it verified on a successful OTP login.
        if (target.channel() == Channel.PHONE) {
            user.setPhoneVerified(true);
        } else {
            user.setEmailVerified(true);
        }
        userRepository.save(user);
        return toAuthResponse(user);
    }

    // ------------------------------------------------------------------- login

    public AuthResponse login(LoginRequest request) {
        String identifier = request.email() == null ? "" : request.email().trim();
        // Allow short demo usernames as a convenience.
        if (identifier.equalsIgnoreCase("admin")) {
            identifier = "admin@shopkart.in";
        } else if (identifier.equalsIgnoreCase("customer")) {
            identifier = "customer@shopkart.in";
        }
        User user;
        if (identifier.contains("@")) {
            user = userRepository.findByEmail(normalizeEmail(identifier)).orElse(null);
        } else {
            String phone;
            try {
                phone = normalizePhone(identifier);
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid email/phone or password");
            }
            user = userRepository.findFirstByPhoneIn(phoneVariants(phone)).orElse(null);
        }
        if (user == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email/phone or password");
        }
        ensureActive(user);
        ensureVerified(user);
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
     * Generates a fresh 6-digit OTP, stores only its BCrypt hash, enforces the
     * 60-second resend cooldown (same purpose + channel) and the rate limit
     * (max 5 requests per 15 minutes per account), then delivers it.
     * A configured-but-failing provider throws OtpDeliveryException (502) and
     * the stored OTP is cleared, so no undelivered code stays valid; the
     * failed attempt still counts towards the rate limit, but no cooldown is
     * started, so the user can retry as soon as the config is fixed.
     */
    private Result issueOtp(User user, Channel channel, String destination, String purpose) {
        LocalDateTime now = LocalDateTime.now();
        if (user.getOtpLastSentAt() != null
                && purpose.equals(user.getOtpPurpose())
                && channel.name().equals(user.getOtpChannel())) {
            long elapsed = Duration.between(user.getOtpLastSentAt(), now).getSeconds();
            if (elapsed < OTP_RESEND_COOLDOWN_SECONDS) {
                throw new TooManyRequestsException(
                        "Please wait " + (OTP_RESEND_COOLDOWN_SECONDS - elapsed)
                                + " seconds before requesting a new OTP.");
            }
        }
        if (user.getOtpRequestWindowStart() == null
                || now.isAfter(user.getOtpRequestWindowStart()
                        .plusMinutes(OTP_REQUEST_WINDOW_MINUTES))) {
            user.setOtpRequestWindowStart(now);
            user.setOtpRequestCount(0);
        }
        if (user.getOtpRequestCount() >= OTP_MAX_REQUESTS_PER_WINDOW) {
            userRepository.save(user);
            throw new TooManyRequestsException(
                    "Too many OTP requests. Please try again after "
                            + OTP_REQUEST_WINDOW_MINUTES + " minutes.");
        }
        user.setOtpRequestCount(user.getOtpRequestCount() + 1);

        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        user.setOtpHash(passwordEncoder.encode(otp));
        user.setOtpPurpose(purpose);
        user.setOtpChannel(channel.name());
        user.setOtpExpiry(now.plusMinutes(OTP_EXPIRY_MINUTES));
        user.setOtpAttempts(0);
        userRepository.save(user);

        Result result;
        try {
            result = otpDeliveryService.send(user, channel, destination, otp, purpose);
        } catch (OtpDeliveryException ex) {
            user.setOtpHash(null);
            user.setOtpPurpose(null);
            user.setOtpChannel(null);
            user.setOtpExpiry(null);
            user.setOtpAttempts(0);
            userRepository.save(user);
            throw ex;
        }
        user.setOtpLastSentAt(LocalDateTime.now());
        userRepository.save(user);
        return result;
    }

    private void verifyOtpCode(User user, String otp, String purpose, Channel channel) {
        if (user.getOtpHash() == null || !purpose.equals(user.getOtpPurpose())) {
            throw new IllegalArgumentException(
                    "No OTP was requested for this account. Please request a new OTP.");
        }
        if (user.getOtpChannel() != null && !channel.name().equals(user.getOtpChannel())) {
            throw new IllegalArgumentException(
                    "This OTP was sent via " + user.getOtpChannel()
                            + ". Please verify using that channel, or request a new OTP.");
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
                user.setOtpChannel(null);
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
        user.setOtpChannel(null);
        user.setOtpExpiry(null);
        user.setOtpAttempts(0);
        userRepository.save(user);
    }

    private String otpMessage(Result result, Channel channel) {
        if ("real".equals(result.otpMode())) {
            return "OTP sent to " + result.maskedDestination()
                    + (channel == Channel.PHONE ? " by SMS" : " by email")
                    + ". It is valid for " + OTP_EXPIRY_MINUTES + " minutes.";
        }
        String hint = channel == Channel.PHONE
                ? "set MSG91_AUTH_KEY + MSG91_TEMPLATE_ID (or TWILIO_ACCOUNT_SID + "
                        + "TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER)"
                : "set MAIL_USERNAME + MAIL_PASSWORD (Gmail App Password)";
        return "Demo mode: no " + (channel == Channel.PHONE ? "SMS" : "email")
                + " provider is configured, so no real OTP was sent to "
                + result.maskedDestination()
                + ". Use the demoOtp shown here. To send real OTPs, " + hint
                + " and restart auth-service.";
    }

    // ------------------------------------------------------- target resolution

    /**
     * Resolves {channel, identifier} (or legacy email/phone fields) to an
     * account and the normalised destination. Channel may be omitted, in
     * which case it is inferred from the identifier. If the identifier names
     * the other channel (e.g. channel=PHONE with an email identifier), the
     * account is found by that identifier and the OTP goes to the account's
     * own phone/email.
     */
    private Target resolveTarget(String channelRaw, String identifier,
                                 String email, String phone) {
        String raw = firstNonBlank(identifier,
                channelRaw != null && channelRaw.trim().equalsIgnoreCase("PHONE") ? phone : email,
                email, phone);
        if (raw == null) {
            throw new IllegalArgumentException(
                    "identifier (email or phone) is required");
        }
        Channel channel = parseChannel(channelRaw,
                raw.contains("@") ? Channel.EMAIL : Channel.PHONE);
        if (channel == Channel.EMAIL) {
            if (raw.contains("@")) {
                String normalized = normalizeEmail(raw);
                return new Target(channel, normalized, findByEmailOrThrow(normalized));
            }
            User user = findByPhoneOrThrow(normalizePhone(raw));
            return new Target(channel, user.getEmail(), user);
        }
        if (!raw.contains("@")) {
            String normalized = normalizePhone(raw);
            return new Target(channel, normalized, findByPhoneOrThrow(normalized));
        }
        User user = findByEmailOrThrow(normalizeEmail(raw));
        if (user.getPhone() == null || user.getPhone().isBlank()) {
            throw new IllegalArgumentException(
                    "No phone number is saved on this account, so an SMS OTP cannot "
                            + "be sent. Please use email OTP.");
        }
        return new Target(channel, normalizePhone(user.getPhone()), user);
    }

    private Channel parseChannel(String channelRaw, Channel defaultChannel) {
        if (channelRaw == null || channelRaw.isBlank()) {
            return defaultChannel;
        }
        String normalized = channelRaw.trim().toUpperCase();
        if (normalized.equals("EMAIL")) {
            return Channel.EMAIL;
        }
        if (normalized.equals("PHONE") || normalized.equals("SMS")) {
            return Channel.PHONE;
        }
        throw new IllegalArgumentException(
                "Invalid channel: " + channelRaw + ". Channel must be EMAIL or PHONE.");
    }

    // ----------------------------------------------------------------- helpers

    private void ensureActive(User user) {
        if (!user.isActive()) {
            throw new ForbiddenException(
                    "Your account has been deactivated. Please contact the admin.");
        }
    }

    /** An account verified on either channel (email or phone) may log in. */
    private void ensureVerified(User user) {
        if (!user.isEmailVerified() && !user.isPhoneVerified()) {
            throw new ForbiddenException(
                    "Please verify your account with the registration OTP before logging in.");
        }
    }

    private boolean isChannelVerified(User user, Channel channel) {
        return channel == Channel.PHONE ? user.isPhoneVerified() : user.isEmailVerified();
    }

    private User findByEmailOrThrow(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "No account found with email: " + email));
    }

    private User findByPhoneOrThrow(String normalizedPhone) {
        return userRepository.findFirstByPhoneIn(phoneVariants(normalizedPhone))
                .orElseThrow(() -> new IllegalArgumentException(
                        "No account found with phone: "
                                + OtpDeliveryService.maskPhone(normalizedPhone)));
    }

    private User findByIdOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    /**
     * Normalises an Indian mobile to +91XXXXXXXXXX. Accepts 10 digits,
     * 0-prefixed, 91-prefixed and +91-prefixed forms, with spaces/dashes.
     * The 10-digit number must start with 6-9.
     */
    static String normalizePhone(String raw) {
        if (raw == null) {
            throw new IllegalArgumentException("phone is required");
        }
        String digits = raw.trim().replaceAll("[\\s\\-()]", "");
        if (digits.startsWith("+91")) {
            digits = digits.substring(3);
        } else if (digits.startsWith("91") && digits.length() == 12) {
            digits = digits.substring(2);
        } else if (digits.startsWith("0") && digits.length() == 11) {
            digits = digits.substring(1);
        }
        if (!digits.matches("[6-9]\\d{9}")) {
            throw new IllegalArgumentException(
                    "Invalid phone number: enter a 10-digit Indian mobile number "
                            + "starting with 6-9 (optionally prefixed with +91).");
        }
        return "+91" + digits;
    }

    /** Every stored form of the same number (new +91 form and older rows). */
    private List<String> phoneVariants(String normalizedPhone) {
        String tenDigits = normalizedPhone.substring(3);
        return List.of(normalizedPhone, "91" + tenDigits, tenDigits, "0" + tenDigits);
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return null;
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
                user.getPhone(), user.isEmailVerified(), user.isActive(), user.getCreatedAt(),
                user.isPhoneVerified());
    }
}
