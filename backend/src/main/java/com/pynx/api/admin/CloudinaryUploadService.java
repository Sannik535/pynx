package com.pynx.api.admin;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class CloudinaryUploadService {
    private static final Logger log = LoggerFactory.getLogger(CloudinaryUploadService.class);
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;
    private static final List<String> ACCEPTED_TYPES = List.of("image/jpeg", "image/png", "image/webp", "image/avif");

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final RestClient restClient = RestClient.create();

    public CloudinaryUploadService(
            @Value("$" + "{cloudinary.cloud-name:}") String cloudName,
            @Value("$" + "{cloudinary.api-key:}") String apiKey,
            @Value("$" + "{cloudinary.api-secret:}") String apiSecret) {
        this.cloudName = cloudName.trim();
        this.apiKey = apiKey.trim();
        this.apiSecret = apiSecret.trim();
    }

    public void deleteAssets(List<String> publicIds) {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) return;
        for (String publicId : publicIds) {
            if (publicId == null || publicId.isBlank()) continue;
            try {
                MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
                form.add("public_id", publicId);
                restClient.post()
                        .uri("https://api.cloudinary.com/v1_1/" + cloudName + "/image/destroy")
                        .headers(headers -> headers.setBasicAuth(apiKey, apiSecret))
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception error) {
                log.warn("Could not remove unused Cloudinary asset {}", publicId, error);
            }
        }
    }
    public Map<String, String> upload(MultipartFile file) {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Image uploads are not configured yet");
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image to upload");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Images must be 10 MB or smaller");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!ACCEPTED_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Upload a JPG, PNG, WebP, or AVIF image");
        }

        try {
            MultipartBodyBuilder builder = new MultipartBodyBuilder();
            builder.part("file", new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    String originalName = file.getOriginalFilename();
                    return originalName == null || originalName.isBlank() ? "product-image" : originalName;
                }
            }).contentType(MediaType.parseMediaType(contentType));
            builder.part("folder", "pynx/products");
            builder.part("allowed_formats", "jpg,png,webp,avif");

            Map<?, ?> response = restClient.post()
                    .uri("https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload")
                    .headers(headers -> headers.setBasicAuth(apiKey, apiSecret))
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(builder.build())
                    .retrieve()
                    .body(Map.class);

            Object secureUrl = response == null ? null : response.get("secure_url");
            if (!(secureUrl instanceof String url) || !url.startsWith("https://res.cloudinary.com/" + cloudName + "/")) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "The image service returned an invalid URL");
            }
            Object publicId = response.get("public_id");
            return Map.of("url", url, "publicId", publicId == null ? "" : publicId.toString());
        } catch (ResponseStatusException error) {
            throw error;
        } catch (IOException error) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read the selected image");
        } catch (Exception error) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Image upload failed. Please try again.");
        }
    }
}