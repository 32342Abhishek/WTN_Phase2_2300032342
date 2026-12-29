package com.wtn.shopkart.payment.service;

import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpVerifyRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpVerifyResponse;
import com.wtn.shopkart.payment.entity.PaymentOtp;
import com.wtn.shopkart.payment.exception.OtpDeliveryException;
import com.wtn.shopkart.payment.repository.PaymentOtpRepository;
import com.wtn.shopkart.payment.service.PaymentOtpDeliveryService.Channel;
import com.wtn.shopkart.payment.service.PaymentOtpDeliveryService.Result;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;

/**
 * Payment-confirmation OTP lifecycle: request -> verify -> consumed by one
 * payment. Only the BCrypt hash is stored; codes expire in 5 minutes and
 * allow at most 5 wrong attempts.
 */
@Service
public class PaymentOtpService {

    private static final Logger log = LoggerFactory.getLogger(PaymentOtpService.class);
    static final int EXPIRY_MINUTES = 5;
    static final int MAX_ATTEMPTS = 5;

    private final PaymentOtpRepository paymentOtpRepository;
    private final PaymentOtpDeliveryService deliveryService;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public PaymentOtpService(PaymentOtpRepository paymentOtpRepository,
                             PaymentOtpDeliveryService deliveryService,
                             PasswordEncoder passwordEncoder) {
        this.paymentOtpRepository = paymentOtpRepository;
        this.deliveryService = deliveryService;
        this.passwordEncoder = passwordEncoder;
    }

    public PaymentOtpResponse requestOtp(PaymentOtpRequest request) {
        Channel channel = parseChannel(request.channel());
        String destination = normalizeDestination(channel, request.destination());
        String method = request.method() == null || request.method().isBlank()
                ? null : request.method().trim().toUpperCase(Locale.ROOT);

        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        PaymentOtp entity = new PaymentOtp();
        entity.setUserId(request.userId());
        entity.setChannel(channel.name());
        entity.setDestination(destination);
        entity.setAmount(request.amount());
        entity.setMethod(method);
        entity.setOtpHash(passwordEncoder.encode(otp));
        entity.setExpiresAt(LocalDateTime.now().plusMinutes(EXPIRY_MINUTES));
        entity.setAttempts(0);
        entity.setVerified(false);
        entity.setUsed(false);
        PaymentOtp saved = paymentOtpRepository.save(entity);

        Result result;
        try {
            result = deliveryService.send(channel, destination, otp, request.amount(), method);
        } catch (OtpDeliveryException ex) {
            // No undelivered code stays valid (same rule as auth-service).
            paymentOtpRepository.delete(saved);
            throw ex;
        }
        String message = "real".equals(result.otpMode())
                ? "Payment OTP sent to " + result.maskedDestination() + "."
                : "Demo mode: payment OTP generated for " + result.maskedDestination() + ".";
        return new PaymentOtpResponse(saved.getId(), message, result.otpMode(),
                result.maskedDestination(), EXPIRY_MINUTES, result.demoOtp());
    }

    public PaymentOtpVerifyResponse verifyOtp(PaymentOtpVerifyRequest request) {
        PaymentOtp entity = paymentOtpRepository.findById(request.verificationId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid payment OTP verification. Please request a new OTP."));
        if (entity.isUsed()) {
            throw new IllegalArgumentException(
                    "This payment OTP has already been used. Please request a new OTP.");
        }
        if (entity.getExpiresAt() == null || LocalDateTime.now().isAfter(entity.getExpiresAt())) {
            throw new IllegalArgumentException(
                    "Payment OTP has expired. Please request a new OTP.");
        }
        if (entity.isVerified()) {
            return new PaymentOtpVerifyResponse(true, "Payment OTP verified.");
        }
        if (entity.getAttempts() >= MAX_ATTEMPTS) {
            throw new IllegalArgumentException(
                    "Too many wrong OTP attempts. Please request a new OTP.");
        }
        if (!passwordEncoder.matches(request.otp().trim(), entity.getOtpHash())) {
            int attempts = entity.getAttempts() + 1;
            entity.setAttempts(attempts);
            paymentOtpRepository.save(entity);
            if (attempts >= MAX_ATTEMPTS) {
                throw new IllegalArgumentException(
                        "Invalid OTP. Too many wrong attempts, please request a new OTP.");
            }
            throw new IllegalArgumentException(
                    "Invalid OTP. " + (MAX_ATTEMPTS - attempts) + " attempt(s) left.");
        }
        entity.setVerified(true);
        paymentOtpRepository.save(entity);
        return new PaymentOtpVerifyResponse(true, "Payment OTP verified.");
    }

    /**
     * Called from pay() when otpVerificationId is present. Throws
     * IllegalArgumentException (400) on any mismatch; on success marks the
     * OTP used so it can never pay twice.
     */
    public void consumeVerifiedOtp(Long verificationId, Long userId, double amount) {
        PaymentOtp entity = paymentOtpRepository.findById(verificationId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid payment OTP verification. Please request and verify a new OTP."));
        if (!entity.isVerified() || entity.isUsed()) {
            throw new IllegalArgumentException(
                    "Payment OTP is not verified or has already been used. "
                            + "Please request and verify a new OTP.");
        }
        if (entity.getExpiresAt() == null || LocalDateTime.now().isAfter(entity.getExpiresAt())) {
            throw new IllegalArgumentException(
                    "Payment OTP has expired. Please request and verify a new OTP.");
        }
        if (!entity.getUserId().equals(userId)) {
            throw new IllegalArgumentException(
                    "Payment OTP does not belong to this user. Please request a new OTP.");
        }
        if (Math.abs(entity.getAmount() - amount) > 0.01) {
            throw new IllegalArgumentException(
                    "Payment OTP amount does not match the payment amount. "
                            + "Please request a new OTP for this amount.");
        }
        entity.setUsed(true);
        paymentOtpRepository.save(entity);
        log.info("Payment OTP {} consumed for user {} amount {}", verificationId, userId, amount);
    }

    private Channel parseChannel(String channel) {
        try {
            return Channel.valueOf(channel.trim().toUpperCase(Locale.ROOT));
        } catch (RuntimeException ex) {
            throw new IllegalArgumentException("channel must be EMAIL or PHONE");
        }
    }

    private String normalizeDestination(Channel channel, String destination) {
        String value = destination.trim();
        if (channel == Channel.EMAIL) {
            String email = value.toLowerCase(Locale.ROOT);
            int at = email.indexOf('@');
            if (at <= 0 || at == email.length() - 1 || !email.substring(at).contains(".")) {
                throw new IllegalArgumentException("destination must be a valid email address");
            }
            return email;
        }
        String digits = value.replaceAll("[^0-9]", "");
        if (digits.length() == 10) {
            return "+91" + digits;
        }
        if (digits.length() == 12 && digits.startsWith("91")) {
            return "+" + digits;
        }
        if (value.startsWith("+") && digits.length() >= 11 && digits.length() <= 15) {
            return "+" + digits;
        }
        throw new IllegalArgumentException(
                "destination must be a valid phone number (10-digit Indian mobile or +91...)");
    }
}
