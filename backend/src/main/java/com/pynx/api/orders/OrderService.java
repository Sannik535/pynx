package com.pynx.api.orders;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("300.00");
    private static final BigDecimal SHIPPING_FEE = new BigDecimal("50.00");
    private final NamedParameterJdbcTemplate jdbc;
    private final ObjectProvider<JavaMailSender> mailSenders;
    private final String mailFrom;

    public OrderService(NamedParameterJdbcTemplate jdbc, ObjectProvider<JavaMailSender> mailSenders,
            @Value("${pynx.mail.from:}") String mailFrom) {
        this.jdbc = jdbc;
        this.mailSenders = mailSenders;
        this.mailFrom = mailFrom.trim();
    }

    @Transactional
    public Map<String, Object> placeOrder(Map<String, Object> request, String customerId) {
        String name = required(request, "name");
        String email = required(request, "email").toLowerCase();
        String phone = required(request, "phone");
        String address = required(request, "address");
        String city = required(request, "city");
        String state = required(request, "state");
        String postalCode = required(request, "postalCode");
        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) badRequest("Enter a valid email address");
        if (phone.replaceAll("\\D", "").length() < 10 || phone.replaceAll("\\D", "").length() > 15) badRequest("Enter a valid phone number");

        Object rawItems = request.get("items");
        if (!(rawItems instanceof List<?>) || ((List<?>) rawItems).isEmpty() || ((List<?>) rawItems).size() > 40) badRequest("Your cart is empty or contains too many lines");
        List<?> requestedItems = (List<?>) rawItems;
        var quantities = new TreeMap<String, Integer>();
        for (Object value : requestedItems) {
            if (!(value instanceof Map<?, ?>) || ((Map<?, ?>) value).get("itemId") == null) badRequest("A cart item is invalid");
            Map<?, ?> item = (Map<?, ?>) value;
            String itemId = item.get("itemId").toString().trim();
            int quantity;
            try { quantity = Integer.parseInt(item.get("quantity").toString()); }
            catch (Exception error) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A cart quantity is invalid"); }
            if (itemId.isBlank() || quantity < 1 || quantity > 20) badRequest("Each item quantity must be between 1 and 20");
            int combinedQuantity = quantities.merge(itemId, quantity, Integer::sum);
            if (combinedQuantity > 20) badRequest("Each item quantity must be between 1 and 20");
        }

        String orderId = UUID.randomUUID().toString();
        String publicToken = UUID.randomUUID().toString();
        String orderNumber = "PNX-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        var lines = new ArrayList<OrderLine>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (var entry : quantities.entrySet()) {
            OrderLine line = lockAndPrice(entry.getKey(), entry.getValue());
            lines.add(line);
            subtotal = subtotal.add(line.lineTotal());
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal shipping = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0 ? BigDecimal.ZERO : SHIPPING_FEE;
        BigDecimal total = subtotal.add(shipping).setScale(2, RoundingMode.HALF_UP);

        for (OrderLine line : lines) {
            int changed = line.variantId() != null
                    ? jdbc.update("UPDATE \"ProductVariant\" SET \"stock\"=\"stock\"-:quantity, \"updatedAt\"=NOW() WHERE \"id\"=:id AND \"stock\">=:quantity", Map.of("id", line.variantId(), "quantity", line.quantity()))
                    : jdbc.update("UPDATE \"Product\" SET \"stock\"=\"stock\"-:quantity, \"updatedAt\"=NOW() WHERE \"id\"=:id AND \"stock\">=:quantity", Map.of("id", line.productId(), "quantity", line.quantity()));
            if (changed != 1) throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock changed while placing your order. Please review your cart.");
        }

        var orderParameters = new MapSqlParameterSource()
                .addValue("id", orderId).addValue("orderNumber", orderNumber).addValue("publicToken", publicToken)
                .addValue("name", name).addValue("email", email).addValue("phone", phone)
                .addValue("address", address).addValue("city", city).addValue("state", state)
                .addValue("postalCode", postalCode).addValue("customerId", customerId).addValue("subtotal", subtotal)
                .addValue("shipping", shipping).addValue("total", total);
        jdbc.update("INSERT INTO \"Order\" (\"id\",\"orderNumber\",\"publicToken\",\"customerName\",\"email\",\"phone\",\"address\",\"city\",\"state\",\"postalCode\",\"country\",\"subtotal\",\"shipping\",\"total\",\"status\",\"paymentMethod\",\"paymentStatus\",\"customerId\",\"createdAt\",\"updatedAt\") VALUES (:id,:orderNumber,:publicToken,:name,:email,:phone,:address,:city,:state,:postalCode,'India',:subtotal,:shipping,:total,'PLACED','COD','UNPAID',:customerId,NOW(),NOW())", orderParameters);

        for (OrderLine line : lines) {
            var itemParameters = new MapSqlParameterSource()
                    .addValue("id", UUID.randomUUID().toString()).addValue("orderId", orderId)
                    .addValue("productId", line.productId()).addValue("variantId", line.variantId())
                    .addValue("name", line.name()).addValue("sku", line.sku())
                    .addValue("color", line.color()).addValue("size", line.size())
                    .addValue("price", line.unitPrice()).addValue("quantity", line.quantity())
                    .addValue("lineTotal", line.lineTotal());
            jdbc.update("INSERT INTO \"OrderItem\" (\"id\",\"orderId\",\"productId\",\"variantId\",\"productName\",\"sku\",\"color\",\"size\",\"unitPrice\",\"quantity\",\"lineTotal\") VALUES (:id,:orderId,:productId,:variantId,:name,:sku,:color,:size,:price,:quantity,:lineTotal)", itemParameters);
        }
        return Map.of("orderNumber", orderNumber, "publicToken", publicToken, "subtotal", subtotal, "shipping", shipping, "total", total, "currency", "INR");
    }

    private OrderLine lockAndPrice(String itemId, int quantity) {
        var variants = jdbc.queryForList("SELECT v.\"id\" AS \"variantId\", v.\"productId\", v.\"sku\", v.\"color\", v.\"size\", v.\"stock\", p.\"name\", p.\"price\" FROM \"ProductVariant\" v JOIN \"Product\" p ON p.\"id\"=v.\"productId\" WHERE v.\"id\"=:id FOR UPDATE OF v,p", Map.of("id", itemId));
        if (!variants.isEmpty()) {
            var row = variants.get(0);
            int stock = ((Number) row.get("stock")).intValue();
            if (stock < quantity) throw new ResponseStatusException(HttpStatus.CONFLICT, row.get("name") + " does not have enough stock");
            BigDecimal price = money(row.get("price"));
            return new OrderLine(row.get("productId").toString(), itemId, row.get("name").toString(), row.get("sku").toString(), nullable(row.get("color")), nullable(row.get("size")), price, quantity, price.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP));
        }
        var products = jdbc.queryForList("SELECT \"id\" AS \"productId\", \"name\", \"sku\", \"color\", \"stock\", \"price\" FROM \"Product\" WHERE \"id\"=:id FOR UPDATE", Map.of("id", itemId));
        if (products.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A product in your cart is no longer available");
        var row = products.get(0);
        int stock = ((Number) row.get("stock")).intValue();
        if (stock < quantity) throw new ResponseStatusException(HttpStatus.CONFLICT, row.get("name") + " does not have enough stock");
        BigDecimal price = money(row.get("price"));
        return new OrderLine(itemId, null, row.get("name").toString(), row.get("sku").toString(), nullable(row.get("color")), null, price, quantity, price.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP));
    }

    public Map<String, Object> publicOrder(String token) {
        var orders = jdbc.queryForList("SELECT \"orderNumber\",\"status\",\"paymentMethod\",\"paymentStatus\",\"subtotal\",\"shipping\",\"total\",\"createdAt\" FROM \"Order\" WHERE \"publicToken\"=:token", Map.of("token", token));
        if (orders.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        var order = new LinkedHashMap<>(orders.get(0));
        order.put("items", jdbc.queryForList("SELECT \"productName\",\"sku\",\"color\",\"size\",\"unitPrice\",\"quantity\",\"lineTotal\" FROM \"OrderItem\" WHERE \"orderId\"=(SELECT \"id\" FROM \"Order\" WHERE \"publicToken\"=:token) ORDER BY \"id\"", Map.of("token", token)));
        order.put("currency", "INR");
        return order;
    }

    public Map<String, Object> customerOrder(String customerId, String orderId) {
        var rows = jdbc.queryForList("SELECT \"id\",\"orderNumber\",\"status\",\"paymentMethod\",\"paymentStatus\",\"subtotal\",\"shipping\",\"total\",\"createdAt\",\"customerName\",\"email\",\"phone\",\"address\",\"city\",\"state\",\"postalCode\",\"country\" FROM \"Order\" WHERE \"customerId\"=:customerId AND \"id\"=:id", Map.of("customerId", customerId, "id", orderId));
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        var order = new LinkedHashMap<>(rows.get(0));
        order.put("items", jdbc.queryForList("SELECT \"productName\",\"sku\",\"color\",\"size\",\"unitPrice\",\"quantity\",\"lineTotal\" FROM \"OrderItem\" WHERE \"orderId\"=:id ORDER BY \"id\"", Map.of("id", orderId)));
        order.put("currency", "INR");
        return order;
    }

    public List<Map<String, Object>> customerOrders(String customerId) {
        var orders = jdbc.queryForList("SELECT \"id\",\"orderNumber\",\"status\",\"paymentMethod\",\"paymentStatus\",\"subtotal\",\"shipping\",\"total\",\"createdAt\" FROM \"Order\" WHERE \"customerId\"=:customerId ORDER BY \"createdAt\" DESC", Map.of("customerId", customerId));
        orders.forEach(order -> order.put("items", jdbc.queryForList("SELECT \"productName\",\"sku\",\"color\",\"size\",\"unitPrice\",\"quantity\",\"lineTotal\" FROM \"OrderItem\" WHERE \"orderId\"=:id ORDER BY \"id\"", Map.of("id", order.get("id")))));
        return orders;
    }

    public List<Map<String, Object>> adminOrders() {
        var orders = jdbc.queryForList("SELECT \"id\",\"orderNumber\",\"customerName\",\"email\",\"phone\",\"address\",\"city\",\"state\",\"postalCode\",\"status\",\"paymentMethod\",\"paymentStatus\",\"subtotal\",\"shipping\",\"total\",\"createdAt\" FROM \"Order\" ORDER BY \"createdAt\" DESC", Map.of());
        orders.forEach(order -> order.put("items", jdbc.queryForList("SELECT \"productName\",\"sku\",\"color\",\"size\",\"unitPrice\",\"quantity\",\"lineTotal\" FROM \"OrderItem\" WHERE \"orderId\"=:id ORDER BY \"id\"", Map.of("id", order.get("id")))));
        return orders;
    }

    @Transactional
    public Map<String, Object> updateStatus(String orderId, String status) {
        if (!List.of("PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED").contains(status)) badRequest("Order status is invalid");
        var rows = jdbc.queryForList("SELECT \"id\",\"status\",\"orderNumber\",\"customerName\",\"email\" FROM \"Order\" WHERE \"id\"=:id FOR UPDATE", Map.of("id", orderId));
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        var order = rows.get(0);
        String oldStatus = order.get("status").toString();
        if (status.equals(oldStatus)) return jdbc.queryForMap("SELECT \"id\",\"orderNumber\",\"status\",\"paymentStatus\",\"total\",\"createdAt\" FROM \"Order\" WHERE \"id\"=:id", Map.of("id", orderId));
        boolean allowed = switch (oldStatus) {
            case "PLACED" -> status.equals("PROCESSING") || status.equals("CANCELLED");
            case "PROCESSING" -> status.equals("SHIPPED") || status.equals("CANCELLED");
            case "SHIPPED" -> status.equals("DELIVERED");
            default -> false;
        };
        if (!allowed) badRequest("Order status cannot move from " + oldStatus + " to " + status);
        if (status.equals("CANCELLED")) restoreStock(orderId);
        jdbc.update("UPDATE \"Order\" SET \"status\"=:status,\"updatedAt\"=NOW() WHERE \"id\"=:id", Map.of("id", orderId, "status", status));
        scheduleStatusEmail(order, status);
        return jdbc.queryForMap("SELECT \"id\",\"orderNumber\",\"status\",\"paymentStatus\",\"total\",\"createdAt\" FROM \"Order\" WHERE \"id\"=:id", Map.of("id", orderId));
    }

    private void scheduleStatusEmail(Map<String, Object> order, String status) {
        String email = order.get("email").toString();
        if (mailFrom.isBlank() || mailSenders.getIfAvailable() == null || !email.contains("@")) return;
        Runnable send = () -> {
            try {
                var message = new SimpleMailMessage();
                message.setFrom(mailFrom);
                message.setTo(email);
                message.setSubject("PYNX order " + order.get("orderNumber") + " update");
                message.setText("Hello " + order.get("customerName") + ",\n\nYour PYNX order " + order.get("orderNumber")
                        + " is now " + statusLabel(status) + ".\n\nYou can view the latest details by signing in to your PYNX account.\n\nThank you,\nPYNX");
                mailSenders.getObject().send(message);
            } catch (Exception deliveryFailure) {
                log.warn("Order status email delivery failed for order {}", order.get("orderNumber"), deliveryFailure);
            }
        };
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { send.run(); }
            });
        } else send.run();
    }

    private static String statusLabel(String status) {
        return switch (status) {
            case "PLACED" -> "placed";
            case "PROCESSING" -> "being prepared";
            case "SHIPPED" -> "shipped";
            case "DELIVERED" -> "delivered";
            case "CANCELLED" -> "cancelled";
            default -> status.toLowerCase();
        };
    }

    private void restoreStock(String orderId) {
        var items = jdbc.queryForList("SELECT \"productId\",\"variantId\",\"quantity\" FROM \"OrderItem\" WHERE \"orderId\"=:id", Map.of("id", orderId));
        for (var item : items) {
            int quantity = ((Number) item.get("quantity")).intValue();
            if (item.get("variantId") != null) {
                jdbc.update("UPDATE \"ProductVariant\" SET \"stock\"=\"stock\"+:quantity,\"updatedAt\"=NOW() WHERE \"id\"=:id", Map.of("id", item.get("variantId"), "quantity", quantity));
            } else if (item.get("productId") != null) {
                jdbc.update("UPDATE \"Product\" SET \"stock\"=\"stock\"+:quantity,\"updatedAt\"=NOW() WHERE \"id\"=:id", Map.of("id", item.get("productId"), "quantity", quantity));
            }
        }
    }

    private static BigDecimal money(Object value) {
        return new BigDecimal(value.toString()).setScale(2, RoundingMode.HALF_UP);
    }
    private static String nullable(Object value) { return value == null ? null : value.toString(); }
    private static String required(Map<String, Object> request, String key) {
        Object value = request.get(key);
        String result = value == null ? "" : value.toString().trim();
        if (result.isBlank() || result.length() > 500) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " is required or too long");
        return result;
    }
    private static void badRequest(String message) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
    private record OrderLine(String productId, String variantId, String name, String sku, String color, String size, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {}
}