package com.example.myweb.Service;

import com.example.myweb.DTO.SignupRequest;
import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.Student;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.StudentRepository;
import com.example.myweb.Security.JwtUtil;
import com.example.myweb.Exception.AppException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final AccountRepository accountRepository;
    private final StudentRepository studentRepository;
    private final JwtUtil jwt;

    public AuthService(AccountRepository accountRepository, StudentRepository studentRepository, JwtUtil jwt) {
        this.accountRepository = accountRepository;
        this.studentRepository = studentRepository;
        this.jwt = jwt;
    }

    public Map<String, String> login(String username, String password) {
        logger.info("Đăng nhập: {}", username);
        Account acc = accountRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("Sai tên đăng nhập hoặc mật khẩu"));

        if (!acc.getPassword().equals(password)) {
            throw new AppException("Sai tên đăng nhập hoặc mật khẩu");
        }

        String roleWithPrefix = "ROLE_" + acc.getRole().toUpperCase();
        String token = jwt.generateToken(acc.getUsername(), roleWithPrefix);
        return Map.of(
                "token", token,
                "role", roleWithPrefix,
                "username", acc.getUsername()
        );
    }

    @Transactional
    public Map<String, String> signup(SignupRequest req) {
        logger.info("Đăng ký: username={}, mssv={}", req.getUsername(), req.getMssv());

        // ⭐ KIỂM TRA STUDENT ĐÃ TỒN TẠI TRONG HỆ THỐNG CHƯA
        Student existingStudent = studentRepository.findById(req.getMssv())
            .orElseThrow(() -> new AppException("MSSV không tồn tại trong hệ thống. Vui lòng liên hệ admin để được tạo tài khoản."));
    
        // ⭐ KIỂM TRA STUDENT ĐÃ CÓ TÀI KHOẢN CHƯA
        if (existingStudent.getAccount() != null) {
            throw new AppException("Sinh viên này đã có tài khoản. Vui lòng đăng nhập bằng MSSV của bạn.");
        }

        // Kiểm tra username đã tồn tại
        if (accountRepository.existsById(req.getUsername())) {
            throw new AppException("Tên đăng nhập đã được sử dụng");
        }

        // Kiểm tra email trùng (nếu có thay đổi email so với student hiện tại)
        if (req.getEmail() != null && !req.getEmail().equals(existingStudent.getEmail()) 
                && studentRepository.findByEmail(req.getEmail()).isPresent()) {
            throw new AppException("Email đã được sử dụng");
        }

        // Kiểm tra sdt trùng
        if (req.getSdt() != null && !req.getSdt().equals(existingStudent.getSdt()) 
                && studentRepository.findBySdt(req.getSdt()).isPresent()) {
            throw new AppException("Số điện thoại đã được sử dụng");
        }

        // ⭐ CẬP NHẬT THÔNG TIN CHO STUDENT ĐÃ TỒN TẠI (không tạo mới)
        existingStudent.setName(req.getName());
        existingStudent.setClassName(req.getClassName());
        existingStudent.setUserDate(req.getUserDate());
        existingStudent.setUserGender(req.getUserGender());
        existingStudent.setUserAddress(req.getUserAddress());
        if (req.getSdt() != null) existingStudent.setSdt(req.getSdt());
        if (req.getEmail() != null) existingStudent.setEmail(req.getEmail());

        // Tạo Account
        Account account = new Account();
        account.setUsername(req.getUsername());
        account.setPassword(req.getPassword()); // TODO: mã hóa
        account.setRole(req.getRole() != null ? req.getRole() : "USER");
        account.setStudent(existingStudent);

        // Liên kết hai chiều
        existingStudent.setAccount(account);

        // Lưu (cả student và account)
        studentRepository.save(existingStudent);
        accountRepository.save(account);

        // Tạo token trả về
        String roleWithPrefix = "ROLE_" + account.getRole().toUpperCase();
        String token = jwt.generateToken(account.getUsername(), roleWithPrefix);
        return Map.of(
                "token", token,
                "role", roleWithPrefix,
                "username", account.getUsername(),
                "message", "Đăng ký thành công"
        );
    }
}