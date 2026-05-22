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
    private final AccountRepository accountRepository;  // ⭐ THÊM
    private final RoomService roomService;
    private final StudentMapper studentMapper;

    public StudentService(StudentRepository studentRepository, 
                          AccountRepository accountRepository,  // ⭐ THÊM
                          RoomService roomService, 
                          StudentMapper studentMapper) {
        this.studentRepository = studentRepository;
        this.accountRepository = accountRepository;  // ⭐ THÊM
        this.roomService = roomService;
        this.studentMapper = studentMapper;
    }

    public List<StudentSummaryDTO> getAll() {
        return studentRepository.findAll().stream()
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    public Page<StudentSummaryDTO> searchAndFilter(StudentFilterDTO filterDTO) {
        Specification<Student> spec = StudentSpecification.filter(filterDTO);
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            filterDTO.getSortBy());
        Pageable pageable = PageRequest.of(
            filterDTO.getPage(),
            filterDTO.getSize(),
            sort
        );
        Page<Student> studentPage = studentRepository.findAll(spec, pageable);
        return studentPage.map(studentMapper::toSummaryDTO);
    }

    public StudentDetailDTO getDetail(String mssv) {
        // 🔥 XỬ LÝ ĐẶC BIỆT CHO ADMIN
        // Nếu là admin đang cố lấy thông tin của chính mình (không có trong bảng student)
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
        
        // Kiểm tra quyền: nếu không phải admin và không phải là sinh viên đang truy cập
        if (!isAdmin()) {
            String currentUser = getCurrentUsername();
            // Tìm account của student này để so sánh username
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
    public StudentDetailDTO update(String mssv, StudentCreateDTO updateDTO) {
        Student student = studentRepository.findById(mssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));

        // Kiểm tra quyền: nếu không phải ADMIN thì chỉ được sửa chính mình
        if (!isAdmin()) {
            String currentUsername = getCurrentUsername();
            Account account = student.getAccount();
            if (account == null || !account.getUsername().equals(currentUsername)) {
                throw new AppException("Bạn không có quyền sửa thông tin sinh viên khác");
            }
        }

        // Kiểm tra email trùng (loại trừ chính student này)
        if (updateDTO.getEmail() != null) {
            studentRepository.findByEmail(updateDTO.getEmail()).ifPresent(other -> {
                if (!other.getMssv().equals(mssv)) {
                    throw new AppException("Email đã được sử dụng");
                }
            });
        }

        // Kiểm tra sdt trùng
        if (updateDTO.getSdt() != null) {
            studentRepository.findBySdt(updateDTO.getSdt()).ifPresent(other -> {
                if (!other.getMssv().equals(mssv)) {
                    throw new AppException("Số điện thoại đã được sử dụng");
                }
            });
        }

        studentMapper.updateEntityFromDTO(updateDTO, student);

        if (updateDTO.getMaPhong() != null) {
            Room room = roomService.getRoomEntityById(updateDTO.getMaPhong());
            student.setRoom(room);
        } else {
            student.setRoom(null);
        }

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

    public List<StudentSummaryDTO> getAvailable() {
        return studentRepository.findAll().stream()
            .filter(student -> student.getRoom() == null)
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    @Transactional
    public StudentDetailDTO create(StudentCreateDTO createDTO) {
        // Kiểm tra MSSV đã tồn tại
        if (studentRepository.existsById(createDTO.getMssv())) {
            throw new AppException("STUDENT_ID_EXISTS");
        }
        
        // ⭐ Kiểm tra username (mssv) đã có tài khoản chưa
        if (accountRepository.existsById(createDTO.getMssv())) {
            throw new AppException("Tài khoản đã tồn tại với MSSV này");
        }
        
        // Kiểm tra email trùng
        if (createDTO.getEmail() != null && studentRepository.findByEmail(createDTO.getEmail()).isPresent()) {
            throw new AppException("Email đã được sử dụng");
        }
        
        // Kiểm tra sdt trùng
        if (createDTO.getSdt() != null && studentRepository.findBySdt(createDTO.getSdt()).isPresent()) {
            throw new AppException("Số điện thoại đã được sử dụng");
        }

        // Tạo Student entity
        Student student = studentMapper.toEntity(createDTO);

        // Xử lý phòng nếu có
        if (createDTO.getMaPhong() != null) {
            Room room = roomService.getRoomEntityById(createDTO.getMaPhong());
            student.setRoom(room);
        }

        // ⭐ Tạo Account cho student
        Account account = new Account();
        account.setUsername(createDTO.getMssv());  // username = mssv
        // Nếu admin nhập password thì dùng, nếu không thì mặc định là "123456"
        String defaultPassword = createDTO.getPassword() != null && !createDTO.getPassword().isEmpty() 
                                 ? createDTO.getPassword() 
                                 : "123456";
        account.setPassword(defaultPassword);
        account.setRole("USER");
        account.setStudent(student);
        
        // Liên kết hai chiều
        student.setAccount(account);

        // Lưu Student (cascade sẽ không tự lưu account, phải lưu riêng)
        student = studentRepository.save(student);
        accountRepository.save(account);
        
        return studentMapper.toDetailDTO(student);
    }

    // ⭐ THÊM METHOD RESET PASSWORD (nếu cần)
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

    // Thêm method này
    public Student getStudentByUsername(String username) {
        return studentRepository.findByAccount_Username(username)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
    }

    public Student getStudentEntityById(String mssv) {
        return studentRepository.findById(mssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
    }

    // Trong StudentService.java, thêm method này:
    @Transactional
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }
}