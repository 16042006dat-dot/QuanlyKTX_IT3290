package com.example.myweb.Service;

import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.NhanVienMapper;
import com.example.myweb.Repository.NhanVienRepository;
import com.example.myweb.Repository.NhanVienSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.annotation.Lazy;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NhanVienService {

    private final NhanVienRepository nhanVienRepository;
    private final ToaNhaService toaNhaService;
    private final NhanVienMapper nhanVienMapper;

    public NhanVienService(NhanVienRepository nhanVienRepository, 
                           @Lazy ToaNhaService toaNhaService,
                           NhanVienMapper nhanVienMapper) {
        this.nhanVienRepository = nhanVienRepository;
        this.toaNhaService = toaNhaService;
        this.nhanVienMapper = nhanVienMapper;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String mapSortField(String sortBy) {
        switch (sortBy) {
            case "maNv": return "maNv";
            case "fullName": return "fullName";
            case "chucVu": return "chucVu";
            case "soNhanVienCapDuoi": return "maNv";
            case "soToaNhaQuanLy": return "maNv";
            default: return "maNv";
        }
    }

    public Page<NhanVienSummaryDTO> searchAndFilter(NhanVienFilterDTO filterDTO) {
        Specification<NhanVien> spec = NhanVienSpecification.filter(filterDTO);
        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<NhanVien> page = nhanVienRepository.findAll(spec, pageable);
        return page.map(nhanVienMapper::toSummaryDTO);
    }

    public NhanVienDetailDTO getDetail(Integer id) {
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        return nhanVienMapper.toDetailDTO(nv);
    }

    public NhanVien getNhanVienEntityById(Integer id) {
        return nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
    }

    @Transactional
    public NhanVienDetailDTO create(NhanVienCreateDTO createDTO) {
        NhanVien nv = nhanVienMapper.toEntity(createDTO);
        
        if (createDTO.getMaNguoiPhuTrach() != null) {
            NhanVien nguoiPhuTrach = nhanVienRepository.findById(createDTO.getMaNguoiPhuTrach())
                    .orElseThrow(() -> new AppException("NGUOI_PHU_TRACH_NOT_FOUND"));
            nv.setNguoiPhuTrach(nguoiPhuTrach);
        }
        
        NhanVien saved = nhanVienRepository.save(nv);
        
        // Xử lý tòa nhà quản lý
        if (createDTO.getToaNhaIds() != null && !createDTO.getToaNhaIds().isEmpty()) {
            for (Integer toaNhaId : createDTO.getToaNhaIds()) {
                addToaNha(saved.getMaNv(), toaNhaId);
            }
        }
        
        return nhanVienMapper.toDetailDTO(saved);
    }

    @Transactional
    public NhanVienDetailDTO update(Integer id, NhanVienUpdateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật");
        }
        
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        
        if (updateDTO.getFullName() != null) nv.setFullName(updateDTO.getFullName());
        if (updateDTO.getChucVu() != null) nv.setChucVu(updateDTO.getChucVu());
        if (updateDTO.getSoDienThoais() != null) nv.setSoDienThoais(updateDTO.getSoDienThoais());
        
        if (updateDTO.getMaNguoiPhuTrach() != null) {
            NhanVien nguoiPhuTrach = nhanVienRepository.findById(updateDTO.getMaNguoiPhuTrach())
                    .orElseThrow(() -> new AppException("NGUOI_PHU_TRACH_NOT_FOUND"));
            nv.setNguoiPhuTrach(nguoiPhuTrach);
        } else {
            nv.setNguoiPhuTrach(null);
        }
        
        NhanVien saved = nhanVienRepository.save(nv);
        return nhanVienMapper.toDetailDTO(saved);
    }

    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa");
        }
        
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        
        for (NhanVien sub : nv.getNhanVienDuocQuanLy()) {
            sub.setNguoiPhuTrach(null);
            nhanVienRepository.save(sub);
        }
        
        for (ToaNha toaNha : nv.getToaNhas()) {
            toaNha.setQuanLy(null);
            toaNhaService.saveToaNha(toaNha);
        }
        
        nhanVienRepository.delete(nv);
    }
    
    @Transactional
    public NhanVienDetailDTO addSubordinate(Integer managerId, Integer subordinateId) {
        NhanVien manager = nhanVienRepository.findById(managerId)
                .orElseThrow(() -> new AppException("MANAGER_NOT_FOUND"));
        NhanVien subordinate = nhanVienRepository.findById(subordinateId)
                .orElseThrow(() -> new AppException("SUBORDINATE_NOT_FOUND"));
        
        if (subordinate.getNguoiPhuTrach() != null) {
            throw new AppException("Nhân viên này đã có cấp trên");
        }
        
        manager.addNhanVienCapDuoi(subordinate);
        nhanVienRepository.save(subordinate);
        nhanVienRepository.save(manager);
        
        return nhanVienMapper.toDetailDTO(manager);
    }
    
    @Transactional
    public NhanVienDetailDTO removeSubordinate(Integer managerId, Integer subordinateId) {
        NhanVien manager = nhanVienRepository.findById(managerId)
                .orElseThrow(() -> new AppException("MANAGER_NOT_FOUND"));
        NhanVien subordinate = nhanVienRepository.findById(subordinateId)
                .orElseThrow(() -> new AppException("SUBORDINATE_NOT_FOUND"));
        
        if (subordinate.getNguoiPhuTrach() == null || !subordinate.getNguoiPhuTrach().getMaNv().equals(managerId)) {
            throw new AppException("Nhân viên này không phải cấp dưới của bạn");
        }
        
        subordinate.setNguoiPhuTrach(null);
        nhanVienRepository.save(subordinate);
        
        return nhanVienMapper.toDetailDTO(manager);
    }
    
    @Transactional
    public NhanVienDetailDTO addToaNha(Integer nhanVienId, Integer toaNhaId) {
        NhanVien nv = nhanVienRepository.findById(nhanVienId)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        ToaNha toaNha = toaNhaService.getToaNhaEntityById(toaNhaId);
        
        if (toaNha.getQuanLy() != null) {
            throw new AppException("Tòa nhà này đã có người quản lý");
        }
        
        nv.addToaNha(toaNha);
        toaNhaService.saveToaNha(toaNha);
        nhanVienRepository.save(nv);
        
        return nhanVienMapper.toDetailDTO(nv);
    }
    
    @Transactional
    public NhanVienDetailDTO removeToaNha(Integer nhanVienId, Integer toaNhaId) {
        NhanVien nv = nhanVienRepository.findById(nhanVienId)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        ToaNha toaNha = toaNhaService.getToaNhaEntityById(toaNhaId);
        
        if (toaNha.getQuanLy() == null || !toaNha.getQuanLy().getMaNv().equals(nhanVienId)) {
            throw new AppException("Tòa nhà này không do nhân viên này quản lý");
        }
        
        nv.removeToaNha(toaNha);
        toaNhaService.saveToaNha(toaNha);
        nhanVienRepository.save(nv);
        
        return nhanVienMapper.toDetailDTO(nv);
    }
}