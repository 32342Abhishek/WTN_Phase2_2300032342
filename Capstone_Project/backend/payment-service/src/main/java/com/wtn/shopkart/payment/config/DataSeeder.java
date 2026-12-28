package com.wtn.shopkart.payment.config;

import com.wtn.shopkart.payment.entity.Payment;
import com.wtn.shopkart.payment.repository.PaymentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedPayment(PaymentRepository paymentRepository) {
        return args -> {
            if (paymentRepository.count() == 0) {
                Payment payment = new Payment();
                payment.setOrderId(1L);
                payment.setUserId(2L);
                payment.setAmount(2498);
                payment.setMethod("UPI");
                payment.setUpiId("customer@okbank");
                payment.setStatus("SUCCESS");
                payment.setTransactionId("TXN100001");
                payment.setCreatedAt(LocalDateTime.now().minusDays(2));
                paymentRepository.save(payment);
            }
        };
    }
}
