package com.pynx.api.catalog;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/categories")
    public List<Map<String, Object>> categories() {
        return catalog.categories();
    }

    @GetMapping("/products")
    public List<Map<String, Object>> products() {
        return catalog.products();
    }

    @GetMapping("/products/{slug}")
    public Map<String, Object> product(@PathVariable String slug) {
        var result = catalog.product(slug);
        if (result == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        return result;
    }
}
