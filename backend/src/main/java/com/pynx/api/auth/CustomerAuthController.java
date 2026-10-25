package com.pynx.api.auth;

import com.pynx.api.orders.OrderService;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/customer")
public class CustomerAuthController {
    private final CustomerAuthService auth;
    private final PasswordRecoveryService passwordRecovery;
    private final OrderService orders;
    public CustomerAuthController(CustomerAuthService auth, PasswordRecoveryService passwordRecovery, OrderService orders) { this.auth = auth; this.passwordRecovery = passwordRecovery; this.orders = orders; }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, Object> body) {
        return auth.register(value(body, "name"), value(body, "email"), value(body, "password"));
    }
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) {
        return auth.login(value(body, "email"), value(body, "password"));
    }
    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@RequestBody Map<String, Object> body) {
        return passwordRecovery.requestReset(value(body, "email"));
    }
    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@RequestBody Map<String, Object> body) {
        return passwordRecovery.resetPassword(value(body, "token"), value(body, "password"));
    }
    @GetMapping("/me")
    public Map<String, Object> me(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return auth.requireCustomer(authorization);
    }
    @PutMapping("/profile")
    public Map<String, Object> updateProfile(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody Map<String, Object> body) {
        return auth.updateProfile(authorization, body);
    }
    @GetMapping("/orders")
    public Object myOrders(@RequestHeader(value = "Authorization", required = false) String authorization) {
        Map<String, Object> customer = auth.requireCustomer(authorization);
        return orders.customerOrders(customer.get("id").toString());
    }
    @GetMapping("/orders/{orderId}")
    public Map<String, Object> myOrder(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String orderId) {
        Map<String, Object> customer = auth.requireCustomer(authorization);
        return orders.customerOrder(customer.get("id").toString(), orderId);
    }
    @PostMapping("/logout")
    public Map<String, String> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        auth.logout(authorization);
        return Map.of("message", "Signed out.");
    }
    private static String value(Map<String, Object> body, String key) { Object value = body.get(key); return value == null ? null : value.toString(); }
}
