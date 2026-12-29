package com.wtn.shopkart.payment.service;

import com.wtn.shopkart.payment.exception.OtpDeliveryException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Payment-OTP delivery, same rules as auth-service OtpDeliveryService:
 *
 * EMAIL: real SMTP when MAIL_USERNAME + MAIL_PASSWORD are set (MAIL_HOST
 * defaults to smtp.gmail.com, MAIL_PORT 587; Gmail needs an App Password).
 * PHONE: real SMS when MSG91 (MSG91_AUTH_KEY + MSG91_TEMPLATE_ID, optional
 * MSG91_SENDER_ID) or Twilio (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN +
 * TWILIO_FROM_NUMBER) is configured. MSG91 wins if both are complete.
 *
 * No provider configured for the chosen channel -> otpMode="demo", demoOtp
 * set, nothing sent. Provider configured (even partly) but failing ->
 * OtpDeliveryException (502); never a silent demo fallback.
 */
@Service
public class PaymentOtpDeliveryService {

    private static final Logger log = LoggerFactory.getLogger(PaymentOtpDeliveryService.class);

    public enum Channel { EMAIL, PHONE }

    /** demoOtp is non-null ONLY in demo mode. */
    public record Result(String otpMode, String channel, String maskedDestination,
                         String demoOtp, String provider) {
    }

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final RestTemplate restTemplate;
    private final String mailHost;
    private final String mailUsername;
    private final String mailPassword;
    private final String mailFrom;
    private final String msg91AuthKey;
    private final String msg91TemplateId;
    private final String msg91SenderId;
    private final String twilioAccountSid;
    private final String twilioAuthToken;
    private final String twilioFromNumber;

    public PaymentOtpDeliveryService(ObjectProvider<JavaMailSender> mailSenderProvider,
                                     RestTemplate restTemplate,
                                     @Value("${spring.mail.host:smtp.gmail.com}") String mailHost,
                                     @Value("${spring.mail.username:}") String mailUsername,
                                     @Value("${spring.mail.password:}") String mailPassword,
                                     @Value("${app.mail.from:${MAIL_FROM:}}") String mailFrom,
                                     @Value("${app.otp.sms.msg91.auth-key:${MSG91_AUTH_KEY:}}") String msg91AuthKey,
                                     @Value("${app.otp.sms.msg91.template-id:${MSG91_TEMPLATE_ID:}}") String msg91TemplateId,
                                     @Value("${app.otp.sms.msg91.sender-id:${MSG91_SENDER_ID:}}") String msg91SenderId,
                                     @Value("${app.otp.sms.twilio.account-sid:${TWILIO_ACCOUNT_SID:}}") String twilioAccountSid,
                                     @Value("${app.otp.sms.twilio.auth-token:${TWILIO_AUTH_TOKEN:}}") String twilioAuthToken,
                                     @Value("${app.otp.sms.twilio.from-number:${TWILIO_FROM_NUMBER:}}") String twilioFromNumber) {
        this.mailSenderProvider = mailSenderProvider;
        this.restTemplate = restTemplate;
        this.mailHost = trim(mailHost);
        this.mailUsername = trim(mailUsername);
        this.mailPassword = mailPassword == null ? "" : mailPassword.trim();
        this.mailFrom = isSet(mailFrom) ? mailFrom.trim() : this.mailUsername;
        this.msg91AuthKey = trim(msg91AuthKey);
        this.msg91TemplateId = trim(msg91TemplateId);
        this.msg91SenderId = trim(msg91SenderId);
        this.twilioAccountSid = trim(twilioAccountSid);
        this.twilioAuthToken = trim(twilioAuthToken);
        this.twilioFromNumber = trim(twilioFromNumber);
    }

    public Result send(Channel channel, String destination, String otp, double amount, String method) {
        if (channel == Channel.EMAIL) {
            return sendEmail(destination, otp, amount, method);
        }
        return sendSms(destination, otp, amount, method);
    }

    // ------------------------------------------------------------------ email

    private Result sendEmail(String email, String otp, double amount, String method) {
        String masked = maskEmail(email);
        boolean usernameSet = isSet(mailUsername);
        boolean passwordSet = isSet(mailPassword);
        if (!usernameSet && !passwordSet) {
            logDemoOtp(masked, amount, otp, "no SMTP configured (MAIL_USERNAME/MAIL_PASSWORD empty)");
            return new Result("demo", "EMAIL", masked, otp, null);
        }
        if (!usernameSet || !passwordSet) {
            throw new OtpDeliveryException(
                    "Email payment OTP is only partly configured: set BOTH MAIL_USERNAME and "
                            + "MAIL_PASSWORD (for Gmail, MAIL_PASSWORD must be an App Password), "
                            + "then restart payment-service. Or unset both to use demo mode.");
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            throw new OtpDeliveryException(
                    "Email payment OTP is configured but no mail sender is available. "
                            + "Check MAIL_HOST/MAIL_PORT and restart payment-service.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, StandardCharsets.UTF_8.name());
            if (isSet(mailFrom)) {
                helper.setFrom(mailFrom, "ShopKart");
            }
            helper.setTo(email);
            helper.setSubject("ShopKart payment OTP - confirm your payment of Rs. " + formatAmount(amount));
            helper.setText(plainTextBody(otp, amount, method), htmlBody(otp, amount, method));
            mailSender.send(message);
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.warn("Payment OTP email to {} failed: {}", masked, ex.getMessage());
            throw new OtpDeliveryException(
                    "Could not send the payment OTP email via " + mailHost + ". Check MAIL_HOST, "
                            + "MAIL_PORT, MAIL_USERNAME and MAIL_PASSWORD (Gmail needs an "
                            + "App Password, not your normal password), then restart "
                            + "payment-service and request a new OTP. Mail error: " + ex.getMessage());
        }
        log.info("Payment OTP email sent to {} for amount {}", masked, amount);
        return new Result("real", "EMAIL", masked, null, "SMTP");
    }

    private String plainTextBody(String otp, double amount, String method) {
        return "Hello,\n\n"
                + "You are paying Rs. " + formatAmount(amount) + " on ShopKart"
                + (isSet(method) ? " by " + method : "") + ".\n"
                + "Your ShopKart payment OTP is: " + otp + "\n"
                + "It is valid for 5 minutes.\n\n"
                + "Do not share this code with anyone. ShopKart will never ask for it "
                + "on a call, chat or email.\n"
                + "If you did not make this payment, please ignore this email and "
                + "do not enter the code anywhere.\n\n"
                + "Team ShopKart";
    }

    private String htmlBody(String otp, double amount, String method) {
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:480px;"
                + "margin:0 auto;padding:24px;color:#212121\">"
                + "<div style=\"background:#0b6e4f;color:#ffffff;padding:16px 20px;"
                + "border-radius:8px 8px 0 0;font-size:22px;font-weight:bold\">ShopKart"
                + "<span style=\"color:#ffb300\">.</span></div>"
                + "<div style=\"border:1px solid #e0e0e0;border-top:4px solid #ffb300;padding:20px;"
                + "border-radius:0 0 8px 8px\">"
                + "<p>Hello,</p>"
                + "<p>You are paying <b>Rs. " + formatAmount(amount) + "</b> on ShopKart"
                + (isSet(method) ? " by <b>" + escapeHtml(method) + "</b>" : "") + ".</p>"
                + "<p>Your ShopKart payment OTP is:</p>"
                + "<p style=\"font-size:36px;font-weight:bold;letter-spacing:8px;"
                + "text-align:center;color:#0b6e4f;margin:16px 0\">" + otp + "</p>"
                + "<p>It is valid for <b>5 minutes</b>.</p>"
                + "<p style=\"color:#b71c1c\"><b>Do not share this code with anyone.</b> "
                + "ShopKart will never ask for it on a call, chat or email.</p>"
                + "<p style=\"color:#757575\">If you did not make this payment, please ignore "
                + "this email and do not enter the code anywhere.</p>"
                + "<p>Team ShopKart</p>"
                + "</div></div>";
    }

    // -------------------------------------------------------------------- sms

    private Result sendSms(String phone, String otp, double amount, String method) {
        String masked = maskPhone(phone);
        boolean msg91Complete = isSet(msg91AuthKey) && isSet(msg91TemplateId);
        boolean twilioComplete = isSet(twilioAccountSid) && isSet(twilioAuthToken)
                && isSet(twilioFromNumber);
        boolean anySmsConfig = isSet(msg91AuthKey) || isSet(msg91TemplateId) || isSet(msg91SenderId)
                || isSet(twilioAccountSid) || isSet(twilioAuthToken) || isSet(twilioFromNumber);

        if (!msg91Complete && !twilioComplete) {
            if (!anySmsConfig) {
                logDemoOtp(masked, amount, otp,
                        "no SMS provider configured (MSG91_*/TWILIO_* empty)");
                return new Result("demo", "PHONE", masked, otp, null);
            }
            throw new OtpDeliveryException(
                    "SMS payment OTP is only partly configured: set MSG91_AUTH_KEY + "
                            + "MSG91_TEMPLATE_ID, or TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + "
                            + "TWILIO_FROM_NUMBER, then restart payment-service. "
                            + "Or unset all SMS variables to use demo mode.");
        }

        String provider = msg91Complete ? "MSG91" : "Twilio";
        try {
            if (msg91Complete) {
                sendViaMsg91(phone, otp);
            } else {
                sendViaTwilio(phone, otp, amount);
            }
        } catch (OtpDeliveryException ex) {
            throw ex;
        } catch (RestClientException ex) {
            log.warn("Payment OTP SMS via {} to {} failed: {}", provider, masked, ex.getMessage());
            throw new OtpDeliveryException(
                    "Could not send the payment OTP SMS via " + provider + ". Check the "
                            + provider + " credentials/template and account balance, then "
                            + "request a new OTP. Provider error: " + ex.getMessage());
        }
        log.info("Payment OTP SMS sent via {} to {} for amount {}", provider, masked, amount);
        return new Result("real", "PHONE", masked, null, provider);
    }

    /**
     * MSG91 OTP API (v5). The DLT template identified by MSG91_TEMPLATE_ID
     * must contain the ##OTP## variable; we pass our own generated OTP so the
     * same code is verified against the hash stored in the database.
     */
    private void sendViaMsg91(String phone, String otp) {
        String mobile = phone.startsWith("+") ? phone.substring(1) : phone;
        UriComponentsBuilder builder = UriComponentsBuilder
                .fromUriString("https://control.msg91.com/api/v5/otp")
                .queryParam("template_id", msg91TemplateId)
                .queryParam("mobile", mobile)
                .queryParam("otp", otp)
                .queryParam("otp_expiry", 5);
        if (isSet(msg91SenderId)) {
            builder.queryParam("sender", msg91SenderId);
        }
        HttpHeaders headers = new HttpHeaders();
        headers.set("authkey", msg91AuthKey);
        headers.setAccept(java.util.List.of(MediaType.APPLICATION_JSON));
        ResponseEntity<String> response = restTemplate.exchange(
                builder.build(true).toUri(), HttpMethod.POST,
                new HttpEntity<>(headers), String.class);
        String body = response.getBody() == null ? "" : response.getBody();
        if (!response.getStatusCode().is2xxSuccessful()
                || body.toLowerCase(Locale.ROOT).contains("\"type\":\"error\"")
                || body.toLowerCase(Locale.ROOT).contains("\"type\": \"error\"")) {
            throw new OtpDeliveryException(
                    "MSG91 rejected the payment OTP SMS (HTTP " + response.getStatusCode().value()
                            + "): " + body + " Check MSG91_AUTH_KEY, MSG91_TEMPLATE_ID "
                            + "(template must contain ##OTP##) and your MSG91 balance.");
        }
    }

    private void sendViaTwilio(String phone, String otp, double amount) {
        String url = "https://api.twilio.com/2010-04-01/Accounts/"
                + twilioAccountSid + "/Messages.json";
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("To", phone);
        form.add("From", twilioFromNumber);
        form.add("Body", "Your ShopKart payment OTP is " + otp + " for a payment of Rs. "
                + formatAmount(amount) + ". It is valid for 5 minutes. Do not share it with anyone.");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.setBasicAuth(twilioAccountSid, twilioAuthToken);
        ResponseEntity<String> response = restTemplate.exchange(
                url, HttpMethod.POST, new HttpEntity<>(form, headers), String.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new OtpDeliveryException(
                    "Twilio rejected the payment OTP SMS (HTTP " + response.getStatusCode().value()
                            + "). Check TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and "
                            + "TWILIO_FROM_NUMBER.");
        }
    }

    // ---------------------------------------------------------------- helpers

    public static String maskEmail(String email) {
        if (email == null) {
            return "";
        }
        int at = email.indexOf('@');
        if (at <= 0) {
            return "***";
        }
        String local = email.substring(0, at);
        String shown = local.length() <= 2 ? local.substring(0, 1) : local.substring(0, 2);
        return shown + "***" + email.substring(at);
    }

    public static String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) {
            return "+91******";
        }
        return "+91******" + phone.substring(phone.length() - 4);
    }

    static String formatAmount(double amount) {
        return String.format(Locale.ROOT, "%,.2f", amount);
    }

    private void logDemoOtp(String maskedDestination, double amount, String otp, String reason) {
        log.warn("============================================================");
        log.warn("ShopKart DEMO PAYMENT OTP for {} (amount Rs. {}): {}  [{}]",
                maskedDestination, formatAmount(amount), otp, reason);
        log.warn("============================================================");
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
