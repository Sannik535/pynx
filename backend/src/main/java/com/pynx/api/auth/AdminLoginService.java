package com.pynx.api.auth;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminLoginService {
    private final NamedParameterJdbcTemplate jdbc;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder();

    public AdminLoginService(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, String> login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        List<Map<String, Object>> admins = jdbc.queryForList(
                "SELECT \"id\", \"passwordHash\" FROM \"Admin\" WHERE LOWER(\"email\") = :email",
                Map.of("email", normalizedEmail)
        );
        if (admins.isEmpty() || !passwords.matches(password, String.valueOf(admins.get(0).get("passwordHash")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials.");
        }
        return Map.of("adminId", String.valueOf(admins.get(0).get("id")));
    }
}
