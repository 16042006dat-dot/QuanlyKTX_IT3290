package com.example.myweb.Controller;

import com.example.myweb.DTO.*;
import com.example.myweb.Service.RoomService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@CrossOrigin("*")
public class RoomController {

    private final RoomService roomservice;

    public RoomController(RoomService roomservice) {
        this.roomservice = roomservice;
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY', 'THUNGAN', 'USER')")
    public Page<RoomSummaryDTO> search(
            @RequestParam(required = false) String searchRoomName,
            @RequestParam(required = false) Integer searchRoomId,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "roomId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        RoomFilterDTO filterDTO = new RoomFilterDTO();
        filterDTO.setSearchRoomName(searchRoomName);
        filterDTO.setSearchRoomId(searchRoomId);
        filterDTO.setMinPrice(minPrice);
        filterDTO.setMaxPrice(maxPrice);
        filterDTO.setStatus(status);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);

        return roomservice.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public List<RoomSummaryDTO> getAll() {
        return roomservice.getAllSummaries();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO getById(@PathVariable Integer id) {
        return roomservice.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO create(@Valid @RequestBody RoomCreateDTO createDTO) {
        return roomservice.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO update(@PathVariable Integer id, @Valid @RequestBody RoomCreateDTO updateDTO) {
        return roomservice.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public void delete(@PathVariable Integer id) {
        roomservice.delete(id);
    }

    @PostMapping("/{roomId}/add-student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO addStudent(@PathVariable Integer roomId,
                                    @PathVariable String studentId) {
        return roomservice.addStudent(roomId, studentId);
    }

    @DeleteMapping("/{roomId}/remove-student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO removeStudent(@PathVariable Integer roomId,
                                       @PathVariable String studentId) {
        return roomservice.removeStudent(roomId, studentId);
    }

    @PutMapping("/{roomId}/transfer-student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public RoomDetailDTO transferStudent(@PathVariable Integer roomId,
                                         @PathVariable String studentId,
                                         @RequestParam Integer newRoomId) {
        return roomservice.transferStudent(roomId, studentId, newRoomId);
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'QUANLY')")
    public List<RoomSummaryDTO> available() {
        return roomservice.availableRoomsSummary();
    }

    @GetMapping("/without-building")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RoomSummaryDTO> getRoomsWithoutBuilding() {
        return roomservice.getRoomsWithoutBuilding();
    }
}
