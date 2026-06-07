package com.example.myweb.Mapper;

import com.example.myweb.Entity.NhanVien;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {ToaNhaMapper.class})
public interface NhanVienMapper {

    @Mapping(target = "supervisorName", expression = "java(nv.getSupervisor() != null ? nv.getSupervisor().getFullName() : null)")
    @Mapping(target = "subordinateCount", expression = "java(nv.getSubordinates() != null ? nv.getSubordinates().size() : 0)")
    @Mapping(target = "managedBuildingCount", expression = "java(nv.getBuildings() != null ? nv.getBuildings().size() : 0)")
    NhanVienSummaryDTO toSummaryDTO(NhanVien nv);

    @Mapping(target = "supervisor", source = "supervisor")
    @Mapping(target = "subordinates", source = "subordinates")
    @Mapping(target = "buildings", source = "buildings")
    @Mapping(target = "assignedBuildingId", expression = "java(nv.getAssignedBuilding() != null ? nv.getAssignedBuilding().getBuildingId() : null)")
    @Mapping(target = "assignedBuildingName", expression = "java(nv.getAssignedBuilding() != null ? nv.getAssignedBuilding().getBuildingName() : null)")
    NhanVienDetailDTO toDetailDTO(NhanVien nv);

    @Mapping(target = "staffId", ignore = true)
    @Mapping(target = "supervisor", ignore = true)
    @Mapping(target = "subordinates", ignore = true)
    @Mapping(target = "buildings", ignore = true)
    @Mapping(target = "assignedBuilding", ignore = true)
    NhanVien toEntity(NhanVienCreateDTO dto);

    @Mapping(target = "staffId", ignore = true)
    @Mapping(target = "supervisor", ignore = true)
    @Mapping(target = "subordinates", ignore = true)
    @Mapping(target = "buildings", ignore = true)
    @Mapping(target = "assignedBuilding", ignore = true)
    void updateEntity(NhanVienUpdateDTO dto, @MappingTarget NhanVien nv);
}
