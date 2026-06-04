package com.example.myweb.Mapper;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class})
public interface PhieuThuMapper {

    @Mapping(target = "studentId", source = "student.studentId")
    @Mapping(target = "studentName", source = "student.fullName")
    @Mapping(target = "invoiceId", source = "invoice.invoiceId")
    PhieuThuSummaryDTO toSummaryDTO(PhieuThu phieuThu);

    @Mapping(target = "student", source = "student")
    @Mapping(target = "invoice", ignore = true)
    PhieuThuDetailDTO toDetailDTO(PhieuThu phieuThu);

    @Mapping(target = "student", ignore = true)
    @Mapping(target = "invoice", ignore = true)
    @Mapping(target = "receiptId", ignore = true)
    PhieuThu toEntity(PhieuThuCreateDTO dto);
}
