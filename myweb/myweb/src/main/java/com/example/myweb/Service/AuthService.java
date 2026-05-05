package com.example.myweb.Service;

import com.example.myweb.Entity.Account;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Security.JwtUtil;
import com.example.myweb.Exception.AppException;
import org.springframework.stereotype.Service;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final AccountRepository repo;
    private final JwtUtil jwt;

    public AuthService(AccountRepository repo, JwtUtil jwt) {
        this.repo = repo;
        this.jwt = jwt;
    }

    public Map<String, String> login(String username, String password) {
        logger.info("Đang đăng nhập với username: {}", username);
        
        // Kiểm tra username có tồn tại không
        Account acc = repo.findByUsername(username)
                .orElseThrow(() -> {
                    logger.error("Không tìm thấy user: {}", username);
                    return new AppException("USER_NOT_FOUND");
                });
        
        logger.info("Tìm thấy user: {}, role: {}", acc.getUsername(), acc.getRole());

        // Kiểm tra password
        if (!acc.getPassword().equals(password)) {
            logger.error("Sai mật khẩu cho user: {}", username);
            throw new AppException("WRONG_PASSWORD");
        }

        String roleWithPrefix = "ROLE_" + acc.getRole().toUpperCase();
        String token = jwt.generateToken(acc.getUsername(), roleWithPrefix);
        
        logger.info("Đăng nhập thành công, token đã tạo cho user: {}", username);

        return Map.of(
                "token", token,
                "role", roleWithPrefix,
                "username", acc.getUsername()
        );
    }
}