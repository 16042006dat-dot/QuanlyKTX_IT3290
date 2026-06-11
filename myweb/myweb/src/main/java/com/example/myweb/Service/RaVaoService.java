package com.example.myweb.Service;

import com.example.myweb.DTO.RaVaoCreateDTO;
import com.example.myweb.DTO.RaVaoDTO;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.RaVao;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Repository.RaVaoRepository;
import com.example.myweb.Repository.ToaNhaRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RaVaoService {

    private final RaVaoRepository raVaoRepository;
    private final ToaNhaRepository toaNhaRepository;
    private final NhanVienService nhanVienService;
    @Autowired private PermissionService perm;

    public RaVaoService(RaVaoRepository raVaoRepository,
                        ToaNhaRepository toaNhaRepository,
                        NhanVienService nhanVienService) {
        this.raVaoRepository = raVaoRepository;
        this.toaNhaRepository = toaNhaRepository;
        this.nhanVienService = nhanVienService;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private RaVaoDTO toDTO(RaVao rv) {
        RaVaoDTO dto = new RaVaoDTO();
        dto.setRecordId(rv.getRecordId());
        dto.setType(rv.getType());
        dto.setPersonName(rv.getPersonName());
        dto.setVehiclePlate(rv.getVehiclePlate());
        dto.setReason(rv.getReason());
        dto.setRecordTime(rv.getRecordTime());
        if (rv.getBuilding() != null) {
            dto.setBuildingId(rv.getBuilding().getBuildingId());
            dto.setBuildingName(rv.getBuilding().getBuildingName());
        }
        if (rv.getRecordedBy() != null) {
            dto.setRecordedById(rv.getRecordedBy().getStaffId());
            dto.setRecordedByName(rv.getRecordedBy().getFullName());
        }
        return dto;
    }

    public List<RaVaoDTO> getMyRecords() {
        if (isAdmin()) {
            return raVaoRepository.findAllByOrderByRecordTimeDesc().stream()
                    .map(this::toDTO).collect(Collectors.toList());
        }
        List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
        if (buildingIds.isEmpty()) {
            return raVaoRepository.findAllByOrderByRecordTimeDesc().stream()
                    .map(this::toDTO).collect(Collectors.toList());
        }
        return raVaoRepository.findByBuilding_BuildingIdInOrderByRecordTimeDesc(buildingIds)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public RaVaoDTO create(RaVaoCreateDTO createDTO) {
        perm.require("RAVAO_CREATE");
        RaVao rv = new RaVao();
        rv.setType(createDTO.getType());
        rv.setPersonName(createDTO.getPersonName());
        rv.setVehiclePlate(createDTO.getVehiclePlate());
        rv.setReason(createDTO.getReason());

        if (createDTO.getBuildingId() != null) {
            ToaNha building = toaNhaRepository.findById(createDTO.getBuildingId())
                    .orElseThrow(() -> new AppException("Không tìm thấy tòa nhà"));
            rv.setBuilding(building);
        }

        NhanVien staff = nhanVienService.getCurrentStaff();
        rv.setRecordedBy(staff);

        return toDTO(raVaoRepository.save(rv));
    }

    @Transactional
    public void delete(Integer id) {
        perm.require("RAVAO_DELETE");
        raVaoRepository.deleteById(id);
    }
}
