package com.wtn.shopkart.payment.repository;

import com.wtn.shopkart.payment.entity.PaymentOtp;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentOtpRepository extends JpaRepository<PaymentOtp, Long> {
}
