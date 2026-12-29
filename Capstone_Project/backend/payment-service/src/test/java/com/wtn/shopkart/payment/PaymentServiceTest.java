package com.wtn.shopkart.payment;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentRequest;
import com.wtn.shopkart.payment.dto.PaymentDtos.RazorpayVerifyRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.entity.PaymentOtp;
import com.wtn.shopkart.payment.exception.PaymentGatewayException;
import com.wtn.shopkart.payment.repository.PaymentOtpRepository;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import com.wtn.shopkart.payment.service.NotificationService;
import com.wtn.shopkart.payment.service.PaymentOtpDeliveryService;
import com.wtn.shopkart.payment.service.PaymentOtpService;
import com.wtn.shopkart.payment.service.PaymentService;
import com.wtn.shopkart.payment.service.RazorpayService;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PaymentServiceTest {

    @Test
    void cardEndingIn0000FailsAndOtherCardsSucceed() {
        PaymentRepository repository = mock(PaymentRepository.class);
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        PaymentService service = new PaymentService(repository,
                mock(PaymentOtpService.class), mock(NotificationService.class));

        Payment declined = service.pay(new PaymentRequest(
                1L, 2L, 999, "CARD", null, "4111 1111 1111 0000", null, null));
        assertEquals("FAILED", declined.getStatus());

        Payment ok = service.pay(new PaymentRequest(
                1L, 2L, 999, "CARD", null, "4111 1111 1111 1234", null, null));
        assertEquals("SUCCESS", ok.getStatus());
        assertEquals("**** **** **** 1234", ok.getCardNumber());
    }

    @Test
    void verifiedPaymentOtpIsConsumedOnceAndAmountMustMatch() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        PaymentOtpRepository otpRepository = mock(PaymentOtpRepository.class);
        PaymentOtpService otpService = new PaymentOtpService(
                otpRepository, mock(PaymentOtpDeliveryService.class), encoder);

        PaymentOtp otp = new PaymentOtp();
        otp.setId(7L);
        otp.setUserId(2L);
        otp.setAmount(999);
        otp.setOtpHash(encoder.encode("123456"));
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        otp.setVerified(true);
        when(otpRepository.findById(7L)).thenReturn(Optional.of(otp));
        when(otpRepository.save(any(PaymentOtp.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertThrows(IllegalArgumentException.class,
                () -> otpService.consumeVerifiedOtp(7L, 2L, 500));
        otpService.consumeVerifiedOtp(7L, 2L, 999);
        assertTrue(otp.isUsed());
        assertThrows(IllegalArgumentException.class,
                () -> otpService.consumeVerifiedOtp(7L, 2L, 999));
    }

    @Test
    void razorpaySignatureVerificationAcceptsValidAndRejectsInvalid() throws Exception {
        PaymentRepository repository = mock(PaymentRepository.class);
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(repository.findFirstByTransactionId(any())).thenReturn(Optional.empty());
        RazorpayService razorpay = new RazorpayService(repository,
                mock(NotificationService.class), new RestTemplate(), new ObjectMapper(),
                "rzp_test_example", "test-secret");

        String signature = hmac("order_123|pay_456", "test-secret");
        Payment payment = razorpay.verifyAndRecord(new RazorpayVerifyRequest(
                1L, 2L, 999, "UPI", "order_123", "pay_456", signature, null));
        assertEquals("SUCCESS", payment.getStatus());
        assertEquals("pay_456", payment.getTransactionId());
        assertEquals("order_123", payment.getRazorpayOrderId());

        assertThrows(IllegalArgumentException.class, () -> razorpay.verifyAndRecord(
                new RazorpayVerifyRequest(1L, 2L, 999, "UPI",
                        "order_123", "pay_789", "00".repeat(32), null)));
    }

    @Test
    void razorpayDisabledWithoutKeys() {
        RazorpayService razorpay = new RazorpayService(mock(PaymentRepository.class),
                mock(NotificationService.class), new RestTemplate(), new ObjectMapper(), "", "");
        assertEquals(false, razorpay.config().razorpayEnabled());
        assertEquals("disabled", razorpay.config().mode());
        PaymentGatewayException ex = assertThrows(PaymentGatewayException.class,
                () -> razorpay.verifyAndRecord(new RazorpayVerifyRequest(
                        1L, 2L, 999, "UPI", "order_1", "pay_1", "abc", null)));
        assertEquals(503, ex.getStatus().value());
    }

    private String hmac(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
    }
}
