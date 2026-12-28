package com.wtn.shopkart.auth.service;

import com.wtn.shopkart.auth.entity.User;
import com.wtn.shopkart.auth.exception.OtpDeliveryException;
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

/**
 * Channel abstraction for OTP delivery.
 *
 * EMAIL: real SMTP via Spring Mail when MAIL_USERNAME + MAIL_PASSWORD are
 * set (MAIL_HOST defaults to smtp.gmail.com, MAIL_PORT 587). For Gmail use
 * a 16-character App Password, not the account password.
 *
 * PHONE: real SMS when MSG91 (MSG91_AUTH_KEY + MSG91_TEMPLATE_ID, optional
 * MSG91_SENDER_ID) or Twilio (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN +
 * TWILIO_FROM_NUMBER) is configured. MSG91 wins if both are complete.
 * The MSG91 template must contain the ##OTP## variable.
 *
 * If the chosen channel has NO provider configured, nothing is sent and the
 * result is otpMode="demo" with demoOtp set (demo only). If a provider is
 * configured (even partly) but sending fails, OtpDeliveryException (502)
 * is thrown - the API never pretends an OTP was sent.
 */
@Service
public class OtpDeliveryService {

    private static final Logger log = LoggerFactory.getLogger(OtpDeliveryService.class);

    public enum Channel { EMAIL, PHONE }

    /** demoOtp is non-null ONLY in demo mode. provider names the real sender. */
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

    public OtpDeliveryService(ObjectProvider<JavaMailSender> mailSenderProvider,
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

    /**
     * Sends (or, in demo mode, only logs) the OTP.
     * destination is the email address for EMAIL, or +91XXXXXXXXXX for PHONE.
     */
    public Result send(User user, Channel channel, String destination, String otp, String purpose) {
        if (channel == Channel.EMAIL) {
            return sendEmail(user, destination, otp, purpose);
        }
        return sendSms(user, destination, otp, purpose);
    }

    // ------------------------------------------------------------------ email

    private Result sendEmail(User user, String email, String otp, String purpose) {
        String masked = maskEmail(email);
        boolean usernameSet = isSet(mailUsername);
        boolean passwordSet = isSet(mailPassword);
        if (!usernameSet && !passwordSet) {
            logDemoOtp(masked, purpose, otp, "no SMTP configured (MAIL_USERNAME/MAIL_PASSWORD empty)");
            return new Result("demo", "EMAIL", masked, otp, null);
        }
        if (!usernameSet || !passwordSet) {
            throw new OtpDeliveryException(
                    "Email OTP is only partly configured: set BOTH MAIL_USERNAME and "
                            + "MAIL_PASSWORD (for Gmail, MAIL_PASSWORD must be an App Password), "
                            + "then restart auth-service. Or unset both to use demo mode.");
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            throw new OtpDeliveryException(
                    "Email OTP is configured but no mail sender is available. "
                            + "Check MAIL_HOST/MAIL_PORT and restart auth-service.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    message, true, StandardCharsets.UTF_8.name());
            if (isSet(mailFrom)) {
                helper.setFrom(mailFrom, "ShopKart");
            }
            helper.setTo(email);
            helper.setSubject("Your ShopKart verification code");
            helper.setText(plainTextBody(user, otp), htmlBody(user, otp));
            mailSender.send(message);
        } catch (MessagingException | MailException | java.io.UnsupportedEncodingException ex) {
            log.warn("OTP email to {} failed: {}", masked, ex.getMessage());
            throw new OtpDeliveryException(
                    "Could not send the OTP email via " + mailHost + ". Check MAIL_HOST, "
                            + "MAIL_PORT, MAIL_USERNAME and MAIL_PASSWORD (Gmail needs an "
                            + "App Password, not your normal password), then restart "
                            + "auth-service and use Resend OTP. Mail error: " + ex.getMessage());
        }
        log.info("OTP email sent to {} for purpose {}", masked, purpose);
        return new Result("real", "EMAIL", masked, null, "SMTP");
    }

    private String plainTextBody(User user, String otp) {
        return "Hello " + displayName(user) + ",\n\n"
                + "Your ShopKart verification code is: " + otp + "\n"
                + "It is valid for 5 minutes.\n\n"
                + "Do not share this code with anyone. ShopKart will never ask for it.\n"
                + "If you did not request this, please ignore this email.\n\n"
                + "Team ShopKart";
    }

    private String htmlBody(User user, String otp) {
        return "<div style=\"font-family:Arial,Helvetica,sans-serif;max-width:480px;"
                + "margin:0 auto;padding:24px;color:#212121\">"
                + "<div style=\"background:#2874f0;color:#ffffff;padding:16px 20px;"
                + "border-radius:8px 8px 0 0;font-size:22px;font-weight:bold\">ShopKart</div>"
                + "<div style=\"border:1px solid #e0e0e0;border-top:none;padding:20px;"
                + "border-radius:0 0 8px 8px\">"
                + "<p>Hello " + escapeHtml(displayName(user)) + ",</p>"
                + "<p>Your ShopKart verification code is:</p>"
                + "<p style=\"font-size:36px;font-weight:bold;letter-spacing:8px;"
                + "text-align:center;color:#2874f0;margin:16px 0\">" + otp + "</p>"
                + "<p>It is valid for <b>5 minutes</b>.</p>"
                + "<p style=\"color:#b71c1c\"><b>Do not share this code with anyone.</b> "
                + "ShopKart will never ask for it.</p>"
                + "<p style=\"color:#757575\">If you did not request this, please ignore "
                + "this email.</p>"
                + "<p>Team ShopKart</p>"
                + "</div></div>";
    }

    // -------------------------------------------------------------------- sms

    private Result sendSms(User user, String phone, String otp, String purpose) {
        String masked = maskPhone(phone);
        boolean msg91Complete = isSet(msg91AuthKey) && isSet(msg91TemplateId);
        boolean twilioComplete = isSet(twilioAccountSid) && isSet(twilioAuthToken)
                && isSet(twilioFromNumber);
        boolean anySmsConfig = isSet(msg91AuthKey) || isSet(msg91TemplateId) || isSet(msg91SenderId)
                || isSet(twilioAccountSid) || isSet(twilioAuthToken) || isSet(twilioFromNumber);

        if (!msg91Complete && !twilioComplete) {
            if (!anySmsConfig) {
                logDemoOtp(masked, purpose, otp,
                        "no SMS provider configured (MSG91_*/TWILIO_* empty)");
                return new Result("demo", "PHONE", masked, otp, null);
            }
            throw new OtpDeliveryException(
                    "SMS OTP is only partly configured: set MSG91_AUTH_KEY + "
                            + "MSG91_TEMPLATE_ID, or TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + "
                            + "TWILIO_FROM_NUMBER, then restart auth-service. "
                            + "Or unset all SMS variables to use demo mode.");
        }

        String provider = msg91Complete ? "MSG91" : "Twilio";
        try {
            if (msg91Complete) {
                sendViaMsg91(phone, otp);
            } else {
                sendViaTwilio(phone, otp);
            }
        } catch (OtpDeliveryException ex) {
            throw ex;
        } catch (RestClientException ex) {
            log.warn("OTP SMS via {} to {} failed: {}", provider, masked, ex.getMessage());
            throw new OtpDeliveryException(
                    "Could not send the OTP SMS via " + provider + ". Check the "
                            + provider + " credentials/template and account balance, then "
                            + "use Resend OTP. Provider error: " + ex.getMessage());
        }
        log.info("OTP SMS sent via {} to {} for purpose {}", provider, masked, purpose);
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
                || body.toLowerCase(java.util.Locale.ROOT).contains("\"type\":\"error\"")
                || body.toLowerCase(java.util.Locale.ROOT).contains("\"type\": \"error\"")) {
            throw new OtpDeliveryException(
                    "MSG91 rejected the OTP SMS (HTTP " + response.getStatusCode().value()
                            + "): " + body + " Check MSG91_AUTH_KEY, MSG91_TEMPLATE_ID "
                            + "(template must contain ##OTP##) and your MSG91 balance.");
        }
    }

    private void sendViaTwilio(String phone, String otp) {
        String url = "https://api.twilio.com/2010-04-01/Accounts/"
                + twilioAccountSid + "/Messages.json";
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("To", phone);
        form.add("From", twilioFromNumber);
        form.add("Body", "Your ShopKart verification code is " + otp
                + ". It is valid for 5 minutes. Do not share it with anyone.");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.setBasicAuth(twilioAccountSid, twilioAuthToken);
        ResponseEntity<String> response = restTemplate.exchange(
                url, HttpMethod.POST, new HttpEntity<>(form, headers), String.class);
        if (!response.getStatusCode().is2xxSuccessful()) {
            throw new OtpDeliveryException(
                    "Twilio rejected the OTP SMS (HTTP " + response.getStatusCode().value()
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

    private void logDemoOtp(String maskedDestination, String purpose, String otp, String reason) {
        log.warn("============================================================");
        log.warn("ShopKart DEMO OTP for {} (purpose {}): {}  [{}]",
                maskedDestination, purpose, otp, reason);
        log.warn("============================================================");
    }

    private String displayName(User user) {
        return user.getName() == null || user.getName().isBlank() ? "there" : user.getName();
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
