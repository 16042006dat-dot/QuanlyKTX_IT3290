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
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'USER', 'QUANLY')")
    public Page<PhieuThuSummaryDTO> search(
            @RequestParam(required = false) Integer receiptId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String studentName,
            @RequestParam(required = false) Integer invoiceId,
            @RequestParam(required = false) String paymentDate,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "receiptId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhieuThuFilterDTO filterDTO = new PhieuThuFilterDTO();
        filterDTO.setStatus(status);
        filterDTO.setStudentId(studentId);
        filterDTO.setStudentName(studentName);
        filterDTO.setInvoiceId(invoiceId);
        filterDTO.setReceiptId(receiptId);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        if (paymentDate != null && !paymentDate.isEmpty()) {
            try {
                filterDTO.setPaymentDate(LocalDate.parse(paymentDate));
            } catch (Exception e) {
                // ignore parse errors
            }
        }
        return phieuThuService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'USER', 'QUANLY')")
    public Page<PhieuThuSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "receiptId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhieuThuFilterDTO filterDTO = new PhieuThuFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return phieuThuService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'USER', 'QUANLY')")
    public PhieuThuDetailDTO getById(@PathVariable Integer id) {
        return phieuThuService.getDetail(id);
    }

    @PostMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN', 'USER')")
    public PhieuThuDetailDTO pay(@PathVariable Integer id) {
        return phieuThuService.pay(id);
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public PhieuThuDetailDTO confirm(@PathVariable Integer id) {
        return phieuThuService.confirmPayment(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public PhieuThuDetailDTO create(@Valid @RequestBody PhieuThuCreateDTO createDTO) {
        return phieuThuService.create(createDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'THUNGAN')")
    public void delete(@PathVariable Integer id) {
        phieuThuService.delete(id);
    }
}
