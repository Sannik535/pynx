package com.pynx.api.admin;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminCatalogService {
    private final NamedParameterJdbcTemplate jdbc;
    private final CloudinaryUploadService cloudinary;

    public AdminCatalogService(NamedParameterJdbcTemplate jdbc, CloudinaryUploadService cloudinary) {
        this.jdbc = jdbc;
        this.cloudinary = cloudinary;
    }

    public List<Map<String, Object>> categories() {
        return jdbc.queryForList("SELECT c.\"id\", c.\"name\", c.\"slug\", c.\"description\", c.\"image\", COUNT(p.\"id\") AS \"productCount\" FROM \"Category\" c LEFT JOIN \"Product\" p ON p.\"categoryId\" = c.\"id\" GROUP BY c.\"id\" ORDER BY c.\"name\"", Map.of());
    }

    public List<Map<String, Object>> customers() {
        return jdbc.queryForList("SELECT c.\"id\",c.\"fullName\" AS \"name\",c.\"email\",c.\"createdAt\",COUNT(o.\"id\") AS \"orderCount\",COALESCE(SUM(o.\"total\"),0) AS \"totalSpent\" FROM \"Customer\" c LEFT JOIN \"Order\" o ON o.\"customerId\"=c.\"id\" GROUP BY c.\"id\" ORDER BY c.\"createdAt\" DESC", Map.of());
    }

    public Map<String, Object> summary() {
        var product = jdbc.queryForMap("SELECT COUNT(*) AS \"productCount\", COALESCE(SUM(\"stock\"), 0) AS \"totalUnits\", COALESCE(SUM(\"price\" * \"stock\"), 0) AS \"inventoryValue\", COUNT(*) FILTER (WHERE \"stock\" > 0 AND \"stock\" < 5) AS \"lowStockCount\", COUNT(*) FILTER (WHERE \"stock\" = 0) AS \"outOfStockCount\" FROM \"Product\"", Map.of());
        var categoryCount = jdbc.queryForObject("SELECT COUNT(*) FROM \"Category\"", Map.of(), Long.class);
        product.put("categoryCount", categoryCount);
        return product;
    }

    public Map<String, Object> productById(String id) {
        var rows = jdbc.queryForList("SELECT p.\"id\", p.\"name\", p.\"slug\", p.\"description\", p.\"price\", p.\"brand\", p.\"color\", p.\"sku\", p.\"stock\", p.\"rating\", p.\"createdAt\", c.\"id\" AS \"categoryId\", c.\"name\" AS \"categoryName\", c.\"slug\" AS \"categorySlug\" FROM \"Product\" p JOIN \"Category\" c ON c.\"id\" = p.\"categoryId\" WHERE p.\"id\" = :id", Map.of("id", id));
        if (rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        var product = rows.get(0);
        product.put("category", Map.of("id", product.remove("categoryId"), "name", product.remove("categoryName"), "slug", product.remove("categorySlug")));
        product.put("images", jdbc.queryForList("SELECT \"id\", \"url\", \"alt\", \"position\", \"publicId\" FROM \"ProductImage\" WHERE \"productId\" = :id AND \"variantId\" IS NULL ORDER BY \"position\"", Map.of("id", id)));
        product.put("variants", List.of());
        return product;
    }

    @Transactional
    public Map<String, Object> createCategory(String name, String description) {
        String cleanName = required(name, "Category name");
        String slug = slugify(cleanName);
        var existing = jdbc.queryForList("SELECT \"id\" FROM \"Category\" WHERE \"slug\" = :slug", Map.of("slug", slug));
        if (existing.isEmpty()) {
            jdbc.update("INSERT INTO \"Category\" (\"id\", \"name\", \"slug\", \"description\", \"createdAt\", \"updatedAt\") VALUES (:id, :name, :slug, :description, NOW(), NOW())", Map.of("id", UUID.randomUUID().toString(), "name", cleanName, "slug", slug, "description", nullSafe(nullable(description))));
        }
        return categories().stream().filter(category -> slug.equals(category.get("slug"))).findFirst().orElseThrow();
    }

    @Transactional
    public void deleteCategory(String id) {
        Long count = jdbc.queryForObject("SELECT COUNT(*) FROM \"Product\" WHERE \"categoryId\" = :id", Map.of("id", id), Long.class);
        if (count != null && count > 0) throw new ResponseStatusException(HttpStatus.CONFLICT, "Move or delete this category's products first");
        int deleted = jdbc.update("DELETE FROM \"Category\" WHERE \"id\" = :id", Map.of("id", id));
        if (deleted == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found");
    }

    @Transactional
    public Map<String, Object> saveProduct(String id, Map<String, Object> body) {
        String name = required(string(body, "name"), "Product name");
        String sku = required(string(body, "sku"), "SKU");
        String categoryName = required(string(body, "category"), "Category");
        Double price = number(body.get("price"), "Price");
        Integer stock = integer(body.getOrDefault("stock", 0), "Stock");
        Double rating = body.get("rating") == null ? null : number(body.get("rating"), "Rating");
        if (price < 0 || stock < 0 || (rating != null && (rating < 0 || rating > 5))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Price, stock, or rating is out of range");
        }

        String categoryId = categoryId(categoryName);
        String description = nullable(string(body, "description"));
        String brand = nullable(string(body, "brand"));
        String imageUrl = nullable(string(body, "imageUrl"));
        String imageAlt = nullable(string(body, "imageAlt"));

        boolean creating = id == null;
        if (creating) id = UUID.randomUUID().toString();
        var parameters = new MapSqlParameterSource()
                .addValue("id", id)
                .addValue("name", name)
                .addValue("slug", slugify(name))
                .addValue("description", description)
                .addValue("price", price)
                .addValue("brand", brand)
                .addValue("sku", sku)
                .addValue("stock", stock)
                .addValue("rating", rating == null ? 0 : rating)
                .addValue("categoryId", categoryId);
        if (creating) {
            jdbc.update("INSERT INTO \"Product\" (\"id\", \"name\", \"slug\", \"description\", \"price\", \"brand\", \"sku\", \"stock\", \"rating\", \"createdAt\", \"updatedAt\", \"categoryId\") VALUES (:id, :name, :slug, :description, :price, :brand, :sku, :stock, :rating, NOW(), NOW(), :categoryId)", parameters);
        } else {
            int updated = jdbc.update("UPDATE \"Product\" SET \"name\"=:name, \"slug\"=:slug, \"description\"=:description, \"price\"=:price, \"brand\"=:brand, \"sku\"=:sku, \"stock\"=:stock, \"rating\"=:rating, \"categoryId\"=:categoryId, \"updatedAt\"=NOW() WHERE \"id\"=:id", parameters);
            if (updated == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }
        if (body.containsKey("images")) {
            Object incoming = body.get("images");
            if (!(incoming instanceof List<?> images) || images.size() > 8) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A product can have up to 8 images");
            }
            saveImages(id, images, imageAlt == null ? name : imageAlt);
        } else if (imageUrl != null) {
            saveImages(id, List.of(Map.of("url", imageUrl, "alt", imageAlt == null ? name : imageAlt)), imageAlt == null ? name : imageAlt);
        }
        return productById(id);
    }

    @Transactional
    public void deleteProduct(String id) {
        List<String> publicIds = jdbc.queryForList("SELECT \"publicId\" FROM \"ProductImage\" WHERE \"productId\"=:id AND \"publicId\" IS NOT NULL", Map.of("id", id), String.class);
        int deleted = jdbc.update("DELETE FROM \"Product\" WHERE \"id\" = :id", Map.of("id", id));
        if (deleted == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        deleteCloudinaryAfterCommit(publicIds);
    }

    private void saveImages(String productId, List<?> incoming, String coverAlt) {
        var existing = jdbc.queryForList("SELECT \"id\", \"url\", \"publicId\" FROM \"ProductImage\" WHERE \"productId\"=:id AND \"variantId\" IS NULL ORDER BY \"position\"", Map.of("id", productId));
        Map<String, Map<String, Object>> existingById = new java.util.HashMap<>();
        for (var row : existing) existingById.put(row.get("id").toString(), row);
        var retained = new java.util.HashSet<String>();
        for (int position = 0; position < incoming.size(); position++) {
            if (!(incoming.get(position) instanceof Map<?, ?> image)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product image");
            String imageId = image.get("id") == null ? "" : image.get("id").toString();
            if (!imageId.isBlank() && !retained.add(imageId)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An image cannot appear more than once");
            String alt = position == 0 ? coverAlt : (image.get("alt") == null ? "" : image.get("alt").toString());
            if (!imageId.isBlank()) {
                var old = existingById.get(imageId);
                if (old == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image does not belong to this product");
                jdbc.update("UPDATE \"ProductImage\" SET \"alt\"=:alt, \"position\"=:position WHERE \"id\"=:id", Map.of("id", imageId, "alt", nullSafe(nullable(alt)), "position", position));
            } else {
                String url = image.get("url") == null ? "" : image.get("url").toString().trim();
                if (!url.startsWith("https://res.cloudinary.com/")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product images must be uploaded first");
                String publicId = image.get("publicId") == null ? "" : image.get("publicId").toString().trim();
                if (publicId.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded image is missing its storage id");
                String newId = UUID.randomUUID().toString();
                jdbc.update("INSERT INTO \"ProductImage\" (\"id\", \"productId\", \"url\", \"alt\", \"position\", \"publicId\") VALUES (:id, :productId, :url, :alt, :position, :publicId)", Map.of("id", newId, "productId", productId, "url", url, "alt", nullSafe(nullable(alt)), "position", position, "publicId", publicId));
                retained.add(newId);
            }
        }
        List<String> removedIds = existingById.keySet().stream().filter(imageId -> !retained.contains(imageId)).toList();
        List<String> cloudinaryIds = removedIds.stream().map(existingById::get).map(row -> row.get("publicId")).filter(java.util.Objects::nonNull).map(Object::toString).toList();
        if (!removedIds.isEmpty()) jdbc.update("DELETE FROM \"ProductImage\" WHERE \"id\" IN (:ids)", Map.of("ids", removedIds));
        deleteCloudinaryAfterCommit(cloudinaryIds);
    }

    private void deleteCloudinaryAfterCommit(List<String> publicIds) {
        if (publicIds.isEmpty()) return;
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { cloudinary.deleteAssets(publicIds); }
            });
        } else cloudinary.deleteAssets(publicIds);
    }

    private String categoryId(String name) {
        String slug = slugify(name);
        var rows = jdbc.queryForList("SELECT \"id\" FROM \"Category\" WHERE \"slug\" = :slug", Map.of("slug", slug));
        if (!rows.isEmpty()) return (String) rows.get(0).get("id");
        String id = UUID.randomUUID().toString();
        jdbc.update("INSERT INTO \"Category\" (\"id\", \"name\", \"slug\", \"createdAt\", \"updatedAt\") VALUES (:id, :name, :slug, NOW(), NOW())", Map.of("id", id, "name", name, "slug", slug));
        return id;
    }

    private static String string(Map<String, Object> body, String field) {
        Object value = body.get(field);
        return value == null ? "" : value.toString().trim();
    }

    private static String required(String value, String field) {
        if (value == null || value.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is required");
        return value.trim();
    }

    private static String nullable(String value) { return value == null || value.isBlank() ? null : value.trim(); }
    private static Object nullSafe(Object value) { return value == null ? "" : value; }

    private static Double number(Object value, String field) {
        try { return Double.valueOf(value.toString()); }
        catch (Exception error) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " must be a number"); }
    }

    private static Integer integer(Object value, String field) {
        try { return Integer.valueOf(value.toString()); }
        catch (Exception error) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " must be a whole number"); }
    }

    private static String slugify(String value) {
        String slug = value.toLowerCase().trim().replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (slug.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name must contain letters or numbers");
        return slug;
    }
}
