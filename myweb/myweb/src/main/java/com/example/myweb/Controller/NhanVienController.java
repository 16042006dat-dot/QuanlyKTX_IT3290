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
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<NhanVienSummaryDTO> search(
            @RequestParam(required = false) Integer searchMaNv,
            @RequestParam(required = false) String searchTen,
            @RequestParam(required = false) String chucVu,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maNv") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        NhanVienFilterDTO filterDTO = new NhanVienFilterDTO();
        filterDTO.setSearchMaNv(searchMaNv);
        filterDTO.setSearchTen(searchTen);
        filterDTO.setChucVu(chucVu);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return nhanVienService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public NhanVienDetailDTO getById(@PathVariable Integer id) {
        return nhanVienService.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO create(@Valid @RequestBody NhanVienCreateDTO createDTO) {
        return nhanVienService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO update(@PathVariable Integer id, @Valid @RequestBody NhanVienUpdateDTO updateDTO) {
        return nhanVienService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        nhanVienService.delete(id);
    }
    
    @PostMapping("/{id}/add-subordinate/{subordinateId}")
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO addSubordinate(@PathVariable Integer id, @PathVariable Integer subordinateId) {
        return nhanVienService.addSubordinate(id, subordinateId);
    }
    
    @DeleteMapping("/{id}/remove-subordinate/{subordinateId}")
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO removeSubordinate(@PathVariable Integer id, @PathVariable Integer subordinateId) {
        return nhanVienService.removeSubordinate(id, subordinateId);
    }
    
    @PostMapping("/{id}/add-toanha/{toaNhaId}")
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO addToaNha(@PathVariable Integer id, @PathVariable Integer toaNhaId) {
        return nhanVienService.addToaNha(id, toaNhaId);
    }
    
    @DeleteMapping("/{id}/remove-toanha/{toaNhaId}")
    @PreAuthorize("hasRole('ADMIN')")
    public NhanVienDetailDTO removeToaNha(@PathVariable Integer id, @PathVariable Integer toaNhaId) {
        return nhanVienService.removeToaNha(id, toaNhaId);
    }
}