package com.pynx.api.catalog;

import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class CatalogService {
    private final NamedParameterJdbcTemplate jdbc;

    public CatalogService(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> categories() {
        return jdbc.queryForList("SELECT \"id\", \"name\", \"slug\", \"description\", \"image\" FROM \"Category\" ORDER BY \"name\"", Map.of());
    }

    public List<Map<String, Object>> products() {
        var products = jdbc.queryForList("SELECT p.\"id\", p.\"name\", p.\"slug\", p.\"description\", p.\"price\", p.\"brand\", p.\"color\", p.\"sku\", p.\"stock\", p.\"rating\", p.\"createdAt\", c.\"id\" AS \"categoryId\", c.\"name\" AS \"categoryName\", c.\"slug\" AS \"categorySlug\" FROM \"Product\" p JOIN \"Category\" c ON c.\"id\" = p.\"categoryId\" ORDER BY p.\"createdAt\" DESC", Map.of());
        products.forEach(this::attachRelations);
        return products;
    }

    public Map<String, Object> product(String slug) {
        var rows = jdbc.queryForList("SELECT p.\"id\", p.\"name\", p.\"slug\", p.\"description\", p.\"price\", p.\"brand\", p.\"color\", p.\"sku\", p.\"stock\", p.\"rating\", p.\"createdAt\", c.\"id\" AS \"categoryId\", c.\"name\" AS \"categoryName\", c.\"slug\" AS \"categorySlug\" FROM \"Product\" p JOIN \"Category\" c ON c.\"id\" = p.\"categoryId\" WHERE p.\"slug\" = :slug", Map.of("slug", slug));
        if (rows.isEmpty()) return null;
        var result = rows.get(0);
        attachRelations(result);
        return result;
    }

    private void attachRelations(Map<String, Object> product) {
        product.put("category", Map.of("id", product.remove("categoryId"), "name", product.remove("categoryName"), "slug", product.remove("categorySlug")));
        var id = product.get("id");
        product.put("images", jdbc.queryForList("SELECT \"id\", \"url\", \"alt\", \"position\" FROM \"ProductImage\" WHERE \"productId\" = :id AND \"variantId\" IS NULL ORDER BY \"position\"", Map.of("id", id)));
        var variants = jdbc.queryForList("SELECT \"id\", \"color\", \"size\", \"stock\", \"sku\" FROM \"ProductVariant\" WHERE \"productId\" = :id ORDER BY \"color\", \"size\"", Map.of("id", id));
        variants.forEach(variant -> variant.put(
                "images",
                jdbc.queryForList(
                        "SELECT \"id\", \"url\", \"alt\", \"position\" FROM \"ProductImage\" WHERE \"variantId\" = :id ORDER BY \"position\"",
                        Map.of("id", variant.get("id"))
                )
        ));
        product.put("variants", variants);
    }
}
