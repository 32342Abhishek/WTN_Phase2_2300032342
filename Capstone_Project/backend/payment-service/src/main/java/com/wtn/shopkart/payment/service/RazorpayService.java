package com.wtn.shopkart.payment.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.shopkart.payment.dto.PaymentDtos.GatewayConfigResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayOrderRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayOrderResponse;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayVerifyRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.exception.PaymentGatewayException;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Razorpay (test mode) gateway via its REST API - no SDK dependency.
 * Keys come only from RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET environment
 * variables. The key id is public and returned to the frontend for
 * Checkout; the secret is used server-side only (order creation + HMAC
 * signature verification) and is never returned or logged.
 */
@Service
public class RazorpayService {

    private static final Logger log = LoggerFactory.getLogger(RazorpayService.class);
    private static final String ORDERS_URL = "https://api.razorpay.com/v1/orders";

    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final String keyId;
    private final String keySecret;

    public RazorpayService(PaymentRepository paymentRepository,
                           NotificationService notificationService,
                           RestTemplate restTemplate,
                           ObjectMapper objectMapper,
                           @Value("${app.razorpay.key-id:${RAZORPAY_KEY_ID:}}") String keyId,
                           @Value("${app.razorpay.key-secret:${RAZORPAY_KEY_SECRET:}}") String keySecret) {
        this.paymentRepository = paymentRepository;
        this.notificationService = notificationService;
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
        this.keyId = trim(keyId);
        this.keySecret = trim(keySecret);
    }

    public boolean isEnabled() {
        return isSet(keyId) && isSet(keySecret);
    }

    public GatewayConfigResponse config() {
        if (!isEnabled()) {
            return new GatewayConfigResponse(false, null, "disabled");
        }
        return new GatewayConfigResponse(true, keyId, "test");
    }

    public RazorpayOrderResponse createOrder(RazorpayOrderRequest request) {
        requireConfigured();
        long amountPaise = Math.round(request.amount() * 100);
        if (amountPaise <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        String receipt = isSet(request.receipt()) ? request.receipt().trim()
                : "shopkart_" + (request.userId() == null ? "guest" : request.userId())
                        + "_" + System.currentTimeMillis();
        if (receipt.length() > 40) {
            receipt = receipt.substring(0, 40);
        }
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("amount", amountPaise);
        payload.put("currency", "INR");
        payload.put("receipt", receipt);
        payload.put("payment_capture", 1);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBasicAuth(keyId, keySecret);
        ResponseEntity<String> response;
        try {
            response = restTemplate.postForEntity(ORDERS_URL,
                    new HttpEntity<>(payload, headers), String.class);
        } catch (HttpStatusCodeException ex) {
            log.warn("Razorpay order creation rejected: HTTP {}", ex.getStatusCode().value());
            throw new PaymentGatewayException(HttpStatus.BAD_GATEWAY,
                    "Razorpay rejected the order request (HTTP " + ex.getStatusCode().value()
                            + "). Check RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are the test-mode "
                            + "keys from your Razorpay dashboard, then restart payment-service.");
        } catch (RestClientException ex) {
            log.warn("Razorpay order creation failed: {}", ex.getMessage());
            throw new PaymentGatewayException(HttpStatus.BAD_GATEWAY,
                    "Could not reach Razorpay to create the order. Check your internet "
                            + "connection and try again.");
        }
        try {
            JsonNode body = objectMapper.readTree(response.getBody() == null ? "{}" : response.getBody());
            String razorpayOrderId = body.path("id").asText("");
            if (razorpayOrderId.isBlank()) {
                throw new PaymentGatewayException(HttpStatus.BAD_GATEWAY,
                        "Razorpay did not return an order id. Please try again.");
            }
            long returnedPaise = body.path("amount").asLong(amountPaise);
            String currency = body.path("currency").asText("INR");
            return new RazorpayOrderResponse(razorpayOrderId, returnedPaise, currency, keyId);
        } catch (PaymentGatewayException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new PaymentGatewayException(HttpStatus.BAD_GATEWAY,
                    "Could not read the Razorpay order response. Please try again.");
        }
    }

    /**
     * Verifies the Checkout signature: HMAC-SHA256 of
     * razorpayOrderId + "|" + razorpayPaymentId with the key secret,
     * compared in constant time. Only a valid signature records a payment.
     */
    public Payment verifyAndRecord(RazorpayVerifyRequest request) {
        requireConfigured();
        String expected = hmacSha256Hex(
                request.razorpayOrderId() + "|" + request.razorpayPaymentId(), keySecret);
        boolean valid = MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                request.razorpaySignature().trim().toLowerCase(Locale.ROOT)
                        .getBytes(StandardCharsets.UTF_8));
        if (!valid) {
            log.warn("Razorpay signature verification failed for order {} payment {}",
                    request.razorpayOrderId(), request.razorpayPaymentId());
            throw new IllegalArgumentException(
                    "Razorpay payment verification failed (invalid signature). "
                            + "No payment was recorded.");
        }
        // Idempotent: a retried verify for the same Razorpay payment returns
        // the already-recorded row instead of creating a duplicate.
        Payment existing = paymentRepository
                .findFirstByTransactionId(request.razorpayPaymentId()).orElse(null);
        if (existing != null) {
            return existing;
        }
        Payment payment = new Payment();
        payment.setOrderId(request.orderId());
        payment.setUserId(request.userId());
        payment.setAmount(request.amount());
        payment.setMethod(isSet(request.method())
                ? request.method().trim().toUpperCase(Locale.ROOT) : "RAZORPAY");
        payment.setStatus("SUCCESS");
        payment.setTransactionId(request.razorpayPaymentId());
        payment.setRazorpayOrderId(request.razorpayOrderId());
        payment.setCustomerEmail(request.customerEmail());
        Payment saved = paymentRepository.save(payment);
        notificationService.sendPaymentSuccess(request.customerEmail(), saved.getOrderId(),
                saved.getAmount(), saved.getMethod(), saved.getTransactionId());
        return saved;
    }

    static String hmacSha256Hex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new PaymentGatewayException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not verify the Razorpay signature.");
        }
    }

    private void requireConfigured() {
        if (!isEnabled()) {
            throw new PaymentGatewayException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Razorpay not configured: set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET "
                            + "(test-mode keys) as environment variables on this machine and "
                            + "restart payment-service. See documentation/payment-setup.md.");
        }
    }

    private static boolean isSet(String value) {
        return value != null && !value.isBlank();
    }

    private static String trim(String value) {
        return value == null ? "" : value.trim();
    }
}
