package com.example.myweb.Service;

import com.example.myweb.DTO.SignupRequest;
import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.Student;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.StudentRepository;
import com.example.myweb.Security.JwtUtil;
import com.example.myweb.Exception.AppException;
import org.springframework.security.crypto.password.PasswordEncoder;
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
    private final PasswordEncoder passwordEncoder;

    public AuthService(AccountRepository accountRepository, StudentRepository studentRepository,
                       JwtUtil jwt, PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.studentRepository = studentRepository;
        this.jwt = jwt;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, String> login(String username, String password) {
        logger.info("Đăng nhập: {}", username);
        Account acc = accountRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("Sai tên đăng nhập hoặc mật khẩu"));

        // SQL Server collation mặc định không phân biệt hoa/thường nên "ADMIN" vẫn khớp "admin".
        // Bắt buộc tên đăng nhập trùng đúng chữ hoa/thường cho mọi tài khoản.
        if (!acc.getUsername().equals(username)) {
            throw new AppException("Sai tên đăng nhập hoặc mật khẩu");
        }

        if (!passwordEncoder.matches(password, acc.getPassword())) {
            throw new AppException("Sai tên đăng nhập hoặc mật khẩu");
        }

        if (acc.isDeleted()) {
            throw new AppException("Tài khoản đã bị vô hiệu hóa");
        }

        String roleWithPrefix = "ROLE_" + acc.getRole().toUpperCase();
        String token = jwt.generateToken(acc.getUsername(), acc.getTokenVersion());
        
        String fullName = acc.getUsername();
        if (acc.getStudent() != null && acc.getStudent().getFullName() != null) {
            fullName = acc.getStudent().getFullName();
        } else if (acc.getStaff() != null && acc.getStaff().getFullName() != null) {
            fullName = acc.getStaff().getFullName();
        }

        return Map.of(
                "token", token,
                "role", roleWithPrefix,
                "username", acc.getUsername(),
                "fullName", fullName
        );
    }

    @Transactional
    public Map<String, String> signup(SignupRequest req) {
        logger.info("Đăng ký: username={}, studentId={}", req.getStudentId(), req.getStudentId());

        if (accountRepository.existsById(req.getUsername())) {
            throw new AppException("Tên đăng nhập đã được sử dụng");
        }

        Student student = studentRepository.findById(req.getStudentId())
            .orElseGet(() -> {
                logger.info("Tạo student mới: {}", req.getStudentId());
                Student newStudent = new Student();
                newStudent.setStudentId(req.getStudentId());
                return newStudent;
            });

        if (student.getAccount() != null) {
            throw new AppException("Sinh viên này đã có tài khoản. Vui lòng đăng nhập bằng MSSV của bạn.");
        }

        if (req.getEmail() != null && (student.getEmail() == null || !req.getEmail().equals(student.getEmail()))) {
            if (studentRepository.findByEmail(req.getEmail()).isPresent()) {
                throw new AppException("Email đã được sử dụng");
            }
        }

        if (req.getPhone() != null && (student.getPhone() == null || !req.getPhone().equals(student.getPhone()))) {
            if (studentRepository.findByPhone(req.getPhone()).isPresent()) {
                throw new AppException("Số điện thoại đã được sử dụng");
            }
        }

        student.setFullName(req.getFullName());
        student.setClassName(req.getClassName());
        student.setBirthDate(req.getBirthDate());
        student.setGender(req.getGender());
        student.setAddress(req.getAddress());
        if (req.getPhone() != null) student.setPhone(req.getPhone());
        if (req.getEmail() != null) student.setEmail(req.getEmail());

        Account account = new Account();
        account.setUsername(req.getStudentId());
        account.setPassword(passwordEncoder.encode(req.getPassword()));
        account.setRole(req.getRole() != null ? req.getRole() : "USER");
        account.setStudent(student);

        student.setAccount(account);

        studentRepository.save(student);
        accountRepository.save(account);

        String roleWithPrefix = "ROLE_" + account.getRole().toUpperCase();
        String token = jwt.generateToken(account.getUsername(), account.getTokenVersion());
        return Map.of(
                "token", token,
                "role", roleWithPrefix,
                "username", account.getUsername(),
                "message", "Đăng ký thành công"
        );
    }
}
