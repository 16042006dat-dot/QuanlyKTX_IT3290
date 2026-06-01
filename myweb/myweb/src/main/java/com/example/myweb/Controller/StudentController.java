package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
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

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<StudentSummaryDTO> search(
            @RequestParam(required = false) String searchName,
            @RequestParam(required = false) String searchMssv,
            @RequestParam(required = false) Integer searchIdRoom,
            @RequestParam(required = false) String searchClass,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "mssv") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        StudentFilterDTO filterDTO = new StudentFilterDTO();
        filterDTO.setSearchName(searchName);
        filterDTO.setSearchMssv(searchMssv);
        filterDTO.setSearchIdRoom(searchIdRoom);
        filterDTO.setSearchClass(searchClass);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);
        
        return studentService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{mssv}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public StudentDetailDTO getDetail(@PathVariable String mssv) {
        return studentService.getDetail(mssv);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public StudentDetailDTO create(@Valid @RequestBody StudentCreateDTO createDTO) {
        return studentService.create(createDTO);
    }

    @PutMapping("/{mssv}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public StudentDetailDTO update(@PathVariable String mssv, @Valid @RequestBody StudentUpdateDTO updateDTO) {
        return studentService.update(mssv, updateDTO);
    }

    @DeleteMapping("/{mssv}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable String mssv) {
        studentService.delete(mssv);
    }

    @GetMapping("/availableRooms/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<StudentSummaryDTO> getAvailableRooms() {
        return studentService.getAvailableRooms();
    }

    @GetMapping("/availablePhuHuynh/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<StudentSummaryDTO> getAvailablePhuHuynh() {
        return studentService.getAvailablePhuHuynh();
    }

    @PutMapping("/{mssv}/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, String> resetPassword(@PathVariable String mssv, @RequestBody Map<String, String> request) {
        String newPassword = request.get("password");
        if (newPassword == null || newPassword.length() < 6) {
            throw new AppException("Mật khẩu phải có ít nhất 6 ký tự");
        }
        studentService.resetPassword(mssv, newPassword);
        return Map.of("message", "Đã reset mật khẩu cho sinh viên " + mssv);
    }
    
    // ⭐ SINH VIÊN TỰ ĐỔI MẬT KHẨU
    @PutMapping("/change-password")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Map<String, String> changePassword(@RequestBody Map<String, String> request) {
        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");
        
        if (newPassword == null || newPassword.length() < 6) {
            throw new AppException("Mật khẩu mới phải có ít nhất 6 ký tự");
        }
        
        studentService.changePassword(oldPassword, newPassword);
        return Map.of("message", "Đổi mật khẩu thành công");
    }
}