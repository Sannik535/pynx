package com.pynx.api.admin;

import com.pynx.api.catalog.CatalogService;
import com.pynx.api.security.AdminTokenVerifier;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminCatalogController {
    private final AdminCatalogService adminCatalog;
    private final CatalogService catalog;
    private final AdminTokenVerifier tokens;

    public AdminCatalogController(AdminCatalogService adminCatalog, CatalogService catalog, AdminTokenVerifier tokens) {
        this.adminCatalog = adminCatalog;
        this.catalog = catalog;
        this.tokens = tokens;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokens.requireValid(authorization);
        return adminCatalog.summary();
    }

    @GetMapping("/customers")
    public List<Map<String, Object>> customers(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokens.requireValid(authorization);
        return adminCatalog.customers();
    }

    @GetMapping("/categories")
    public List<Map<String, Object>> categories(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokens.requireValid(authorization);
        return adminCatalog.categories();
    }

    @PostMapping("/categories")
    public ResponseEntity<Map<String, Object>> createCategory(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody Map<String, Object> body) {
        tokens.requireValid(authorization);
        var category = adminCatalog.createCategory(text(body, "name"), text(body, "description"));
        return ResponseEntity.status(HttpStatus.CREATED).body(category);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String id) {
        tokens.requireValid(authorization);
        adminCatalog.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/products")
    public List<Map<String, Object>> products(@RequestHeader(value = "Authorization", required = false) String authorization) {
        tokens.requireValid(authorization);
        return catalog.products();
    }

    @GetMapping("/products/{id}")
    public Map<String, Object> product(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String id) {
        tokens.requireValid(authorization);
        return adminCatalog.productById(id);
    }

    @PostMapping("/products")
    public ResponseEntity<Map<String, Object>> createProduct(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody Map<String, Object> body) {
        tokens.requireValid(authorization);
        return ResponseEntity.status(HttpStatus.CREATED).body(adminCatalog.saveProduct(null, body));
    }

    @PutMapping("/products/{id}")
    public Map<String, Object> updateProduct(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        tokens.requireValid(authorization);
        return adminCatalog.saveProduct(id, body);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable String id) {
        tokens.requireValid(authorization);
        adminCatalog.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    private static String text(Map<String, Object> body, String field) {
        Object value = body.get(field);
        return value == null ? "" : value.toString();
    }
}
