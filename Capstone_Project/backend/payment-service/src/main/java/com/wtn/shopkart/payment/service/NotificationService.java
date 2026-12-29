package com.wtn.shopkart.payment.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Payment-success email. Async and best-effort: only sent when
 * MAIL_USERNAME + MAIL_PASSWORD are set, and any failure is only logged -
 * it never breaks or delays the payment flow.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailUsername;
    private final String mailPassword;
    private final String mailFrom;

    public NotificationService(ObjectProvider<JavaMailSender> mailSenderProvider,
                               @Value("${spring.mail.username:}") String mailUsername,
                               @Value("${spring.mail.password:}") String mailPassword,
                               @Value("${app.mail.from:${MAIL_FROM:}}") String mailFrom) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailUsername = trim(mailUsername);
        this.mailPassword = trim(mailPassword);
        this.mailFrom = isSet(mailFrom) ? mailFrom.trim() : this.mailUsername;
    }

    @Async
    public void sendPaymentSuccess(String customerEmail, Long orderId, double amount,
                                   String method, String transactionId) {
        if (!isSet(customerEmail)) {
            return;
        }
        if (!isSet(mailUsername) || !isSet(mailPassword)) {
            log.info("Payment-success email skipped for order {} (MAIL_USERNAME/MAIL_PASSWORD not set)",
                    orderId);
            return;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("Payment-success email skipped for order {} (no mail sender)", orderId);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, StandardCharsets.UTF_8.name());
            if (isSet(mailFrom)) {
                helper.setFrom(mailFrom, "ShopKart");
            }
            helper.setTo(customerEmail.trim());
            helper.setSubject("Payment successful - ShopKart order #" + orderId);
            helper.setText(plainText(orderId, amount, method, transactionId),
                    html(orderId, amount, method, transactionId));
            mailSender.send(message);
            log.info("Payment-success email sent for order {}", orderId);
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.warn("Payment-success email for order {} failed: {}", orderId, ex.getMessage());
        }
    }

    private String plainText(Long orderId, double amount, String method, String transactionId) {
        return "Hello,\n\n"
                + "Your payment of Rs. " + formatAmount(amount) + " for ShopKart order #"
                + orderId + " was successful.\n"
                + "Payment method: " + safe(method) + "\n"
                + "Transaction ID: " + safe(transactionId) + "\n\n"
                + "Thank you for shopping with ShopKart.\n\nTeam ShopKart";
    }

    private String html(Long orderId, double amount, String method, String transactionId) {
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:520px;"
                + "margin:0 auto;padding:24px;color:#212121\">"
                + "<div style=\"background:#0b6e4f;color:#ffffff;padding:16px 20px;"
                + "border-radius:8px 8px 0 0;font-size:22px;font-weight:bold\">ShopKart"
                + "<span style=\"color:#ffb300\">.</span></div>"
                + "<div style=\"border:1px solid #e0e0e0;border-top:4px solid #ffb300;padding:20px;"
                + "border-radius:0 0 8px 8px\">"
                + "<h2 style=\"color:#0b6e4f;margin-top:0\">Payment successful</h2>"
                + "<p>Your payment for order <b>#" + orderId + "</b> was successful.</p>"
                + "<table style=\"width:100%;border-collapse:collapse\">"
                + row("Amount paid", "Rs. " + formatAmount(amount))
                + row("Payment method", escapeHtml(safe(method)))
                + row("Transaction ID", escapeHtml(safe(transactionId)))
                + "</table>"
                + "<p>Thank you for shopping with ShopKart.</p>"
                + "<p>Team ShopKart</p>"
                + "</div></div>";
    }

    private String row(String label, String value) {
        return "<tr><td style=\"padding:8px 0;color:#757575\">" + label + "</td>"
                + "<td style=\"padding:8px 0;text-align:right;font-weight:bold\">" + value
                + "</td></tr>";
    }

    private String formatAmount(double amount) {
        return String.format(Locale.ROOT, "%,.2f", amount);
    }

    private String safe(String value) {
        return isSet(value) ? value : "-";
    }

    private String escapeHtml(String text) {
        return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private static boolean isSet(String value) {
        return value != null && !value.isBlank();
    }

    private static String trim(String value) {
        return value == null ? "" : value.trim();
    }
}
