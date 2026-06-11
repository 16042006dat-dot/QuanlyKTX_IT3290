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
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'QUANLY')")
    public Page<HoaDonSummaryDTO> search(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Integer roomId,
            @RequestParam(required = false) Integer invoiceId,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "invoiceId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        HoaDonFilterDTO filterDTO = new HoaDonFilterDTO();
        filterDTO.setStatus(status);
        filterDTO.setRoomId(roomId);
        filterDTO.setInvoiceId(invoiceId);
        if (fromDate != null && !fromDate.isEmpty()) {
            filterDTO.setFromDate(java.time.LocalDate.parse(fromDate));
        }
        if (toDate != null && !toDate.isEmpty()) {
            filterDTO.setToDate(java.time.LocalDate.parse(toDate));
        }
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return hoaDonService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'QUANLY')")
    public Page<HoaDonSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "invoiceId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        HoaDonFilterDTO filterDTO = new HoaDonFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return hoaDonService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'QUANLY')")
    public HoaDonDetailDTO getById(@PathVariable Integer id) {
        return hoaDonService.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public HoaDonDetailDTO create(@Valid @RequestBody HoaDonCreateDTO createDTO) {
        return hoaDonService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public HoaDonDetailDTO update(@PathVariable Integer id, @Valid @RequestBody HoaDonCreateDTO updateDTO) {
        return hoaDonService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public void delete(@PathVariable Integer id) {
        hoaDonService.delete(id);
    }
}
