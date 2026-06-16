package com.example.myweb.Config;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.NhanVienRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@Order(1)
public class AdminInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminInitializer.class);
    private static final String ADMIN_POSITION = "Quản trị viên";

    private final AccountRepository accountRepository;
    private final NhanVienRepository nhanVienRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(AccountRepository accountRepository,
                            NhanVienRepository nhanVienRepository,
                            PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.nhanVienRepository = nhanVienRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Account admin = accountRepository.findById("admin").orElse(null);

        if (admin == null) {
            admin = new Account();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole("ADMIN");
            admin.setStudent(null);
            admin.setStaff(createAdminStaff());   // admin gắn với nhân viên, không phải student
            admin.setDeleted(false);
            admin.setTokenVersion(0);
            accountRepository.save(admin);
            logger.info("✅ Đã tạo tài khoản admin: admin/admin123 (gắn nhân viên '{}').", ADMIN_POSITION);
        } else if (admin.getStaff() == null) {
            // Backfill cho admin đã tồn tại từ trước: gắn vào một nhân viên
            admin.setStudent(null);
            admin.setStaff(createAdminStaff());
            accountRepository.save(admin);
            logger.info("✅ Đã gắn tài khoản admin hiện có vào nhân viên '{}'.", ADMIN_POSITION);
        } else {
            logger.info("ℹ️ Tài khoản admin đã tồn tại và đã gắn nhân viên, bỏ qua.");
        }
    }

    private NhanVien createAdminStaff() {
        NhanVien nv = new NhanVien();
        nv.setFullName("Administrator");
        nv.setPosition(ADMIN_POSITION);
        return nhanVienRepository.save(nv);
    }
}
