package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.HopDongService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/hop-dong")
@CrossOrigin("*")
public class HopDongController {

    private final HopDongService service;

    public HopDongController(HopDongService service) {
        this.service = service;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<HopDongSummaryDTO> search(
            @RequestParam(required = false) Integer searchMaHopDong,
            @RequestParam(required = false) String searchStudentName,
            @RequestParam(required = false) String searchStudentMssv,
            @RequestParam(required = false) Integer searchRoomMaPhong,
            @RequestParam(required = false) LocalDate searchStartDate,
            @RequestParam(required = false) LocalDate searchEndDate,
            @RequestParam(required = false) String trangThai,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maHopDong") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        HopDongFilterDTO filterDTO = new HopDongFilterDTO();
        filterDTO.setSearchMaHopDong(searchMaHopDong);
        filterDTO.setSearchStudentName(searchStudentName);
        filterDTO.setSearchStudentMssv(searchStudentMssv);
        filterDTO.setSearchRoomMaPhong(searchRoomMaPhong);
        filterDTO.setSearchStartDate(searchStartDate);
        filterDTO.setSearchEndDate(searchEndDate); 
        filterDTO.setTrangThai(trangThai);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return service.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<HopDongSummaryDTO> getAll() {
        return service.getAllSummaries();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public HopDongDetailDTO getById(@PathVariable Integer id) {
        return service.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public HopDongDetailDTO create(@Valid @RequestBody HopDongCreateDTO createDTO) {
        return service.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public HopDongDetailDTO update(@PathVariable Integer id,
                                   @Valid @RequestBody HopDongCreateDTO updateDTO) {
        return service.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}