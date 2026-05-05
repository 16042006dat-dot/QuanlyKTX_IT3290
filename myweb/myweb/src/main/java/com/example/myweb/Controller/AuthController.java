package com.example.myweb.Controller;

import com.example.myweb.Service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody LoginRequest req) {
        return service.login(req.username, req.password);
    }

    static class LoginRequest {
        public String username;
        public String password;
    }
}