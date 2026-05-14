package com.example.myweb.Mapper;

import com.example.myweb.Entity.HopDong;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class, RoomMapper.class})
public interface HopDongMapper {

    @Mapping(target = "studentName", source = "student.name")
    @Mapping(target = "studentMssv", source = "student.mssv")
    @Mapping(target = "roomTenPhong", source = "room.tenPhong")
    HopDongSummaryDTO toSummaryDTO(HopDong hopDong);

    @Mapping(target = "student", source = "student")
    @Mapping(target = "room", source = "room")
    HopDongDetailDTO toDetailDTO(HopDong hopDong);

    @Mapping(target = "student", ignore = true)
    @Mapping(target = "room", ignore = true)
    HopDong toEntity(CreateHopDongDTO dto);

    @Mapping(target = "maHopDong", ignore = true)
    @Mapping(target = "student", ignore = true)
    @Mapping(target = "room", ignore = true)
    void updateEntityFromDTO(CreateHopDongDTO dto, @MappingTarget HopDong hopDong);
}