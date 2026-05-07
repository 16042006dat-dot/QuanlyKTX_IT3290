package com.example.myweb.Controller;

import com.example.myweb.DTO.LoginRequest;
import com.example.myweb.DTO.SignupRequest;
import com.example.myweb.Service.AuthService;
import jakarta.validation.Valid;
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
    public Map<String, String> login(@Valid @RequestBody LoginRequest req) {
        return service.login(req.getUsername(), req.getPassword());
    }

    @PostMapping("/signup")
    public Map<String, String> signup(@Valid @RequestBody SignupRequest req) {
        return service.signup(req);
    }
}