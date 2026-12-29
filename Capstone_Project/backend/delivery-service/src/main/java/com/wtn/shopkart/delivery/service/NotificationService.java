package com.wtn.shopkart.delivery.service;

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
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Delivery stage-update email. Async and best-effort: only sent when the
 * shipment has a customerEmail and MAIL_USERNAME + MAIL_PASSWORD are set,
 * and any failure is only logged - it never breaks the delivery flow.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);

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
    public void sendDeliveryUpdate(String customerEmail, Long orderId, String status,
                                   String note, String location, LocalDate estimatedDelivery) {
        if (!isSet(customerEmail)) {
            return;
        }
        if (!isSet(mailUsername) || !isSet(mailPassword)) {
            log.info("Delivery-update email skipped for order {} (MAIL_USERNAME/MAIL_PASSWORD not set)",
                    orderId);
            return;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("Delivery-update email skipped for order {} (no mail sender)", orderId);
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
            helper.setSubject("Delivery update - ShopKart order #" + orderId + ": "
                    + prettyStatus(status));
            helper.setText(plainText(orderId, status, note, location, estimatedDelivery),
                    html(orderId, status, note, location, estimatedDelivery));
            mailSender.send(message);
            log.info("Delivery-update email sent for order {} status {}", orderId, status);
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.warn("Delivery-update email for order {} failed: {}", orderId, ex.getMessage());
        }
    }

    private String plainText(Long orderId, String status, String note, String location,
                             LocalDate estimatedDelivery) {
        StringBuilder text = new StringBuilder();
        text.append("Hello,\n\n");
        text.append("Your ShopKart order #").append(orderId).append(" is now: ")
                .append(prettyStatus(status)).append(".\n");
        if (isSet(note)) {
            text.append(note).append("\n");
        }
        if (isSet(location)) {
            text.append("Current location: ").append(location).append("\n");
        }
        if (estimatedDelivery != null && !"DELIVERED".equals(status)) {
            text.append("Estimated delivery: ")
                    .append(estimatedDelivery.format(DATE_FORMAT)).append("\n");
        }
        text.append("\nYou can track your delivery from My Orders on ShopKart.\n\nTeam ShopKart");
        return text.toString();
    }

    private String html(Long orderId, String status, String note, String location,
                        LocalDate estimatedDelivery) {
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:520px;"
                + "margin:0 auto;padding:24px;color:#212121\">"
                + "<div style=\"background:#0b6e4f;color:#ffffff;padding:16px 20px;"
                + "border-radius:8px 8px 0 0;font-size:22px;font-weight:bold\">ShopKart"
                + "<span style=\"color:#ffb300\">.</span></div>"
                + "<div style=\"border:1px solid #e0e0e0;border-top:4px solid #ffb300;padding:20px;"
                + "border-radius:0 0 8px 8px\">"
                + "<h2 style=\"color:#0b6e4f;margin-top:0\">Delivery update</h2>"
                + "<p>Your ShopKart order <b>#" + orderId + "</b> is now:</p>"
                + "<p style=\"font-size:20px;font-weight:bold;color:#0b6e4f\">"
                + escapeHtml(prettyStatus(status)) + "</p>"
                + (isSet(note) ? "<p>" + escapeHtml(note) + "</p>" : "")
                + (isSet(location)
                        ? "<p>Current location: <b>" + escapeHtml(location) + "</b></p>" : "")
                + (estimatedDelivery != null && !"DELIVERED".equals(status)
                        ? "<p>Estimated delivery: <b>" + estimatedDelivery.format(DATE_FORMAT)
                                + "</b></p>" : "")
                + "<p>You can track your delivery from My Orders on ShopKart.</p>"
                + "<p>Team ShopKart</p>"
                + "</div></div>";
    }

    private String prettyStatus(String status) {
        if (!isSet(status)) {
            return "Updated";
        }
        String lower = status.trim().toLowerCase(Locale.ROOT).replace('_', ' ');
        return Character.toUpperCase(lower.charAt(0)) + lower.substring(1);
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
