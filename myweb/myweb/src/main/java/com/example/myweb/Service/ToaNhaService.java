package com.example.myweb.Service;

import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.ToaNhaMapper;
import com.example.myweb.Repository.ToaNhaRepository;
import com.example.myweb.Repository.ToaNhaSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ToaNhaService {

    private final ToaNhaRepository toaNhaRepository;
    private final NhanVienService nhanVienService;
    private final ToaNhaMapper toaNhaMapper;
    private final RoomService roomService;  // ⭐ SỬA TÊN: roomservice → roomService

    public ToaNhaService(ToaNhaRepository toaNhaRepository,
                         NhanVienService nhanVienService,
                         ToaNhaMapper toaNhaMapper,
                         RoomService roomService) {
        this.toaNhaRepository = toaNhaRepository;
        this.nhanVienService = nhanVienService;
        this.toaNhaMapper = toaNhaMapper;
        this.roomService = roomService;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    // ⭐ HÀM ÁNH XẠ SORT FIELD (THÊM VÀO)
    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maToa";
        
        switch (sortBy) {
            case "maToa":
                return "maToa";
            case "tenToa":
                return "tenToa";
            case "soTang":
                return "soTang";
            case "nguoiQuanLy":
                return "quanLy.fullName"; 
            default:
                return "maToa";
        }
    }

    // ⭐ SỬA METHOD NÀY - THÊM ÁNH XẠ SORT
    public Page<ToaNhaSummaryDTO> searchAndFilter(ToaNhaFilterDTO filterDTO) {
        Specification<ToaNha> spec = ToaNhaSpecification.filter(filterDTO);
        
        // Ánh xạ sort field từ DTO sang Entity
        String sortBy = mapSortField(filterDTO.getSortBy());
        
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<ToaNha> page = toaNhaRepository.findAll(spec, pageable);
        return page.map(toaNhaMapper::toSummaryDTO);
    }

    public ToaNhaDetailDTO getDetail(Integer id) {
        ToaNha toaNha = toaNhaRepository.findById(id)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        return toaNhaMapper.toDetailDTO(toaNha);
    }

    @Transactional
    public ToaNhaDetailDTO create(ToaNhaCreateDTO createDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo tòa nhà");
        }
        
        ToaNha toaNha = toaNhaMapper.toEntity(createDTO);
        toaNha.setQuanLy(nhanVienService.getNhanVienEntityById(createDTO.getMaNvQuanLy()));
        
        ToaNha saved = toaNhaRepository.save(toaNha);
        return toaNhaMapper.toDetailDTO(saved);
    }

    @Transactional
    public ToaNhaDetailDTO update(Integer id, ToaNhaCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật tòa nhà");
        }
        
        ToaNha toaNha = toaNhaRepository.findById(id)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        
        toaNhaMapper.updateEntity(updateDTO, toaNha);
        toaNha.setQuanLy(nhanVienService.getNhanVienEntityById(updateDTO.getMaNvQuanLy()));
        
        ToaNha saved = toaNhaRepository.save(toaNha);
        return toaNhaMapper.toDetailDTO(saved);
    }

    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa tòa nhà");
        }
        
        ToaNha toaNha = toaNhaRepository.findById(id)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        
        // Kiểm tra có phòng trong tòa nhà không
        if (!toaNha.getRooms().isEmpty()) {
            throw new AppException("Không thể xóa tòa nhà đang có phòng");
        }
        
        toaNhaRepository.delete(toaNha);
    }

    @Transactional
    public ToaNhaDetailDTO addRoom(Integer toaNhaId, Integer roomId) {
        ToaNha toaNha = toaNhaRepository.findById(toaNhaId)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        Room room = roomService.getRoomEntityById(roomId);
        
        if (room.getToaNha() != null) {
            throw new AppException("Phòng đã thuộc tòa nhà khác");
        }
        
        room.setToaNha(toaNha);
        roomService.saveRoom(room);
        
        return toaNhaMapper.toDetailDTO(toaNha);
    }

    @Transactional
    public ToaNhaDetailDTO removeRoom(Integer toaNhaId, Integer roomId) {
        ToaNha toaNha = toaNhaRepository.findById(toaNhaId)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        Room room = roomService.getRoomEntityById(roomId);
        
        room.setToaNha(null);
        roomService.saveRoom(room);
        
        return toaNhaMapper.toDetailDTO(toaNha);
    }

        // Thêm method này
    public ToaNha getToaNhaEntityById(Integer id) {
        return toaNhaRepository.findById(id)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
    }

    public ToaNha saveToaNha(ToaNha toaNha) {
        return toaNhaRepository.save(toaNha);
    }
}