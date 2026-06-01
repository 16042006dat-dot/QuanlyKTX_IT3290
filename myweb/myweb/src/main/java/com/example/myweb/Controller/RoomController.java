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
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Page<RoomSummaryDTO> search(
            @RequestParam(required = false) String searchTenPhong,
            @RequestParam(required = false) Integer searchMaPhong,
            @RequestParam(required = false) Double minGia,
            @RequestParam(required = false) Double maxGia,
            @RequestParam(required = false) String tinhTrang,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size,
            @RequestParam(defaultValue = "maPhong") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        RoomFilterDTO filterDTO = new RoomFilterDTO();
        filterDTO.setSearchTenPhong(searchTenPhong);
        filterDTO.setSearchMaPhong(searchMaPhong);
        filterDTO.setMinGia(minGia);
        filterDTO.setMaxGia(maxGia);
        filterDTO.setTinhTrang(tinhTrang);
        filterDTO.setPage(page);
        filterDTO.setSize(size);
        filterDTO.setSortBy(sortBy);
        filterDTO.setSortDir(sortDir);
        
        return roomservice.searchAndFilter(filterDTO);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<RoomSummaryDTO> getAll() {
        return roomservice.getAllSummaries();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public RoomDetailDTO getById(@PathVariable Integer id) {
        return roomservice.getDetail(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public RoomDetailDTO create(@Valid @RequestBody RoomCreateDTO createDTO) {
        return roomservice.create(createDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public RoomDetailDTO update(@PathVariable Integer id, @Valid @RequestBody RoomCreateDTO updateDTO) {
        return roomservice.update(id, updateDTO);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        roomservice.delete(id);
    }

    @PostMapping("/{roomId}/add-student/{studentMssv}")
    @PreAuthorize("hasRole('ADMIN')")
    public RoomDetailDTO addStudent(@PathVariable Integer roomId,
                                    @PathVariable String studentMssv) {
        return roomservice.addStudent(roomId, studentMssv);
    }

    @DeleteMapping("/{roomId}/remove-student/{studentMssv}")
    @PreAuthorize("hasRole('ADMIN')")
    public RoomDetailDTO removeStudent(@PathVariable Integer roomId,
                                       @PathVariable String studentMssv) {
        return roomservice.removeStudent(roomId, studentMssv);
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<RoomSummaryDTO> available() {
        return roomservice.availableRoomsSummary();
    }


    // Thêm vào RoomController.java
    @GetMapping("/without-toanha")
    @PreAuthorize("hasRole('ADMIN')")
    public List<RoomSummaryDTO> getRoomsWithoutToaNha() {
        return roomservice.getRoomsWithoutToaNha();
    }

}