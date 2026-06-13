package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.PhuHuynhService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/phu-huynh")
@CrossOrigin("*")
public class PhuHuynhController {

    private final PhuHuynhService phuHuynhService;

    public PhuHuynhController(PhuHuynhService phuHuynhService) {
        this.phuHuynhService = phuHuynhService;
    }

    @GetMapping("/search")
    public Page<PhuHuynhSummaryDTO> search(
            @RequestParam(required = false) String searchFullName,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String studentName,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "parentId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhuHuynhFilterDTO filterDTO = new PhuHuynhFilterDTO();
        filterDTO.setSearchFullName(searchFullName);
        filterDTO.setStudentId(studentId);
        filterDTO.setStudentName(studentName);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return phuHuynhService.searchAndFilter(filterDTO);
    }

    @GetMapping
    public Page<PhuHuynhSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "parentId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhuHuynhFilterDTO filterDTO = new PhuHuynhFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return phuHuynhService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    public PhuHuynhDetailDTO getById(@PathVariable Integer id) {
        return phuHuynhService.getDetail(id);
    }

    @PostMapping
    public PhuHuynhDetailDTO create(@Valid @RequestBody PhuHuynhCreateDTO createDTO) {
        return phuHuynhService.create(createDTO);
    }

    @PutMapping("/{id}")
    public PhuHuynhDetailDTO update(@PathVariable Integer id, @Valid @RequestBody PhuHuynhCreateDTO updateDTO) {
        return phuHuynhService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        phuHuynhService.delete(id);
    }

    @PostMapping("/{id}/add-student/{studentId}")
    public PhuHuynhDetailDTO addStudent(@PathVariable Integer id, @PathVariable String studentId) {
        return phuHuynhService.addStudent(id, studentId);
    }

    @DeleteMapping("/{id}/remove-student/{studentId}")
    public PhuHuynhDetailDTO removeStudent(@PathVariable Integer id, @PathVariable String studentId) {
        return phuHuynhService.removeStudent(id, studentId);
    }

    // Admin tạo tài khoản đăng nhập cho phụ huynh
    @PostMapping("/{id}/account")
    public Map<String, String> createAccount(@PathVariable Integer id,
                                              @RequestBody Map<String, String> request) {
        phuHuynhService.createAccount(id, request.get("username"), request.get("password"));
        return Map.of("message", "Đã tạo tài khoản đăng nhập cho phụ huynh");
    }

    // Phụ huynh xem thông tin của mình
    @GetMapping("/me")
    public PhuHuynhDetailDTO getMyInfo() {
        return phuHuynhService.getMyInfo();
    }
}