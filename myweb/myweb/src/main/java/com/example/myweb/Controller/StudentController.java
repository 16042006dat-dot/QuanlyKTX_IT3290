package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Service.NhanVienService;
import com.example.myweb.Service.StudentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/students")
@CrossOrigin("*")
public class StudentController {

    private final StudentService studentService;
    private final NhanVienService nhanVienService;

    public StudentController(StudentService studentService, NhanVienService nhanVienService) {
        this.studentService = studentService;
        this.nhanVienService = nhanVienService;
    }

    @GetMapping
    public Page<StudentSummaryDTO> search(
            @RequestParam(required = false) String searchName,
            @RequestParam(required = false) String searchStudentId,
            @RequestParam(required = false) Integer searchRoomId,
            @RequestParam(required = false) String searchClass,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        StudentFilterDTO filterDTO = new StudentFilterDTO();
        filterDTO.setSearchName(searchName);
        filterDTO.setSearchStudentId(searchStudentId);
        filterDTO.setSearchRoomId(searchRoomId);
        filterDTO.setSearchClass(searchClass);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return studentService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{studentId}")
    public StudentDetailDTO getDetail(@PathVariable String studentId) {
        return studentService.getDetail(studentId);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STUDENT_CREATE')")
    public StudentDetailDTO create(@Valid @RequestBody StudentCreateDTO createDTO) {
        return studentService.create(createDTO);
    }

    @PutMapping("/{studentId}")
    public StudentDetailDTO update(@PathVariable String studentId, @Valid @RequestBody StudentUpdateDTO updateDTO) {
        return studentService.update(studentId, updateDTO);
    }

    @DeleteMapping("/{studentId}")
    @PreAuthorize("hasAuthority('STUDENT_DELETE')")
    public void delete(@PathVariable String studentId) {
        studentService.delete(studentId);
    }

    @GetMapping("/availableRooms/list")
    public List<StudentSummaryDTO> getAvailableRooms() {
        return studentService.getAvailableRooms();
    }

    @PutMapping("/{studentId}/reset-password")
    @PreAuthorize("hasAuthority('ACCOUNT_MANAGE')")
    public Map<String, String> resetPassword(@PathVariable String studentId, @RequestBody Map<String, String> request) {
        String newPassword = request.get("password");
        if (newPassword == null || newPassword.length() < 6) {
            throw new AppException("Mật khẩu phải có ít nhất 6 ký tự");
        }
        studentService.resetPassword(studentId, newPassword);
        return Map.of("message", "Đã reset mật khẩu cho sinh viên " + studentId);
    }

    @PatchMapping("/{studentId}/disable-account")
    @PreAuthorize("hasAuthority('ACCOUNT_MANAGE')")
    public Map<String, String> disableAccount(@PathVariable String studentId) {
        studentService.disableAccount(studentId);
        return Map.of("message", "Đã tạm dừng tài khoản sinh viên");
    }

    @PatchMapping("/{studentId}/enable-account")
    @PreAuthorize("hasAuthority('ACCOUNT_MANAGE')")
    public Map<String, String> enableAccount(@PathVariable String studentId) {
        studentService.enableAccount(studentId);
        return Map.of("message", "Đã kích hoạt tài khoản sinh viên");
    }

    @PutMapping("/change-password")
    public Map<String, String> changePassword(@RequestBody Map<String, String> request) {
        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");

        if (newPassword == null || newPassword.length() < 6) {
            throw new AppException("Mật khẩu mới phải có ít nhất 6 ký tự");
        }

        studentService.changePassword(oldPassword, newPassword);
        return Map.of("message", "Đổi mật khẩu thành công");
    }

    // Cập nhật ảnh đại diện (sinh viên tự đổi, hoặc admin/quản lý)
    @PutMapping("/{studentId}/avatar")
    public StudentDetailDTO updateAvatar(@PathVariable String studentId, @RequestBody Map<String, String> request) {
        return studentService.updateAvatar(studentId, request.get("avatar"));
    }

    // USER xem thông tin phòng của mình
    @GetMapping("/my-room")
    public StudentDetailDTO getMyRoom() {
        return studentService.getMyInfo();
    }

    // BAOVE xem sinh viên đang ở trong tòa của mình
    @GetMapping("/in-building")
    public List<StudentSummaryDTO> getStudentsInBuilding() {
        List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
        return studentService.getStudentsInBuilding(buildingIds);
    }
}