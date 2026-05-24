package com.example.myweb.Mapper;

import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {RoomMapper.class})
public interface ToaNhaMapper {

    @Mapping(target = "nguoiQuanLy", source = "quanLy.fullName")
    @Mapping(target = "soPhong", expression = "java(toaNha.getRooms() != null ? toaNha.getRooms().size() : 0)")
    ToaNhaSummaryDTO toSummaryDTO(ToaNha toaNha);

    @Mapping(target = "tenNguoiQuanLy", source = "quanLy.fullName")
    @Mapping(target = "maNguoiQuanLy", source = "quanLy.maNv")
    @Mapping(target = "rooms", source = "rooms")
    ToaNhaDetailDTO toDetailDTO(ToaNha toaNha);

    @Mapping(target = "maToa", ignore = true)
    @Mapping(target = "quanLy", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    ToaNha toEntity(ToaNhaCreateDTO dto);

    @Mapping(target = "maToa", ignore = true)
    @Mapping(target = "quanLy", ignore = true)
    @Mapping(target = "rooms", ignore = true)
    void updateEntity(ToaNhaCreateDTO dto, @MappingTarget ToaNha toaNha);
}