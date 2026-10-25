package com.pynx.api.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AdminTokenVerifier {
    private static final Pattern ALGORITHM = Pattern.compile("\\\"alg\\\"\\s*:\\s*\\\"HS256\\\"");
    private static final Pattern ADMIN_ID = Pattern.compile("\"adminId\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern EXPIRATION = Pattern.compile("\"exp\"\\s*:\\s*(\\d+)");
    private final byte[] secret;

    public AdminTokenVerifier(@Value("${ADMIN_SESSION_SECRET:}") String secret) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public void requireValid(String authorization) {
        if (secret.length == 0 || authorization == null || !authorization.startsWith("Bearer ")) {
            reject();
        }
        try {
            String token = authorization.substring(7).trim();
            String[] parts = token.split("\\.", -1);
            if (parts.length != 3) reject();
            String header = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
            if (!ALGORITHM.matcher(header).find()) reject();

            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            byte[] expected = mac.doFinal((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
            byte[] actual = Base64.getUrlDecoder().decode(parts[2]);
            if (!MessageDigest.isEqual(expected, actual)) reject();

            String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            Matcher adminId = ADMIN_ID.matcher(payload);
            Matcher expiration = EXPIRATION.matcher(payload);
            if (!adminId.find() || adminId.group(1).isBlank() || !expiration.find()) reject();
            if (Long.parseLong(expiration.group(1)) <= System.currentTimeMillis() / 1000) reject();
        } catch (ResponseStatusException error) {
            throw error;
        } catch (Exception error) {
            reject();
        }
    }

    private static void reject() {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Valid admin session required");
    }
}
