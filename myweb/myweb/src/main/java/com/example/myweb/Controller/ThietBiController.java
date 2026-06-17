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
import org.springframework.web.bind.annotation.*;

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
    public Page<ThietBiDTO> list(@RequestParam(defaultValue = "0") Integer page,
                                 @RequestParam(defaultValue = "10") Integer size,
                                 @RequestParam(defaultValue = "equipmentId") String sortBy,
                                 @RequestParam(defaultValue = "asc") String sortDir,
                                 @RequestParam(defaultValue = "false") Boolean maintenanceDue) {
        Sort sort = Sort.by(sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<ThietBi> p;
        if (maintenanceDue) {
            p = thietBiRepository.findByNextMaintenanceDateLessThanEqualOrNextMaintenanceDateIsNull(java.time.LocalDate.now().plusDays(7), pageable);
        } else {
            p = thietBiRepository.findAll(pageable);
        }
        return p.map(this::toDTO);
    }

    @GetMapping("/{id}")
    public ThietBiDTO get(@PathVariable Integer id) {
        ThietBi tb = thietBiRepository.findById(id).orElseThrow(() -> new AppException("THIETBI_NOT_FOUND"));
        return toDTO(tb);
    }

    @PostMapping
    public ThietBiDTO create(@RequestBody ThietBiCreateDTO dto) {
        ThietBi tb = new ThietBi();
        tb.setEquipmentName(dto.getEquipmentName());
        tb.setProvidedDate(dto.getProvidedDate());
        tb.setStatus(dto.getStatus());
        tb.setNextMaintenanceDate(dto.getNextMaintenanceDate());
        if (dto.getRoomId() != null) {
            Room r = roomRepository.findById(dto.getRoomId()).orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));
            tb.setRoom(r);
        }

        ThietBi saved = thietBiRepository.save(tb);
        return toDTO(saved);
    }

    @PutMapping("/{id}")
    public ThietBiDTO update(@PathVariable Integer id, @RequestBody ThietBiCreateDTO dto) {
        ThietBi tb = thietBiRepository.findById(id).orElseThrow(() -> new AppException("THIETBI_NOT_FOUND"));
        tb.setEquipmentName(dto.getEquipmentName());
        tb.setProvidedDate(dto.getProvidedDate());
        tb.setStatus(dto.getStatus());
        tb.setNextMaintenanceDate(dto.getNextMaintenanceDate());
        if (dto.getRoomId() != null) tb.setRoom(roomRepository.findById(dto.getRoomId()).orElse(null));
        ThietBi saved = thietBiRepository.save(tb);
        return toDTO(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        thietBiRepository.deleteById(id);
    }

    @GetMapping("/room/{roomId}")
    public java.util.List<ThietBiDTO> getByRoom(@PathVariable Integer roomId) {
        java.util.List<ThietBi> list = thietBiRepository.findByRoom_RoomId(roomId);
        return list.stream().map(this::toDTO).toList();
    }

    // BAODUONG cập nhật trạng thái thiết bị
    @PatchMapping("/{id}/status")
    public ThietBiDTO updateStatus(@PathVariable Integer id,
                                   @RequestBody java.util.Map<String, String> request) {
        ThietBi tb = thietBiRepository.findById(id).orElseThrow(() -> new AppException("THIETBI_NOT_FOUND"));
        tb.setStatus(request.get("status"));
        return toDTO(thietBiRepository.save(tb));
    }

    private ThietBiDTO toDTO(ThietBi tb) {
        ThietBiDTO dto = new ThietBiDTO();
        dto.setEquipmentId(tb.getEquipmentId());
        dto.setEquipmentName(tb.getEquipmentName());
        dto.setProvidedDate(tb.getProvidedDate());
        dto.setStatus(tb.getStatus());
        dto.setNextMaintenanceDate(tb.getNextMaintenanceDate());
        if (tb.getRoom() != null) {
            dto.setRoomId(tb.getRoom().getRoomId());
            dto.setRoomName(tb.getRoom().getRoomName());
        }
        return dto;
    }
}