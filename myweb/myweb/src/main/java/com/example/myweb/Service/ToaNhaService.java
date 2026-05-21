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
    private final RoomService roomservice;

    public ToaNhaService(ToaNhaRepository toaNhaRepository,
                         NhanVienService nhanVienService,
                         ToaNhaMapper toaNhaMapper,
                         RoomService roomservice) {
        this.toaNhaRepository = toaNhaRepository;
        this.nhanVienService = nhanVienService;
        this.toaNhaMapper = toaNhaMapper;
        this.roomservice = roomservice;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    public Page<ToaNhaSummaryDTO> searchAndFilter(ToaNhaFilterDTO filterDTO) {
        Specification<ToaNha> spec = ToaNhaSpecification.filter(filterDTO);
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            filterDTO.getSortBy());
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

    // Thêm vào ToaNhaService.java
    @Transactional
    public ToaNhaDetailDTO addRoom(Integer toaNhaId, Integer roomId) {
        ToaNha toaNha = toaNhaRepository.findById(toaNhaId)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        Room room = roomservice.getRoomEntityById(roomId);
        
        if (room.getToaNha() != null) {
            throw new AppException("Phòng đã thuộc tòa nhà khác");
        }
        
        room.setToaNha(toaNha);
        roomservice.saveRoom(room);
        
        return toaNhaMapper.toDetailDTO(toaNha);
    }

    @Transactional
    public ToaNhaDetailDTO removeRoom(Integer toaNhaId, Integer roomId) {
        ToaNha toaNha = toaNhaRepository.findById(toaNhaId)
                .orElseThrow(() -> new AppException("TOA_NHA_NOT_FOUND"));
        Room room = roomservice.getRoomEntityById(roomId);
        
        room.setToaNha(null);
        roomservice.saveRoom(room);
        
        return toaNhaMapper.toDetailDTO(toaNha);
    }
}