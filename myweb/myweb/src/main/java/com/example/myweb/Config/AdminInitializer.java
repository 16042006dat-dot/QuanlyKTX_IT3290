package com.example.myweb.Config;

import com.example.myweb.Entity.Account;
import com.example.myweb.Repository.AccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;  // THÊM DÒNG NÀY

    // SỬA CONSTRUCTOR - Inject PasswordEncoder
    public AdminInitializer(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!accountRepository.existsById("admin")) {
            Account admin = new Account();
            admin.setUsername("admin");
            
            // ✅ ĐÃ MÃ HÓA MẬT KHẨU BẰNG BCrypt
            admin.setPassword(passwordEncoder.encode("admin123"));
            
            admin.setRole("ADMIN");
            admin.setStudent(null);
            admin.setStaff(null);
            //admin.setParent(null);
            //admin.setDeleted(false);      // Nếu có cột deleted
            //admin.setTokenVersion(0);     // Nếu có cột token_version
            
            accountRepository.save(admin);
            logger.info("✅ Đã tạo tài khoản admin: admin/admin123 (đã mã hóa BCrypt)");
        } else {
            logger.info("ℹ️ Tài khoản admin đã tồn tại, bỏ qua tạo mới.");
        }
    }
}