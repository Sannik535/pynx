package com.pynx.api.auth;

import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AdminLoginService adminLogin;

    public AuthController(AdminLoginService adminLogin) {
        this.adminLogin = adminLogin;
    }

    @PostMapping("/admin/login")
    public Map<String, String> adminLogin(@RequestBody Map<String, Object> body) {
        Object email = body.get("email");
        Object password = body.get("password");
        return adminLogin.login(email == null ? null : email.toString(), password == null ? null : password.toString());
    }
}
