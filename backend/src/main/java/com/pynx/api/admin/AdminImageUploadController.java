package com.pynx.api.admin;

import com.pynx.api.security.AdminTokenVerifier;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/uploads")
public class AdminImageUploadController {
    private final CloudinaryUploadService uploads;
    private final AdminTokenVerifier tokens;

    public AdminImageUploadController(CloudinaryUploadService uploads, AdminTokenVerifier tokens) {
        this.uploads = uploads;
        this.tokens = tokens;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestPart("file") MultipartFile file) {
        tokens.requireValid(authorization);
        return uploads.upload(file);
    }
}