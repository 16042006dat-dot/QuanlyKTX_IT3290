package com.example.myweb.Service;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.PhuHuynh;
import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.PhuHuynhMapper;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.PhuHuynhRepository;
import com.example.myweb.Repository.PhuHuynhSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PhuHuynhService {

    private final PhuHuynhRepository phuHuynhRepository;
    private final StudentService studentService;
    private final PhuHuynhMapper phuHuynhMapper;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    public PhuHuynhService(PhuHuynhRepository phuHuynhRepository,
                           StudentService studentService,
                           PhuHuynhMapper phuHuynhMapper,
                           AccountRepository accountRepository,
                           PasswordEncoder passwordEncoder) {
        this.phuHuynhRepository = phuHuynhRepository;
        this.studentService = studentService;
        this.phuHuynhMapper = phuHuynhMapper;
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "parentId";
        switch (sortBy) {
            case "parentId": return "parentId";
            case "fullName": return "fullName";
            default: return "parentId";
        }
    }

    public Page<PhuHuynhSummaryDTO> searchAndFilter(PhuHuynhFilterDTO filterDTO) {
        Specification<PhuHuynh> spec = PhuHuynhSpecification.filter(filterDTO);
        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<PhuHuynh> page = phuHuynhRepository.findAll(spec, pageable);
        return page.map(phuHuynhMapper::toSummaryDTO);
    }

    public PhuHuynhDetailDTO getDetail(Integer id) {
        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        return phuHuynhMapper.toDetailDTO(ph);
    }

    @Transactional
    public PhuHuynhDetailDTO create(PhuHuynhCreateDTO createDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo phụ huynh");
        }

        if (phuHuynhRepository.existsById(createDTO.getParentId())) {
            throw new AppException("Mã phụ huynh đã tồn tại");
        }

        PhuHuynh ph = phuHuynhMapper.toEntity(createDTO);
        PhuHuynh saved = phuHuynhRepository.save(ph);
        return phuHuynhMapper.toDetailDTO(saved);
    }

    @Transactional
    public PhuHuynhDetailDTO update(Integer id, PhuHuynhCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật phụ huynh");
        }

        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));

        ph.setFullName(updateDTO.getFullName());
        ph.setAddress(updateDTO.getAddress());
        ph.setOccupation(updateDTO.getOccupation());
        ph.setPhoneNumbers(updateDTO.getPhoneNumbers());

        PhuHuynh saved = phuHuynhRepository.save(ph);
        return phuHuynhMapper.toDetailDTO(saved);
    }

    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa phụ huynh");
        }

        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));

        for (Student student : ph.getStudents()) {
            student.setParent(null);
            studentService.saveStudent(student);
        }

        phuHuynhRepository.delete(ph);
    }

    @Transactional
    public PhuHuynhDetailDTO addStudent(Integer phId, String studentId) {
        PhuHuynh ph = phuHuynhRepository.findById(phId)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        Student student = studentService.getStudentEntityById(studentId);

        if (student.getParent() != null) {
            throw new AppException("Sinh viên đã có phụ huynh khác");
        }

        ph.addStudent(student);
        studentService.saveStudent(student);

        return phuHuynhMapper.toDetailDTO(ph);
    }

    @Transactional
    public PhuHuynhDetailDTO removeStudent(Integer phId, String studentId) {
        PhuHuynh ph = phuHuynhRepository.findById(phId)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        Student student = studentService.getStudentEntityById(studentId);

        if (student.getParent() == null || !student.getParent().getParentId().equals(phId)) {
            throw new AppException("Sinh viên không thuộc phụ huynh này");
        }

        ph.removeStudent(student);
        studentService.saveStudent(student);

        return phuHuynhMapper.toDetailDTO(ph);
    }

    // Admin tạo tài khoản PHUHUYNH cho phụ huynh
    @Transactional
    public void createAccount(Integer parentId, String username, String password) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo tài khoản");
        }
        PhuHuynh ph = phuHuynhRepository.findById(parentId)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        if (accountRepository.existsById(username)) {
            throw new AppException("Tên đăng nhập đã được sử dụng");
        }
        if (ph.getAccount() != null) {
            throw new AppException("Phụ huynh này đã có tài khoản");
        }
        Account account = new Account();
        account.setUsername(username);
        account.setPassword(passwordEncoder.encode(password));
        account.setRole("PHUHUYNH");
        account.setParent(ph);
        accountRepository.save(account);
    }

    // PHUHUYNH xem thông tin của mình (danh sách con, phòng con đang ở)
    public PhuHuynhDetailDTO getMyInfo() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new AppException("Không xác định được người dùng");
        Account account = accountRepository.findById(auth.getName())
                .orElseThrow(() -> new AppException("Không tìm thấy tài khoản"));
        PhuHuynh ph = account.getParent();
        if (ph == null) throw new AppException("Tài khoản không gắn với phụ huynh nào");
        return phuHuynhMapper.toDetailDTO(ph);
    }
}
