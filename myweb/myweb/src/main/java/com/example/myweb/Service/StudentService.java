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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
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
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    @Autowired private PermissionService perm;
    @Autowired @Lazy private NhanVienService nhanVienService;

    public StudentService(StudentRepository studentRepository,
                          AccountRepository accountRepository,
                          RoomService roomService,
                          StudentMapper studentMapper,
                          PasswordEncoder passwordEncoder,
                          AuditLogService auditLogService) {
        this.studentRepository = studentRepository;
        this.accountRepository = accountRepository;
        this.roomService = roomService;
        this.studentMapper = studentMapper;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "studentId";

        switch (sortBy) {
            case "studentId":
                return "studentId";
            case "fullName":
                return "fullName";
            case "className":
                return "className";
            case "roomId":
                return "room.roomId";
            default:
                return "studentId";
        }
    }

    public List<StudentSummaryDTO> getAll() {
        return studentRepository.findAll().stream()
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    public Page<StudentSummaryDTO> searchAndFilter(StudentFilterDTO filterDTO) {
        Specification<Student> spec = StudentSpecification.filter(filterDTO);

        if (!isAdmin()) {
            if (isQuanLy()) {
                // Quản lý tòa: chỉ thấy sinh viên thuộc các tòa mình quản lý
                List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
                spec = spec.and(StudentSpecification.inBuildings(buildingIds));
            } else {
                // Sinh viên: chỉ thấy chính mình
                String currentUsername = getCurrentUsername();
                Student currentStudent = studentRepository.findByAccount_Username(currentUsername)
                        .orElse(null);
                if (currentStudent != null) {
                    filterDTO.setSearchStudentId(currentStudent.getStudentId());
                    spec = StudentSpecification.filter(filterDTO);
                } else {
                    return Page.empty();
                }
            }
        }

        String sortBy = mapSortField(filterDTO.getSortBy());

        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<Student> studentPage = studentRepository.findAll(spec, pageable);
        return studentPage.map(s -> {
            StudentSummaryDTO dto = studentMapper.toSummaryDTO(s);
            accountRepository.findById(s.getStudentId())
                    .ifPresent(acc -> dto.setAccountActive(!acc.isDeleted()));
            return dto;
        });
    }

    public StudentDetailDTO getDetail(String studentId) {
        if (isAdmin() && "admin".equals(studentId)) {
            StudentDetailDTO adminDto = new StudentDetailDTO();
            adminDto.setStudentId("admin");
            adminDto.setFullName("Administrator");
            adminDto.setClassName("Quản trị hệ thống");
            adminDto.setGender("N/A");
            adminDto.setEmail("admin@ktx.com");
            adminDto.setAddress("Hệ thống quản lý KTX");
            adminDto.setRoomName("Không có");
            return adminDto;
        }

        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        if (!canManage(student)) {
            throw new AppException("Bạn không có quyền xem thông tin sinh viên này");
        }
        return studentMapper.toDetailDTO(student);
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private boolean isQuanLy() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_QUANLY"));
    }

    // Người đang đăng nhập có quyền xem/sửa sinh viên này không:
    // Admin, hoặc chính chủ tài khoản, hoặc Quản lý của tòa mà sinh viên đang ở.
    private boolean canManage(Student student) {
        if (isAdmin()) return true;

        String currentUser = getCurrentUsername();
        Account account = student.getAccount();
        if (account != null && account.getUsername().equals(currentUser)) return true;

        if (isQuanLy() && student.getRoom() != null && student.getRoom().getBuilding() != null) {
            List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
            return buildingIds.contains(student.getRoom().getBuilding().getBuildingId());
        }
        return false;
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    @Transactional
    public StudentDetailDTO update(String studentId, StudentUpdateDTO updateDTO) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        if (!canManage(student)) {
            throw new AppException("Bạn không có quyền sửa thông tin sinh viên này");
        }

        if (updateDTO.getEmail() != null) {
            studentRepository.findByEmail(updateDTO.getEmail()).ifPresent(other -> {
                if (!other.getStudentId().equals(studentId)) {
                    throw new AppException("Email đã được sử dụng");
                }
            });
        }

        if (updateDTO.getPhone() != null) {
            studentRepository.findByPhone(updateDTO.getPhone()).ifPresent(other -> {
                if (!other.getStudentId().equals(studentId)) {
                    throw new AppException("Số điện thoại đã được sử dụng");
                }
            });
        }

        student.setFullName(updateDTO.getFullName());
        student.setClassName(updateDTO.getClassName());
        student.setBirthDate(updateDTO.getBirthDate());
        student.setGender(updateDTO.getGender());
        student.setAddress(updateDTO.getAddress());
        student.setPhone(updateDTO.getPhone());
        student.setEmail(updateDTO.getEmail());

        // Thông tin cá nhân bổ sung
        student.setIdCard(updateDTO.getIdCard());
        student.setEthnicity(updateDTO.getEthnicity());
        student.setPriorityGroup(updateDTO.getPriorityGroup());

        // Lớp học / ngành trúng tuyển
        student.setMajor(updateDTO.getMajor());
        student.setMajorCode(updateDTO.getMajorCode());
        student.setCourse(updateDTO.getCourse());

        // Hộ khẩu
        student.setProvince(updateDTO.getProvince());
        student.setDistrict(updateDTO.getDistrict());
        student.setWard(updateDTO.getWard());
        student.setContactInfo(updateDTO.getContactInfo());

        // Nhân thân - Bố
        student.setFatherName(updateDTO.getFatherName());
        student.setFatherBirthYear(updateDTO.getFatherBirthYear());
        student.setFatherPhone(updateDTO.getFatherPhone());
        student.setFatherAddress(updateDTO.getFatherAddress());

        // Nhân thân - Mẹ
        student.setMotherName(updateDTO.getMotherName());
        student.setMotherBirthYear(updateDTO.getMotherBirthYear());
        student.setMotherPhone(updateDTO.getMotherPhone());
        student.setMotherAddress(updateDTO.getMotherAddress());

        student = studentRepository.save(student);
        return studentMapper.toDetailDTO(student);
    }

    @Transactional
    public void delete(String studentId) {
        perm.require("STUDENT_DELETE");
        Student student = studentRepository.findById(studentId)
            .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        boolean hasActiveContract = student.getContracts().stream()
            .anyMatch(contract -> contract.getStatus() != null &&
                                 contract.getStatus().equals("ACTIVE"));

        if (hasActiveContract) {
            throw new BusinessConstraintException(
                "Không thể xóa sinh viên vì còn có hợp đồng hiệu lực. Vui lòng hủy hợp đồng trước.",
                "contracts",
                studentId
            );
        }

        studentRepository.deleteById(studentId);
    }

    public List<StudentSummaryDTO> getAvailableRooms() {
        return studentRepository.findAll().stream()
            .filter(student -> student.getRoom() == null)
            .map(studentMapper::toSummaryDTO)
            .collect(Collectors.toList());
    }

    @Transactional
    public StudentDetailDTO create(StudentCreateDTO createDTO) {
        perm.require("STUDENT_CREATE");
        if (studentRepository.existsById(createDTO.getStudentId())) {
            throw new AppException("Mã sinh viên này đã được sử dụng");
        }

        if (accountRepository.existsById(createDTO.getStudentId())) {
            throw new AppException("Tài khoản đã tồn tại với MSSV này");
        }

        if (createDTO.getEmail() != null && studentRepository.findByEmail(createDTO.getEmail()).isPresent()) {
            throw new AppException("Email đã được sử dụng");
        }

        if (createDTO.getPhone() != null && studentRepository.findByPhone(createDTO.getPhone()).isPresent()) {
            throw new AppException("Số điện thoại đã được sử dụng");
        }

        Student student = studentMapper.toEntity(createDTO);

        if (createDTO.getRoomId() != null) {
            Room room = roomService.getRoomEntityById(createDTO.getRoomId());
            student.setRoom(room);
        }

        Account account = new Account();
        account.setUsername(createDTO.getStudentId());
        String rawPassword = createDTO.getPassword() != null && !createDTO.getPassword().isEmpty()
                                 ? createDTO.getPassword()
                                 : "123456";
        account.setPassword(passwordEncoder.encode(rawPassword));
        account.setRole("USER");
        account.setStudent(student);

        student.setAccount(account);

        student = studentRepository.save(student);
        accountRepository.save(account);

        return studentMapper.toDetailDTO(student);
    }

    @Transactional
    public void disableAccount(String studentId) {
        perm.require("ACCOUNT_MANAGE");
        Account acc = accountRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Sinh viên này chưa có tài khoản"));
        acc.setDeleted(true);
        acc.setTokenVersion(acc.getTokenVersion() + 1);
        accountRepository.save(acc);
        auditLogService.log("account", acc.getUsername(), "UPDATE", "active", "disabled");
    }

    @Transactional
    public void enableAccount(String studentId) {
        perm.require("ACCOUNT_MANAGE");
        Account acc = accountRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Sinh viên này chưa có tài khoản"));
        acc.setDeleted(false);
        accountRepository.save(acc);
        auditLogService.log("account", acc.getUsername(), "UPDATE", "disabled", "active");
    }

    @Transactional
    public void resetPassword(String studentId, String newPassword) {
        perm.require("ACCOUNT_MANAGE");

        Account account = accountRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy tài khoản của sinh viên này"));
        account.setPassword(passwordEncoder.encode(newPassword));
        account.setTokenVersion(account.getTokenVersion() + 1);
        accountRepository.save(account);
        auditLogService.log("account", studentId, "UPDATE", "password reset by admin", null);
    }

    @Transactional
    public void changePassword(String oldPassword, String newPassword) {
        String username = getCurrentUsername();
        if (username == null || "anonymous".equals(username)) {
            throw new AppException("Không tìm thấy người dùng");
        }

        Account account = accountRepository.findById(username)
                .orElseThrow(() -> new AppException("Không tìm thấy tài khoản"));

        if (!passwordEncoder.matches(oldPassword, account.getPassword())) {
            throw new AppException("Mật khẩu cũ không đúng");
        }

        account.setPassword(passwordEncoder.encode(newPassword));
        account.setTokenVersion(account.getTokenVersion() + 1);
        accountRepository.save(account);
        auditLogService.log("account", username, "UPDATE", "password changed", null);
    }

    @Transactional
    public StudentDetailDTO updateAvatar(String studentId, String avatarUrl) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        if (!canManage(student)) {
            throw new AppException("Bạn không có quyền sửa ảnh đại diện sinh viên này");
        }

        if (avatarUrl != null && !avatarUrl.startsWith("data:image/")) {
            throw new AppException("Ảnh không hợp lệ");
        }

        student.setAvatarUrl(avatarUrl);
        student = studentRepository.save(student);
        return studentMapper.toDetailDTO(student);
    }

    public Student getStudentByUsername(String username) {
        return studentRepository.findByAccount_Username(username)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));
    }

    public Student getStudentEntityById(String studentId) {
        return studentRepository.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));
    }

    @Transactional
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }

    // USER xem thông tin phòng của mình
    public StudentDetailDTO getMyInfo() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new AppException("Không xác định được người dùng");
        Student student = studentRepository.findByAccount_Username(auth.getName())
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));
        return studentMapper.toDetailDTO(student);
    }

    // BAOVE xem danh sách sinh viên đang ở trong tòa của mình
    public List<StudentSummaryDTO> getStudentsInBuilding(List<Integer> buildingIds) {
        return studentRepository.findAll().stream()
                .filter(s -> s.getRoom() != null && s.getRoom().getBuilding() != null
                        && buildingIds.contains(s.getRoom().getBuilding().getBuildingId()))
                .map(studentMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }
}
