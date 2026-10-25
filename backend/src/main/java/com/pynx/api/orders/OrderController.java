package com.pynx.api.orders;

import java.util.Map;
import com.pynx.api.auth.CustomerAuthService;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orders;
    private final CustomerAuthService customers;

    public OrderController(OrderService orders, CustomerAuthService customers) {
        this.orders = orders;
        this.customers = customers;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> placeOrder(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        Map<String, Object> customer = customers.authenticate(authorization);
        if (authorization != null && customer == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your sign-in has expired. Please sign in again.");
        String customerId = customer == null ? null : customer.get("id").toString();
        return ResponseEntity.status(HttpStatus.CREATED).body(orders.placeOrder(body, customerId));
    }

    @GetMapping("/{token}")
    public Map<String, Object> publicOrder(@PathVariable String token) {
        return orders.publicOrder(token);
    }
}