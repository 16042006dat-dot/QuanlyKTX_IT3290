package com.example.myweb.Mapper;

import com.example.myweb.Entity.NhanVien;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface NhanVienMapper {

    @Mapping(target = "fullName", expression = "java(nv.getFullName())")
    @Mapping(target = "nguoiPhuTrachName", expression = "java(nv.getNguoiPhuTrach() != null ? nv.getNguoiPhuTrach().getFullName() : null)")
    @Mapping(target = "soNhanVienCapDuoi", expression = "java(nv.getNhanVienDuocQuanLy() != null ? nv.getNhanVienDuocQuanLy().size() : 0)")
    @Mapping(target = "soToaNhaQuanLy", expression = "java(nv.getToaNhas() != null ? nv.getToaNhas().size() : 0)")
    NhanVienSummaryDTO toSummaryDTO(NhanVien nv);

    @Mapping(target = "fullName", expression = "java(nv.getFullName())")
    @Mapping(target = "nguoiPhuTrach", source = "nguoiPhuTrach")
    @Mapping(target = "nhanVienCapDuoi", source = "nhanVienDuocQuanLy")
    @Mapping(target = "toaNhas", source = "toaNhas")
    NhanVienDetailDTO toDetailDTO(NhanVien nv);

    @Mapping(target = "maNv", ignore = true)
    @Mapping(target = "nguoiPhuTrach", ignore = true)
    @Mapping(target = "nhanVienDuocQuanLy", ignore = true)
    @Mapping(target = "toaNhas", ignore = true)
    NhanVien toEntity(NhanVienCreateDTO dto);

    @Mapping(target = "maNv", ignore = true)
    @Mapping(target = "nguoiPhuTrach", ignore = true)
    @Mapping(target = "nhanVienDuocQuanLy", ignore = true)
    @Mapping(target = "toaNhas", ignore = true)
    void updateEntity(NhanVienCreateDTO dto, @MappingTarget NhanVien nv);
}