package com.pynx.api.orders;

import com.pynx.api.security.AdminTokenVerifier;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {
    private final OrderService orders;
    private final AdminTokenVerifier tokens;

    public AdminOrderController(OrderService orders, AdminTokenVerifier tokens) {
        this.orders = orders;
        this.tokens = tokens;
    }

    @GetMapping
    public List<Map<String, Object>> list(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokens.requireValid(authorization);
        return orders.adminOrders();
    }

    @PutMapping("/{id}/status")
    public Map<String, Object> updateStatus(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        tokens.requireValid(authorization);
        Object status = body.get("status");
        return orders.updateStatus(id, status == null ? "" : status.toString());
    }
}