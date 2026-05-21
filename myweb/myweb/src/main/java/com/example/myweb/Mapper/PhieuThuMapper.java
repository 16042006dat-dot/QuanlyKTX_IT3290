package com.example.myweb.Mapper;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class})  // ⭐ BỎ HoaDonMapper
public interface PhieuThuMapper {

    @Mapping(target = "studentMssv", source = "student.mssv")
    @Mapping(target = "studentName", source = "student.name")
    @Mapping(target = "maHoaDon", source = "hoaDon.maHoaDon")
    PhieuThuSummaryDTO toSummaryDTO(PhieuThu phieuThu);

    // ⭐ KHÔNG MAP hoaDon ở đây để tránh vòng lặp
    @Mapping(target = "student", source = "student")
    @Mapping(target = "hoaDon", ignore = true)  // Bỏ qua, sẽ set riêng trong Service
    PhieuThuDetailDTO toDetailDTO(PhieuThu phieuThu);

    @Mapping(target = "student", ignore = true)
    @Mapping(target = "hoaDon", ignore = true)
    @Mapping(target = "maPhieu", ignore = true)
    PhieuThu toEntity(PhieuThuCreateDTO dto);
}