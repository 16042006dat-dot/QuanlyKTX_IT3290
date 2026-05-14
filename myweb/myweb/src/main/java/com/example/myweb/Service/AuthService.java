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
        logger.info("Đăng ký: username={}, mssv={}", req.getMssv(), req.getMssv());

        // Kiểm tra username đã tồn tại
        if (accountRepository.existsById(req.getUsername())) {
            throw new AppException("Tên đăng nhập đã được sử dụng");
        }

        // ⭐ TÌM HOẶC TẠO STUDENT NẾU CHƯA TỒN TẠI
        Student student = studentRepository.findById(req.getMssv())
            .orElseGet(() -> {
                // Nếu student chưa tồn tại, tạo mới
                logger.info("Tạo student mới: {}", req.getMssv());
                Student newStudent = new Student();
                newStudent.setMssv(req.getMssv());
                return newStudent;
            });

        // ⭐ KIỂM TRA STUDENT ĐÃ CÓ TÀI KHOẢN CHƯA
        if (student.getAccount() != null) {
            throw new AppException("Sinh viên này đã có tài khoản. Vui lòng đăng nhập bằng MSSV của bạn.");
        }

        // Kiểm tra email trùng (nếu có)
        if (req.getEmail() != null && (student.getEmail() == null || !req.getEmail().equals(student.getEmail()))) {
            if (studentRepository.findByEmail(req.getEmail()).isPresent()) {
                throw new AppException("Email đã được sử dụng");
            }
        }

        // Kiểm tra sdt trùng (nếu có)
        if (req.getSdt() != null && (student.getSdt() == null || !req.getSdt().equals(student.getSdt()))) {
            if (studentRepository.findBySdt(req.getSdt()).isPresent()) {
                throw new AppException("Số điện thoại đã được sử dụng");
            }
        }

        // ⭐ CẬP NHẬT HOẶC TẠO THÔNG TIN CHO STUDENT
        student.setName(req.getName());
        student.setClassName(req.getClassName());
        student.setUserDate(req.getUserDate());
        student.setUserGender(req.getUserGender());
        student.setUserAddress(req.getUserAddress());
        if (req.getSdt() != null) student.setSdt(req.getSdt());
        if (req.getEmail() != null) student.setEmail(req.getEmail());

        // Tạo Account với username = MSSV
        Account account = new Account();
        account.setUsername(req.getMssv()); // ⭐ Username = MSSV
        account.setPassword(req.getPassword()); // TODO: mã hóa
        account.setRole(req.getRole() != null ? req.getRole() : "USER");
        account.setStudent(student);

        // Liên kết hai chiều
        student.setAccount(account);

        // Lưu (cả student và account)
        studentRepository.save(student);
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