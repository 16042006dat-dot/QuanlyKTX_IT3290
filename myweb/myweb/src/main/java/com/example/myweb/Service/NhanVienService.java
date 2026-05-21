package com.example.myweb.Service;

import com.example.myweb.Entity.NhanVien;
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

@Service
public class NhanVienService {

    private final NhanVienRepository nhanVienRepository;
    private final NhanVienMapper nhanVienMapper;

    public NhanVienService(NhanVienRepository nhanVienRepository, NhanVienMapper nhanVienMapper) {
        this.nhanVienRepository = nhanVienRepository;
        this.nhanVienMapper = nhanVienMapper;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    public Page<NhanVienSummaryDTO> searchAndFilter(NhanVienFilterDTO filterDTO) {
        Specification<NhanVien> spec = NhanVienSpecification.filter(filterDTO);
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            filterDTO.getSortBy());
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<NhanVien> page = nhanVienRepository.findAll(spec, pageable);
        return page.map(nhanVienMapper::toSummaryDTO);
    }

    public NhanVienDetailDTO getDetail(Integer id) {
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        return nhanVienMapper.toDetailDTO(nv);
    }

    @Transactional
    public NhanVienDetailDTO create(NhanVienCreateDTO createDTO) {
        NhanVien nv = nhanVienMapper.toEntity(createDTO);
        
        // Set người phụ trách
        if (createDTO.getMaNguoiPhuTrach() != null) {
            NhanVien nguoiPhuTrach = nhanVienRepository.findById(createDTO.getMaNguoiPhuTrach())
                    .orElseThrow(() -> new AppException("NGUOI_PHU_TRACH_NOT_FOUND"));
            nv.setNguoiPhuTrach(nguoiPhuTrach);
        }
        
        NhanVien saved = nhanVienRepository.save(nv);
        return nhanVienMapper.toDetailDTO(saved);
    }

    @Transactional
    public NhanVienDetailDTO update(Integer id, NhanVienCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật nhân viên");
        }
        
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        
        nhanVienMapper.updateEntity(updateDTO, nv);
        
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
            throw new AppException("Chỉ admin mới có quyền xóa nhân viên");
        }
        
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        
        // Kiểm tra có nhân viên cấp dưới không
        if (!nv.getNhanVienDuocQuanLy().isEmpty()) {
            throw new AppException("Không thể xóa nhân viên đang quản lý người khác");
        }
        
        nhanVienRepository.delete(nv);
    }

    // Helper method
    public NhanVien getNhanVienEntityById(Integer id) {
        return nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
    }

    
}