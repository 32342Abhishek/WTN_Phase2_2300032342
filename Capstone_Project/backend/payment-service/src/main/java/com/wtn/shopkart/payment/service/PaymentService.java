package com.wtn.shopkart.payment.service;

import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.exception.ResourceNotFoundException;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final PaymentOtpService paymentOtpService;
    private final NotificationService notificationService;

    public PaymentService(PaymentRepository paymentRepository,
                          PaymentOtpService paymentOtpService,
                          NotificationService notificationService) {
        this.paymentRepository = paymentRepository;
        this.paymentOtpService = paymentOtpService;
        this.notificationService = notificationService;
    }

    public Payment pay(PaymentRequest request) {
        String method = request.method() == null || request.method().isBlank()
                ? "UPI" : request.method().trim().toUpperCase(Locale.ROOT);
        boolean otpMethod = "CARD".equals(method) || "UPI".equals(method);
        if (otpMethod && request.otpVerificationId() != null) {
            // Present but invalid (unverified/used/wrong user/amount) -> 400,
            // no payment is created. Valid -> consumed exactly once.
            paymentOtpService.consumeVerifiedOtp(
                    request.otpVerificationId(), request.userId(), request.amount());
        } else if (otpMethod) {
            // Legacy flow without the OTP step (and Razorpay/COD, which never
            // reach here with an OTP): allowed, but visible in the log.
            log.warn("Payment for order {} user {} method {} without payment OTP verification",
                    request.orderId(), request.userId(), method);
        }
        Payment payment = new Payment();
        payment.setOrderId(request.orderId());
        payment.setUserId(request.userId());
        payment.setAmount(request.amount());
        payment.setMethod(method);
        payment.setUpiId(request.upiId());
        payment.setCardNumber(maskCard(request.cardNumber()));
        payment.setCustomerEmail(request.customerEmail());
        payment.setTransactionId("TXN" + System.currentTimeMillis()
                + ThreadLocalRandom.current().nextInt(100, 1000));
        // Demo rule: a card ending in 0000 is declined, everything else succeeds.
        boolean declined = request.cardNumber() != null
                && request.cardNumber().replaceAll("[^0-9]", "").endsWith("0000");
        payment.setStatus(declined ? "FAILED" : "SUCCESS");
        Payment saved = paymentRepository.save(payment);
        if ("SUCCESS".equals(saved.getStatus())) {
            notificationService.sendPaymentSuccess(request.customerEmail(), saved.getOrderId(),
                    saved.getAmount(), saved.getMethod(), saved.getTransactionId());
        }
        return saved;
    }

    public List<Payment> getAll() {
        return paymentRepository.findAll();
    }

    public List<Payment> getByOrder(Long orderId) {
        return paymentRepository.findByOrderId(orderId);
    }

    public List<Payment> getByUser(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    public Payment refund(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found: " + id));
        payment.setStatus("REFUNDED");
        return paymentRepository.save(payment);
    }

    private String maskCard(String cardNumber) {
        if (cardNumber == null || cardNumber.isBlank()) {
            return null;
        }
        String digits = cardNumber.replaceAll("[^0-9]", "");
        if (digits.length() < 4) {
            return "****";
        }
        return "**** **** **** " + digits.substring(digits.length() - 4);
    }
}
