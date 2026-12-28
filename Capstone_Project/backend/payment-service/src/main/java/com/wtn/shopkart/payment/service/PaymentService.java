package com.wtn.shopkart.payment.service;

import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.exception.ResourceNotFoundException;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public Payment pay(PaymentRequest request) {
        Payment payment = new Payment();
        payment.setOrderId(request.orderId());
        payment.setUserId(request.userId());
        payment.setAmount(request.amount());
        payment.setMethod(request.method() == null ? "UPI" : request.method());
        payment.setUpiId(request.upiId());
        payment.setCardNumber(maskCard(request.cardNumber()));
        payment.setTransactionId("TXN" + System.currentTimeMillis()
                + ThreadLocalRandom.current().nextInt(100, 1000));
        // Demo rule: a card ending in 0000 is declined, everything else succeeds.
        boolean declined = request.cardNumber() != null
                && request.cardNumber().replaceAll("[^0-9]", "").endsWith("0000");
        payment.setStatus(declined ? "FAILED" : "SUCCESS");
        return paymentRepository.save(payment);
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
