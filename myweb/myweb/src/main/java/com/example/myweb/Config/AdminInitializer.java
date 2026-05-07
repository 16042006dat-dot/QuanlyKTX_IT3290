package com.example.myweb.Config;

import com.example.myweb.Entity.Account;
import com.example.myweb.Repository.AccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Initializer: Tạo admin account khi ứng dụng start lần đầu
 */
@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);
    private final AccountRepository accountRepository;

    public AdminInitializer(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    @Override
    public void run(String... args) {
        if (!accountRepository.existsById("admin")) {
            Account admin = new Account();
            admin.setUsername("admin");
            admin.setPassword("admin123"); // nên mã hóa sau
            admin.setRole("ADMIN");
            admin.setStudent(null);
            accountRepository.save(admin);
            logger.info("✅ Đã tạo tài khoản admin: admin/admin123");
        }
    }
}
