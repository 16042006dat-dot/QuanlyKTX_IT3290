package com.example.myweb.Mapper;

import com.example.myweb.Entity.Room;
import com.example.myweb.DTO.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE,
        uses = {StudentMapper.class})
public interface RoomMapper {

    @Mapping(target = "currentStudentCount", expression = "java(room.getStudents() != null ? room.getStudents().size() : 0)")
    RoomSummaryDTO toSummaryDTO(Room room);

    @Mapping(target = "students", source = "students")
    RoomDetailDTO toDetailDTO(Room room);

    @Mapping(target = "roomId", ignore = true)
    @Mapping(target = "students", ignore = true)
    @Mapping(target = "contracts", ignore = true)
    @Mapping(target = "building", ignore = true)
    @Mapping(target = "invoices", ignore = true)
    @Mapping(target = "equipments", ignore = true)
    Room toEntity(RoomCreateDTO dto);

    @Mapping(target = "roomId", ignore = true)
    @Mapping(target = "students", ignore = true)
    @Mapping(target = "contracts", ignore = true)
    @Mapping(target = "building", ignore = true)
    @Mapping(target = "invoices", ignore = true)
    @Mapping(target = "equipments", ignore = true)
    void updateEntityFromDTO(RoomCreateDTO dto, @MappingTarget Room room);
}
