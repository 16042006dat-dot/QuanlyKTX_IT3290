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
        if (sortBy == null) return "staffId";
        switch (sortBy) {
            case "staffId": return "staffId";
            case "fullName": return "fullName";
            case "position": return "position";
            case "subordinateCount": return "staffId";
            case "managedBuildingCount": return "staffId";
            default: return "staffId";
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

        if (createDTO.getSupervisorId() != null) {
            NhanVien supervisor = nhanVienRepository.findById(createDTO.getSupervisorId())
                    .orElseThrow(() -> new AppException("SUPERVISOR_NOT_FOUND"));
            nv.setSupervisor(supervisor);
        }

        NhanVien saved = nhanVienRepository.save(nv);

        if (createDTO.getBuildingIds() != null && !createDTO.getBuildingIds().isEmpty()) {
            for (Integer buildingId : createDTO.getBuildingIds()) {
                addBuilding(saved.getStaffId(), buildingId);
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
        if (updateDTO.getPosition() != null) nv.setPosition(updateDTO.getPosition());
        if (updateDTO.getPhoneNumbers() != null) nv.setPhoneNumbers(updateDTO.getPhoneNumbers());

        if (updateDTO.getSupervisorId() != null) {
            NhanVien supervisor = nhanVienRepository.findById(updateDTO.getSupervisorId())
                    .orElseThrow(() -> new AppException("SUPERVISOR_NOT_FOUND"));
            nv.setSupervisor(supervisor);
        } else {
            nv.setSupervisor(null);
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

        for (NhanVien sub : nv.getSubordinates()) {
            sub.setSupervisor(null);
            nhanVienRepository.save(sub);
        }

        for (ToaNha building : nv.getBuildings()) {
            building.setManager(null);
            toaNhaService.saveToaNha(building);
        }

        nhanVienRepository.delete(nv);
    }

    @Transactional
    public NhanVienDetailDTO addSubordinate(Integer managerId, Integer subordinateId) {
        NhanVien manager = nhanVienRepository.findById(managerId)
                .orElseThrow(() -> new AppException("MANAGER_NOT_FOUND"));
        NhanVien subordinate = nhanVienRepository.findById(subordinateId)
                .orElseThrow(() -> new AppException("SUBORDINATE_NOT_FOUND"));

        if (subordinate.getSupervisor() != null) {
            throw new AppException("Nhân viên này đã có cấp trên");
        }

        manager.addSubordinate(subordinate);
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

        if (subordinate.getSupervisor() == null || !subordinate.getSupervisor().getStaffId().equals(managerId)) {
            throw new AppException("Nhân viên này không phải cấp dưới của bạn");
        }

        subordinate.setSupervisor(null);
        nhanVienRepository.save(subordinate);

        return nhanVienMapper.toDetailDTO(manager);
    }

    @Transactional
    public NhanVienDetailDTO addBuilding(Integer staffId, Integer buildingId) {
        NhanVien nv = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        ToaNha building = toaNhaService.getToaNhaEntityById(buildingId);

        if (building.getManager() != null) {
            throw new AppException("Tòa nhà này đã có người quản lý");
        }

        nv.addBuilding(building);
        toaNhaService.saveToaNha(building);
        nhanVienRepository.save(nv);

        return nhanVienMapper.toDetailDTO(nv);
    }

    @Transactional
    public NhanVienDetailDTO removeBuilding(Integer staffId, Integer buildingId) {
        NhanVien nv = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("NHAN_VIEN_NOT_FOUND"));
        ToaNha building = toaNhaService.getToaNhaEntityById(buildingId);

        if (building.getManager() == null || !building.getManager().getStaffId().equals(staffId)) {
            throw new AppException("Tòa nhà này không do nhân viên này quản lý");
        }

        nv.removeBuilding(building);
        toaNhaService.saveToaNha(building);
        nhanVienRepository.save(nv);

        return nhanVienMapper.toDetailDTO(nv);
    }
}
