package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.NhanVienService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/nhan-vien")
@CrossOrigin("*")
public class NhanVienController {

    private final NhanVienService nhanVienService;

    public NhanVienController(NhanVienService nhanVienService) {
        this.nhanVienService = nhanVienService;
    }

    @GetMapping("/search")
    public Page<NhanVienSummaryDTO> search(
            @RequestParam(required = false) Integer searchStaffId,
            @RequestParam(required = false) String searchName,
            @RequestParam(required = false) String position,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "staffId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        NhanVienFilterDTO filterDTO = new NhanVienFilterDTO();
        filterDTO.setSearchStaffId(searchStaffId);
        filterDTO.setSearchName(searchName);
        filterDTO.setPosition(position);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return nhanVienService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    public NhanVienDetailDTO getById(@PathVariable Integer id) {
        return nhanVienService.getDetail(id);
    }

    // Admin tạo tài khoản đăng nhập cho nhân viên
    @PostMapping("/{id}/account")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public java.util.Map<String, String> createAccount(@PathVariable Integer id,
                                                        @RequestBody java.util.Map<String, String> request) {
        nhanVienService.createAccount(id, request.get("username"), request.get("password"));
        return java.util.Map.of("message", "Đã tạo tài khoản đăng nhập cho nhân viên");
    }

    @PostMapping
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO create(@Valid @RequestBody NhanVienCreateDTO createDTO) {
        return nhanVienService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO update(@PathVariable Integer id, @Valid @RequestBody NhanVienUpdateDTO updateDTO) {
        return nhanVienService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public void delete(@PathVariable Integer id) {
        nhanVienService.delete(id);
    }

    @PostMapping("/{id}/add-subordinate/{subordinateId}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO addSubordinate(@PathVariable Integer id, @PathVariable Integer subordinateId) {
        return nhanVienService.addSubordinate(id, subordinateId);
    }

    @DeleteMapping("/{id}/remove-subordinate/{subordinateId}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO removeSubordinate(@PathVariable Integer id, @PathVariable Integer subordinateId) {
        return nhanVienService.removeSubordinate(id, subordinateId);
    }

    @PostMapping("/{id}/add-building/{buildingId}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO addBuilding(@PathVariable Integer id, @PathVariable Integer buildingId) {
        return nhanVienService.addBuilding(id, buildingId);
    }

    @DeleteMapping("/{id}/remove-building/{buildingId}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO removeBuilding(@PathVariable Integer id, @PathVariable Integer buildingId) {
        return nhanVienService.removeBuilding(id, buildingId);
    }

    // Gắn tòa nhà trực thuộc cho nhân viên (BAOVE/VESINH/BAODUONG/THUNGAN)
    @PutMapping("/{id}/set-building/{buildingId}")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO setAssignedBuilding(@PathVariable Integer id, @PathVariable Integer buildingId) {
        return nhanVienService.setAssignedBuilding(id, buildingId);
    }

    @DeleteMapping("/{id}/set-building")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public NhanVienDetailDTO removeAssignedBuilding(@PathVariable Integer id) {
        return nhanVienService.setAssignedBuilding(id, null);
    }

    @PatchMapping("/{id}/disable-account")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public java.util.Map<String, String> disableAccount(@PathVariable Integer id) {
        nhanVienService.disableAccount(id);
        return java.util.Map.of("message", "Đã vô hiệu hóa tài khoản");
    }

    @PatchMapping("/{id}/enable-account")
    @PreAuthorize("hasAuthority('STAFF_MANAGE')")
    public java.util.Map<String, String> enableAccount(@PathVariable Integer id) {
        nhanVienService.enableAccount(id);
        return java.util.Map.of("message", "Đã kích hoạt tài khoản");
    }
}