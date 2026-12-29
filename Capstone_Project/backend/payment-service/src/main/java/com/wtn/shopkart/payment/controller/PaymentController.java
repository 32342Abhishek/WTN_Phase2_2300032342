package com.wtn.shopkart.payment.controller;

import com.wtn.shopkart.payment.dto.PaymentDtos.GatewayConfigResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpVerifyRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentOtpVerifyResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayOrderRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayOrderResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayVerifyRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.service.PaymentOtpService;
import com.wtn.shopkart.payment.service.PaymentService;
import com.wtn.shopkart.payment.service.RazorpayService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final PaymentOtpService paymentOtpService;
    private final RazorpayService razorpayService;

    public PaymentController(PaymentService paymentService,
                             PaymentOtpService paymentOtpService,
                             RazorpayService razorpayService) {
        this.paymentService = paymentService;
        this.paymentOtpService = paymentOtpService;
        this.razorpayService = razorpayService;
    }

    @PostMapping
    public ResponseEntity<Payment> pay(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.pay(request));
    }

    // ---------------------------------------------------------- payment OTP

    @PostMapping("/otp/request")
    public PaymentOtpResponse requestOtp(@Valid @RequestBody PaymentOtpRequest request) {
        return paymentOtpService.requestOtp(request);
    }

    @PostMapping("/otp/verify")
    public PaymentOtpVerifyResponse verifyOtp(@Valid @RequestBody PaymentOtpVerifyRequest request) {
        return paymentOtpService.verifyOtp(request);
    }

    // ------------------------------------------------------------- Razorpay

    @GetMapping("/gateway/config")
    public GatewayConfigResponse gatewayConfig() {
        return razorpayService.config();
    }

    @PostMapping("/razorpay/order")
    public RazorpayOrderResponse razorpayOrder(@Valid @RequestBody RazorpayOrderRequest request) {
        return razorpayService.createOrder(request);
    }

    @PostMapping("/razorpay/verify")
    public ResponseEntity<Payment> razorpayVerify(@Valid @RequestBody RazorpayVerifyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(razorpayService.verifyAndRecord(request));
    }

    // ----------------------------------------------------------------- read

    @GetMapping
    public List<Payment> payments() {
        return paymentService.getAll();
    }

    @GetMapping("/order/{orderId}")
    public List<Payment> byOrder(@PathVariable Long orderId) {
        return paymentService.getByOrder(orderId);
    }

    @GetMapping("/user/{userId}")
    public List<Payment> byUser(@PathVariable Long userId) {
        return paymentService.getByUser(userId);
    }

    @PostMapping("/{id}/refund")
    public Payment refund(@PathVariable Long id) {
        return paymentService.refund(id);
    }
}
