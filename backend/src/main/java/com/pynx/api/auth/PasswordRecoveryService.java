package com.pynx.api.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PasswordRecoveryService {
    private static final Logger log = LoggerFactory.getLogger(PasswordRecoveryService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int TOKEN_MINUTES = 30;
    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectProvider<JavaMailSender> mailSenders;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();
    private final String smtpHost;
    private final String mailFrom;
    private final String appPublicUrl;

    public PasswordRecoveryService(NamedParameterJdbcTemplate jdbc, ObjectProvider<JavaMailSender> mailSenders,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${pynx.mail.from:}") String mailFrom,
            @Value("${pynx.app-public-url:http://localhost:3000}") String appPublicUrl) {
        this.jdbc = jdbc;
        this.mailSenders = mailSenders;
        this.smtpHost = smtpHost.trim();
        this.mailFrom = mailFrom.trim();
        this.appPublicUrl = appPublicUrl.replaceAll("/+$", "");
    }

    @Transactional
    public Map<String, String> requestReset(String email) {
        if (smtpHost.isBlank() || mailFrom.isBlank() || mailSenders.getIfAvailable() == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Password recovery email is not configured yet.");
        }
        String normalized = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        if (normalized.isBlank()) return genericResponse();
        jdbc.update("DELETE FROM \"PasswordResetToken\" WHERE \"expiresAt\"<=NOW()", Map.of());
        List<Map<String, Object>> customers = jdbc.queryForList("SELECT \"id\",\"fullName\" FROM \"Customer\" WHERE \"email\"=:email", Map.of("email", normalized));
        if (customers.isEmpty()) return genericResponse();
        var customer = customers.get(0);
        String customerId = customer.get("id").toString();
        boolean sentRecently = !jdbc.queryForList("SELECT \"id\" FROM \"PasswordResetToken\" WHERE \"customerId\"=:id AND \"createdAt\">NOW()-INTERVAL '60 seconds'", Map.of("id", customerId)).isEmpty();
        if (sentRecently) return genericResponse();
        jdbc.update("DELETE FROM \"PasswordResetToken\" WHERE \"customerId\"=:id", Map.of("id", customerId));
        byte[] bytes = new byte[32]; RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String tokenHash = hash(token);
        jdbc.update("INSERT INTO \"PasswordResetToken\" (\"id\",\"customerId\",\"tokenHash\",\"expiresAt\",\"createdAt\") VALUES (:id,:customerId,:hash,:expiresAt,NOW())",
                Map.of("id", UUID.randomUUID().toString(), "customerId", customerId, "hash", tokenHash,
                        "expiresAt", Timestamp.from(Instant.now().plus(TOKEN_MINUTES, ChronoUnit.MINUTES))));
        String link = appPublicUrl + "/account/reset-password?token=" + token;
        var message = new SimpleMailMessage();
        message.setFrom(mailFrom);
        message.setTo(normalized);
        message.setSubject("Reset your PYNX password");
        message.setText("Hello " + customer.get("fullName") + ",\n\nWe received a request to reset the password for your PYNX account. Use this link within 30 minutes:\n\n" + link + "\n\nIf you did not request this, you can ignore this email.");
        try {
            mailSenders.getObject().send(message);
        } catch (Exception deliveryFailure) {
            jdbc.update("DELETE FROM \"PasswordResetToken\" WHERE \"tokenHash\"=:hash", Map.of("hash", tokenHash));
            log.warn("Password reset email delivery failed for a customer account", deliveryFailure);
        }
        return genericResponse();
    }

    @Transactional
    public Map<String, String> resetPassword(String token, String newPassword) {
        if (newPassword == null || newPassword.length() < 8 || newPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be between 8 and 72 characters.");
        }
        if (token == null || token.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired. Request a new one.");
        var tokens = jdbc.queryForList("SELECT \"id\",\"customerId\" FROM \"PasswordResetToken\" WHERE \"tokenHash\"=:hash AND \"expiresAt\">NOW() FOR UPDATE", Map.of("hash", hash(token)));
        if (tokens.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This reset link is invalid or expired. Request a new one.");
        String customerId = tokens.get(0).get("customerId").toString();
        jdbc.update("UPDATE \"Customer\" SET \"passwordHash\"=:passwordHash,\"updatedAt\"=NOW() WHERE \"id\"=:id",
                Map.of("id", customerId, "passwordHash", passwords.encode(newPassword)));
        jdbc.update("DELETE FROM \"CustomerSession\" WHERE \"customerId\"=:id", Map.of("id", customerId));
        jdbc.update("DELETE FROM \"PasswordResetToken\" WHERE \"customerId\"=:id", Map.of("id", customerId));
        return Map.of("message", "Password updated. Sign in with your new password.");
    }

    private static Map<String, String> genericResponse() {
        return Map.of("message", "If an account exists for that email, a password reset link will be sent shortly.");
    }
    private static String hash(String token) {
        try { return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (Exception error) { throw new IllegalStateException("SHA-256 is unavailable", error); }
    }
}
