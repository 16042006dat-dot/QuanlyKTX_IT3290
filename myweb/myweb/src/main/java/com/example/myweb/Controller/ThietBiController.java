package com.example.myweb.Controller;

import com.example.myweb.DTO.ThietBiCreateDTO;
import com.example.myweb.DTO.ThietBiDTO;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.ThietBi;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Repository.RoomRepository;
import com.example.myweb.Repository.ThietBiRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/thiet-bi")
@CrossOrigin("*")
public class ThietBiController {

    private final ThietBiRepository thietBiRepository;
    private final RoomRepository roomRepository;

    public ThietBiController(ThietBiRepository thietBiRepository, RoomRepository roomRepository) {
        this.thietBiRepository = thietBiRepository;
        this.roomRepository = roomRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','USER')")
    public Page<ThietBiDTO> list(@RequestParam(defaultValue = "0") Integer page,
                                 @RequestParam(defaultValue = "10") Integer size,
                                 @RequestParam(defaultValue = "maTb") String sortBy,
                                 @RequestParam(defaultValue = "asc") String sortDir) {
        Sort sort = Sort.by(sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<ThietBi> p = thietBiRepository.findAll(pageable);
        return p.map(this::toDTO);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','USER')")
    public ThietBiDTO get(@PathVariable Integer id) {
        ThietBi tb = thietBiRepository.findById(id).orElseThrow(() -> new AppException("THIETBI_NOT_FOUND"));
        return toDTO(tb);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ThietBiDTO create(@RequestBody ThietBiCreateDTO dto) {
        ThietBi tb = new ThietBi();
        tb.setTenTb(dto.getTenTb());
        tb.setNgayTrangBi(dto.getNgayTrangBi());
        tb.setTinhTrang(dto.getTinhTrang());
        if (dto.getMaPhong() != null) {
            Room r = roomRepository.findById(dto.getMaPhong()).orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));
            tb.setRoom(r);
        }

        ThietBi saved = thietBiRepository.save(tb);
        return toDTO(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ThietBiDTO update(@PathVariable Integer id, @RequestBody ThietBiCreateDTO dto) {
        ThietBi tb = thietBiRepository.findById(id).orElseThrow(() -> new AppException("THIETBI_NOT_FOUND"));
        tb.setTenTb(dto.getTenTb());
        tb.setNgayTrangBi(dto.getNgayTrangBi());
        tb.setTinhTrang(dto.getTinhTrang());
        if (dto.getMaPhong() != null) tb.setRoom(roomRepository.findById(dto.getMaPhong()).orElse(null));
        ThietBi saved = thietBiRepository.save(tb);
        return toDTO(saved);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Integer id) {
        thietBiRepository.deleteById(id);
    }

    @GetMapping("/room/{maPhong}")
    @PreAuthorize("hasAnyRole('ADMIN','USER')")
    public java.util.List<ThietBiDTO> getByRoom(@PathVariable Integer maPhong) {
        java.util.List<ThietBi> list = thietBiRepository.findByRoom_MaPhong(maPhong);
        return list.stream().map(this::toDTO).toList();
    }

    private ThietBiDTO toDTO(ThietBi tb) {
        ThietBiDTO dto = new ThietBiDTO();
        dto.setMaTb(tb.getMaTb());
        dto.setTenTb(tb.getTenTb());
        dto.setNgayTrangBi(tb.getNgayTrangBi());
        dto.setTinhTrang(tb.getTinhTrang());
        if (tb.getRoom() != null) {
            dto.setMaPhong(tb.getRoom().getMaPhong());
            dto.setTenPhong(tb.getRoom().getTenPhong());
        }
        return dto;
    }
}
