package com.pynx.api.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerAuthService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int SESSION_DAYS = 30;
    private final NamedParameterJdbcTemplate jdbc;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    public CustomerAuthService(NamedParameterJdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional
    public Map<String, Object> register(String name, String email, String password) {
        String cleanName = name == null ? "" : name.trim();
        String cleanEmail = normalizeEmail(email);
        validatePassword(password);
        if (cleanName.length() < 2 || cleanName.length() > 100) badRequest("Enter your name (2 to 100 characters).");
        if (!cleanEmail.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) badRequest("Enter a valid email address.");
        if (jdbc.queryForList("SELECT \"id\" FROM \"Customer\" WHERE \"email\"=:email", Map.of("email", cleanEmail)).size() > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        String customerId = UUID.randomUUID().toString();
        try {
            jdbc.update("INSERT INTO \"Customer\" (\"id\",\"email\",\"fullName\",\"passwordHash\",\"createdAt\",\"updatedAt\") VALUES (:id,:email,:name,:passwordHash,NOW(),NOW())",
                    Map.of("id", customerId, "email", cleanEmail, "name", cleanName, "passwordHash", passwords.encode(password)));
        } catch (DuplicateKeyException duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        return newSession(customerId, cleanName, cleanEmail);
    }

    @Transactional
    public Map<String, Object> login(String email, String password) {
        String cleanEmail = normalizeEmail(email);
        if (password == null || password.isEmpty()) badRequest("Email and password are required.");
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT \"id\",\"fullName\",\"email\",\"passwordHash\" FROM \"Customer\" WHERE \"email\"=:email", Map.of("email", cleanEmail));
        if (rows.isEmpty() || !passwords.matches(password, rows.get(0).get("passwordHash").toString())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        }
        var row = rows.get(0);
        return newSession(row.get("id").toString(), row.get("fullName").toString(), row.get("email").toString());
    }

    public Map<String, Object> authenticate(String authorization) {
        String token = bearerToken(authorization);
        if (token == null) return null;
        return customerForToken(token);
    }

    public Map<String, Object> requireCustomer(String authorization) {
        Map<String, Object> customer = authenticate(authorization);
        if (customer == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in to continue.");
        return customer;
    }

    @Transactional
    public Map<String, Object> updateProfile(String authorization, Map<String, Object> request) {
        Map<String, Object> customer = requireCustomer(authorization);
        String name = text(request, "name");
        String phone = text(request, "phone");
        String address = text(request, "address");
        String city = text(request, "city");
        String state = text(request, "state");
        String postalCode = text(request, "postalCode");
        if (name.length() < 2 || name.length() > 100) badRequest("Enter your name (2 to 100 characters).");
        if (phone.replaceAll("\\D", "").length() < 10 || phone.replaceAll("\\D", "").length() > 15) badRequest("Enter a valid phone number.");
        if (address.isBlank() || address.length() > 300 || city.isBlank() || city.length() > 100 || state.isBlank() || state.length() > 100 || postalCode.isBlank() || postalCode.length() > 20) badRequest("Complete each delivery address field.");
        var parameters = new MapSqlParameterSource().addValue("id", customer.get("id")).addValue("name", name).addValue("phone", phone).addValue("address", address).addValue("city", city).addValue("state", state).addValue("postalCode", postalCode);
        jdbc.update("UPDATE \"Customer\" SET \"fullName\"=:name,\"phone\"=:phone,\"address\"=:address,\"city\"=:city,\"state\"=:state,\"postalCode\"=:postalCode,\"updatedAt\"=NOW() WHERE \"id\"=:id", parameters);
        return customerForToken(bearerToken(authorization));
    }

    @Transactional
    public void logout(String authorization) {
        String token = bearerToken(authorization);
        if (token != null) jdbc.update("DELETE FROM \"CustomerSession\" WHERE \"tokenHash\"=:hash", Map.of("hash", hash(token)));
    }

    private Map<String, Object> newSession(String customerId, String name, String email) {
        jdbc.update("DELETE FROM \"CustomerSession\" WHERE \"expiresAt\"<=NOW()", Map.of());
        byte[] bytes = new byte[32]; RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        jdbc.update("INSERT INTO \"CustomerSession\" (\"id\",\"customerId\",\"tokenHash\",\"expiresAt\",\"createdAt\") VALUES (:id,:customerId,:hash,:expiresAt,NOW())",
                Map.of("id", UUID.randomUUID().toString(), "customerId", customerId, "hash", hash(token), "expiresAt", java.sql.Timestamp.from(Instant.now().plus(SESSION_DAYS, ChronoUnit.DAYS))));
        return Map.of("token", token, "expiresInDays", SESSION_DAYS, "customer", Map.of("id", customerId, "name", name, "email", email));
    }

    private Map<String, Object> customerForToken(String token) {
        var rows = jdbc.queryForList("SELECT c.\"id\",c.\"fullName\" AS \"name\",c.\"email\",c.\"phone\",c.\"address\",c.\"city\",c.\"state\",c.\"postalCode\" FROM \"CustomerSession\" s JOIN \"Customer\" c ON c.\"id\"=s.\"customerId\" WHERE s.\"tokenHash\"=:hash AND s.\"expiresAt\">NOW()", Map.of("hash", hash(token)));
        return rows.isEmpty() ? null : rows.get(0);
    }

    private static String bearerToken(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) return null;
        String token = authorization.substring(7).trim();
        return token.isEmpty() ? null : token;
    }
    private static String hash(String token) {
        try { return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (Exception error) { throw new IllegalStateException("SHA-256 is unavailable", error); }
    }
    private static String text(Map<String, Object> request, String key) {
        Object value = request.get(key);
        return value == null ? "" : value.toString().trim();
    }
    private static String normalizeEmail(String email) {
        String value = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        if (value.isBlank()) badRequest("Email and password are required.");
        return value;
    }
    private static void validatePassword(String password) {
        if (password == null || password.length() < 8 || password.getBytes(StandardCharsets.UTF_8).length > 72) badRequest("Password must be between 8 and 72 characters.");
    }
    private static void badRequest(String message) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
}
