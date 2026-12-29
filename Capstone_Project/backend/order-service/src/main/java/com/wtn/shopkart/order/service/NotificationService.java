package com.wtn.shopkart.order.service;

import com.wtn.shopkart.order.entity.Order;
import com.wtn.shopkart.order.entity.OrderItem;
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
 * Order-placed invoice email. Async and best-effort: only sent when
 * MAIL_USERNAME + MAIL_PASSWORD are set, and any failure is only logged -
 * it never breaks or delays placing the order.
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
    public void sendOrderPlaced(Order order) {
        String customerEmail = isSet(order.getCustomerEmail())
                ? order.getCustomerEmail() : order.getEmail();
        if (!isSet(customerEmail)) {
            return;
        }
        if (!isSet(mailUsername) || !isSet(mailPassword)) {
            log.info("Order-placed email skipped for order {} (MAIL_USERNAME/MAIL_PASSWORD not set)",
                    order.getId());
            return;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("Order-placed email skipped for order {} (no mail sender)", order.getId());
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
            helper.setSubject("Order confirmed - ShopKart order "
                    + safe(order.getOrderNumber(), "#" + order.getId()));
            helper.setText(plainText(order), html(order));
            mailSender.send(message);
            log.info("Order-placed email sent for order {}", order.getId());
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.warn("Order-placed email for order {} failed: {}", order.getId(), ex.getMessage());
        }
    }

    private LocalDate estimatedDelivery(Order order) {
        LocalDate placed = order.getCreatedAt() == null
                ? LocalDate.now() : order.getCreatedAt().toLocalDate();
        return placed.plusDays(4);
    }

    private String plainText(Order order) {
        StringBuilder text = new StringBuilder();
        text.append("Hello ").append(safe(order.getCustomerName(), "there")).append(",\n\n");
        text.append("Thank you for shopping with ShopKart. Your order ")
                .append(safe(order.getOrderNumber(), "#" + order.getId()))
                .append(" has been placed successfully.\n\n");
        text.append("Invoice summary:\n");
        for (OrderItem item : order.getItems()) {
            text.append("- ").append(safe(item.getProductName(), "Product"))
                    .append(" x ").append(item.getQuantity())
                    .append(" = Rs. ").append(formatAmount(item.getPrice() * item.getQuantity()))
                    .append("\n");
        }
        text.append("Total: Rs. ").append(formatAmount(order.getTotalAmount())).append("\n");
        if (isSet(order.getPaymentMethod())) {
            text.append("Payment method: ").append(order.getPaymentMethod()).append("\n");
        }
        text.append("Estimated delivery: ")
                .append(estimatedDelivery(order).format(DATE_FORMAT)).append("\n");
        if (isSet(order.getAddress())) {
            text.append("Delivery address: ").append(order.getAddress());
            if (isSet(order.getCity())) {
                text.append(", ").append(order.getCity());
            }
            if (isSet(order.getPincode())) {
                text.append(" - ").append(order.getPincode());
            }
            text.append("\n");
        }
        text.append("\nYou can track your delivery from My Orders on ShopKart.\n\nTeam ShopKart");
        return text.toString();
    }

    private String html(Order order) {
        StringBuilder rows = new StringBuilder();
        for (OrderItem item : order.getItems()) {
            rows.append("<tr>")
                    .append("<td style=\"padding:8px 0;border-bottom:1px solid #eeeeee\">")
                    .append(escapeHtml(safe(item.getProductName(), "Product")))
                    .append(" <span style=\"color:#757575\">x ").append(item.getQuantity())
                    .append("</span></td>")
                    .append("<td style=\"padding:8px 0;border-bottom:1px solid #eeeeee;"
                            + "text-align:right\">Rs. ")
                    .append(formatAmount(item.getPrice() * item.getQuantity()))
                    .append("</td></tr>");
        }
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:560px;"
                + "margin:0 auto;padding:24px;color:#212121\">"
                + "<div style=\"background:#0b6e4f;color:#ffffff;padding:16px 20px;"
                + "border-radius:8px 8px 0 0;font-size:22px;font-weight:bold\">ShopKart"
                + "<span style=\"color:#ffb300\">.</span></div>"
                + "<div style=\"border:1px solid #e0e0e0;border-top:4px solid #ffb300;padding:20px;"
                + "border-radius:0 0 8px 8px\">"
                + "<h2 style=\"color:#0b6e4f;margin-top:0\">Order confirmed</h2>"
                + "<p>Hello " + escapeHtml(safe(order.getCustomerName(), "there")) + ",</p>"
                + "<p>Thank you for shopping with ShopKart. Your order <b>"
                + escapeHtml(safe(order.getOrderNumber(), "#" + order.getId()))
                + "</b> has been placed successfully.</p>"
                + "<h3 style=\"margin-bottom:4px\">Invoice summary</h3>"
                + "<table style=\"width:100%;border-collapse:collapse\">" + rows
                + "<tr><td style=\"padding:10px 0;font-weight:bold\">Total</td>"
                + "<td style=\"padding:10px 0;text-align:right;font-weight:bold;color:#0b6e4f\">"
                + "Rs. " + formatAmount(order.getTotalAmount()) + "</td></tr></table>"
                + (isSet(order.getPaymentMethod())
                        ? "<p>Payment method: <b>" + escapeHtml(order.getPaymentMethod()) + "</b></p>"
                        : "")
                + "<p>Estimated delivery: <b>" + estimatedDelivery(order).format(DATE_FORMAT)
                + "</b></p>"
                + (isSet(order.getAddress())
                        ? "<p>Delivery address: " + escapeHtml(order.getAddress())
                                + (isSet(order.getCity()) ? ", " + escapeHtml(order.getCity()) : "")
                                + (isSet(order.getPincode()) ? " - " + escapeHtml(order.getPincode()) : "")
                                + "</p>"
                        : "")
                + "<p>You can track your delivery from My Orders on ShopKart.</p>"
                + "<p>Team ShopKart</p>"
                + "</div></div>";
    }

    private String formatAmount(double amount) {
        return String.format(Locale.ROOT, "%,.2f", amount);
    }

    private String safe(String value, String fallback) {
        return isSet(value) ? value : fallback;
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
