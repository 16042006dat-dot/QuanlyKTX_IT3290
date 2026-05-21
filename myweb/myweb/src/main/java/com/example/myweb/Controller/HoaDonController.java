package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.HoaDonService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/hoa-don")
@CrossOrigin("*")
public class HoaDonController {

    private final HoaDonService hoaDonService;

    public HoaDonController(HoaDonService hoaDonService) {
        this.hoaDonService = hoaDonService;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<HoaDonSummaryDTO> search(
            @RequestParam(required = false) String trangThaiHoaDon,
            @RequestParam(required = false) Integer maPhong,
            @RequestParam(required = false) Integer maHoaDon,
            @RequestParam(required = false) String tuNgay,
            @RequestParam(required = false) String denNgay,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maHoaDon") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        HoaDonFilterDTO filterDTO = new HoaDonFilterDTO();
        filterDTO.setTrangThaiHoaDon(trangThaiHoaDon);
        filterDTO.setMaPhong(maPhong);
        filterDTO.setMaHoaDon(maHoaDon);
        if (tuNgay != null && !tuNgay.isEmpty()) {
            filterDTO.setTuNgay(java.time.LocalDate.parse(tuNgay));
        }
        if (denNgay != null && !denNgay.isEmpty()) {
            filterDTO.setDenNgay(java.time.LocalDate.parse(denNgay));
        }
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return hoaDonService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<HoaDonSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maHoaDon") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        
        HoaDonFilterDTO filterDTO = new HoaDonFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);
        
        return hoaDonService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public HoaDonDetailDTO getById(@PathVariable Integer id) {
        return hoaDonService.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HoaDonDetailDTO create(@Valid @RequestBody HoaDonCreateDTO createDTO) {
        return hoaDonService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HoaDonDetailDTO update(@PathVariable Integer id, @Valid @RequestBody HoaDonCreateDTO updateDTO) {
        return hoaDonService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        hoaDonService.delete(id);
    }
}