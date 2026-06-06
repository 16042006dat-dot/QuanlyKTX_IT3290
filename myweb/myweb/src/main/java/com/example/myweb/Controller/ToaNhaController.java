package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.ToaNhaService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/toa-nha")
@CrossOrigin("*")
public class ToaNhaController {

    private final ToaNhaService toaNhaService;

    public ToaNhaController(ToaNhaService toaNhaService) {
        this.toaNhaService = toaNhaService;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public Page<ToaNhaSummaryDTO> search(
            @RequestParam(required = false) Integer buildingId,
            @RequestParam(required = false) String searchBuildingName,
            @RequestParam(required = false) String managerName,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "buildingId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        ToaNhaFilterDTO filterDTO = new ToaNhaFilterDTO();
        filterDTO.setSearchBuildingId(buildingId);
        filterDTO.setSearchBuildingName(searchBuildingName);
        filterDTO.setManagerName(managerName);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return toaNhaService.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public Page<ToaNhaSummaryDTO> getAll(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "buildingId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        ToaNhaFilterDTO filterDTO = new ToaNhaFilterDTO();
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return toaNhaService.searchAndFilter(filterDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public ToaNhaDetailDTO getById(@PathVariable Integer id) {
        return toaNhaService.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ToaNhaDetailDTO create(@Valid @RequestBody ToaNhaCreateDTO createDTO) {
        return toaNhaService.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ToaNhaDetailDTO update(@PathVariable Integer id, @Valid @RequestBody ToaNhaCreateDTO updateDTO) {
        return toaNhaService.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        toaNhaService.delete(id);
    }

    @PostMapping("/{id}/add-room/{roomId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ToaNhaDetailDTO addRoom(@PathVariable Integer id, @PathVariable Integer roomId) {
        return toaNhaService.addRoom(id, roomId);
    }

    @DeleteMapping("/{id}/remove-room/{roomId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ToaNhaDetailDTO removeRoom(@PathVariable Integer id, @PathVariable Integer roomId) {
        return toaNhaService.removeRoom(id, roomId);
    }
}
