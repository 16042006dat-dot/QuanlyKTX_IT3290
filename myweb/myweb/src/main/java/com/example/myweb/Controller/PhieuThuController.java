package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.PhieuThuService;
import jakarta.validation.Valid;

import java.time.LocalDate;

import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/phieu-thu")
@CrossOrigin("*")
public class PhieuThuController {

    private final PhieuThuService phieuThuService;

    public PhieuThuController(PhieuThuService phieuThuService) {
        this.phieuThuService = phieuThuService;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<PhieuThuSummaryDTO> search(
            @RequestParam(required = false) Integer maPhieu,
            @RequestParam(required = false) String trangThaiPhieuThu,
            @RequestParam(required = false) String studentMssv,
            @RequestParam(required = false) String studentName,
            @RequestParam(required = false) Integer maHoaDon,
            @RequestParam(required = false) String ngayDong,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maPhieu") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhieuThuFilterDTO filterDTO = new PhieuThuFilterDTO();
        filterDTO.setTrangThaiPhieuThu(trangThaiPhieuThu);
        filterDTO.setStudentMssv(studentMssv);
        filterDTO.setStudentName(studentName);
        filterDTO.setMaHoaDon(maHoaDon);
        filterDTO.setMaPhieu(maPhieu);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        if (ngayDong != null && !ngayDong.isEmpty()) {
            try {
                filterDTO.setNgayDong(LocalDate.parse(ngayDong));
            } catch (Exception e) {
                // Bỏ qua nếu parse lỗi
            }
        }
        return phieuThuService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<PhieuThuSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maPhieu") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        PhieuThuFilterDTO filterDTO = new PhieuThuFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);
        
        return phieuThuService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public PhieuThuDetailDTO getById(@PathVariable Integer id) {
        return phieuThuService.getDetail(id);
    }

    @PostMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public PhieuThuDetailDTO pay(@PathVariable Integer id) {
        return phieuThuService.pay(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public PhieuThuDetailDTO create(@Valid @RequestBody PhieuThuCreateDTO createDTO) {
        return phieuThuService.create(createDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        phieuThuService.delete(id);
    }
}