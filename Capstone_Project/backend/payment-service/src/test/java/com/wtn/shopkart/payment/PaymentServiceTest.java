package com.wtn.shopkart.payment;

import com.wtn.shopkart.payment.dto.PaymentDtos.PaymentRequest;
import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import com.wtn.shopkart.payment.service.PaymentService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PaymentServiceTest {

    @Test
    void cardEndingIn0000FailsAndOtherCardsSucceed() {
        PaymentRepository repository = mock(PaymentRepository.class);
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));
        PaymentService service = new PaymentService(repository);

        Payment declined = service.pay(new PaymentRequest(1L, 2L, 999, "CARD", null, "4111 1111 1111 0000"));
        assertEquals("FAILED", declined.getStatus());

        Payment ok = service.pay(new PaymentRequest(1L, 2L, 999, "CARD", null, "4111 1111 1111 1234"));
        assertEquals("SUCCESS", ok.getStatus());
        assertEquals("**** **** **** 1234", ok.getCardNumber());
    }
}
