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
    public Page<HopDongSummaryDTO> search(
            @RequestParam(required = false) Integer searchContractId,
            @RequestParam(required = false) String searchStudentName,
            @RequestParam(required = false) String searchStudentId,
            @RequestParam(required = false) Integer searchRoomId,
            @RequestParam(required = false) LocalDate searchStartDate,
            @RequestParam(required = false) LocalDate searchEndDate,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "contractId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        HopDongFilterDTO filterDTO = new HopDongFilterDTO();
        filterDTO.setSearchContractId(searchContractId);
        filterDTO.setSearchStudentName(searchStudentName);
        filterDTO.setSearchStudentId(searchStudentId);
        filterDTO.setSearchRoomId(searchRoomId);
        filterDTO.setSearchStartDate(searchStartDate);
        filterDTO.setSearchEndDate(searchEndDate);
        filterDTO.setStatus(status);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return service.searchAndFilter(filterDTO);
    }

    @GetMapping
    public List<HopDongSummaryDTO> getAll() {
        return service.getAllSummaries();
    }

    @GetMapping("/{id}")
    public HopDongDetailDTO getById(@PathVariable Integer id) {
        return service.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('CONTRACT_CREATE')")
    public HopDongDetailDTO create(@Valid @RequestBody HopDongCreateDTO createDTO) {
        return service.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CONTRACT_UPDATE')")
    public HopDongDetailDTO update(@PathVariable Integer id,
                                   @Valid @RequestBody HopDongCreateDTO updateDTO) {
        return service.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CONTRACT_DELETE')")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('CONTRACT_APPROVE')")
    public HopDongDetailDTO approve(@PathVariable Integer id) {
        return service.approveContract(id);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('CONTRACT_CANCEL')")
    public HopDongDetailDTO cancel(@PathVariable Integer id) {
        return service.cancelContract(id);
    }

    // USER xem hợp đồng của mình
    @GetMapping("/my")
    public List<HopDongSummaryDTO> getMy() {
        return service.getMyContracts();
    }

    // Sinh viên yêu cầu hợp đồng mới
    @PostMapping("/request")
    @PreAuthorize("hasAuthority('CONTRACT_REQUEST')")
    public HopDongDetailDTO requestContract(@Valid @RequestBody HopDongRequestDTO dto) {
        return service.requestContract(dto);
    }
}