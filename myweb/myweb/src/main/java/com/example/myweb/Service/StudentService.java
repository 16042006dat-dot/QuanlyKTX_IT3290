package com.example.myweb.Service;

import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.Room;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.*;
import com.example.myweb.Mapper.StudentMapper;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.StudentRepository;
import com.example.myweb.Repository.StudentSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final AccountRepository accountRepository;
    private final RoomService roomService;
    private final StudentMapper studentMapper;

    public StudentService(StudentRepository studentRepository, 
                          AccountRepository accountRepository,
                          RoomService roomService, 
                          StudentMapper studentMapper) {
        this.studentRepository = studentRepository;
        this.accountRepository = accountRepository;
        this.roomService = roomService;
        this.studentMapper = studentMapper;
    }

    // ⭐ HÀM ÁNH XẠ SORT FIELD (THÊM VÀO)
    private String mapSortField(String sortBy) {
        if (sortBy == null) return "mssv";
        
        switch (sortBy) {
            case "mssv":
                return "mssv";
            case "name":
                return "name";
            case "className":
                return "className";  // ⭐ THÊM DÒNG NÀY
            case "maPhong":
                return "room.maPhong";
            default:
                return "mssv";
        }
    }

    public List<StudentSummaryDTO> getAll() {
        return studentRepository.findAll().stream()
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    // ⭐ SỬA METHOD NÀY - THÊM ÁNH XẠ SORT
    public Page<StudentSummaryDTO> searchAndFilter(StudentFilterDTO filterDTO) {
        // Nếu không phải admin, chỉ lấy thông tin của chính user đó
        if (!isAdmin()) {
            String currentUsername = getCurrentUsername();
            Student currentStudent = studentRepository.findByAccount_Username(currentUsername)
                    .orElse(null);
            if (currentStudent != null) {
                filterDTO.setSearchMssv(currentStudent.getMssv());
            } else {
                return Page.empty();
            }
        }
        
        Specification<Student> spec = StudentSpecification.filter(filterDTO);
        
        // ⭐ ÁNH XẠ SORT FIELD
        String sortBy = mapSortField(filterDTO.getSortBy());
        
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<Student> studentPage = studentRepository.findAll(spec, pageable);
        return studentPage.map(studentMapper::toSummaryDTO);
    }

    public StudentDetailDTO getDetail(String mssv) {
        if (isAdmin() && "admin".equals(mssv)) {
            StudentDetailDTO adminDto = new StudentDetailDTO();
            adminDto.setMssv("admin");
            adminDto.setName("Administrator");
            adminDto.setClassName("Quản trị hệ thống");
            adminDto.setUserGender("N/A");
            adminDto.setEmail("admin@ktx.com");
            adminDto.setUserAddress("Hệ thống quản lý KTX");
            adminDto.setTenPhong("Không có");
            return adminDto;
        }

        Student student = studentRepository.findById(mssv)
            .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
        
        if (!isAdmin()) {
            String currentUser = getCurrentUsername();
            Account account = student.getAccount();
            if (account == null || !account.getUsername().equals(currentUser)) {
                throw new AppException("Bạn không có quyền xem thông tin sinh viên khác");
            }
        }
        return studentMapper.toDetailDTO(student);
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    @Transactional
    public StudentDetailDTO update(String mssv, StudentUpdateDTO updateDTO) {
        Student student = studentRepository.findById(mssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));

        if (!isAdmin()) {
            String currentUsername = getCurrentUsername();
            Account account = student.getAccount();
            if (account == null || !account.getUsername().equals(currentUsername)) {
                throw new AppException("Bạn không có quyền sửa thông tin sinh viên khác");
            }
        }

        if (updateDTO.getEmail() != null) {
            studentRepository.findByEmail(updateDTO.getEmail()).ifPresent(other -> {
                if (!other.getMssv().equals(mssv)) {
                    throw new AppException("Email đã được sử dụng");
                }
            });
        }

        if (updateDTO.getSdt() != null) {
            studentRepository.findBySdt(updateDTO.getSdt()).ifPresent(other -> {
                if (!other.getMssv().equals(mssv)) {
                    throw new AppException("Số điện thoại đã được sử dụng");
                }
            });
        }

        student.setName(updateDTO.getName());
        student.setClassName(updateDTO.getClassName());
        student.setUserDate(updateDTO.getUserDate());
        student.setUserGender(updateDTO.getUserGender());
        student.setUserAddress(updateDTO.getUserAddress());
        student.setSdt(updateDTO.getSdt());
        student.setEmail(updateDTO.getEmail());

        student = studentRepository.save(student);
        return studentMapper.toDetailDTO(student);
    }

    @Transactional
    public void delete(String mssv) {
        Student student = studentRepository.findById(mssv)
            .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));

        boolean hasActiveContract = student.getHopDongs().stream()
            .anyMatch(contract -> contract.getTrangThai() != null && 
                                 contract.getTrangThai().equals("ACTIVE"));

        if (hasActiveContract) {
            throw new BusinessConstraintException(
                "Không thể xóa sinh viên vì còn có hợp đồng hiệu lực. Vui lòng hủy hợp đồng trước.",
                "hopDongs",
                mssv
            );
        }

        studentRepository.deleteById(mssv);
    }

    public List<StudentSummaryDTO> getAvailableRooms() {
        return studentRepository.findAll().stream()
            .filter(student -> student.getRoom() == null)
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    public List<StudentSummaryDTO> getAvailablePhuHuynh() {
        return studentRepository.findAll().stream()
            .filter(student -> student.getPhuHuynh() == null)
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    @Transactional
    public StudentDetailDTO create(StudentCreateDTO createDTO) {
        if (studentRepository.existsById(createDTO.getMssv())) {
            throw new AppException("STUDENT_ID_EXISTS");
        }
        
        if (accountRepository.existsById(createDTO.getMssv())) {
            throw new AppException("Tài khoản đã tồn tại với MSSV này");
        }
        
        if (createDTO.getEmail() != null && studentRepository.findByEmail(createDTO.getEmail()).isPresent()) {
            throw new AppException("Email đã được sử dụng");
        }
        
        if (createDTO.getSdt() != null && studentRepository.findBySdt(createDTO.getSdt()).isPresent()) {
            throw new AppException("Số điện thoại đã được sử dụng");
        }

        Student student = studentMapper.toEntity(createDTO);

        if (createDTO.getMaPhong() != null) {
            Room room = roomService.getRoomEntityById(createDTO.getMaPhong());
            student.setRoom(room);
        }

        Account account = new Account();
        account.setUsername(createDTO.getMssv());
        String defaultPassword = createDTO.getPassword() != null && !createDTO.getPassword().isEmpty() 
                                 ? createDTO.getPassword() 
                                 : "123456";
        account.setPassword(defaultPassword);
        account.setRole("USER");
        account.setStudent(student);
        
        student.setAccount(account);

        student = studentRepository.save(student);
        accountRepository.save(account);
        
        return studentMapper.toDetailDTO(student);
    }

    @Transactional
    public void resetPassword(String mssv, String newPassword) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền reset mật khẩu");
        }
        
        Account account = accountRepository.findById(mssv)
                .orElseThrow(() -> new AppException("Không tìm thấy tài khoản của sinh viên này"));
        account.setPassword(newPassword);
        accountRepository.save(account);
    }
    
    @Transactional
    public void changePassword(String oldPassword, String newPassword) {
        String username = getCurrentUsername();
        if (username == null || "anonymous".equals(username)) {
            throw new AppException("Không tìm thấy người dùng");
        }
        
        Account account = accountRepository.findById(username)
                .orElseThrow(() -> new AppException("Không tìm thấy tài khoản"));
        
        if (!account.getPassword().equals(oldPassword)) {
            throw new AppException("Mật khẩu cũ không đúng");
        }
        
        account.setPassword(newPassword);
        accountRepository.save(account);
    }

    public Student getStudentByUsername(String username) {
        return studentRepository.findByAccount_Username(username)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
    }

    public Student getStudentEntityById(String mssv) {
        return studentRepository.findById(mssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
    }

    @Transactional
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }
}