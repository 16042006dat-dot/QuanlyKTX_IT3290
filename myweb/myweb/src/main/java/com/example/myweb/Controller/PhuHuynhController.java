package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.PhuHuynhService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/phu-huynh")
@CrossOrigin("*")
public class PhuHuynhController {

    private final PhuHuynhService phuHuynhService;

    public PhuHuynhController(PhuHuynhService phuHuynhService) {
        this.phuHuynhService = phuHuynhService;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<PhuHuynhSummaryDTO> search(
            @RequestParam(required = false) String searchFullName,
            @RequestParam(required = false) String studentMssv,
            @RequestParam(required = false) String studentName,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maPh") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhuHuynhFilterDTO filterDTO = new PhuHuynhFilterDTO();
        filterDTO.setSearchFullName(searchFullName);
        filterDTO.setStudentMssv(studentMssv);
        filterDTO.setStudentName(studentName);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return phuHuynhService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<PhuHuynhSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maPh") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        PhuHuynhFilterDTO filterDTO = new PhuHuynhFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return phuHuynhService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public PhuHuynhDetailDTO getById(@PathVariable Integer id) {
        return phuHuynhService.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public PhuHuynhDetailDTO create(@Valid @RequestBody PhuHuynhCreateDTO createDTO) {
        return phuHuynhService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public PhuHuynhDetailDTO update(@PathVariable Integer id, @Valid @RequestBody PhuHuynhCreateDTO updateDTO) {
        return phuHuynhService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        phuHuynhService.delete(id);
    }

    // ⭐ THÊM CON
    @PostMapping("/{id}/add-student/{mssv}")
    @PreAuthorize("hasRole('ADMIN')")
    public PhuHuynhDetailDTO addStudent(@PathVariable Integer id, @PathVariable String mssv) {
        return phuHuynhService.addStudent(id, mssv);
    }

    // ⭐ GỠ CON
    @DeleteMapping("/{id}/remove-student/{mssv}")
    @PreAuthorize("hasRole('ADMIN')")
    public PhuHuynhDetailDTO removeStudent(@PathVariable Integer id, @PathVariable String mssv) {
        return phuHuynhService.removeStudent(id, mssv);
    }
}