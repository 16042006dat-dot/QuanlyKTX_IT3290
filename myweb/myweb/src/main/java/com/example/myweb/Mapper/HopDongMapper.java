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

    @Mapping(target = "studentName", source = "student.fullName")
    @Mapping(target = "studentId", source = "student.studentId")
    @Mapping(target = "roomId", source = "room.roomId")
    HopDongSummaryDTO toSummaryDTO(HopDong hopDong);

    @Mapping(target = "student", source = "student")
    @Mapping(target = "room", source = "room")
    HopDongDetailDTO toDetailDTO(HopDong hopDong);

    @Mapping(target = "contractId", ignore = true)
    @Mapping(target = "student", ignore = true)
    @Mapping(target = "room", ignore = true)
    HopDong toEntity(HopDongCreateDTO dto);

    @Mapping(target = "contractId", ignore = true)
    @Mapping(target = "student", ignore = true)
    @Mapping(target = "room", ignore = true)
    void updateEntityFromDTO(HopDongCreateDTO dto, @MappingTarget HopDong hopDong);
}
